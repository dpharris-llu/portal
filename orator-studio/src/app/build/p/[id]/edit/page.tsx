"use client";
/**
 * The page editor (F-154): the outline on the left, the selected page on the
 * right. The outline leads: pages follow its order, and an item's label and
 * its page's headline are kept the same, edited from either side. Pages are
 * drafted from an item's type (Claude's drafting comes later); a section's
 * header shows its section page. Desktop first: phones get their own pass.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { BuildSteps } from "@/build/BuildSteps";
import { SlideView, type ArrangeControls } from "@/components/SlideView";
import { align, distribute, freeze, nudge, type Align } from "@/layout/arrange";
import { pageContext } from "@/build/pageContext";
import { BlockEdit } from "@/components/InPlace";
import { frameFor, type Frame } from "@/layout/frame";
import { BlockEditor } from "@/components/BlockEditor";
import { knowledge } from "@/knowledge/client";
import type { OutlineItem, OutlineSection, Presentation } from "@/knowledge/types";
import type { Repo } from "@/knowledge/repo";
import { getRepo } from "@/lib/repo";
import { useDeck } from "@/lib/useDeck";
import { emptyDeck, blankBlock } from "@/model/factory";
import { diffSlide } from "@/model/diff";
import type { Block, BlockType, Deck, Rect, Slide } from "@/model/types";
import type { OpBody } from "@/model/ops";
import { themes, getTheme } from "@/theme/llu";
import { layoutSlide } from "@/layout/engine";
import { halfMinutes, itemMinutes, needsWriting, ordered, totals, type Outline } from "@/build/outline";
import { FAMILY_NAME, PAGE_TYPES, pageType, type PageFamily } from "@/build/pageTypes";
import { blocksForForm, FIXED_SHAPE, formOf, formsFor, guessForm, pageInForm, type FormId } from "@/build/forms";
import { deckMetaFor, draftItemPage, draftSectionPage, pagesByOutline, pagesDeckId, syncOps } from "@/build/pages";
import { paceOf, typeOf } from "@/build/presentationTypes";
import { SavePptxButton } from "@/components/SavePptx";
import { numberSources, referenceLine, splitReferences } from "@/build/citations";
import { figuresOnPage } from "@/discover/ourData";
import { draftFromEvidence, evidenceFor, evidenceLine, notesWith, whereOf, type Evidence, type OutlineEvidence } from "@/build/fromEvidence";
import { buildFromDraft, PageDraft, pageDraftPrompt } from "@/ai/draftPage";
import { askClaudeFor, ClaudeError } from "@/ai/analysis-client";
import { CheckDrafter, ItemEvidence, SectionEvidence } from "@/build/EvidencePanel";
import { undoableOutline, type Step } from "@/build/outlineHistory";
import { Materials } from "@/build/Materials";
import { Drawer } from "@/components/Drawer";
import type { PollBlock } from "@/model/types";
import { newId } from "@/model/ids";
import { isClaude, isWorking, Spinner } from "@/components/Working";

const BLOCK_TYPES: BlockType[] = ["text", "bullets", "cards", "timeline", "stat", "image", "chart", "table", "quote", "poll", "link", "video"];
const BLOCK_NAME: Partial<Record<BlockType, string>> = { bullets: "key points", stat: "big number" };
type Sel = { kind: "item" | "section"; id: string } | null;

export default function EditPage() {
  const { id } = useParams<{ id: string }>();
  const k = knowledge();
  const [p, setP] = useState<Presentation | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  // The presentation, and its pages deck (made the first time).
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const [pres] = await k.db.select("presentations", { id });
        if (!pres) throw new Error("This presentation isn't there, or isn't yours.");
        if (!live) return;
        setP(pres);
        const repo = getRepo();
        const deckId = pagesDeckId(pres.id);
        if (!(await repo.load(deckId))) {
          const deck: Deck = { ...emptyDeck(deckMetaFor(pres), await repo.tenantId()), id: deckId };
          await repo.save(deck, [], true);
        }
        if (live) setReady(true);
      } catch (e) {
        if (live) setError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      live = false;
    };
  }, [k, id]);

  if (error) return (<><TopBar /><main className="wide"><p className="notice">{error}</p></main></>);
  if (!p || !ready) return (<><TopBar /><main className="wide"><p className="muted">Loading…</p></main></>);
  return <PageEditor k={k} p={p} />;
}

function PageEditor({ k: base, p }: { k: Repo; p: Presentation }) {
  const deckId = pagesDeckId(p.id);
  const { deck, commit: deckCommit, undo: deckUndo, redo: deckRedo, status } = useDeck(deckId);

  // One history for the whole editor: outline changes (through `k`, which records how to reverse
  // each one) and page edits (the deck's own history), in the order they were made.
  const [past, setPast] = useState<Step[]>([]);
  const [future, setFuture] = useState<Step[]>([]);
  const record = useCallback((s: Step) => {
    setPast((l) => [...l, s].slice(-200));
    setFuture([]);
  }, []);
  const k = useMemo(() => undoableOutline(base, record), [base, record]);
  /** A page edit by the author: undoable, in the shared history. Bookkeeping passes undoable = false. */
  const commit = useCallback(
    (bodies: Parameters<typeof deckCommit>[0], reason?: string, author?: Parameters<typeof deckCommit>[2], undoable = true) => {
      deckCommit(bodies, reason, author, undoable);
      if (undoable) record({ label: reason ?? "Edited a page", deck: true });
    },
    [deckCommit, record],
  );
  const [o, setO] = useState<Outline | null>(null);
  const [sel, setSel] = useState<Sel>(null);
  const [findFor, setFindFor] = useState<string | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const theme = getTheme(deck?.meta.themeId ?? "llu");

  const [ev, setEv] = useState<OutlineEvidence>({ links: [], facts: [], sources: [] });
  const [materialsOpen, setMaterialsOpen] = useState(false);
  const [materialCount, setMaterialCount] = useState(0);
  const [materialsVersion, setMaterialsVersion] = useState(0);
  useEffect(() => {
    k.materialsOf(p.id).then((r) => setMaterialCount(r.length)).catch(() => undefined);
  }, [k, p.id]);
  const [note, setNote] = useState("");
  const loadOutline = useCallback(async () => setO(await k.outlineOf(p.id)), [k, p.id]);
  const loadEvidence = useCallback(async () => setEv(await k.outlineEvidence(p.id)), [k, p.id]);
  useEffect(() => {
    void loadOutline();
    void loadEvidence().catch(() => undefined);
  }, [loadOutline, loadEvidence]);

  // Keep the pages in line with the outline: order, headlines, and pages whose item is gone moved to backup.
  useEffect(() => {
    if (!deck || !o) return;
    const ops = syncOps(deck, o, p);
    if (ops.length) commit(ops, "Kept in line with the outline", undefined, false);
  }, [deck, o, p, commit]);

  // Select the first item once there is an outline.
  useEffect(() => {
    if (!sel && o?.sections.length) {
      // A link can name the item to open (a topic's page links straight to an assertion).
      const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
      const asked = params?.get("item");
      if (asked && o.items.some((i) => i.id === asked)) {
        // From the Plan's "Find evidence": open the search for that item at once.
        if (params?.get("find") === "1") setFindFor(asked);
        return setSel({ kind: "item", id: asked });
      }
      const first = ordered(o)[0];
      setSel(first.items[0] ? { kind: "item", id: first.items[0].id } : { kind: "section", id: first.section.id });
    }
  }, [o, sel]);

  const stepping = useRef(false);
  async function travel(dir: "undo" | "redo") {
    const from = dir === "undo" ? past : future;
    const step = from[from.length - 1];
    if (!step || stepping.current) return;
    stepping.current = true;
    setBusy(dir === "undo" ? "Undoing…" : "Redoing…");
    try {
      if ("deck" in step) {
        if (dir === "undo") deckUndo();
        else deckRedo();
      } else await (dir === "undo" ? step.undo() : step.redo());
      if (dir === "undo") {
        setPast((l) => l.slice(0, -1));
        setFuture((l) => [...l, step]);
      } else {
        setFuture((l) => l.slice(0, -1));
        setPast((l) => [...l, step]);
      }
      await Promise.all([loadOutline(), loadEvidence()]);
      setMaterialsVersion((n) => n + 1);
      k.materialsOf(p.id).then((r) => setMaterialCount(r.length)).catch(() => undefined);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      stepping.current = false;
      setBusy("");
    }
  }
  // Ctrl+Z and Ctrl+Shift+Z (or Cmd), except while typing, where the field's own undo applies.
  const travelRef = useRef(travel);
  travelRef.current = travel;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "z") return;
      const t = e.target as HTMLElement | null;
      if (t && (t.closest("input, textarea, select") || t.isContentEditable)) return;
      e.preventDefault();
      void travelRef.current(e.shiftKey ? "redo" : "undo");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const act = async (label: string, f: () => Promise<unknown>) => {
    setBusy(label);
    setError("");
    try {
      await f();
      await loadOutline();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  };

  const pages = useMemo(() => pagesByOutline(deck), [deck]);
  if (!deck || !o) return (<><TopBar /><main className="wide"><p className="muted">Loading the pages…</p></main></>);

  const groups = ordered(o);
  const t = totals(o, p);
  const pace = paceOf(p);
  const item = sel?.kind === "item" ? o.items.find((i) => i.id === sel.id) ?? null : null;
  const section = sel?.kind === "section" ? o.sections.find((s) => s.id === sel.id) ?? null : null;
  const pageId = item ? pages.items.get(item.id)?.[0] : section ? pages.sections.get(section.id) : undefined;
  const page = pageId ? deck.slides[pageId] : null;

  const undrafted = o.items.filter((i) => !pages.items.has(i.id)).length + o.sections.filter((s) => s.section_page && !pages.sections.has(s.id)).length;

  function draftAll() {
    const bodies: OpBody[] = [];
    let index = deck!.narrative.length;
    for (const { section: s, items } of groups) {
      if (s.section_page && !pages.sections.has(s.id)) bodies.push({ kind: "slide.insert", slide: draftSectionPage(s), section: "narrative", index: index++ });
      for (const i of items) if (!pages.items.has(i.id)) bodies.push({ kind: "slide.insert", slide: draftItemPage(i, p, o!), section: "narrative", index: index++ });
    }
    commit(bodies, `Drafted ${bodies.length} page${bodies.length === 1 ? "" : "s"}`);
  }
  const draftOne = (slide: Slide) => commit({ kind: "slide.insert", slide, section: "narrative", index: deck.narrative.length }, "Drafted a page");
  /** A fresh draft for the item's current type, in the old page's place; the headline and the author's notes stay. Undo brings the old page back. */
  /** Put a new version of a page in the old one's place, as one undoable step. */
  function replacePage(old: Slide, next: Slide, reason: string) {
    // A page not drafted yet (drafted from its evidence straight away) is simply added.
    if (!deck!.slides[old.id]) return commit({ kind: "slide.insert", slide: next, section: "narrative", index: deck!.narrative.length }, reason);
    const index = deck!.narrative.indexOf(old.id);
    commit([{ kind: "slide.delete", slideId: old.id }, { kind: "slide.insert", slide: next, section: "narrative", index: index < 0 ? deck!.narrative.length : index }], reason);
  }
  function redraft(i: OutlineItem, old: Slide) {
    let fresh = draftItemPage(i, p, o!);
    // An assertion page redrafts in the form it had.
    if (i.page_type === "assertion" && old.pageType === "assertion") {
      const form = guessForm(old);
      fresh = { ...fresh, form, blocks: blocksForForm(form) };
    }
    replacePage(old, { ...fresh, claim: old.claim || fresh.claim, notes: old.notes.trim() ? old.notes : fresh.notes }, `Redrafted the page as ${pageType(i.page_type).name}`);
  }
  const setForm = (old: Slide, form: FormId) => replacePage(old, pageInForm(old, form), `Shown as ${formsFor(old.pageType).find((f) => f.id === form)?.name ?? formOf(form).name}`);
  /** Build the page from its linked facts, in its form (only what the facts say). */
  function draftFromFacts(old: Slide, items: Evidence[], pick?: string) {
    const r = draftFromEvidence(guessForm(old), old, items, pick);
    if (!r) return setNote(`No linked fact fits “${formOf(guessForm(old)).name}” yet: link one, or choose another form.`);
    replacePage(old, { ...old, id: newId("s"), blocks: r.blocks, notes: r.notes }, "Drafted from the evidence");
    setNote(r.note ?? "");
  }
  /** Claude chooses the form and drafts the page from the facts; every number is checked before it's used. */
  async function claudeDraft(old: Slide, items: Evidence[]) {
    if (!old.claim.trim()) return setNote("Write your assertion as the headline first: Claude drafts the page to support it.");
    const use = items.slice(0, 30);
    const req = { assertion: old.claim, audience: p.audience, facts: use.map((e) => ({ text: e.fact.text, ...(e.fact.quote ? { quote: e.fact.quote } : {}), source: whereOf(e), role: e.link.role })) };
    try {
      const { value } = await askClaudeFor({
        prompt: pageDraftPrompt(req),
        parse: (raw) => {
          const r = PageDraft.safeParse(raw);
          return r.success ? r.data : null;
        },
        route: "/api/build/draft-page",
        payload: req,
        key: "value",
      });
      const built = buildFromDraft(value, req.facts, use.map(whereOf));
      const blocks = built.blocks.map((b) => ({ ...b, provenance: { author: { kind: "ai" as const, id: "claude", via: "draft_page" }, at: new Date().toISOString() } }));
      replacePage(old, { ...old, id: newId("s"), form: built.form, blocks, notes: notesWith(old.notes, items) }, `Claude drafted the page as ${formOf(built.form).name}`);
      setNote([`Claude suggested ${formOf(value.form).name}${built.why ? `: ${built.why}` : "."}`, ...built.problems].join(" "));
    } catch (e) {
      setNote(e instanceof ClaudeError ? e.message : "Claude couldn't draft this page. Try again, or draft it in its form yourself.");
    }
  }
  /**
   * The bibliography from the links: every source the pages rest on, numbered in
   * the order the talk first uses it (citations.ts), shared evenly among the
   * talk's References pages. One undoable step.
   */
  function fillReferences(old: Slide) {
    const { refs } = numberSources(deck!, ev);
    if (!refs.length) return setNote("No evidence is linked to any page yet: link facts to the items in the Plan, then fill the references.");
    const isRefs = (s: Slide | undefined) => Boolean(s && (s.pageType === "references" || (s.itemId && o!.items.find((i) => i.id === s.itemId)?.page_type === "references")));
    const bodies: Parameters<typeof commit>[0] = [];
    let ids = deck!.narrative.filter((id) => isRefs(deck!.slides[id]));
    // This References page isn't drafted yet: add it at the end of the talk first.
    if (!deck!.slides[old.id]) {
      bodies.push({ kind: "slide.insert", slide: old, section: "narrative", index: deck!.narrative.length });
      ids = [...ids, old.id];
    }
    const parts = splitReferences(refs.map(referenceLine), ids.length);
    ids.forEach((id, i) => {
      const s = deck!.slides[id] ?? old;
      const list = s.blocks.find((x) => x.type === "bullets");
      if (list) bodies.push({ kind: "block.replace", slideId: id, block: { ...list, items: parts[i], levels: undefined } as Block });
      else bodies.push({ kind: "block.insert", slideId: id, block: { id: newId("b"), type: "bullets", items: parts[i] }, index: s.blocks.length });
    });
    commit(bodies, `Numbered the references from the evidence (${refs.length})`);
    setNote(`${refs.length} references, numbered in the order the talk first uses them${ids.length > 1 ? `, shared across ${ids.length} References pages` : ""}.${ids.length === 1 && refs.length > 8 ? " That's a lot for one page: add another References item to the Plan to split them." : ""}`);
  }

  /** The headline, edited on the page: it is the outline's label (or section title), and the page follows it. One undoable step. */
  async function setHeadline(s: Slide, claim: string) {
    if (s.itemId) await act("Saving…", () => k.updateItem(s.itemId!, { label: claim }));
    else if (s.sectionId) await act("Saving…", () => k.updateSection(s.sectionId!, { title: claim }));
    else commit({ kind: "slide.update", slideId: s.id, patch: { claim } }, "Edited the headline");
  }

  return (
    <>
      <TopBar compact>
        <Link href="/build" className="small">← Build</Link>
        <BuildSteps id={p.id} current="pages" />
        <strong className="small" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 260 }}>{p.title}</strong>
        <span className="status" role="status">{busy && isWorking(busy) && <Spinner claude={isClaude(busy)} />} {busy || (status === "saving" ? "Saving…" : status === "error" ? "Save failed: kept locally" : "Saved")}</span>
        <label className="inline small" title="The presentation's colours and cover">
          Look
          <select aria-label="Look" value={deck?.meta.themeId ?? "llu"} onChange={(e) => commit({ kind: "deck.setMeta", patch: { themeId: e.target.value } }, `Changed the look to ${themes[e.target.value]?.name ?? e.target.value}`)} style={{ width: "auto" }}>
            {Object.values(themes).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        <button onClick={() => setMaterialsOpen(true)}>Materials{materialCount ? ` (${materialCount})` : ""}</button>
        <button onClick={() => void travel("undo")} disabled={!past.length || Boolean(busy)} title={past.length ? `Undo: ${past[past.length - 1].label} (Ctrl+Z)` : "Nothing to undo"}>Undo</button>
        <button onClick={() => void travel("redo")} disabled={!future.length || Boolean(busy)} title={future.length ? `Redo: ${future[future.length - 1].label} (Ctrl+Shift+Z)` : "Nothing to redo"}>Redo</button>
        <SavePptxButton deck={deck} />
        <Link href={`/decks/${deckId}/present`}><button className="primary" disabled={!deck.narrative.length}>Present</button></Link>
      </TopBar>
      <p className="pe-narrow notice">The page editor needs a wider window: use a laptop or desktop, or widen this window.</p>
      <div className="pe">
        <nav className="pe-outline" aria-label="Outline">
          <div className="pe-outline-head">
            <strong>{typeOf(p.kind).name}</strong>
            <span className={`small ${t.over ? "warn-text" : "muted"}`}>{halfMinutes(t.minutes)}{t.budget ? ` of ${t.budget}` : ""} min · {t.pages} pages</span>
            {t.budget ? <div className="budget-bar"><span className={t.over ? "over" : ""} style={{ width: `${Math.min(100, (t.minutes / t.budget) * 100)}%` }} /></div> : null}
            {undrafted > 0 && <button className="small primary" onClick={draftAll}>Draft {undrafted} page{undrafted === 1 ? "" : "s"}</button>}
          </div>
          {error && <p className="small error" role="alert">{error}</p>}
          {!groups.length && <p className="small muted">No outline yet. <Link href={`/build/p/${p.id}`}>Suggest one or start it</Link> in Plan.</p>}
          <ol className="pe-sections">
            {groups.map(({ section: s, items }, si) => (
              <li key={s.id}>
                <button className="pe-row pe-section" aria-current={sel?.kind === "section" && sel.id === s.id} onClick={() => setSel({ kind: "section", id: s.id })}>
                  <span className="pe-label">{s.title || <em>Untitled section</em>}</span>
                  <span className="pe-type">{s.section_page ? (pages.sections.has(s.id) ? "Section page" : "Section page, not drafted") : "No section page"}</span>
                </button>
                <ol className="pe-items">
                  {items.map((i, ii) => {
                    const on = sel?.kind === "item" && sel.id === i.id;
                    const drafted = pages.items.has(i.id);
                    const headline = drafted ? deck.slides[pages.items.get(i.id)![0]].claim : "";
                    return (
                      <li key={i.id} className="pe-item-li">
                        <button className={`pe-row${needsWriting(i) ? " to-write" : ""}`} aria-current={on} onClick={() => setSel({ kind: "item", id: i.id })}>
                          <span className="pe-label">{i.label || headline || <em>{i.intent || pageType(i.page_type).name}</em>}</span>
                          <span className="pe-type">
                            {pageType(i.page_type).name} · {halfMinutes(itemMinutes(i, pace))} min{drafted ? "" : " · not drafted"}
                            {i.page_type === "assertion" && <span className={evidenceFor(i.id, ev).length ? "" : "warn-text"}> · {evidenceLine(evidenceFor(i.id, ev))}</span>}
                          </span>
                        </button>
                        {on && (
                          <span className="pe-row-tools">
                            <button className="small ghost" aria-label="Move up" disabled={si === 0 && ii === 0} onClick={() => act("Moving…", () => k.moveItem(o, i.id, -1))}>↑</button>
                            <button className="small ghost" aria-label="Move down" disabled={si === groups.length - 1 && ii === items.length - 1} onClick={() => act("Moving…", () => k.moveItem(o, i.id, 1))}>↓</button>
                            <button className="small ghost" aria-label="Remove item" onClick={() => { setSel(null); void act("Removing…", () => k.removeItem(i.id)); }}>Remove</button>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
                <button className="small ghost pe-add" onClick={() => act("Adding…", async () => { const n = await k.addItem(s, { page_type: "assertion" }); setSel({ kind: "item", id: n.id }); })}>+ Item</button>
              </li>
            ))}
          </ol>
          {groups.length > 0 && <button className="small ghost" onClick={() => act("Adding…", async () => { const n = await k.addSection(p.id, "New section", true); setSel({ kind: "section", id: n.id }); })}>+ Section</button>}
        </nav>

        <main className="pe-page">
          {item && (
            <>
              {note && <p className="small notice" style={{ marginTop: 0 }}>{note}</p>}
              <ItemPage key={item.id} k={k} item={item} page={page} frame={page ? frameFor(deck, page.id) : undefined} theme={theme} pace={pace} act={act} onDraft={() => draftOne(draftItemPage(item, p, o))} onRedraft={() => page && redraft(item, page)} onForm={(f) => page && setForm(page, f)} onHeadline={setHeadline} commit={commit}
                evidence={item.page_type === "poll" ? undefined : item.page_type === "knowledge_check" ? (
                  (() => {
                    // Facts linked to the check itself come first; otherwise the section's assertions'; otherwise the whole talk's.
                    const inSection = o.items.filter((x) => x.section_id === item.section_id && x.page_type === "assertion");
                    const own = evidenceFor(item.id, ev);
                    const sectionFacts = inSection.flatMap((x) => evidenceFor(x.id, ev));
                    const facts = own.length ? own : sectionFacts.length ? sectionFacts : o.items.flatMap((x) => evidenceFor(x.id, ev));
                    const unique = facts.filter((e, i) => facts.findIndex((f) => f.fact.id === e.fact.id) === i);
                    return (
                      <>
                      <ItemEvidence
                        k={k}
                        item={item}
                        sectionTitle={o.sections.find((s) => s.id === item.section_id)?.title ?? ""}
                        items={own}
                        onChanged={() => void loadEvidence()}
                        canDraft={false}
                        numberPick={false}
                        onDraft={() => undefined}
                        heading="Facts for this check"
                        hint={own.length ? "Claude writes the question from these facts." : sectionFacts.length ? `None linked here yet, so Claude uses the ${sectionFacts.length} fact${sectionFacts.length === 1 ? "" : "s"} linked to this section's assertions. Link facts here to choose exactly what it tests.` : "Link the facts this check should test: find new evidence, or link facts from your Body of Knowledge."}
                      />
                      <CheckDrafter
                        facts={unique}
                        assertions={inSection.map((x) => x.label).filter((t) => t.trim())}
                        request={{ title: p.title, audience: p.audience, section: o.sections.find((s) => s.id === item.section_id)?.title ?? "" }}
                        onDraft={(d, problems) => {
                          if (!page) return;
                          const old = page.blocks.find((b): b is PollBlock => b.type === "poll");
                          const block: PollBlock = { id: old?.id ?? newId("b"), type: "poll", poll: "choice", question: d.question, options: d.options, check: { correct: d.correct, explanation: d.explanation, cites: d.cites, approved: false }, provenance: { author: { kind: "ai", id: "claude" }, at: new Date().toISOString() } } as PollBlock;
                          replacePage(page, { ...page, id: newId("s"), blocks: [block, ...page.blocks.filter((b) => b.type !== "poll")] }, "Claude drafted a knowledge check");
                          setNote(problems.length ? `Check before approving: ${problems.join(" ")}` : "Drafted. Read it, edit if needed, then approve it below.");
                        }}
                      />
                      </>
                    );
                  })()
                ) : (
                  <ItemEvidence
                    k={k}
                    item={item}
                    sectionTitle={o.sections.find((s) => s.id === item.section_id)?.title ?? ""}
                    items={evidenceFor(item.id, ev)}
                    onChanged={() => void loadEvidence()}
                    // Drafting from the evidence works on a page not drafted yet too (walkthrough, November 30, 2026).
                    canDraft={item.page_type === "assertion" && (!page || page.pageType === "assertion")}
                    numberPick={Boolean(page && page.pageType === "assertion" && guessForm(page) === "big_number")}
                    onDraft={(pick) => draftFromFacts(page ?? draftItemPage(item, p, o), evidenceFor(item.id, ev), pick)}
                    onClaude={() => claudeDraft(page ?? draftItemPage(item, p, o), evidenceFor(item.id, ev))}
                    startFinding={findFor === item.id}
                    pageFigures={page ? figuresOnPage(page.blocks) : []}
                    page={page ? pageContext(page) : undefined}
                  />
                )}
                onFillReferences={item.page_type === "references" && page ? () => fillReferences(page) : undefined}
              />
            </>
          )}
          {section && (
            <SectionPage key={section.id} k={k} section={section} page={page} frame={page ? frameFor(deck, page.id) : undefined} theme={theme} act={act} onDraft={() => draftOne(draftSectionPage(section))} onHeadline={setHeadline}
              tools={
                <div className="pe-evidence stack" style={{ gap: 10 }}>
                  <div className="row" style={{ alignItems: "center" }}>
                    <strong style={{ flex: 1 }}>Evidence for this section <span className="small muted">· {o.items.filter((i) => i.section_id === section.id && i.page_type === "assertion" && evidenceFor(i.id, ev).length).length} of {o.items.filter((i) => i.section_id === section.id && i.page_type === "assertion").length} assertions supported</span></strong>
                    <SectionEvidence k={k} section={section} items={o.items} onChanged={() => void loadEvidence()} />
                  </div>
                </div>
              }
            />
          )}
          {!item && !section && <p className="muted">Choose an item in the outline.</p>}
        </main>
      </div>
      {materialsOpen && (
        <Drawer title="Materials" onClose={() => setMaterialsOpen(false)}>
          <Materials
            key={materialsVersion}
            k={k}
            presentationId={p.id}
            onCount={setMaterialCount}
            placeOn={page?.claim || undefined}
            onPlace={
              page
                ? (lib) => {
                    const block: Block =
                      lib.kind === "image"
                        ? { id: newId("b"), type: "image", src: `library:${lib.id}`, alt: lib.alt, attribution: lib.credit }
                        : lib.kind === "video"
                          ? { id: newId("b"), type: "video", url: lib.url ?? "", title: lib.title, itemId: lib.id }
                          : { id: newId("b"), type: "link", url: lib.url ?? "", title: lib.title, qr: true, itemId: lib.id };
                    // An empty block of the same kind (a template's placeholder) is filled rather than added to.
                    const empty = page.blocks.find((x) => x.type === block.type && (x.type === "image" ? !x.src : x.type === "video" || x.type === "link" ? !x.url : false));
                    if (empty) commit({ kind: "block.replace", slideId: page.id, block: { ...block, id: empty.id } }, `Put ${lib.title || "an item"} on the page`);
                    else commit({ kind: "block.insert", slideId: page.id, block, index: page.blocks.length }, `Put ${lib.title || "an item"} on the page`);
                    setMaterialsOpen(false);
                    setNote(lib.kind === "image" && !lib.alt ? "Added. This image has no alt text yet: add it below, or in the Library." : "");
                  }
                : undefined
            }
          />
        </Drawer>
      )}
    </>
  );
}

type Act = (label: string, f: () => Promise<unknown>) => Promise<void>;
type Commit = ReturnType<typeof useDeck>["commit"];

function ItemPage({ k, item, page, frame, theme, pace, act, onDraft, onRedraft, onForm, onHeadline, commit, evidence, onFillReferences }: { k: Repo; item: OutlineItem; page: Slide | null; frame?: Frame; theme: ReturnType<typeof getTheme>; pace: number; act: Act; onDraft: () => void; onRedraft: () => void; onForm: (f: FormId) => void; onHeadline: (s: Slide, claim: string) => void; commit: Commit; evidence: React.ReactNode; onFillReferences?: () => void }) {
  const type = pageType(item.page_type);
  const [mins, setMins] = useState(item.minutes ? String(item.minutes) : "");
  const families: PageFamily[] = ["assertion", "framing", "engagement"];
  return (
    <div className="stack" style={{ gap: 12 }}>
      <div className="row pe-item-bar">
        <label className="small">
          Page type{" "}
          <select value={item.page_type} onChange={(e) => {
            const t = e.target.value;
            void act("Saving…", () => k.updateItem(item.id, { page_type: t }));
            // A poll has no right answer; a knowledge check has one. Switching between them converts the question.
            const poll = page?.blocks.find((b): b is PollBlock => b.type === "poll");
            if (page && poll && (t === "poll" || t === "knowledge_check")) {
              const { check, ...plain } = poll;
              const next: PollBlock = t === "poll" ? (plain as PollBlock) : { ...poll, poll: "choice", check: check ?? { correct: -1, explanation: "", cites: [], approved: false } };
              commit([{ kind: "block.replace", slideId: page.id, block: next }, { kind: "slide.update", slideId: page.id, patch: { pageType: t } }], t === "poll" ? "Made it a poll (no right answer)" : "Made it a knowledge check");
            }
          }}>
            {families.map((f) => (
              <optgroup key={f} label={FAMILY_NAME[f]}>
                {PAGE_TYPES.filter((x) => x.family === f).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="small">
          Minutes{" "}
          <input className="outline-mins" type="number" min={0.25} max={60} step={0.25} placeholder={String(pace)} value={mins} onChange={(e) => setMins(e.target.value)} onBlur={() => {
            const v = mins.trim() ? Math.max(0.25, Math.min(60, Number(mins))) : null;
            if (v !== (item.minutes === null ? null : Number(item.minutes))) void act("Saving…", () => k.updateItem(item.id, { minutes: v }));
          }} />
        </label>
        {item.intent && <span className="small muted" style={{ flex: 1 }}>{item.suggested_by === "claude" ? "Suggested: " : "Intent: "}{item.intent}</span>}
      </div>
      {page && !FIXED_SHAPE.has(item.page_type) && !FIXED_SHAPE.has(page.pageType ?? "") && <FormSwitch pageType={item.page_type} current={guessForm(page)} onChange={onForm} />}
      {page ? (
        <PageCanvas key={page.id} page={page} frame={frame} theme={theme} commit={commit} onHeadline={onHeadline} under={item.page_type !== "references" ? evidence : undefined} placeholder={item.page_type === "assertion" ? "Write your assertion in your own words" : item.intent || type.name} redraftNote={page.pageType && page.pageType !== item.page_type ? `This page was drafted as ${pageType(page.pageType).name}; the item is now ${type.name}.` : ""} onRedraft={onRedraft} redraftAs={type.name} />
      ) : (
        <div className="pe-undrafted stack" style={{ gap: 8 }}>
          <strong>{type.name}: not drafted yet</strong>
          <span className="small muted">{type.does}.</span>
          {needsWriting(item) && <span className="small warn-text">Write the assertion as the page&apos;s headline once it&apos;s drafted, or in the outline.</span>}
          <div className="row"><button className="primary small" onClick={onDraft}>Draft this page</button></div>
        </div>
      )}
      {onFillReferences && <div className="row"><button className="small primary" onClick={onFillReferences}>Fill from the evidence</button><span className="small muted">Numbered in the order the talk first uses each source; shared across all the References pages.</span></div>}
      {!page && item.page_type !== "references" && evidence}
    </div>
  );
}

function SectionPage({ k, section, page, frame, theme, act, onDraft, onHeadline, tools }: { k: Repo; section: OutlineSection; page: Slide | null; frame?: Frame; theme: ReturnType<typeof getTheme>; act: Act; onDraft: () => void; onHeadline: (s: Slide, claim: string) => void; tools?: React.ReactNode }) {
  const [title, setTitle] = useState(section.title);
  return (
    <div className="stack" style={{ gap: 12 }}>
      <div className="row pe-item-bar">
        <label className="small" style={{ flex: 1 }}>
          Section{" "}
          <input value={title} onChange={(e) => setTitle(e.target.value)} onBlur={() => title !== section.title && act("Saving…", () => k.updateSection(section.id, { title: title.trim() }))} />
        </label>
        <label className="inline small">
          <input type="checkbox" checked={section.section_page} onChange={(e) => act("Saving…", () => k.updateSection(section.id, { section_page: e.target.checked }))} /> Section page
        </label>
      </div>
      {!section.section_page ? (
        <div className="pe-undrafted stack" style={{ gap: 8 }}>
          <strong>No section page</strong>
          <span className="small muted">This section groups its items in the outline without a page of its own.</span>
          <div className="row"><button className="small" onClick={() => act("Saving…", () => k.updateSection(section.id, { section_page: true }))}>Add a section page</button></div>
        </div>
      ) : page ? (
        <PageCanvas page={page} frame={frame} theme={theme} onHeadline={onHeadline} placeholder="Section title" />
      ) : (
        <div className="pe-undrafted stack" style={{ gap: 8 }}>
          <strong>Section page: not drafted yet</strong>
          <div className="row"><button className="primary small" onClick={onDraft}>Draft the section page</button></div>
        </div>
      )}
      {tools}
    </div>
  );
}

/** The page, edited: the headline in place; blocks and notes below. */
function PageCanvas({ page, frame, theme, commit, onHeadline, placeholder, redraftNote, onRedraft, redraftAs, under }: { page: Slide; frame?: Frame; theme: ReturnType<typeof getTheme>; commit?: Commit; onHeadline: (s: Slide, claim: string) => void; placeholder: string; redraftNote?: string; onRedraft?: () => void; redraftAs?: string; under?: React.ReactNode }) {
  const [draft, setDraft] = useState(page);
  // The latest draft, for edits that arrive from the page itself (several may land before a re-render).
  const draftRef = useRef(page);
  draftRef.current = draft;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => setDraft(page), [page]);
  const flush = (next: Slide) => {
    if (!commit) return;
    const ops = diffSlide(page, next);
    if (ops.length) commit(ops, "Edited the page");
  };
  const edit = (next: Slide) => {
    draftRef.current = next;
    setDraft(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => flush(next), 700);
  };
  const setBlocks = (blocks: Block[]) => edit({ ...draftRef.current, blocks });
  // Arranged by hand (direct editing, steps 2 and 3): the selected boxes, and moving them.
  const [selected, setSelected] = useState<string[]>([]);
  useEffect(() => setSelected([]), [page.id]);
  const arranged = Boolean(draft.arranged);
  /** Save what's pending now, so a step that follows (restacking, pasting, Back to automatic) builds on it. */
  const settle = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    flush(draftRef.current);
  };
  /** Put boxes in new places (the headline is "title"). */
  const place = (rects: Record<string, Rect>) => {
    const a = draftRef.current.arranged;
    if (!a) return;
    const { title, ...boxes } = rects;
    edit({ ...draftRef.current, arranged: { title: title ?? a.title, boxes: { ...a.boxes, ...boxes } } });
  };
  const layoutNow = layoutSlide(draft, theme);
  const rectsOf = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, id === "title" ? layoutNow.title.rect : layoutNow.boxes.find((b) => b.blockId === id)?.rect]).filter(([, r]) => r)) as Record<string, Rect>;
  const arrange: ArrangeControls | undefined = commit && arranged ? { selected, onSelect: setSelected, margin: theme.spacing.margin, onChange: place } : undefined;
  const selBlocks = selected.filter((id) => id !== "title" && draft.blocks.some((b) => b.id === id));
  const one = selBlocks.length === 1 && selected.length === 1 ? selBlocks[0] : null;
  const selIndex = one ? draft.blocks.findIndex((b) => b.id === one) : -1;
  const restack = (to: number) => {
    if (selIndex < 0) return;
    settle();
    commit?.({ kind: "block.move", slideId: page.id, blockId: one!, index: Math.max(0, Math.min(draft.blocks.length - 1, to)) }, to > selIndex ? "Brought forward" : "Sent backward");
  };
  const lineUp = (how: Align) => place(align(rectsOf(selected), how, theme.spacing.margin));
  const spread = (axis: "x" | "y") => place(distribute(rectsOf(selected), axis));
  /** Copy the selected blocks (with their boxes) for pasting here or on another page. */
  const copy = () => {
    if (!selBlocks.length) return;
    const blocks = draft.blocks.filter((b) => selBlocks.includes(b.id));
    writeClip({ blocks, rects: arranged ? rectsOf(selBlocks) : null });
    setClipNote(`Copied ${blocks.length === 1 ? "a block" : `${blocks.length} blocks`}. Paste on any page with ${MOD}+V.`);
  };
  const paste = () => {
    const clip = readClip();
    if (!clip?.blocks.length || !commit) return;
    settle();
    const at = draftRef.current.blocks.length;
    const fresh = clip.blocks.map((b) => ({ ...b, id: newId("b") }));
    const ops: Parameters<NonNullable<typeof commit>>[0] = fresh.map((block, i) => ({ kind: "block.insert" as const, slideId: page.id, block, index: at + i }));
    const a = draftRef.current.arranged;
    if (a && clip.rects) {
      // A little down and to the right of where they were, so a copy on the same page shows.
      const moved = nudge(Object.fromEntries(clip.blocks.map((b, i) => [fresh[i].id, clip.rects![b.id]]).filter(([, r]) => r)), 0.02, 0.02 * (16 / 9));
      ops.push({ kind: "slide.update", slideId: page.id, patch: { arranged: { ...a, boxes: { ...a.boxes, ...moved } } } });
    }
    commit(ops, fresh.length === 1 ? "Pasted a block" : `Pasted ${fresh.length} blocks`);
    setSelected(a ? fresh.map((b) => b.id) : []);
  };
  const remove = () => {
    if (!selBlocks.length || !commit) return;
    settle();
    commit(selBlocks.map((blockId) => ({ kind: "block.delete" as const, slideId: page.id, blockId })), selBlocks.length === 1 ? "Removed a block" : `Removed ${selBlocks.length} blocks`);
    setSelected([]);
  };
  const [clipNote, setClipNote] = useState("");
  // Keys, when not typing: arrows nudge (Shift for bigger steps), Delete removes, Ctrl/Cmd+C copies and +V pastes, Escape clears.
  const keys = useRef<(e: KeyboardEvent) => void>(() => undefined);
  keys.current = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === "v" && readClip()) return void (e.preventDefault(), paste());
    if (!selected.length) return;
    if (mod && e.key.toLowerCase() === "c" && selBlocks.length && !window.getSelection()?.toString()) return void (e.preventDefault(), copy());
    if (e.key === "Escape") return setSelected([]);
    if ((e.key === "Delete" || e.key === "Backspace") && selBlocks.length) return void (e.preventDefault(), remove());
    const step = e.shiftKey ? 0.025 : 0.005;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step * (16 / 9)], ArrowDown: [0, step * (16 / 9)] }[e.key];
    if (d && arranged) {
      e.preventDefault();
      place(nudge(rectsOf(selected), d[0], d[1]));
    }
  };
  useEffect(() => {
    if (!commit) return;
    const on = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [commit]);
  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="pe-canvas">
        {/* Words are typed where they sit on the page (InPlace); the panel below keeps what has no place on it. */}
        <BlockEdit.Provider value={commit ? (nb) => setBlocks(draftRef.current.blocks.map((x) => (x.id === nb.id ? nb : x))) : null}>
          <SlideView slide={draft} theme={theme} frame={frame} onClaimChange={(c) => onHeadline(page, c)} claimPlaceholder={placeholder} arrange={arrange} />
        </BlockEdit.Provider>
      </div>
      {layoutSlide(draft, theme).warnings.length > 0 && (
        // The layout can't fit everything even in its smallest type: say so here, where the page is made, so nothing is cut off unnoticed.
        <p className="small notice" style={{ margin: 0 }} role="status">
          <strong>This page holds more than fits</strong>, so part of it may be cut off on screen. Move something to a page of its own (a long table often deserves one), or shorten it.
        </p>
      )}
      {commit && (
        <div className="row small arrange-bar" style={{ alignItems: "center" }}>
          {arranged ? (
            <>
              <span className="muted" style={{ flex: 1 }}>
                <strong>Arranged by hand.</strong> Drag a box (or its ⠿ handle) to move it and its corners to resize it; edges snap to the page and to each other (hold Alt to stop snapping). Shift-click to select several; arrow keys nudge (Shift for bigger steps). Words still fit their box.
              </span>
              <button className="small ghost" disabled={!readClipSafe()} onClick={paste} title={`Paste copied blocks onto this page (${MOD}+V)`}>Paste</button>
              <button className="small" onClick={() => { settle(); setSelected([]); edit({ ...draftRef.current, arranged: undefined }); }} title="The layout places everything again; Undo brings your arrangement back">Back to automatic</button>
            </>
          ) : (
            <>
              <span className="muted" style={{ flex: 1 }}>Click any words on the page to change them there; the headline&apos;s changes reach the outline. Layout: {layoutSlide(draft, theme).name} (automatic).</span>
              <button className="small" onClick={() => edit({ ...draftRef.current, arranged: freeze(draftRef.current, theme) })} title="Move and resize things yourself; this page's layout stops adjusting for you">Arrange by hand</button>
            </>
          )}
        </div>
      )}
      {arrange && selected.length > 0 && (
        <div className="row small arrange-tools" role="toolbar" aria-label="Arrange the selected boxes">
          <span className="muted">{selected.length === 1 ? (selected[0] === "title" ? "Headline" : "1 box") : `${selected.length} boxes`}:</span>
          <span className="arrange-group" aria-label="Line up">
            {ALIGNS.map(([how, name, hint]) => <button key={how} className="small" onClick={() => lineUp(how)} title={selected.length === 1 ? `${hint} on the page` : hint}>{name}</button>)}
          </span>
          {selected.length >= 3 && (
            <span className="arrange-group">
              <button className="small" onClick={() => spread("x")} title="Equal gaps across, the outer two staying put">Spread across</button>
              <button className="small" onClick={() => spread("y")} title="Equal gaps down, the outer two staying put">Spread down</button>
            </span>
          )}
          {selIndex >= 0 && (
            <span className="arrange-group">
              <button className="small" disabled={selIndex === draft.blocks.length - 1} onClick={() => restack(draft.blocks.length - 1)} title="In front of everything">To front</button>
              <button className="small" disabled={selIndex === draft.blocks.length - 1} onClick={() => restack(selIndex + 1)}>Forward</button>
              <button className="small" disabled={selIndex === 0} onClick={() => restack(selIndex - 1)}>Backward</button>
              <button className="small" disabled={selIndex === 0} onClick={() => restack(0)} title="Behind everything">To back</button>
            </span>
          )}
          {selBlocks.length > 0 && (
            <span className="arrange-group">
              <button className="small" onClick={copy} title={`${MOD}+C`}>Copy</button>
              <button className="small danger" onClick={remove} title="Delete">Delete</button>
            </span>
          )}
        </div>
      )}
      {clipNote && <p className="small muted" style={{ margin: 0 }} role="status">{clipNote}</p>}
      <div className="row small" style={{ alignItems: "center" }}>
        {!commit && <span className="muted" style={{ flex: 1 }}>Layout: {layoutSlide(draft, theme).name} (automatic).</span>}
        {onRedraft && !redraftNote && <button className="small ghost" onClick={() => { if (timer.current) clearTimeout(timer.current); onRedraft(); }}>Redraft this page</button>}
      </div>
      {redraftNote && onRedraft && (
        <p className="small notice row" style={{ margin: 0, alignItems: "center" }}>
          <span style={{ flex: 1 }}>{redraftNote}</span>
          <button className="small primary" onClick={() => { if (timer.current) clearTimeout(timer.current); onRedraft(); }}>Redraft as {redraftAs}</button>
        </p>
      )}
      {onRedraft && <p className="small muted" style={{ margin: 0 }}>Redrafting keeps the headline and your speaker notes and replaces the rest; Undo brings the old page back.</p>}
      {under}
      {commit && (
        <>
          {draft.blocks.map((blk, i) => (
            <BlockEditor
              key={blk.id}
              block={blk}
              index={i}
              count={draft.blocks.length}
              onChange={(nb) => setBlocks(draft.blocks.map((x) => (x.id === nb.id ? nb : x)))}
              onRemove={() => { if (timer.current) clearTimeout(timer.current); commit({ kind: "block.delete", slideId: page.id, blockId: blk.id }, "Removed a block"); }}
              onMove={(d) => { if (timer.current) clearTimeout(timer.current); commit({ kind: "block.move", slideId: page.id, blockId: blk.id, index: Math.max(0, Math.min(draft.blocks.length - 1, i + d)) }, "Moved a block"); }}
            />
          ))}
          <div className="row small">
            <span className="muted">Add:</span>
            {BLOCK_TYPES.map((bt) => (
              <button key={bt} className="small" onClick={() => { if (timer.current) clearTimeout(timer.current); commit({ kind: "block.insert", slideId: page.id, block: blankBlock(bt), index: draft.blocks.length }, `Added a ${BLOCK_NAME[bt] ?? bt} block`); }}>{BLOCK_NAME[bt] ?? bt}</button>
            ))}
          </div>
          <label className="small">
            Speaker notes
            <textarea rows={4} value={draft.notes} onChange={(e) => edit({ ...draft, notes: e.target.value })} />
          </label>
        </>
      )}
    </div>
  );
}

/** How the page shows what it says (F-152): switching redraws it under the same headline, carrying over what's written and setting aside the rest. */
function FormSwitch({ pageType, current, onChange }: { pageType: string; current: FormId; onChange: (f: FormId) => void }) {
  const forms = formsFor(pageType);
  return (
    <div className="stack" style={{ gap: 4 }}>
      <div className="form-switch" role="radiogroup" aria-label="Content of this page">
        {forms.map((f) => (
          <button key={f.id} role="radio" aria-checked={current === f.id} className={current === f.id ? "small primary" : "small"} title={f.use} onClick={() => current !== f.id && onChange(f.id)}>
            {f.name}
          </button>
        ))}
      </div>
      <span className="small muted">{(forms.find((f) => f.id === current) ?? formOf(current)).use}.</span>
    </div>
  );
}

/** Line-up buttons: what, its short name, and what it does. */
const ALIGNS: Array<[Align, string, string]> = [
  ["left", "Left", "Left edges together"],
  ["center", "Centre", "Centres in a column"],
  ["right", "Right", "Right edges together"],
  ["top", "Top", "Tops together"],
  ["middle", "Middle", "Middles in a row"],
  ["bottom", "Bottom", "Bottoms together"],
];

const MOD = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";

/** Copied blocks, kept in this browser so they paste on any page (and in another tab). */
type Clip = { blocks: Block[]; rects: Record<string, Rect> | null };
const CLIP_KEY = "orator-pages-clipboard";
function writeClip(c: Clip) {
  try {
    localStorage.setItem(CLIP_KEY, JSON.stringify(c));
  } catch {}
}
function readClip(): Clip | null {
  try {
    const c = JSON.parse(localStorage.getItem(CLIP_KEY) ?? "null");
    return c && Array.isArray(c.blocks) ? c : null;
  } catch {
    return null;
  }
}
const readClipSafe = () => (typeof window === "undefined" ? null : readClip());

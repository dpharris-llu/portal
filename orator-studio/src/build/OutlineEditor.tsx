"use client";
/**
 * The outline (F-150, F-151): sections and items, in order, with the running
 * minutes against the budget. Claude can suggest it from the talk's details;
 * it writes intents only. The author writes every assertion: an assertion
 * item shows its intent until the author writes the sentence.
 *
 * Kept separate from the Topic Library for now. The two-pane page editor
 * comes next; until then, this is the outline as a list.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Presentation, OutlineItem, OutlineSection } from "@/knowledge/types";
import type { RemovedBatch, Repo } from "@/knowledge/repo";
import { askClaudeFor, claudeAvailable, ClaudeError } from "@/ai/analysis-client";
import { OutlineSuggestion, outlinePrompt, requestFor, suggestionToDraft } from "@/ai/suggestOutline";
import { FAMILY_NAME, PAGE_TYPES, pageType, type PageFamily } from "./pageTypes";
import { halfMinutes, itemMinutes, needsWriting, ordered, totals, type Outline } from "./outline";
import { paceOf } from "./presentationTypes";
import { useTopicDrawer } from "@/components/TopicDrawer";
import { Working } from "@/components/Working";

export function OutlineEditor({ k, p }: { k: Repo; p: Presentation }) {
  const [o, setO] = useState<Outline | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [canAsk, setCanAsk] = useState(false);
  const [confirmReplace, setConfirmReplace] = useState(false);
  // An assertion's topics come from the facts linked to it (0018); shown, not edited, here.
  const [itemTopics, setItemTopics] = useState<Map<string, string[]>>(new Map());
  // Removed from the Plan, not erased (0027): the newest step offers Undo; all of them are listed below the outline.
  const [removed, setRemoved] = useState<RemovedBatch[]>([]);
  const [showRemoved, setShowRemoved] = useState(false);
  const [justRemoved, setJustRemoved] = useState<RemovedBatch | null>(null);
  const newest = useRef<string | null | undefined>(undefined);

  const load = useCallback(async () => {
    try {
      setO(await k.outlineOf(p.id));
      const r = await k.removedFromOutline(p.id).catch(() => [] as RemovedBatch[]);
      setRemoved(r);
      // Something was just removed in this visit: offer Undo for it.
      if (newest.current !== undefined && r[0] && r[0].batch !== newest.current) setJustRemoved(r[0]);
      newest.current = r[0]?.batch ?? null;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [k, p.id]);
  useEffect(() => {
    void load();
    k.topicData().then((d) => setItemTopics(d.index.byItem), () => {});
    claudeAvailable().then((t) => setCanAsk(Boolean(t)));
  }, [load]);

  const act = async (label: string, f: () => Promise<unknown>) => {
    setBusy(label);
    setError("");
    try {
      await f();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  };

  async function suggest() {
    setConfirmReplace(false);
    await act("Claude is suggesting an outline…", async () => {
      const req = requestFor(p);
      try {
        const { value } = await askClaudeFor({
          prompt: outlinePrompt(req),
          parse: (raw) => {
            const r = OutlineSuggestion.safeParse(raw);
            return r.success ? r.data : null;
          },
          route: "/api/build/outline",
          payload: req,
          key: "value",
        });
        await k.replaceOutline(p.id, suggestionToDraft(value), "claude");
        setNote(value.note);
      } catch (e) {
        throw new Error(e instanceof ClaudeError ? e.message : "Claude couldn't suggest an outline. Try again, or start a blank one.");
      }
    });
  }

  if (!o) return <section className="add-box"><p className="small muted">Loading the outline…</p></section>;
  const groups = ordered(o);
  const t = totals(o, p);
  const pace = paceOf(p);
  const unwritten = o.items.filter(needsWriting).length;
  const empty = !o.sections.length;

  return (
    <section className="add-box stack outline" style={{ gap: 12 }} aria-labelledby="outline-h">
      <div className="row" style={{ alignItems: "baseline" }}>
        <h2 id="outline-h" className="section-h" style={{ margin: 0, flex: 1 }}>Outline</h2>
        {!empty && (
          <span className={`small ${t.over ? "warn-text" : "muted"}`}>
            {halfMinutes(t.minutes)}{t.budget ? ` of ${t.budget}` : ""} minutes · {t.pages} page{t.pages === 1 ? "" : "s"}
          </span>
        )}
      </div>
      {!empty && t.budget ? (
        <div className="budget-bar" role="img" aria-label={`${halfMinutes(t.minutes)} of ${t.budget} minutes`}>
          <span style={{ width: `${Math.min(100, (t.minutes / t.budget) * 100)}%` }} className={t.over ? "over" : ""} />
        </div>
      ) : null}
      {t.over > 0 && <p className="small warn-text" style={{ margin: 0 }}>{halfMinutes(t.over)} minutes over: cut or shorten items, or allow more time.</p>}
      {unwritten > 0 && <p className="small muted" style={{ margin: 0 }}>{unwritten} assertion{unwritten === 1 ? "" : "s"} still to write in your own words.</p>}
      {note && <p className="small muted" style={{ margin: 0 }}>Claude: {note}</p>}
      {justRemoved && (
        <p className="notice row" role="status" style={{ margin: 0 }}>
          <span>{describeRemoved(justRemoved)}</span>
          <button className="small" disabled={Boolean(busy)} onClick={() => { const b = justRemoved; setJustRemoved(null); void act(b.replaced ? "Bringing it back…" : "Restoring…", () => k.restoreRemoved(p.id, b.batch)); }}>{justRemoved.replaced ? "Bring it back" : "Undo"}</button>
          <button className="small ghost" onClick={() => setJustRemoved(null)}>Close</button>
        </p>
      )}
      {busy && <Working>{busy}</Working>}
      {error && <p className="small error" role="alert">{error}</p>}

      {empty ? (
        <div className="stack" style={{ gap: 8 }}>
          <p className="small" style={{ margin: 0 }}>The outline is the shape of the talk: sections, and in each the items that become pages. Claude can suggest one from the type, purpose, audience and minutes; it writes what each item is for, and you write the assertions.</p>
          <div className="row">
            {canAsk && <button className="primary small" disabled={Boolean(busy)} onClick={suggest}>Suggest an outline</button>}
            <button className="small" disabled={Boolean(busy)} onClick={() => act("Adding…", () => k.addSection(p.id, "", false))}>Start a blank outline</button>
          </div>
        </div>
      ) : (
        <>
          <ol className="outline-sections">
            {groups.map(({ section, items }, si) => (
              <SectionBlock
                key={section.id}
                k={k}
                o={o}
                section={section}
                items={items}
                index={si}
                count={groups.length}
                minutes={t.sections[section.id] ?? 0}
                pace={pace}
                act={act}
                itemTopics={itemTopics}
              />
            ))}
          </ol>
          <div className="row">
            <Link href={`/build/p/${p.id}/edit`} className="button primary">Go to Pages →</Link>
            <button className="small" disabled={Boolean(busy)} onClick={() => act("Adding…", () => k.addSection(p.id, "New section", true))}>+ Add a section</button>
            <span className="spacer" />
            {canAsk &&
              (confirmReplace ? (
                <span className="discard-ask">
                  <span className="small">Replace this outline with a new suggestion? This one is kept under Removed, and can be brought back.</span>
                  <button className="small danger" onClick={suggest}>Replace</button>
                  <button className="small ghost" onClick={() => setConfirmReplace(false)}>Cancel</button>
                </span>
              ) : (
                <button className="small ghost" disabled={Boolean(busy)} onClick={() => setConfirmReplace(true)}>Suggest again</button>
              ))}
          </div>
        </>
      )}
      {removed.length > 0 && (
        <div className="stack" style={{ gap: 6 }}>
          <button className="small ghost" style={{ alignSelf: "flex-start" }} aria-expanded={showRemoved} onClick={() => setShowRemoved(!showRemoved)}>
            Removed from the Plan ({removed.length})
          </button>
          {showRemoved && (
            <ul className="list-card" style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {removed.map((r) => (
                <li key={r.batch} className="list-row" style={{ alignItems: "center" }}>
                  <span className="stack" style={{ gap: 2, flex: "1 1 300px", minWidth: 0 }}>
                    <span className="small">{describeRemoved(r)}</span>
                    <span className="small muted">{r.at ? new Date(r.at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : ""}</span>
                  </span>
                  <button className="small" disabled={Boolean(busy)} onClick={() => act(r.replaced ? "Bringing it back…" : "Restoring…", () => k.restoreRemoved(p.id, r.batch))}>{r.replaced ? "Bring it back" : "Restore"}</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

type Act = (label: string, f: () => Promise<unknown>) => Promise<void>;

function SectionBlock({ k, o, section, items, index, count, minutes, pace, act, itemTopics }: { k: Repo; o: Outline; section: OutlineSection; items: OutlineItem[]; index: number; count: number; minutes: number; pace: number; act: Act; itemTopics: Map<string, string[]> }) {
  const [title, setTitle] = useState(section.title);
  const [confirming, setConfirming] = useState(false);
  // Sections fold like an accordion, open to begin with (product owner).
  const [open, setOpen] = useState(true);
  useEffect(() => setTitle(section.title), [section.title]);
  return (
    <li className="outline-section">
      <div className="row outline-section-head">
        <button type="button" className="small ghost fold" aria-expanded={open} aria-label={open ? `Fold the section ${section.title || "untitled"}` : `Unfold the section ${section.title || "untitled"}`} onClick={() => setOpen(!open)}>
          <span className={`chev${open ? " open" : ""}`} aria-hidden="true">▸</span>
        </button>
        <input className="outline-title" aria-label="Section title" placeholder="Section title" value={title} onChange={(e) => setTitle(e.target.value)} onBlur={() => title !== section.title && act("Saving…", () => k.updateSection(section.id, { title: title.trim() }))} />
        <span className="small muted">{halfMinutes(minutes)} min{!open ? ` · ${items.length} item${items.length === 1 ? "" : "s"}` : ""}</span>
        <label className="inline small" title="Open the section with its own page (a divider)">
          <input type="checkbox" checked={section.section_page} onChange={(e) => act("Saving…", () => k.updateSection(section.id, { section_page: e.target.checked }))} /> Section page
        </label>
        <button className="small ghost" aria-label="Move section up" disabled={index === 0} onClick={() => act("Moving…", () => k.moveSection(o, section.id, -1))}>↑</button>
        <button className="small ghost" aria-label="Move section down" disabled={index === count - 1} onClick={() => act("Moving…", () => k.moveSection(o, section.id, 1))}>↓</button>
        {confirming ? (
          <span className="discard-ask">
            <span className="small">Remove the section and its {items.length} item{items.length === 1 ? "" : "s"}? They can be brought back from Removed, with their evidence.</span>
            <button className="small danger" onClick={() => act("Removing…", () => k.removeSection(section.id))}>Remove</button>
            <button className="small ghost" onClick={() => setConfirming(false)}>Cancel</button>
          </span>
        ) : (
          <button className="small ghost" onClick={() => (items.length ? setConfirming(true) : act("Removing…", () => k.removeSection(section.id)))}>Remove</button>
        )}
      </div>
      {open && <>
      <ol className="outline-items">
        {items.map((item, ii) => (
          <ItemRow key={item.id} k={k} o={o} item={item} first={index === 0 && ii === 0} last={index === count - 1 && ii === items.length - 1} pace={pace} act={act} topics={itemTopics.get(item.id) ?? []} />
        ))}
      </ol>
      <button className="small ghost" onClick={() => act("Adding…", () => k.addItem(section, { page_type: "assertion" }))}>+ Add an item</button>
      </>}
    </li>
  );
}

function ItemRow({ k, o, item, first, last, pace, act, topics }: { k: Repo; o: Outline; item: OutlineItem; first: boolean; last: boolean; pace: number; act: Act; topics: string[] }) {
  const drawer = useTopicDrawer();
  const [label, setLabel] = useState(item.label);
  const [mins, setMins] = useState(item.minutes ? String(item.minutes) : "");
  useEffect(() => setLabel(item.label), [item.label]);
  useEffect(() => setMins(item.minutes ? String(item.minutes) : ""), [item.minutes]);
  const type = pageType(item.page_type);
  const isAssertion = item.page_type === "assertion";
  const saveLabel = () => label !== item.label && act("Saving…", () => k.updateItem(item.id, { label: label.trim() }));
  const families: PageFamily[] = ["assertion", "framing", "engagement"];
  return (
    <li className={`outline-item${needsWriting(item) ? " to-write" : ""}`}>
      <select aria-label="Page type" value={item.page_type} onChange={(e) => act("Saving…", () => k.updateItem(item.id, { page_type: e.target.value }))}>
        {families.map((f) => (
          <optgroup key={f} label={FAMILY_NAME[f]}>
            {PAGE_TYPES.filter((t) => t.family === f).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </optgroup>
        ))}
      </select>
      <span className="outline-words">
        {isAssertion && !label && item.intent && <span className="small outline-intent">{item.intent}</span>}
        {isAssertion ? (
          <textarea
            rows={1}
            aria-label="Your assertion"
            placeholder="Write your assertion in your own words"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onBlur={saveLabel}
          />
        ) : (
          <input aria-label={`${type.name} label`} placeholder={item.intent || type.does} value={label} onChange={(e) => setLabel(e.target.value)} onBlur={saveLabel} />
        )}
        {item.intent && label && <span className="small muted">{item.suggested_by === "claude" ? "Suggested: " : ""}{item.intent}</span>}
        <span className="item-links">
          <Link href={`/build/p/${item.presentation_id}/edit?item=${item.id}`} className="small">Open its page →</Link>
          {isAssertion && <Link href={`/build/p/${item.presentation_id}/edit?item=${item.id}&find=1`} className="small">Find evidence</Link>}
        </span>
        {topics.length > 0 && (
          <span className="source-topics" aria-label="Topics, from its facts">
            {topics.map((t) => (
              <button key={t} type="button" className="mini-topic" title="From the facts linked to it. See everything with this topic" onClick={() => drawer.open(t)}>{t}</button>
            ))}
          </span>
        )}
      </span>
      <input className="outline-mins" type="number" min={0.25} max={60} step={0.25} aria-label="Minutes" title="Minutes" placeholder={String(itemMinutes({ minutes: null }, pace))} value={mins} onChange={(e) => setMins(e.target.value)} onBlur={() => {
        const v = mins.trim() ? Math.max(0.25, Math.min(60, Number(mins))) : null;
        if (v !== (item.minutes === null ? null : Number(item.minutes))) void act("Saving…", () => k.updateItem(item.id, { minutes: v }));
      }} />
      <span className="row" style={{ gap: 0, flexWrap: "nowrap" }}>
        <button className="small ghost" aria-label="Move up" disabled={first} onClick={() => act("Moving…", () => k.moveItem(o, item.id, -1))}>↑</button>
        <button className="small ghost" aria-label="Move down" disabled={last} onClick={() => act("Moving…", () => k.moveItem(o, item.id, 1))}>↓</button>
        <button className="small ghost" aria-label="Remove item" onClick={() => act("Removing…", () => k.removeItem(item.id))}>✕</button>
      </span>
    </li>
  );
}

/** What one step removed, in a line: an outline set aside for a suggestion, a section with its items, or one item. */
function describeRemoved(r: RemovedBatch): string {
  const n = r.items.length;
  if (r.replaced) return `Your outline before it was replaced (${r.sections.length} section${r.sections.length === 1 ? "" : "s"}, ${n} item${n === 1 ? "" : "s"}) was kept.`;
  if (r.sections.length) return `Removed the section "${r.sections[0].title || "Untitled"}"${n ? ` and its ${n} item${n === 1 ? "" : "s"}` : ""}.`;
  const label = r.items[0]?.label || r.items[0]?.intent || "an item";
  return n === 1 ? `Removed "${label}".` : `Removed ${n} items.`;
}

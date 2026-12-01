/**
 * The knowledge model's operations, in the model's own terms: keep a source
 * and its facts, create a topic, observe, assert, link a fact, build a
 * presentation from topics and assertions. Screens call these; the backend
 * decides where the rows live.
 */
import type { Backend } from "./backend";
import { moveItem as planItemMove, moveSection as planSectionMove, type Outline } from "@/build/outline";
import { cleanTopic, topicIndex, topicKey, withTopic, withoutTopic } from "./topicLabels";
import { shelfOf, type Shelf } from "./types";
import type { Assertion, AssertionFact, DataConnection, Fact, Id, IngestItem, IngestJob, LibraryItem, LinkRole, PresentationMaterial, OutlineItem, OutlineItemFact, OutlineSection, ToExplore, Observation, Presentation, PresentationAssertion, PresentationTopic, ReviewFlag, Source, Topic, TopicSource } from "./types";

export type NewFact = Pick<Fact, "text"> & Partial<Pick<Fact, "kind" | "quote" | "page" | "checked">>;
export type NewSource = Pick<Source, "kind" | "title"> & Partial<Omit<Source, "id" | "owner_id" | "created_at" | "updated_at" | "status" | "discard_reason">>;

/** What the author sets about a presentation (F-148). */
export type PresentationDetails = Pick<Presentation, "title" | "kind" | "purpose" | "audience" | "minutes" | "event" | "presented_on" | "pace">;

/** A suggested or copied outline, before it is saved. */
export type OutlineDraft = { sections: Array<{ title: string; section_page: boolean; items: Array<Pick<OutlineItem, "page_type" | "intent"> & Partial<Pick<OutlineItem, "label" | "minutes">>> }> };

export type TopicView = {
  topic: Topic;
  links: TopicSource[];
  sources: Source[];
  facts: Fact[];
  observations: Observation[];
  assertions: Assertion[];
  assertionFacts: AssertionFact[];
  flags: ReviewFlag[];
};

export type PresentationView = {
  presentation: Presentation;
  topics: Topic[];
  /** Chosen assertions per topic, in order. */
  chosen: Record<Id, Assertion[]>;
  /** Every assertion of the chosen topics, to choose from. */
  available: Record<Id, Assertion[]>;
  assertionFacts: AssertionFact[];
  facts: Fact[];
  sources: Source[];
  flags: ReviewFlag[];
};

const byMap = <T extends { id: Id }>(rows: T[]) => new Map(rows.map((r) => [r.id, r]));

/** A private, unguessable token for a material's lasting link (144 random bits, URL-safe). */
export function newShareToken(): string {
  const bytes = new Uint8Array(18);
  globalThis.crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** What one step removed from the Plan (0027): a removal, or a whole outline replaced by a suggestion. */
export type RemovedBatch = { batch: string; at: string; replaced: boolean; sections: OutlineSection[]; items: OutlineItem[] };
const newBatch = () => `removed:${globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : Math.random().toString(36).slice(2)}`;

export function repo(db: Backend) {
  /** Mark sections and items removed together, as one step. */
  const setAside = async (presentationId: Id, sections: OutlineSection[], items: OutlineItem[], batch: string) => {
    const at = new Date().toISOString();
    for (const i of items) await db.update("outline_items", { id: i.id }, { removed_at: at, removed_batch: batch });
    for (const s of sections) await db.update("outline_sections", { id: s.id }, { removed_at: at, removed_batch: batch });
    void presentationId;
  };
  /** A presentation leaving the everyday shelf stops sharing its materials (the lasting links stop working). */
  const stopSharing = async (presentationId: Id) => {
    const shared = (await db.select("presentation_materials", { presentation_id: presentationId })).filter((m) => m.shared);
    for (const m of shared) await db.update("presentation_materials", { presentation_id: presentationId, item_id: m.item_id }, { shared: false, share_token: null });
  };
  const one = async <T>(p: Promise<T[]>): Promise<T> => {
    const [row] = await p;
    if (!row) throw new Error("Not found, or not yours to change.");
    return row;
  };

  const api = {
    db,
    userId: () => db.userId(),

    // ---------- Body of Knowledge (Discover) ----------
    listSources: (status: Source["status"] | "all" = "active") => db.select("sources", status === "all" ? {} : { status }).then((r) => r.sort((a, b) => b.updated_at.localeCompare(a.updated_at))),
    factsOf: (sourceIds: Id[]) => db.select("facts", { source_id: sourceIds }),

    /** Keep a source and the facts taken from it, in one step. */
    async keepSource(source: NewSource, facts: NewFact[] = []): Promise<{ source: Source; facts: Fact[] }> {
      const s = await one(db.insert("sources", [{ short: source.title, citation: source.title, ...source }]));
      const f = await db.insert("facts", facts.map((x) => ({ ...x, source_id: s.id })));
      return { source: s, facts: f };
    },
    addFacts: (sourceId: Id, facts: NewFact[]) => db.insert("facts", facts.map((x) => ({ ...x, source_id: sourceId }))),
    updateSource: (id: Id, patch: Partial<Source>) => one(db.update("sources", { id }, patch)),

    // ---------- Topics (0017): labels on sources and assertions ----------
    /** Everything the topics are worked out from: your sources and facts, and the outline items and links you can see. */
    async topicData() {
      const [sources, items, links, presentations] = await Promise.all([
        db.select("sources", { status: "active" }),
        db.select("outline_items").then((r) => r.filter((i) => !i.removed_at)),
        db.select("outline_item_facts"),
        db.select("presentations"),
      ]);
      const facts = await db.select("facts", { source_id: sources.map((x) => x.id) });
      return { sources, facts, items, links, presentations, index: topicIndex({ sources, facts, items, links }) };
    },
    /** Rename a topic everywhere you can change it; renaming to a topic in use merges the two. Returns how many things changed. */
    async renameTopic(from: string, to: string) {
      const name = cleanTopic(to);
      if (!name) throw new Error("Give the topic a name.");
      const key = topicKey(from);
      const swap = (list: string[]) => withTopic(list.filter((t) => topicKey(t) !== key), name, list);
      const me = await db.userId();
      const [sources, facts] = await Promise.all([db.select("sources", { owner_id: me }), db.select("facts", { owner_id: me })]);
      let n = 0;
      for (const s of sources) if ((s.topics ?? []).some((t) => topicKey(t) === key)) { await db.update("sources", { id: s.id }, { topics: swap(s.topics) }); n++; }
      for (const f of facts) if ((f.topics ?? []).some((t) => topicKey(t) === key)) { await db.update("facts", { id: f.id }, { topics: swap(f.topics) }); n++; }
      return n;
    },
    /** Take a topic off every source and fact you can change. */
    async removeTopic(name: string) {
      const key = topicKey(name);
      const me = await db.userId();
      const [sources, facts] = await Promise.all([db.select("sources", { owner_id: me }), db.select("facts", { owner_id: me })]);
      for (const s of sources) if ((s.topics ?? []).some((t) => topicKey(t) === key)) await db.update("sources", { id: s.id }, { topics: withoutTopic(s.topics, name) });
      for (const f of facts) if ((f.topics ?? []).some((t) => topicKey(t) === key)) await db.update("facts", { id: f.id }, { topics: withoutTopic(f.topics, name) });
    },
    discardSource: (id: Id, reason: string) => one(db.update("sources", { id }, { status: "discarded", discard_reason: reason })),
    restoreSource: (id: Id) => one(db.update("sources", { id }, { status: "active", discard_reason: null })),
    updateFact: (id: Id, patch: Partial<Fact>) => one(db.update("facts", { id }, patch)),
    discardFact: (id: Id, reason: string) => one(db.update("facts", { id }, { status: "discarded", discard_reason: reason })),
    restoreFact: (id: Id) => one(db.update("facts", { id }, { status: "active", discard_reason: null })),

    /** Take someone's public source into your own Body of Knowledge: a disconnected copy of it and its facts (F-139). */
    async copySource(id: Id): Promise<{ source: Source; facts: Fact[] }> {
      const src = await one(db.select("sources", { id }));
      const facts = (await db.select("facts", { source_id: id, status: "active" })).map(({ text, kind, quote, page, checked }) => ({ text, kind, quote, page, checked }));
      const { id: _id, owner_id: _o, created_at: _c, updated_at: _u, is_public: _p, status: _s, discard_reason: _d, ...rest } = src;
      return api.keepSource({ ...rest, origin: "copied", copied_from: src.id }, facts);
    },

    // ---------- Topic Library (Curate) ----------
    listTopics: () => db.select("topics").then((r) => r.sort((a, b) => b.updated_at.localeCompare(a.updated_at))),
    createTopic: (t: Pick<Topic, "name"> & Partial<Pick<Topic, "description" | "keywords">>) => one(db.insert("topics", [t])),
    updateTopic: (id: Id, patch: Partial<Pick<Topic, "name" | "description" | "keywords">>) => one(db.update("topics", { id }, patch)),
    deleteTopic: (id: Id) => db.remove("topics", { id }),
    relateTopics: (a: Id, b: Id) => db.insert("topic_relations", [{ topic_id: a, related_id: b }]),

    async topicView(id: Id): Promise<TopicView> {
      const topic = await one(db.select("topics", { id }));
      const [links, observations, assertions] = await Promise.all([db.select("topic_sources", { topic_id: id }), db.select("observations", { topic_id: id }), db.select("assertions", { topic_id: id })]);
      const assertionFacts = await db.select("assertion_facts", { assertion_id: assertions.map((a) => a.id) });
      const sourceIds = [...new Set(links.map((l) => l.source_id))];
      const [sources, facts, flags] = await Promise.all([db.select("sources", { id: sourceIds }), db.select("facts", { source_id: sourceIds }), db.select("review_flags", { object_type: "assertion", object_id: assertions.map((a) => a.id), resolved_at: null })]);
      return {
        topic,
        links,
        sources,
        facts,
        observations: observations.sort((a, b) => b.created_at.localeCompare(a.created_at)),
        assertions: assertions.sort((a, b) => a.created_at.localeCompare(b.created_at)),
        assertionFacts,
        flags,
      };
    },

    async linkSource(topicId: Id, sourceId: Id, note = "", by: TopicSource["linked_by"] = "author") {
      const existing = await db.select("topic_sources", { topic_id: topicId, source_id: sourceId });
      return existing[0] ?? one(db.insert("topic_sources", [{ topic_id: topicId, source_id: sourceId, note, linked_by: by }]));
    },
    setSourceNote: (topicId: Id, sourceId: Id, note: string) => one(db.update("topic_sources", { topic_id: topicId, source_id: sourceId }, { note })),
    unlinkSource: (topicId: Id, sourceId: Id) => db.remove("topic_sources", { topic_id: topicId, source_id: sourceId }),

    addObservation: (o: Pick<Observation, "topic_id" | "made_by" | "text"> & Partial<Pick<Observation, "general_knowledge" | "fact_ids" | "question" | "problems">>) => one(db.insert("observations", [o])),
    deleteObservation: (id: Id) => db.remove("observations", { id }),

    /** A person's assertion, in their own words, with the facts it rests on (F-133). */
    async assert(a: Pick<Assertion, "topic_id" | "text"> & Partial<Pick<Assertion, "origin" | "observation_id" | "own_fact_id" | "builds_on">>, links: { fact_id: Id; role: LinkRole }[] = []) {
      const text = a.text.trim();
      if (!text) throw new Error("Write the assertion in your own words.");
      const row = await one(db.insert("assertions", [{ ...a, text }]));
      if (links.length) await db.insert("assertion_facts", links.map((l) => ({ ...l, assertion_id: row.id })));
      return row;
    },
    reviseAssertion: (id: Id, patch: Partial<Pick<Assertion, "text" | "still_held">>) => one(db.update("assertions", { id }, patch)),
    deleteAssertion: (id: Id) => db.remove("assertions", { id }),
    linkFact: (assertionId: Id, factId: Id, role: LinkRole = "supports") => db.insert("assertion_facts", [{ assertion_id: assertionId, fact_id: factId, role }]),
    setLinkRole: (assertionId: Id, factId: Id, role: LinkRole) => one(db.update("assertion_facts", { assertion_id: assertionId, fact_id: factId }, { role })),
    unlinkFact: (assertionId: Id, factId: Id) => db.remove("assertion_facts", { assertion_id: assertionId, fact_id: factId }),

    // ---------- Presentations (Build) ----------
    /** Presentations on a shelf (0026): the everyday list leaves archived and deleted ones out. */
    listPresentations: (shelf: Shelf = "active") => db.select("presentations").then((r) => r.filter((p) => shelfOf(p) === shelf).sort((a, b) => b.updated_at.localeCompare(a.updated_at))),
    createPresentation: (p: Partial<PresentationDetails>) => one(db.insert("presentations", [p])),
    updatePresentation: (id: Id, patch: Partial<PresentationDetails>) => one(db.update("presentations", { id }, { ...patch, updated_at: new Date().toISOString() })),
    /** Archive (or bring back): out of sight, kept whole. Its shared materials stop being shared. */
    async archivePresentation(id: Id, archived = true) {
      if (archived) await stopSharing(id);
      return one(db.update("presentations", { id }, { archived_at: archived ? new Date().toISOString() : null }));
    },
    /** Move to Trash (never erased by the app): the outline, pages and links stay with it. Its shared materials stop being shared. */
    async deletePresentation(id: Id) {
      await stopSharing(id);
      return one(db.update("presentations", { id }, { deleted_at: new Date().toISOString() }));
    },
    /** Bring back from Trash, to the shelf it was on (archived stays archived). */
    restorePresentation: (id: Id) => one(db.update("presentations", { id }, { deleted_at: null })),

    /** The presentation's series of topics, in this order. Assertions of a topic that leaves go with it. */
    async setTopics(presentationId: Id, topicIds: Id[]) {
      const current = await db.select("presentation_topics", { presentation_id: presentationId });
      const gone = current.filter((c) => !topicIds.includes(c.topic_id)).map((c) => c.topic_id);
      if (gone.length) {
        await db.remove("presentation_topics", { presentation_id: presentationId, topic_id: gone });
        await db.remove("presentation_assertions", { presentation_id: presentationId, topic_id: gone });
      }
      for (const [i, topic_id] of topicIds.entries()) {
        if (current.some((c) => c.topic_id === topic_id)) await db.update("presentation_topics", { presentation_id: presentationId, topic_id }, { position: i });
        else await db.insert("presentation_topics", [{ presentation_id: presentationId, topic_id, position: i }]);
      }
    },

    /** The assertions chosen from one topic, in this order. */
    async setAssertions(presentationId: Id, topicId: Id, assertionIds: Id[]) {
      await db.remove("presentation_assertions", { presentation_id: presentationId, topic_id: topicId });
      await db.insert("presentation_assertions", assertionIds.map((assertion_id, position) => ({ presentation_id: presentationId, topic_id: topicId, assertion_id, position })));
    },

    async presentationView(id: Id): Promise<PresentationView> {
      const presentation = await one(db.select("presentations", { id }));
      const [pt, pa, flags] = await Promise.all([db.select("presentation_topics", { presentation_id: id }), db.select("presentation_assertions", { presentation_id: id }), db.select("review_flags", { object_type: "presentation", object_id: id, resolved_at: null })]);
      const order = (rows: (PresentationTopic | PresentationAssertion)[]) => [...rows].sort((a, b) => a.position - b.position);
      const topicIds = order(pt).map((x) => (x as PresentationTopic).topic_id);
      const [topicsRaw, allAssertions] = await Promise.all([db.select("topics", { id: topicIds }), db.select("assertions", { topic_id: topicIds })]);
      const topics = topicIds.map((t) => topicsRaw.find((x) => x.id === t)).filter((t): t is Topic => Boolean(t));
      const aById = byMap(allAssertions);
      const chosen: Record<Id, Assertion[]> = {};
      const available: Record<Id, Assertion[]> = {};
      for (const t of topics) {
        chosen[t.id] = order(pa.filter((x) => x.topic_id === t.id)).map((x) => aById.get((x as PresentationAssertion).assertion_id)).filter((a): a is Assertion => Boolean(a));
        available[t.id] = allAssertions.filter((a) => a.topic_id === t.id).sort((a, b) => a.created_at.localeCompare(b.created_at));
      }
      const assertionFacts = await db.select("assertion_facts", { assertion_id: allAssertions.map((a) => a.id) });
      const facts = await db.select("facts", { id: [...new Set(assertionFacts.map((l) => l.fact_id))] });
      const sources = await db.select("sources", { id: [...new Set(facts.map((f) => f.source_id))] });
      return { presentation, topics, chosen, available, assertionFacts, facts, sources, flags };
    },

    // ---------- Review flags ----------
    openFlags: (objectType: ReviewFlag["object_type"], ids: Id[]) => db.select("review_flags", { object_type: objectType, object_id: ids, resolved_at: null }),
    resolveFlag: (id: Id) => one(db.update("review_flags", { id }, { resolved_at: new Date().toISOString() })),

    // ---------- Search record ----------
    recordSearch: (record: unknown, topicId: Id | null = null) => one(db.insert("search_runs", [{ record, topic_id: topicId }])),

    // ---------- The outline (F-150, F-151) ----------
    /** The Plan as it stands: removed sections and items (0027) are left out. */
    async outlineOf(presentationId: Id): Promise<Outline> {
      const [sections, items] = await Promise.all([db.select("outline_sections", { presentation_id: presentationId }), db.select("outline_items", { presentation_id: presentationId })]);
      const live = new Set(sections.filter((s) => !s.removed_at).map((s) => s.id));
      return { sections: sections.filter((s) => !s.removed_at), items: items.filter((i) => !i.removed_at && live.has(i.section_id)) };
    },
    /** What was removed from the Plan, grouped by the step that removed it, newest first. */
    async removedFromOutline(presentationId: Id): Promise<RemovedBatch[]> {
      const [sections, items] = await Promise.all([db.select("outline_sections", { presentation_id: presentationId }), db.select("outline_items", { presentation_id: presentationId })]);
      const batches = new Map<string, RemovedBatch>();
      const of = (r: { removed_batch?: string | null; removed_at?: string | null }) => {
        const id = r.removed_batch ?? `at:${r.removed_at}`;
        if (!batches.has(id)) batches.set(id, { batch: id, at: r.removed_at ?? "", replaced: id.startsWith("replaced:"), sections: [], items: [] });
        return batches.get(id)!;
      };
      for (const s of sections) if (s.removed_at) of(s).sections.push(s);
      for (const i of items) if (i.removed_at) of(i).items.push(i);
      return [...batches.values()].sort((a, b) => b.at.localeCompare(a.at));
    },
    /**
     * Bring back what one step removed, with its evidence links (they were kept).
     * An item whose section was removed brings its section back too. A replaced
     * outline comes back in place of the outline now there, which is kept in turn.
     */
    async restoreRemoved(presentationId: Id, batch: string) {
      const [sections, items] = await Promise.all([db.select("outline_sections", { presentation_id: presentationId }), db.select("outline_items", { presentation_id: presentationId })]);
      const inBatch = (r: { removed_batch?: string | null; removed_at?: string | null }) => r.removed_at && (r.removed_batch ?? `at:${r.removed_at}`) === batch;
      if (batch.startsWith("replaced:")) await setAside(presentationId, sections.filter((s) => !s.removed_at), items.filter((i) => !i.removed_at), `replaced:${new Date().toISOString()}`);
      const back = { removed_at: null, removed_batch: null };
      for (const s of sections.filter(inBatch)) await db.update("outline_sections", { id: s.id }, back);
      for (const i of items.filter(inBatch)) {
        await db.update("outline_items", { id: i.id }, back);
        const sec = sections.find((s) => s.id === i.section_id);
        if (sec?.removed_at && !inBatch(sec)) await db.update("outline_sections", { id: sec.id }, back);
      }
    },
    async addSection(presentationId: Id, title = "", sectionPage = true) {
      const have = await db.select("outline_sections", { presentation_id: presentationId });
      return one(db.insert("outline_sections", [{ presentation_id: presentationId, title, section_page: sectionPage, position: have.reduce((n, s) => Math.max(n, s.position + 1), 0) }]));
    },
    updateSection: (id: Id, patch: Partial<Pick<OutlineSection, "title" | "section_page">>) => one(db.update("outline_sections", { id }, patch)),
    /** Remove a section and its items from the Plan: marked removed (0027), with their links kept, so it can come back. */
    async removeSection(id: Id) {
      const batch = newBatch();
      const at = new Date().toISOString();
      for (const i of (await db.select("outline_items", { section_id: id })).filter((x) => !x.removed_at)) await db.update("outline_items", { id: i.id }, { removed_at: at, removed_batch: batch });
      await db.update("outline_sections", { id }, { removed_at: at, removed_batch: batch });
      return batch;
    },
    async addItem(section: Pick<OutlineSection, "id" | "presentation_id">, item: Partial<Pick<OutlineItem, "page_type" | "label" | "intent" | "minutes" | "suggested_by">>) {
      const have = await db.select("outline_items", { section_id: section.id });
      return one(db.insert("outline_items", [{ page_type: "key_points", ...item, presentation_id: section.presentation_id, section_id: section.id, position: have.reduce((n, i) => Math.max(n, i.position + 1), 0) }]));
    },
    updateItem: (id: Id, patch: Partial<Pick<OutlineItem, "page_type" | "label" | "intent" | "minutes" | "topics">>) => one(db.update("outline_items", { id }, { ...patch, updated_at: new Date().toISOString() })),
    /** Remove an item from the Plan: marked removed (0027), with its links kept, so it can come back. */
    async removeItem(id: Id) {
      const batch = newBatch();
      await db.update("outline_items", { id }, { removed_at: new Date().toISOString(), removed_batch: batch });
      return batch;
    },
    /** Put back a removed item (undo): unmarked if it was kept, or re-created as it was, with its evidence links. */
    async restoreItem(row: OutlineItem, links: OutlineItemFact[]) {
      const [kept] = await db.select("outline_items", { id: row.id });
      if (kept) return void (await db.update("outline_items", { id: row.id }, { removed_at: null, removed_batch: null }));
      await db.insert("outline_items", [{ ...row, removed_at: null, removed_batch: null }]);
      if (links.length) await db.insert("outline_item_facts", links);
    },
    /** Put back a removed section with its items (undo): unmarked if kept, or re-created with their links. */
    async restoreSection(row: OutlineSection, items: OutlineItem[], links: OutlineItemFact[]) {
      const [kept] = await db.select("outline_sections", { id: row.id });
      if (kept) {
        await db.update("outline_sections", { id: row.id }, { removed_at: null, removed_batch: null });
        for (const i of items) await db.update("outline_items", { id: i.id }, { removed_at: null, removed_batch: null });
        return;
      }
      await db.insert("outline_sections", [{ ...row, removed_at: null, removed_batch: null }]);
      if (items.length) await db.insert("outline_items", items.map((i) => ({ ...i, removed_at: null, removed_batch: null })));
      if (links.length) await db.insert("outline_item_facts", links);
    },
    async moveItem(o: Outline, itemId: Id, dir: -1 | 1) {
      const plan = planItemMove(o, itemId, dir);
      const before = new Map(o.items.map((i) => [i.id, i]));
      for (const p of plan) {
        const was = before.get(p.id);
        if (!was || was.position !== p.position || was.section_id !== p.section_id) await db.update("outline_items", { id: p.id }, { section_id: p.section_id, position: p.position });
      }
      return plan.length > 0;
    },
    async moveSection(o: Outline, sectionId: Id, dir: -1 | 1) {
      const plan = planSectionMove(o, sectionId, dir);
      const before = new Map(o.sections.map((s) => [s.id, s.position]));
      for (const p of plan) if (before.get(p.id) !== p.position) await db.update("outline_sections", { id: p.id }, { position: p.position });
      return plan.length > 0;
    },
    /** Replace the whole outline, with a suggestion or a copy. */
    /** The outline it replaces is kept, removed (0027), so it can be brought back; returns that step's id, or null if there was none. */
    async replaceOutline(presentationId: Id, draft: OutlineDraft, suggestedBy: OutlineItem["suggested_by"] = "author"): Promise<string | null> {
      const [old, oldItems] = await Promise.all([db.select("outline_sections", { presentation_id: presentationId }), db.select("outline_items", { presentation_id: presentationId })]);
      const live = old.filter((s) => !s.removed_at);
      const liveItems = oldItems.filter((i) => !i.removed_at);
      const batch = live.length || liveItems.length ? `replaced:${new Date().toISOString()}` : null;
      if (batch) await setAside(presentationId, live, liveItems, batch);
      if (!draft.sections.length) return batch;
      const sections = await db.insert("outline_sections", draft.sections.map((s, position) => ({ presentation_id: presentationId, title: s.title, section_page: s.section_page, position })));
      const items = draft.sections.flatMap((s, si) => s.items.map((i, position) => ({ presentation_id: presentationId, section_id: sections.find((x) => x.position === si)!.id, position, page_type: i.page_type, intent: i.intent, label: i.label ?? "", minutes: i.minutes ?? null, suggested_by: suggestedBy })));
      if (items.length) await db.insert("outline_items", items);
      return batch;
    },

    // ---------- Live data (0016): administrators set these up; the database refuses anyone else ----------
    listDataConnections: () => db.select("data_connections").then((r) => r.sort((a, b) => a.name.localeCompare(b.name))),
    saveDataConnection: (c: Pick<DataConnection, "name" | "url" | "refresh_minutes" | "mapping"> & { id?: Id; note?: string }) =>
      c.id ? one(db.update("data_connections", { id: c.id }, { name: c.name, url: c.url, refresh_minutes: c.refresh_minutes, mapping: c.mapping, note: c.note ?? "", updated_at: new Date().toISOString() })) : one(db.insert("data_connections", [{ name: c.name, url: c.url, refresh_minutes: c.refresh_minutes, mapping: c.mapping, note: c.note ?? "" }])),
    removeDataConnection: (id: Id) => db.remove("data_connections", { id }),
    listDataHosts: () => db.select("data_hosts").then((r) => r.sort((a, b) => a.host.localeCompare(b.host))),
    approveDataHost: (host: string) => db.insert("data_hosts", [{ host: host.trim().toLowerCase() }]),
    removeDataHost: (host: string) => db.remove("data_hosts", { host }),

    // ---------- The Library (0013) ----------
    /** Your items and the LLU library's, newest first. */
    listLibrary: (shelf: Shelf = "active") => db.select("library_items").then((r) => r.filter((i) => shelfOf(i) === shelf).sort((a, b) => b.updated_at.localeCompare(a.updated_at))),
    addLibraryItem: (item: Pick<LibraryItem, "kind" | "title"> & Partial<Omit<LibraryItem, "id" | "owner_id" | "created_at" | "updated_at">>) => one(db.insert("library_items", [item])),
    updateLibraryItem: (id: Id, patch: Partial<Pick<LibraryItem, "title" | "tags" | "alt" | "credit" | "role" | "source_id" | "url" | "kind">>) => one(db.update("library_items", { id }, { ...patch, updated_at: new Date().toISOString() })),
    /** Archive (or bring back) a Library item. Pages that use it still show it. */
    archiveLibraryItem: (id: Id, archived = true) => one(db.update("library_items", { id }, { archived_at: archived ? new Date().toISOString() : null })),
    /** Move to Trash. The file is kept (pages that use it still show it), so it can come back. */
    deleteLibraryItem: (id: Id) => one(db.update("library_items", { id }, { deleted_at: new Date().toISOString() })),
    restoreLibraryItem: (id: Id) => one(db.update("library_items", { id }, { deleted_at: null })),

    // ---------- Ask AI chats (0023, 0026) ----------
    listChats: (shelf: Shelf = "active") => db.select("chats").then((r) => r.filter((c) => shelfOf(c) === shelf).sort((a, b) => b.updated_at.localeCompare(a.updated_at))),
    archiveChat: (id: Id, archived = true) => one(db.update("chats", { id }, { archived_at: archived ? new Date().toISOString() : null })),
    deleteChat: (id: Id) => one(db.update("chats", { id }, { deleted_at: new Date().toISOString() })),
    restoreChat: (id: Id) => one(db.update("chats", { id }, { deleted_at: null })),

    /** A presentation's materials, in order, with their Library items (F-161). */
    async materialsOf(presentationId: Id): Promise<Array<{ material: PresentationMaterial; item: LibraryItem }>> {
      const rows = (await db.select("presentation_materials", { presentation_id: presentationId })).sort((a, b) => a.position - b.position);
      const items = rows.length ? await db.select("library_items", { id: rows.map((r) => r.item_id) }) : [];
      const byId = new Map(items.map((i) => [i.id, i]));
      // An item in Trash isn't offered as material.
      return rows.flatMap((material) => (byId.has(material.item_id) && !byId.get(material.item_id)!.deleted_at ? [{ material, item: byId.get(material.item_id)! }] : []));
    },
    async attachMaterial(presentationId: Id, itemId: Id, shared = false) {
      const have = await db.select("presentation_materials", { presentation_id: presentationId });
      const same = have.find((m) => m.item_id === itemId);
      if (same) return same;
      return one(db.insert("presentation_materials", [{ presentation_id: presentationId, item_id: itemId, shared, position: have.reduce((n, m) => Math.max(n, m.position + 1), 0) }]));
    },
    detachMaterial: (presentationId: Id, itemId: Id) => db.remove("presentation_materials", { presentation_id: presentationId, item_id: itemId }),
    /** Share or stop sharing: sharing issues a new private token for the lasting link; stopping clears it, so old copies stop working. */
    setMaterialShared: (presentationId: Id, itemId: Id, shared: boolean) =>
      one(db.update("presentation_materials", { presentation_id: presentationId, item_id: itemId }, { shared, share_token: shared ? newShareToken() : null })),

    // ---------- Evidence for the outline (0012) ----------
    /** The facts linked to a presentation's outline items, with their sources. */
    async outlineEvidence(presentationId: Id): Promise<{ links: OutlineItemFact[]; facts: Fact[]; sources: Source[] }> {
      // A removed item's links are kept for when it comes back (0027), and left out until then.
      const removed = new Set((await db.select("outline_items", { presentation_id: presentationId })).filter((i) => i.removed_at).map((i) => i.id));
      const links = (await db.select("outline_item_facts", { presentation_id: presentationId })).filter((l) => !removed.has(l.item_id));
      const facts = links.length ? await db.select("facts", { id: [...new Set(links.map((l) => l.fact_id))] }) : [];
      const sources = facts.length ? await db.select("sources", { id: [...new Set(facts.map((f) => f.source_id))] }) : [];
      return { links, facts, sources };
    },
    /** Link facts to an item (those already linked are left as they are). */
    async linkItemFacts(item: Pick<OutlineItem, "id" | "presentation_id">, factIds: Id[], role: LinkRole = "supports") {
      const have = new Set((await db.select("outline_item_facts", { item_id: item.id })).map((l) => l.fact_id));
      const fresh = [...new Set(factIds)].filter((f) => !have.has(f));
      return fresh.length ? db.insert("outline_item_facts", fresh.map((fact_id) => ({ item_id: item.id, fact_id, presentation_id: item.presentation_id, role }))) : [];
    },
    setItemFactRole: (itemId: Id, factId: Id, role: LinkRole) => one(db.update("outline_item_facts", { item_id: itemId, fact_id: factId }, { role })),
    unlinkItemFact: (itemId: Id, factId: Id) => db.remove("outline_item_facts", { item_id: itemId, fact_id: factId }),


    // ---------- Ingestion (F-143 to F-147) ----------
    listIngestJobs: () => db.select("ingest_jobs").then((r) => r.sort((a, b) => b.updated_at.localeCompare(a.updated_at))),
    createIngestJob: (title: string) => one(db.insert("ingest_jobs", [{ title: title.trim() || "Ingestion" }])),
    updateIngestJob: (id: Id, patch: Partial<Pick<IngestJob, "title" | "status" | "topics" | "estimate_usd" | "error">>) => one(db.update("ingest_jobs", { id }, { ...patch, updated_at: new Date().toISOString() })),
    async deleteIngestJob(id: Id) {
      await db.remove("ingest_items", { job_id: id });
      await db.remove("ingest_jobs", { id });
    },
    async ingestJob(id: Id): Promise<{ job: IngestJob; items: IngestItem[] }> {
      const [job] = await db.select("ingest_jobs", { id });
      if (!job) throw new Error("This ingestion isn't there, or isn't yours.");
      const items = (await db.select("ingest_items", { job_id: id })).sort((a, b) => a.position - b.position);
      return { job, items };
    },
    async addIngestItems(jobId: Id, items: Array<Pick<IngestItem, "kind" | "origin" | "title"> & Partial<IngestItem>>) {
      if (!items.length) return [];
      const have = await db.select("ingest_items", { job_id: jobId });
      const start = have.reduce((n, i) => Math.max(n, i.position + 1), 0);
      return db.insert("ingest_items", items.map((x, i) => ({ ...x, job_id: jobId, position: start + i })));
    },
    updateIngestItem: (id: Id, patch: Partial<Omit<IngestItem, "id" | "owner_id" | "job_id" | "created_at">>) => one(db.update("ingest_items", { id }, { ...patch, updated_at: new Date().toISOString() })),
    removeIngestItem: (id: Id) => db.remove("ingest_items", { id }),

    /**
     * Keep an ingested item (F-144, F-145): the source and the facts the author
     * chose into the Body of Knowledge, linked to the topics chosen; and each
     * statement from their own writing that they still hold, as their
     * assertion in the topics they chose for it. The statement's quote is kept
     * as a fact of the source, so the assertion cites where they wrote it.
     */
    async keepIngested(
      item: IngestItem,
      source: NewSource,
      facts: NewFact[],
      opts: { topicIds?: Id[]; statements?: Array<{ text: string; quote: string; page: number | null; topicIds: Id[] }> } = {},
    ) {
      const statements = (opts.statements ?? []).filter((s) => s.text.trim() && s.topicIds.length);
      const kept: { source: Source; facts: Fact[] } = await api.keepSource({ ...source, origin: "ingested" }, [...(facts ?? []), ...statements.map((s) => ({ kind: "statement" as const, text: s.quote, quote: s.quote, page: s.page, checked: true }))]);
      const ownFacts = kept.facts.slice(kept.facts.length - statements.length);
      const topics = new Set([...(opts.topicIds ?? []), ...statements.flatMap((s) => s.topicIds)]);
      for (const t of topics) await db.insert("topic_sources", [{ topic_id: t, source_id: kept.source.id, note: "", linked_by: "author" }]);
      const assertions: Assertion[] = [];
      for (const [i, s] of statements.entries())
        for (const t of s.topicIds) assertions.push(await one(db.insert("assertions", [{ topic_id: t, text: s.text.trim(), origin: "own_writing" as const, own_fact_id: ownFacts[i]?.id ?? null }])));
      await db.update("ingest_items", { id: item.id }, { status: "kept", source_id: kept.source.id, updated_at: new Date().toISOString() });
      return { ...kept, assertions };
    },

    listToExplore: (status: ToExplore["status"] = "waiting") => db.select("to_explore", { status }).then((r) => r.sort((a, b) => b.created_at.localeCompare(a.created_at))),
    async addToExplore(rows: Array<Pick<ToExplore, "title"> & Partial<ToExplore>>) {
      const have = await db.select("to_explore");
      const seen = new Set(have.flatMap((r) => [r.ids?.openalex, r.ids?.doi?.toLowerCase(), r.title.toLowerCase()].filter(Boolean)));
      const fresh = rows.filter((r) => ![r.ids?.openalex, r.ids?.doi?.toLowerCase(), r.title.toLowerCase()].some((k) => k && seen.has(k)));
      return fresh.length ? db.insert("to_explore", fresh) : [];
    },
    setToExplore: (id: Id, status: ToExplore["status"]) => one(db.update("to_explore", { id }, { status })),
  };
  return api;
}

export type Repo = ReturnType<typeof repo>;

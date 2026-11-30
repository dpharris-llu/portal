/**
 * Topics as labels (0017; product owner, November 28–29, 2026). A topic is a
 * label, not a container: an assertion (outline item) or a source can carry
 * several. Topics carry up: a source inherits the topics of every assertion
 * that one of its facts is linked to (supports, qualifies or contradicts: the
 * source is about the topic whichever way it points). Inherited topics are
 * worked out here when read, never stored, so they can't drift.
 *
 * Names keep the author's capitalization ("WPV", "Sabbath rest"); two names
 * that differ only in case or spacing are the same topic.
 */
import type { Fact, Id, OutlineItem, OutlineItemFact, Presentation, Source } from "./types";

export const topicKey = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase();
export const cleanTopic = (name: string) => name.trim().replace(/\s+/g, " ").replace(/^#/, "").slice(0, 60);

/** Add a topic to a list, reusing an existing spelling of it if there is one. */
export function withTopic(list: string[], name: string, known: string[] = []): string[] {
  const clean = cleanTopic(name);
  if (!clean) return list;
  const key = topicKey(clean);
  if (list.some((t) => topicKey(t) === key)) return list;
  const spelled = known.find((t) => topicKey(t) === key) ?? clean;
  return [...list, spelled];
}
export const withoutTopic = (list: string[], name: string) => list.filter((t) => topicKey(t) !== topicKey(name));

/** Several topics typed at once, separated by commas. */
export const parseTopics = (text: string, known: string[] = []) => text.split(/[,;\n]/).reduce<string[]>((acc, t) => withTopic(acc, t, known), []);

export interface SourceTopics {
  /** Given to the source directly. */
  own: string[];
  /** Carried up from assertions: topic → the items it came from. */
  inherited: Map<string, Id[]>;
}

export interface TopicEntry {
  name: string;
  key: string;
  /** Sources with the topic directly. */
  sources: Set<Id>;
  /** Sources that inherit it (and don't have it directly). */
  inheritedSources: Set<Id>;
  items: Set<Id>;
}

export interface TopicIndex {
  bySource: Map<Id, SourceTopics>;
  topics: Map<string, TopicEntry>;
  /** Every topic name in use, one spelling each, sorted. */
  names: string[];
}

export function topicIndex(input: { sources: Source[]; facts: Fact[]; items: OutlineItem[]; links: OutlineItemFact[] }): TopicIndex {
  const activeSources = input.sources.filter((s) => s.status === "active");
  const sourceIds = new Set(activeSources.map((s) => s.id));
  const factSource = new Map(input.facts.filter((f) => f.status === "active" && sourceIds.has(f.source_id)).map((f) => [f.id, f.source_id]));
  const topics = new Map<string, TopicEntry>();
  const entry = (name: string) => {
    const key = topicKey(name);
    let e = topics.get(key);
    if (!e) topics.set(key, (e = { name: cleanTopic(name), key, sources: new Set(), inheritedSources: new Set(), items: new Set() }));
    return e;
  };

  const bySource = new Map<Id, SourceTopics>();
  for (const s of activeSources) {
    const own = (s.topics ?? []).filter((t) => cleanTopic(t));
    bySource.set(s.id, { own, inherited: new Map() });
    for (const t of own) entry(t).sources.add(s.id);
  }

  const itemTopics = new Map(input.items.filter((i) => (i.topics ?? []).length).map((i) => [i.id, i.topics]));
  for (const i of input.items) for (const t of i.topics ?? []) if (cleanTopic(t)) entry(t).items.add(i.id);

  for (const l of input.links) {
    const names = itemTopics.get(l.item_id);
    const sid = factSource.get(l.fact_id);
    if (!names || !sid) continue;
    const st = bySource.get(sid)!;
    for (const name of names) {
      const e = entry(name);
      if (st.own.some((t) => topicKey(t) === e.key)) continue;
      const from = st.inherited.get(e.name) ?? [];
      if (!from.includes(l.item_id)) st.inherited.set(e.name, [...from, l.item_id]);
      e.inheritedSources.add(sid);
    }
  }

  const names = [...topics.values()].map((e) => e.name).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  return { bySource, topics, names };
}

/** All of a source's topics, own first; inherited ones marked. */
export function topicsOfSource(ix: TopicIndex, sourceId: Id): Array<{ name: string; inherited: boolean }> {
  const st = ix.bySource.get(sourceId);
  if (!st) return [];
  return [...st.own.map((name) => ({ name, inherited: false })), ...[...st.inherited.keys()].map((name) => ({ name, inherited: true }))];
}

export const hasTopic = (ix: TopicIndex, sourceId: Id, key: string) => topicsOfSource(ix, sourceId).some((t) => topicKey(t.name) === key);

/** Where an inherited topic came from, in words: "your assertion “…” in Weekly rest". */
export function inheritedFrom(itemIds: Id[], items: OutlineItem[], presentations: Pick<Presentation, "id" | "title">[]): Array<{ item: OutlineItem; presentation: string }> {
  const titles = new Map(presentations.map((p) => [p.id, p.title]));
  return itemIds.flatMap((id) => {
    const item = items.find((i) => i.id === id);
    return item ? [{ item, presentation: titles.get(item.presentation_id) || "Untitled presentation" }] : [];
  });
}

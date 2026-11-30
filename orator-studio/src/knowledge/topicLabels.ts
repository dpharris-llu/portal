/**
 * Topics as labels (0017, 0018; product owner, November 28–30, 2026). A topic
 * is a label, not a container. **Topics belong to sources and facts**, never
 * to assertions (November 30: copying an assertion's topics onto every source
 * behind it was too aggressive). They roll up and across, worked out here when
 * read, never stored, so they can't drift:
 *   - a source shows its own topics plus those of its facts;
 *   - an assertion (outline item) shows the topics of the facts linked to it.
 *
 * Names keep the author's capitalization ("WPV", "Sabbath rest"); two names
 * that differ only in case or spacing are the same topic.
 */
import type { Fact, Id, OutlineItem, OutlineItemFact, Source } from "./types";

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
  /** Rolled up from its facts: topic → the facts that carry it (topics it has directly are left out). */
  inherited: Map<string, Id[]>;
}

export interface TopicEntry {
  name: string;
  key: string;
  /** Sources with the topic directly. */
  sources: Set<Id>;
  /** Sources that have it only through their facts. */
  inheritedSources: Set<Id>;
  /** Facts with the topic. */
  facts: Set<Id>;
  /** Assertions (outline items) linked to a fact with the topic. */
  items: Set<Id>;
}

export interface TopicIndex {
  bySource: Map<Id, SourceTopics>;
  /** Each assertion's topics, from its linked facts. */
  byItem: Map<Id, string[]>;
  topics: Map<string, TopicEntry>;
  /** Every topic name in use, one spelling each, sorted. */
  names: string[];
}

export function topicIndex(input: { sources: Source[]; facts: Fact[]; items: OutlineItem[]; links: OutlineItemFact[] }): TopicIndex {
  const activeSources = input.sources.filter((s) => s.status === "active");
  const sourceIds = new Set(activeSources.map((s) => s.id));
  const facts = input.facts.filter((f) => f.status === "active" && sourceIds.has(f.source_id));
  const topics = new Map<string, TopicEntry>();
  const entry = (name: string) => {
    const key = topicKey(name);
    let e = topics.get(key);
    if (!e) topics.set(key, (e = { name: cleanTopic(name), key, sources: new Set(), inheritedSources: new Set(), facts: new Set(), items: new Set() }));
    return e;
  };

  const bySource = new Map<Id, SourceTopics>();
  for (const s of activeSources) {
    const own = (s.topics ?? []).filter((t) => cleanTopic(t));
    bySource.set(s.id, { own, inherited: new Map() });
    for (const t of own) entry(t).sources.add(s.id);
  }

  const factTopics = new Map<Id, TopicEntry[]>();
  for (const f of facts) {
    const list = (f.topics ?? []).filter((t) => cleanTopic(t)).map(entry);
    if (!list.length) continue;
    factTopics.set(f.id, list);
    const st = bySource.get(f.source_id)!;
    for (const e of list) {
      e.facts.add(f.id);
      if (st.own.some((t) => topicKey(t) === e.key)) continue;
      st.inherited.set(e.name, [...(st.inherited.get(e.name) ?? []), f.id]);
      e.inheritedSources.add(f.source_id);
    }
  }

  const byItem = new Map<Id, string[]>();
  for (const l of input.links) {
    for (const e of factTopics.get(l.fact_id) ?? []) {
      e.items.add(l.item_id);
      const have = byItem.get(l.item_id) ?? [];
      if (!have.includes(e.name)) byItem.set(l.item_id, [...have, e.name]);
    }
  }

  const names = [...topics.values()].map((e) => e.name).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  return { bySource, byItem, topics, names };
}

/** All of a source's topics, own first; those from its facts marked. */
export function topicsOfSource(ix: TopicIndex, sourceId: Id): Array<{ name: string; inherited: boolean }> {
  const st = ix.bySource.get(sourceId);
  if (!st) return [];
  return [...st.own.map((name) => ({ name, inherited: false })), ...[...st.inherited.keys()].map((name) => ({ name, inherited: true }))];
}

export const hasTopic = (ix: TopicIndex, sourceId: Id, key: string) => topicsOfSource(ix, sourceId).some((t) => topicKey(t.name) === key);

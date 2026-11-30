import { describe, expect, it } from "vitest";
import type { Fact, OutlineItem, OutlineItemFact, Source } from "./types";
import { parseTopics, topicIndex, topicKey, topicsOfSource, withTopic, withoutTopic } from "./topicLabels";

const src = (id: string, topics: string[] = [], status: Source["status"] = "active") => ({ id, topics, status }) as Source;
const fact = (id: string, source_id: string, topics: string[] = [], status: Fact["status"] = "active") => ({ id, source_id, topics, status }) as Fact;
const item = (id: string, topics: string[] = []) => ({ id, topics, presentation_id: "p1", label: id, intent: "" }) as unknown as OutlineItem;
const link = (item_id: string, fact_id: string) => ({ item_id, fact_id, role: "supports" }) as OutlineItemFact;

describe("topic names", () => {
  it("treats case and spacing as the same topic, keeping the first spelling", () => {
    expect(topicKey("  Sabbath   Rest ")).toBe("sabbath rest");
    expect(withTopic(["WPV"], "wpv")).toEqual(["WPV"]);
    expect(withTopic([], "wpv", ["WPV"])).toEqual(["WPV"]);
    expect(withTopic(["a"], "  ")).toEqual(["a"]);
    expect(withoutTopic(["WPV", "Rest"], "wpv")).toEqual(["Rest"]);
  });
  it("reads several at once", () => {
    expect(parseTopics("burnout, Nurses; #rest, burnout")).toEqual(["burnout", "Nurses", "rest"]);
  });
});

describe("topics live on sources and facts", () => {
  const ix = topicIndex({
    sources: [src("s1", ["Burnout"]), src("s2"), src("s3"), src("gone", [], "discarded")],
    facts: [fact("f1", "s1", ["burnout", "Rest"]), fact("f2", "s2", ["Rest"]), fact("f2b", "s2"), fact("f3", "s3", ["Sleep"], "discarded"), fact("f4", "gone", ["Sleep"])],
    // An item's own (old) topics are ignored.
    items: [item("i1", ["Old topic"]), item("i2"), item("i3")],
    links: [link("i1", "f1"), link("i1", "f2"), link("i2", "f2b"), link("i3", "f3")],
  });

  it("a source shows its facts' topics, marked as coming from them", () => {
    expect(topicsOfSource(ix, "s2")).toEqual([{ name: "Rest", inherited: true }]);
    expect(ix.bySource.get("s2")!.inherited.get("Rest")).toEqual(["f2"]);
  });
  it("doesn't repeat a topic the source already has directly", () => {
    expect(topicsOfSource(ix, "s1")).toEqual([
      { name: "Burnout", inherited: false },
      { name: "Rest", inherited: true },
    ]);
  });
  it("nothing carries from an assertion to the sources behind it", () => {
    expect(ix.topics.has("old topic")).toBe(false);
    expect(topicsOfSource(ix, "s2").map((t) => t.name)).not.toContain("Burnout");
  });
  it("an assertion shows the topics of the facts linked to it", () => {
    expect(ix.byItem.get("i1")).toEqual(["Burnout", "Rest"]);
    expect(ix.byItem.has("i2")).toBe(false);
  });
  it("ignores discarded facts and sources", () => {
    expect(topicsOfSource(ix, "s3")).toEqual([]);
    expect(ix.bySource.has("gone")).toBe(false);
    expect(ix.topics.has("sleep")).toBe(false);
    expect(ix.byItem.has("i3")).toBe(false);
  });
  it("counts each topic's sources, facts and assertions", () => {
    const rest = ix.topics.get("rest")!;
    expect([...rest.facts].sort()).toEqual(["f1", "f2"]);
    expect([...rest.inheritedSources].sort()).toEqual(["s1", "s2"]);
    expect([...rest.items]).toEqual(["i1"]);
    const burnout = ix.topics.get("burnout")!;
    expect(burnout.name).toBe("Burnout");
    expect([...burnout.sources]).toEqual(["s1"]);
    expect(burnout.inheritedSources.size).toBe(0);
    expect(ix.names).toEqual(["Burnout", "Rest"]);
  });
});

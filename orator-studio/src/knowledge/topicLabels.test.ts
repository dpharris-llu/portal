import { describe, expect, it } from "vitest";
import type { Fact, OutlineItem, OutlineItemFact, Source } from "./types";
import { parseTopics, topicIndex, topicKey, topicsOfSource, withTopic, withoutTopic } from "./topicLabels";

const src = (id: string, topics: string[] = [], status: Source["status"] = "active") => ({ id, topics, status }) as Source;
const fact = (id: string, source_id: string, status: Fact["status"] = "active") => ({ id, source_id, status }) as Fact;
const item = (id: string, topics: string[]) => ({ id, topics, presentation_id: "p1", label: id, intent: "" }) as unknown as OutlineItem;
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

describe("topics carry up from assertions to sources", () => {
  const ix = topicIndex({
    sources: [src("s1", ["Burnout"]), src("s2"), src("s3"), src("gone", [], "discarded")],
    facts: [fact("f1", "s1"), fact("f2", "s2"), fact("f3", "s3", "discarded"), fact("f4", "gone")],
    items: [item("i1", ["burnout", "Rest"]), item("i2", ["Rest"]), item("i3", [])],
    links: [link("i1", "f1"), link("i1", "f2"), link("i2", "f2"), link("i1", "f3"), link("i1", "f4"), link("i3", "f2")],
  });

  it("gives a source its assertions' topics, marked as inherited", () => {
    expect(topicsOfSource(ix, "s2")).toEqual([
      { name: "Burnout", inherited: true },
      { name: "Rest", inherited: true },
    ]);
    expect(ix.bySource.get("s2")!.inherited.get("Rest")).toEqual(["i1", "i2"]);
  });
  it("doesn't repeat a topic the source already has directly", () => {
    expect(topicsOfSource(ix, "s1")).toEqual([
      { name: "Burnout", inherited: false },
      { name: "Rest", inherited: true },
    ]);
  });
  it("ignores discarded facts and sources", () => {
    expect(topicsOfSource(ix, "s3")).toEqual([]);
    expect(ix.bySource.has("gone")).toBe(false);
  });
  it("counts each topic's assertions and sources", () => {
    const rest = ix.topics.get("rest")!;
    expect([...rest.items]).toEqual(["i1", "i2"]);
    expect([...rest.inheritedSources].sort()).toEqual(["s1", "s2"]);
    const burnout = ix.topics.get("burnout")!;
    expect(burnout.name).toBe("Burnout");
    expect([...burnout.sources]).toEqual(["s1"]);
    expect([...burnout.inheritedSources]).toEqual(["s2"]);
    expect(ix.names).toEqual(["Burnout", "Rest"]);
  });
});

// Fixtures are made up.
import { describe, expect, it } from "vitest";
import { figuresFrom, isOurData, looksIdentifying, ourDataSource } from "./ourData";

describe("Our data: institutional figures as evidence", () => {
  it("makes a citable source and one fact a figure", () => {
    const s = ourDataSource({ name: "Students at Risk report", system: "Banner (SQL warehouse), Canvas Data 2", owner: "Office of Educational Effectiveness", pulled: "2026-11-29", caveat: "Fall 2026, Canvas data as of Nov 29", organization: "" });
    expect(s).toMatchObject({ kind: "data", origin: "yours", access: "typed", year: "2026", ids: { scope: "institutional", pulled: "2026-11-29" } });
    expect(s.citation).toBe("Loma Linda University. Students at Risk report [institutional data]. Banner (SQL warehouse), Canvas Data 2. Office of Educational Effectiveness; data pulled 2026-11-29. Aggregate figures.");
    expect(s.short).toBe("Students at Risk report (Banner), Nov 29, 2026");
    expect(isOurData({ kind: "data", ids: s.ids as Record<string, string> })).toBe(true);
    expect(figuresFrom("• 277 students flagged Urgent\n\n- 3,552 students checked at every refresh\nx")).toEqual([
      { kind: "finding", text: "277 students flagged Urgent", quote: null, checked: false },
      { kind: "finding", text: "3,552 students checked at every refresh", quote: null, checked: false },
    ]);
  });

  it("notices what looks like it identifies a person", () => {
    expect(looksIdentifying("277 students flagged Urgent, Fall 2026")).toBeNull();
    expect(looksIdentifying("Student 800123456 failed two courses")).toBe("an ID number");
    expect(looksIdentifying("Contact jdoe@llu.edu")).toBe("an email address");
    expect(looksIdentifying("MRN 44 readmitted")).toBe("a record identifier");
  });
});

describe("the figures already on a page", () => {
  it("lists lines with numbers, ready to keep as Our data", async () => {
    const { figuresOnPage } = await import("./ourData");
    expect(figuresOnPage([
      { id: "a", type: "stat", value: "0.6%", label: "of graded course enrollments end in F, D or U" },
      { id: "b", type: "cards", cards: [{ value: "277", label: "Urgent", heading: "", text: "students" }, { heading: "No number here", text: "Just words" }] },
      { id: "c", type: "table", header: ["Reason", "Students", "Share"], rows: [["Personal reasons", "167", "18%"]] },
      { id: "d", type: "bullets", items: ["Two moments to act", "Week 4 is when signs show"] },
    ])).toEqual(["0.6% of graded course enrollments end in F, D or U", "277 Urgent students", "Personal reasons: 167 students, 18% share", "Week 4 is when signs show"]);
  });
});

import { describe, expect, it } from "vitest";
import { figuresOnPage, labelKey, parseValue } from "./extract";

describe("values and labels", () => {
  it("parses money, percents, signs and parentheses; rejects dates, phones and years", () => {
    expect(parseValue("+$22,773.77")).toEqual({ value: 22773.77, unit: "currency" });
    expect(parseValue("-$33,868.32")).toEqual({ value: -33868.32, unit: "currency" });
    expect(parseValue("(120.50)")).toEqual({ value: -120.5, unit: "number" });
    expect(parseValue("87.5%")).toEqual({ value: 87.5, unit: "percent" });
    expect(parseValue("1,234")).toEqual({ value: 1234, unit: "number" });
    expect(parseValue("2026")).toBeNull();
    expect(parseValue("01/20/26")).toBeNull();
    expect(parseValue("1-800-555-0100")).toBeNull();
  });

  it("matches labels across documents despite dates and punctuation", () => {
    expect(labelKey("New balance as of 01/20/26:")).toBe("new balance");
    expect(labelKey("New balance as of 02/19/26")).toBe("new balance");
    expect(labelKey("Students enrolled ..........")).toBe("students enrolled");
  });

  it("skips identifiers and transaction lines that look like figures", () => {
    const at = (str: string, y: number) => ({ str, x: 50, y, width: str.length * 5, height: 10 });
    const figs = figuresOnPage({
      page: 1,
      items: [
        at("Page 2 of 8", 700),
        at("Account number ending in 8819", 690),
        at("PO Box 790046", 680),
        at("12/22 GROCERY STORE REDLANDS CA 54.20", 670),
        at("CAFE 909-555-0142 CA 12.50", 660),
        at("Department, 400 Center Drive, Newark, DE 19711", 655),
        at("Minimum payment due $47.00", 650),
        at("New balance as of 01/20/26: $4,707.24", 640),
      ],
    });
    expect(figs.map((f) => [f.label, f.value])).toEqual([
      ["Minimum payment due", 47],
      ["New balance", 4707.24],
    ]);
  });

  it("skips transaction rows whose date sits in its own column", () => {
    const at = (str: string, x: number) => ({ str, x, y: 700, width: str.length * 5, height: 10 });
    expect(figuresOnPage({ page: 1, items: [at("12/22", 50), at("STATERBROS", 120), at("$54.20", 500)] })).toEqual([]);
  });

  it("pairs a value with the label in its own column or the column to its left", () => {
    const at = (str: string, x: number, y: number) => ({ str, x, y, width: str.length * 5, height: 10 });
    const figs = figuresOnPage({
      page: 1,
      items: [at("Late fees of up to $41 may apply.", 50, 700), at("Purchases", 330, 700), at("+$512.30", 520, 700), at("Total due: $1,200.00", 50, 680)],
    });
    expect(figs.map((f) => [f.label, f.value])).toEqual([
      ["Purchases", 512.3],
      ["Total due", 1200],
    ]);
  });
});


import { describe, expect, it } from "vitest";
import { applyArgOp, changesSince, emptyArgument, invertArgOp, isSupported, makeArgOp, newEvidence, newPoint, type ArgOp, type ArgOpBody, type Argument } from "./argument";

const me = { kind: "human" as const, id: "u1" };

function run(arg: Argument, bodies: ArgOpBody[]): { arg: Argument; log: ArgOp[]; inverses: ArgOpBody[] } {
  const log: ArgOp[] = [];
  const inverses: ArgOpBody[] = [];
  for (const b of bodies) {
    inverses.unshift(invertArgOp(arg, b));
    const op = makeArgOp(b, me);
    arg = applyArgOp(arg, op);
    log.push(op);
  }
  return { arg, log, inverses };
}

describe("argument operations", () => {
  const a = newPoint("Readmissions are rising", { evidence: [newEvidence("Up 12% since 2024", { source: "Quality report, p. 3" })] });
  const b = newPoint("Follow-up calls cut readmissions");
  const c = newPoint("Pilot in two units", { intent: "decide" });
  const base = emptyArgument("t1", { purpose: "Approve a follow-up call pilot" });

  it("adds, edits, moves and deletes points, and every change undoes exactly", () => {
    const { arg, inverses } = run(base, [
      { kind: "point.put", point: a },
      { kind: "point.put", point: b },
      { kind: "point.put", point: c },
      { kind: "point.move", pointId: c.id, index: 0 },
      { kind: "point.put", point: { ...b, text: "Calls within 48 hours cut readmissions" } },
      { kind: "point.delete", pointId: a.id },
      { kind: "arg.set", patch: { thesis: "A call pilot is worth funding", nextSteps: ["Pick units"] } },
    ]);
    expect(arg.points.map((p) => p.text)).toEqual(["Pilot in two units", "Calls within 48 hours cut readmissions"]);
    expect(arg.version).toBe(7);
    const undone = run(arg, inverses).arg;
    expect({ ...undone, version: 0 }).toEqual(base);
  });

  it("marks points without evidence as unsupported", () => {
    expect([a, b].map(isSupported)).toEqual([true, false]);
  });

  it("reports which points and framing changed after a version", () => {
    const first = run(base, [{ kind: "point.put", point: a }, { kind: "point.put", point: b }]);
    const later = run(first.arg, [
      { kind: "point.put", point: { ...a, text: "Readmissions rose 12%" } },
      { kind: "arg.set", patch: { title: "Renamed" } },
      { kind: "point.put", point: c },
    ]);
    const log = [...first.log, ...later.log];
    const ch = changesSince(log, first.arg.version);
    expect([...ch.points].sort()).toEqual([a.id, c.id].sort());
    expect(ch.framing).toBe(false); // a title change alone doesn't touch the slides' argument
    expect(changesSince([...log, makeArgOp({ kind: "arg.set", patch: { recommendation: "Fund it" } }, me)], first.arg.version).framing).toBe(true);
  });
});


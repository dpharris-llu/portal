"use client";
/**
 * A timeline or steps on a horizontal line (TimelineBlock).
 * Timeline: a line across the page, a marker for each event, its date above
 * and its heading and a line below; evenly spaced, or to scale when every
 * event has a date; past six events, labels alternate above and below.
 * Steps: numbered markers joined by arrows, each with its heading and text.
 */
import type { TimelineBlock } from "@/model/types";
import type { Theme } from "@/theme/types";
import { primary } from "@/theme/rules";
import { dateValue, eventDate, eventWhen } from "@/model/timeline";
import { InPlace, useBlockEdit } from "./InPlace";

/** Where each event sits along the line, 0 to 1. */
export function positions(b: Pick<TimelineBlock, "events" | "spacing">): { at: number[]; scaled: boolean } {
  const n = b.events.length;
  const even = b.events.map((_, i) => (n === 1 ? 0.5 : i / (n - 1)));
  if (b.spacing !== "scale" || n < 2) return { at: even, scaled: false };
  const v = b.events.map((e) => { const d = eventDate(e); return d ? dateValue(d) : null; });
  if (v.some((x) => x === null)) return { at: even, scaled: false };
  const lo = Math.min(...(v as number[])), hi = Math.max(...(v as number[]));
  if (hi === lo) return { at: even, scaled: false };
  return { at: (v as number[]).map((x) => (x - lo) / (hi - lo)), scaled: true };
}

const PAD = 0.07;
/** A label's box, centred on its marker but kept inside the page. */
const boxLeft = (x: number, w: number) => Math.min(1 - w, Math.max(0, x - w / 2));

/**
 * The widest labels that don't overlap: first with dates above and words
 * below every marker; if that leaves them too narrow, alternating sides, so
 * each label only has to clear the next-but-one.
 */
export function fit(xs: number[]): { alternate: boolean; width: number } {
  const clear = (w: number, step: number) => xs.every((x, i) => i + step >= xs.length || boxLeft(x, w) + w + 0.01 <= boxLeft(xs[i + step], w));
  const widest = (step: number) => {
    for (let w = 0.24; w >= 0.07; w -= 0.005) if (clear(w, step)) return w;
    return 0.07;
  };
  if (xs.length <= 6) {
    const w = widest(1);
    if (w >= 0.12) return { alternate: false, width: w };
  }
  return { alternate: true, width: widest(2) };
}

export function TimelineView({ block, theme }: { block: TimelineBlock; theme: Theme }) {
  const accent = `var(--accent, ${primary(theme).hex})`;
  const events = block.events;
  const marked = (i: number) => block.highlight === undefined || block.highlight === i;
  // In Pages, an event's heading and line are typed in place.
  const editing = useBlockEdit();
  const setEvent = (i: number, patch: Partial<TimelineBlock["events"][number]>) => editing?.({ ...block, events: events.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
  const heading = (e: TimelineBlock["events"][number], i: number) => <InPlace value={e.heading} label={`${block.style === "steps" ? "Step" : "Event"} ${i + 1} label`} placeholder="Label" onCommit={(v) => setEvent(i, { heading: v })} />;
  const line = (e: TimelineBlock["events"][number], i: number) => <InPlace value={e.text ?? ""} label={`${block.style === "steps" ? "Step" : "Event"} ${i + 1} line`} placeholder="A short line" onCommit={(v) => setEvent(i, { text: v })} />;

  if (block.style === "steps") {
    return (
      <div className="b-steps">
        {events.map((e, i) => (
          <div key={i} className="b-step-wrap">
            <div className="b-step">
              <span className="b-step-no" style={{ background: marked(i) ? accent : "#9aa0a8" }}>{e.when || i + 1}</span>
              {(e.heading || editing) && <strong className="b-step-heading" style={{ fontFamily: theme.fonts.heading }}>{heading(e, i)}</strong>}
              {(e.text || editing) && <span className="b-step-text">{line(e, i)}</span>}
            </div>
            {i < events.length - 1 && <span className="b-step-arrow" aria-hidden="true" />}
          </div>
        ))}
      </div>
    );
  }

  const { at } = positions(block);
  const xs = at.map((a) => PAD + a * (1 - 2 * PAD));
  const { alternate, width } = fit(xs);
  return (
    <div className={`b-timeline${alternate ? " alternate" : ""}`} role="list">
      <span className="b-tl-line" aria-hidden="true" />
      {events.map((e, i) => {
        const x = xs[i];
        const left = boxLeft(x, width);
        const dot = ((x - left) / width) * 100;
        // Alternating: a point's date and words stay together, above the line or below it.
        const up = alternate && i % 2 === 1;
        return (
          <div key={i} role="listitem" className={`b-tl-event ${up ? "up" : "down"}`} style={{ left: `${(left * 100).toFixed(2)}%`, width: `${(width * 100).toFixed(2)}%` }}>
            <span className="b-tl-dot" style={{ left: `${dot.toFixed(1)}%`, background: marked(i) ? accent : "#b7bcc4", ...(block.highlight === i ? { width: "1.25em", height: "1.25em" } : {}) }} aria-hidden="true" />
            <div className="b-tl-when" style={{ color: marked(i) ? accent : undefined }}>{eventWhen(e, block.unit)}</div>
            <div className="b-tl-label">
              {(e.heading || editing) && <strong style={{ fontFamily: theme.fonts.heading }}>{heading(e, i)}</strong>}
              {(e.text || editing) && <span>{line(e, i)}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

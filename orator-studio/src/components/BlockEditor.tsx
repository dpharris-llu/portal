"use client";
/** Structured editing for one block: authors edit meaning, never position (principle 1). */
import { eventDate, unitOf } from "@/model/timeline";
import { LiveDataPanel } from "@/live/LiveDataPanel";
import { canBeLive } from "@/live/client";
import type { TimelineDate, TimelineUnit } from "@/model/types";
import { useEffect, useState } from "react";
import type { Binding, Block, ChartBlock, ChartKind, DataSource, MemeCaption, PollBlock } from "@/model/types";
import { ChooseFromLibrary } from "@/library/ChooseFromLibrary";
import { CHART_KINDS, chartDataText, chartKind, chartProblems, parseChartData } from "@/charts/spec";
import { provenanceLines } from "@/documents/build";

/** Where a bound chart's or table's numbers came from, figure by figure (F-102). */
function BoundData({ binding, sources, onUnlink }: { binding: Binding; sources?: Record<string, DataSource>; onUnlink: () => void }) {
  const src = sources?.[binding.sourceId];
  if (!src) return <p className="small error">The figures' source is missing from this deck.</p>;
  return (
    <div className="bound-data">
      <strong>Figures from {src.name}</strong>
      {binding.seriesIds.map((id) => {
        const s = src.series.find((x) => x.id === id);
        if (!s) return null;
        return (
          <div key={id}>
            <span>{s.label}, confirmed {s.confirmedAt.slice(0, 10)}</span>
            <ol>{provenanceLines(src, s).map((l, i) => <li key={i}>{l}</li>)}</ol>
          </div>
        );
      })}
      <div className="row">
        <button className="small" onClick={onUnlink}>Unlink and edit the numbers by hand</button>
      </div>
    </div>
  );
}

export function BlockEditor({
  block,
  onChange,
  onRemove,
  onMove,
  index,
  count,
  sources,
}: {
  block: Block;
  onChange: (b: Block) => void;
  onRemove: () => void;
  onMove: (delta: number) => void;
  index: number;
  count: number;
  sources?: Record<string, DataSource>;
}) {
  const strip = (b: Block): Block => ({ ...b, provenance: undefined });
  // Any human edit to AI-written content clears the AI flag on that block.
  const set = (patch: Partial<Block>) => onChange(strip({ ...block, ...patch } as Block));

  return (
    <section className="block-editor" aria-label={`${block.type} block ${index + 1}`}>
      <header>
        <strong>{block.type}</strong>
        {block.provenance?.author.kind === "ai" && <span className="ai-flag" title="Written by AI; edit to take ownership">AI</span>}
        <span className="spacer" />
        <button className="ghost" onClick={() => onMove(-1)} disabled={index === 0} aria-label="Move block up">↑</button>
        <button className="ghost" onClick={() => onMove(1)} disabled={index === count - 1} aria-label="Move block down">↓</button>
        <button className="ghost danger" onClick={onRemove} aria-label="Remove block">Remove</button>
      </header>
      {block.type === "text" && (
        <textarea aria-label="Text" value={block.text} onChange={(e) => set({ text: e.target.value })} />
      )}
      {block.type === "bullets" && (
        <textarea
          aria-label="Bullets, one per line; indent with two spaces per level"
          rows={Math.max(3, block.items.length + 1)}
          value={block.items.map((item, i) => "  ".repeat(block.levels?.[i] ?? 0) + item).join("\n")}
          onChange={(e) => {
            const lines = e.target.value.split("\n");
            const levels = lines.map((l) => Math.min(4, Math.floor((l.length - l.trimStart().length) / 2)));
            set({ items: lines.map((l) => l.trimStart()), levels: levels.some((x) => x > 0) ? levels : undefined });
          }}
        />
      )}
      {block.type === "quote" && (
        <>
          <textarea aria-label="Quote" value={block.text} onChange={(e) => set({ text: e.target.value })} />
          <input aria-label="Attribution" placeholder="Attribution" value={block.attribution ?? ""} onChange={(e) => set({ attribution: e.target.value })} />
        </>
      )}
      {block.type === "image" && (
        <>
          <div className="row small">
            <ChooseFromLibrary kinds={["image"]} label={block.src ? "Choose another from the Library" : "Choose from the Library"} onChoose={(item) => set({ src: `library:${item.id}`, alt: item.alt || block.alt, attribution: item.credit || block.attribution })} />
          </div>
          {block.src.startsWith("library:") ? (
            <p className="muted small">From the Library</p>
          ) : block.src.startsWith("asset:") ? (
            <p className="muted small">Imported image, kept only in this browser: Library → “Bring them into your Library” makes it available everywhere</p>
          ) : (
            <input aria-label="Image URL" placeholder="https://…" value={block.src} onChange={(e) => set({ src: e.target.value })} />
          )}
          <input aria-label="Alt text" placeholder="Alt text (required)" value={block.alt} onChange={(e) => set({ alt: e.target.value })} />
          <input aria-label="Attribution" placeholder="Attribution / rights" value={block.attribution ?? ""} onChange={(e) => set({ attribution: e.target.value })} />
          <MemeFields value={block.meme} onChange={(meme) => set({ meme })} />
        </>
      )}
      {block.type === "link" && (
        <>
          <div className="row small">
            <ChooseFromLibrary kinds={["link", "video", "file"]} onChoose={(item) => set({ url: item.url ?? "", title: item.title, itemId: item.id })} />
          </div>
          <input aria-label="Link title" placeholder="What it is: “Sign up for the pilot”" value={block.title} onChange={(e) => set({ title: e.target.value })} />
          <input aria-label="Link address" placeholder="https://…" value={block.url} onChange={(e) => set({ url: e.target.value.trim() })} />
          <label className="inline small"><input type="checkbox" checked={block.qr !== false} onChange={(e) => set({ qr: e.target.checked })} /> Show a QR code the room can scan</label>
        </>
      )}
      {block.type === "video" && (
        <>
          <div className="row small">
            <ChooseFromLibrary kinds={["video"]} onChoose={(item) => set({ url: item.url ?? "", title: item.title, itemId: item.id })} />
          </div>
          <input aria-label="Video title" placeholder="What it is" value={block.title} onChange={(e) => set({ title: e.target.value })} />
          <input aria-label="Video link" placeholder="A Panopto, YouTube or Vimeo link" value={block.url} onChange={(e) => set({ url: e.target.value.trim() })} />
          <p className="muted small" style={{ margin: 0 }}>Click the video on the page to play it. While presenting with an audience window open, it plays there.</p>
        </>
      )}
      {block.type === "table" && block.binding && (
        <BoundData binding={block.binding} sources={sources} onUnlink={() => set({ binding: undefined })} />
      )}
      {block.type === "table" && !block.binding && (
        <>
          <textarea
            aria-label="Table, comma separated, first line is the header"
            rows={Math.max(3, block.rows.length + 2)}
            value={[block.header, ...block.rows].map((r) => r.join(", ")).join("\n")}
            onChange={(e) => {
              const lines = e.target.value.split("\n").map((l) => l.split(",").map((c) => c.trim()));
              set({ header: lines[0] ?? [], rows: lines.slice(1) });
            }}
          />
          <input aria-label="Caption" placeholder="Caption" value={block.caption ?? ""} onChange={(e) => set({ caption: e.target.value })} />
        </>
      )}
      {block.type === "stat" && (
        <>
          <div className="row" style={{ alignItems: "flex-end" }}>
            <label className="small" style={{ flex: "0 1 220px" }}>
              The number
              <input aria-label="The number" placeholder="12 points, 38%, $1.2 million" value={block.value} onChange={(e) => set({ value: e.target.value })} />
            </label>
            <label className="small" style={{ flex: "1 1 260px" }}>
              What it measures
              <input aria-label="What it measures" placeholder="drop in burnout scores after six months" value={block.label} onChange={(e) => set({ label: e.target.value })} />
            </label>
          </div>
          <input aria-label="Source" placeholder="Source of this number" value={block.source ?? ""} onChange={(e) => set({ source: e.target.value })} />
          {block.value && !block.source && <p className="small warn-text" style={{ margin: 0 }}>Say where this number comes from.</p>}
        </>
      )}
      {block.type === "cards" && (
        <div className="stack" style={{ gap: 8 }}>
          {block.cards.map((c, i) => {
            const setCard = (patch: Partial<typeof c>) => set({ cards: block.cards.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
            return (
              <fieldset key={i} className="stack" style={{ gap: 4, border: "1px solid var(--line)", borderRadius: 8, padding: 8 }}>
                <legend className="small">Card {i + 1}</legend>
                <div className="row" style={{ gap: 6 }}>
                  <input aria-label={`Card ${i + 1} label`} placeholder="Label (optional)" value={c.label ?? ""} onChange={(e) => setCard({ label: e.target.value })} style={{ flex: "1 1 100px" }} />
                  <input aria-label={`Card ${i + 1} number`} placeholder="Number (optional)" value={c.value ?? ""} onChange={(e) => setCard({ value: e.target.value })} style={{ flex: "1 1 80px" }} />
                </div>
                <input aria-label={`Card ${i + 1} heading`} placeholder="Heading" value={c.heading} onChange={(e) => setCard({ heading: e.target.value })} />
                {c.items?.length ? (
                  <textarea aria-label={`Card ${i + 1} points, one per line`} rows={Math.max(2, c.items.length)} value={c.items.join("\n")} onChange={(e) => setCard({ items: e.target.value.split("\n") })} />
                ) : (
                  <textarea aria-label={`Card ${i + 1} text`} rows={2} value={c.text} onChange={(e) => setCard({ text: e.target.value })} />
                )}
                <button className="small ghost" style={{ alignSelf: "flex-start" }} onClick={() => set({ cards: block.cards.filter((_, j) => j !== i) })} disabled={block.cards.length <= 1}>Remove card</button>
              </fieldset>
            );
          })}
          <button className="small" style={{ alignSelf: "flex-start" }} onClick={() => set({ cards: [...block.cards, { heading: "", text: "" }] })}>+ Add a card</button>
        </div>
      )}
      {block.type === "timeline" && (() => {
        const first = block.events.find((ev) => ev.date)?.date;
        const unit: TimelineUnit = block.unit ?? (first ? unitOf(first) : "year");
        return (
        <div className="stack" style={{ gap: 8 }}>
          <div className="row small" style={{ gap: 10, alignItems: "center" }}>
            <span role="radiogroup" aria-label="Shown as" className="row" style={{ gap: 4 }}>
              {(["timeline", "steps"] as const).map((st) => (
                <button key={st} role="radio" aria-checked={block.style === st} className={block.style === st ? "small primary" : "small"} onClick={() => set({ style: st })}>{st === "timeline" ? "Timeline" : "Steps"}</button>
              ))}
            </span>
            {block.style === "timeline" && (
              <label className="inline small">
                Points are{" "}
                <select value={unit} onChange={(e) => set({ unit: e.target.value as TimelineUnit })} style={{ width: "auto" }}>
                  <option value="year">Years</option>
                  <option value="month">Months</option>
                  <option value="day">Days</option>
                  <option value="time">Times of day</option>
                  <option value="datetime">Days and times</option>
                </select>
              </label>
            )}
            {block.style === "timeline" && (
              <label className="inline small">
                Spacing{" "}
                <select value={block.spacing ?? "even"} onChange={(e) => set({ spacing: e.target.value as "even" | "scale" })} style={{ width: "auto" }}>
                  <option value="even">Even</option>
                  <option value="scale">To scale (by date)</option>
                </select>
              </label>
            )}
            <label className="inline small">
              Highlight{" "}
              <select value={block.highlight ?? ""} onChange={(e) => set({ highlight: e.target.value === "" ? undefined : Number(e.target.value) })} style={{ width: "auto" }}>
                <option value="">None (all alike)</option>
                {block.events.map((ev, i) => <option key={i} value={i}>{ev.when || ev.heading || `${block.style === "steps" ? "Step" : "Event"} ${i + 1}`}</option>)}
              </select>
            </label>
          </div>
          {block.style === "timeline" && block.spacing === "scale" && block.events.some((ev) => !eventDate(ev)) && (
            <p className="small warn-text" style={{ margin: 0 }}>To scale needs a date or time on every event. Until then they&apos;re evenly spaced.</p>
          )}
          {block.events.map((ev, i) => {
            const setEvent = (patch: Partial<typeof ev>) => set({ events: block.events.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
            const move = (d: number) => {
              const j = i + d;
              if (j < 0 || j >= block.events.length) return;
              const next = [...block.events];
              [next[i], next[j]] = [next[j], next[i]];
              set({ events: next });
            };
            return (
              <div key={i} className="row" style={{ gap: 4, alignItems: "flex-start" }}>
                {block.style === "steps" ? (
                  <input aria-label={`Step ${i + 1} number or label`} placeholder={String(i + 1)} value={ev.when ?? ""} onChange={(e) => setEvent({ when: e.target.value })} style={{ width: 80, flex: "0 0 auto" }} />
                ) : (
                  <DateParts n={i + 1} unit={unit} date={ev.date} fallback={ev.when} onChange={(date) => setEvent({ date, ...(date ? { when: undefined } : {}) })} />
                )}
                <input aria-label={`${block.style === "steps" ? "Step" : "Event"} ${i + 1} label`} placeholder="Label" value={ev.heading} onChange={(e) => setEvent({ heading: e.target.value })} style={{ flex: "1 1 140px" }} />
                <input aria-label={`${block.style === "steps" ? "Step" : "Event"} ${i + 1} line`} placeholder="A short line (optional)" value={ev.text ?? ""} onChange={(e) => setEvent({ text: e.target.value })} style={{ flex: "2 1 180px" }} />
                <button className="ghost small" aria-label="Move earlier" disabled={i === 0} onClick={() => move(-1)}>↑</button>
                <button className="ghost small" aria-label="Move later" disabled={i === block.events.length - 1} onClick={() => move(1)}>↓</button>
                <button className="ghost small" aria-label="Remove" disabled={block.events.length <= 2} onClick={() => set({ events: block.events.filter((_, j) => j !== i), highlight: block.highlight === undefined ? undefined : block.highlight === i ? undefined : block.highlight > i ? block.highlight - 1 : block.highlight })}>✕</button>
              </div>
            );
          })}
          <div className="row small" style={{ alignItems: "center" }}>
            <button className="small" disabled={block.events.length >= 12} onClick={() => set({ events: [...block.events, { when: "", heading: "" }] })}>+ Add {block.style === "steps" ? "a step" : "an event"}</button>
            {block.events.length > 10 && <span className="warn-text">More than ten is hard to read: consider splitting the page.</span>}
          </div>
        </div>
        );
      })()}
      {canBeLive(block) && <LiveDataPanel block={block} onChange={(b) => onChange(b)} />}
      {block.type === "poll" && block.check && <CheckEditor block={block} onChange={onChange} />}
      {block.type === "poll" && !block.check && (
        <>
          <select aria-label="Poll type" value={block.poll} onChange={(e) => set({ poll: e.target.value as typeof block.poll })} style={{ width: "auto" }}>
            <option value="choice">Multiple choice</option>
            <option value="rating">Rating scale</option>
            <option value="ranking">Ranking</option>
            <option value="text">Short text</option>
            <option value="wordcloud">Word cloud</option>
          </select>
          <input aria-label="Poll question" placeholder="Question" value={block.question} onChange={(e) => set({ question: e.target.value })} />
          {(block.poll === "choice" || block.poll === "ranking") && (
            <textarea
              aria-label="Options, one per line"
              rows={Math.max(3, block.options.length + 1)}
              value={block.options.join("\n")}
              onChange={(e) => set({ options: e.target.value.split("\n") })}
            />
          )}
          {block.poll === "choice" && (
            <label className="inline small">
              <input type="checkbox" checked={Boolean(block.multi)} onChange={(e) => set({ multi: e.target.checked || undefined })} /> Choose all that apply (people can pick more than one)
            </label>
          )}
          {block.poll === "text" && <CaptionContestFields block={block} onChange={(image) => set({ image })} />}
          {block.poll === "rating" && (
            <label className="inline">
              Scale 1 to
              <input type="number" min={2} max={10} value={block.scale ?? 5} onChange={(e) => set({ scale: Number(e.target.value) || 5 })} style={{ width: 70 }} />
            </label>
          )}
          <p className="muted small">Open the poll while presenting; results appear on this slide live. Free-text answers need your approval before the room sees them.</p>
        </>
      )}
      {block.type === "chart" && (
        <>
          <div className="row" style={{ alignItems: "flex-end" }}>
            <label className="small">
              Chart{" "}
              <select aria-label="Chart type" value={block.chart} onChange={(e) => set({ chart: e.target.value as ChartKind })} style={{ width: "auto" }}>
                {CHART_KINDS.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
              </select>
            </label>
            {block.chart === "stacked" && (
              <label className="inline small" title="Bars across, labels on the left: easier to read when labels are long">
                <input type="checkbox" checked={Boolean(block.horizontal)} onChange={(e) => set({ horizontal: e.target.checked || undefined })} /> Across
              </label>
            )}
            <label className="small">
              Values as{" "}
              <select aria-label="Unit" value={block.unit ?? "number"} onChange={(e) => set({ unit: e.target.value as ChartBlock["unit"] })} style={{ width: "auto" }}>
                <option value="number">numbers</option>
                <option value="percent">percent</option>
                <option value="currency">dollars</option>
              </select>
            </label>
            {block.chart !== "pie" && block.chart !== "slope" && block.chart !== "stacked" && (
              <label className="small">
                Reference line{" "}
                <input aria-label="Reference line" type="number" step="any" style={{ width: 100 }} placeholder={block.chart === "interval" ? "1 or 0" : "none"} value={block.reference ?? ""} onChange={(e) => set({ reference: e.target.value === "" ? undefined : Number(e.target.value) })} />
              </label>
            )}
            {block.chart !== "stacked" && block.chart !== "slope" && (
              <label className="small">
                Highlight{" "}
                <select aria-label="Highlight" value={block.highlight ?? ""} onChange={(e) => set({ highlight: e.target.value === "" ? undefined : Number(e.target.value) })} style={{ width: "auto" }}>
                  <option value="">nothing</option>
                  {block.labels.map((l, i) => <option key={i} value={i}>{l || `Label ${i + 1}`}</option>)}
                </select>
              </label>
            )}
          </div>
          <div className="row small" style={{ alignItems: "center" }}>
            <span className="muted" style={{ flex: 1 }}>{chartKind(block.chart).use}.</span>
            {(block.chart === "bar" || block.chart === "hbar") && <label className="inline"><input type="checkbox" checked={Boolean(block.rounded)} onChange={(e) => set({ rounded: e.target.checked })} /> Rounded tops</label>}
            <label className="inline"><input type="checkbox" checked={Boolean(block.shadow)} onChange={(e) => set({ shadow: e.target.checked })} /> Soft shadow</label>
          </div>
          {block.binding ? (
            <BoundData binding={block.binding} sources={sources} onUnlink={() => set({ binding: undefined })} />
          ) : (
            <ChartData block={block} onChange={(d) => set(d)} />
          )}
          {!block.binding && <p className="muted small">{chartKind(block.chart).data}</p>}
          {chartProblems(block).map((p, i) => <p key={i} className="small warn-text" style={{ margin: 0 }}>{p}</p>)}
          <input aria-label="Alt text" placeholder="What the chart shows (required)" value={block.alt} onChange={(e) => set({ alt: e.target.value })} />
          <input aria-label="Source" placeholder="Source of these figures" value={block.source ?? ""} onChange={(e) => set({ source: e.target.value })} />
        </>
      )}
    </section>
  );
}

/** The chart's data as text; the author's typing is kept as written and read on every change. */
function ChartData({ block, onChange }: { block: ChartBlock; onChange: (d: Pick<ChartBlock, "labels" | "series">) => void }) {
  const [text, setText] = useState(() => chartDataText(block));
  // Changed from elsewhere (undo, another editor): show it.
  useEffect(() => {
    if (chartDataText(parseChartData(text)) !== chartDataText(block)) setText(chartDataText(block));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block.labels, block.series]);
  return (
    <textarea
      aria-label="Chart data: first line is labels, then one line per series as name: values"
      rows={Math.max(3, block.series.length + 2)}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(parseChartData(e.target.value));
      }}
    />
  );
}

/**
 * A knowledge check (F-155): the question, its choices with the correct one
 * marked, the explanation, and the facts it rests on. Any change to what the
 * audience sees clears the approval, so the author approves what is shown.
 */
function CheckEditor({ block, onChange }: { block: PollBlock; onChange: (b: Block) => void }) {
  const check = block.check!;
  const edit = (patch: Partial<PollBlock>, keepApproval = false) =>
    onChange({ ...block, ...patch, provenance: undefined, check: { ...check, ...(patch.check ?? {}), approved: keepApproval ? (patch.check?.approved ?? check.approved) : false } } as Block);
  const filled = block.options.filter((o) => o.trim()).length;
  const ready = block.question.trim() && filled >= 2 && filled === block.options.length && check.correct >= 0 && check.correct < block.options.length;
  return (
    <div className="stack" style={{ gap: 8 }}>
      <label className="small">
        Question
        <input aria-label="Question" value={block.question} onChange={(e) => edit({ question: e.target.value })} />
      </label>
      <div className="stack" style={{ gap: 4 }} role="radiogroup" aria-label="Choices, with the correct one marked">
        <span className="small">Choices (mark the correct one)</span>
        {block.options.map((o, i) => (
          <div key={i} className="row" style={{ gap: 6, flexWrap: "nowrap" }}>
            <input type="radio" name={`correct-${block.id}`} aria-label={`Choice ${String.fromCharCode(65 + i)} is correct`} checked={check.correct === i} onChange={() => edit({ check: { ...check, correct: i } })} style={{ width: "auto" }} />
            <span className="small" style={{ width: 18 }}>{String.fromCharCode(65 + i)}.</span>
            <input aria-label={`Choice ${String.fromCharCode(65 + i)}`} value={o} onChange={(e) => edit({ options: block.options.map((x, j) => (j === i ? e.target.value : x)) })} />
            <button className="ghost small" aria-label="Remove choice" disabled={block.options.length <= 2} onClick={() => edit({ options: block.options.filter((_, j) => j !== i), check: { ...check, correct: check.correct === i ? -1 : check.correct > i ? check.correct - 1 : check.correct } })}>✕</button>
          </div>
        ))}
        {block.options.length < 5 && <button className="small ghost" style={{ justifySelf: "start" }} onClick={() => edit({ options: [...block.options, ""] })}>+ Choice</button>}
      </div>
      <label className="small">
        Explanation, shown with the answer
        <textarea rows={2} value={check.explanation} onChange={(e) => edit({ check: { ...check, explanation: e.target.value } })} />
      </label>
      {check.cites.length > 0 && (
        <div className="small">
          <span className="muted">Rests on:</span>
          <ul style={{ margin: "4px 0 0", paddingLeft: 18 }}>{check.cites.map((c, i) => <li key={i}>{c}</li>)}</ul>
        </div>
      )}
      <label className="inline small">
        <input type="checkbox" disabled={!ready} checked={check.approved} onChange={(e) => edit({ check: { ...check, approved: e.target.checked } }, true)} />
        <strong>Approved</strong>: this can be opened in the room
      </label>
      {!ready && <p className="small warn-text" style={{ margin: 0 }}>Before approving: a question, at least two choices with none empty, and the correct one marked.</p>}
      <p className="muted small" style={{ margin: 0 }}>Phones see the question and choices only. You reveal the answer on the screen when you&apos;re ready.</p>
    </div>
  );
}

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** A timeline event's date in the parts its timeline's points need: a year; a month and year; a day (year optional); a time; or a day and time. */
function DateParts({ n, unit, date, fallback, onChange }: { n: number; unit: TimelineUnit; date?: TimelineDate; fallback?: string; onChange: (d: TimelineDate | undefined) => void }) {
  const d = date ?? {};
  const num = (v: string, lo: number, hi: number) => (v.trim() === "" ? undefined : Math.min(hi, Math.max(lo, Math.round(Number(v)))));
  const set = (patch: Partial<TimelineDate>) => {
    const next: TimelineDate = { ...d, ...patch };
    for (const k of Object.keys(next) as (keyof TimelineDate)[]) if (next[k] === undefined) delete next[k];
    onChange(Object.keys(next).length ? next : undefined);
  };
  const has = (part: "year" | "month" | "day" | "time") => ({ year: ["year", "month", "day", "datetime"], month: ["month", "day", "datetime"], day: ["day", "datetime"], time: ["time", "datetime"] })[part].includes(unit);
  return (
    <span className="row" style={{ gap: 3, flex: "0 0 auto", flexWrap: "nowrap" }} title={!date && fallback ? `Written as “${fallback}”` : undefined}>
      {has("month") && (
        <select aria-label={`Event ${n} month`} value={d.month ?? ""} onChange={(e) => set({ month: e.target.value ? Number(e.target.value) : undefined })} style={{ width: 96 }}>
          <option value="">Month</option>
          {MONTH_NAMES.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
        </select>
      )}
      {has("day") && <input aria-label={`Event ${n} day`} type="number" placeholder="Day" min={1} max={31} value={d.day ?? ""} onChange={(e) => set({ day: num(e.target.value, 1, 31) })} style={{ width: 58 }} />}
      {has("year") && <input aria-label={`Event ${n} year`} type="number" placeholder={unit === "day" || unit === "datetime" ? "Year (optional)" : fallback || "Year"} value={d.year ?? ""} onChange={(e) => set({ year: num(e.target.value, 1, 9999) })} style={{ width: unit === "day" || unit === "datetime" ? 118 : 78 }} />}
      {has("time") && <input aria-label={`Event ${n} time`} type="time" value={d.hour !== undefined ? `${String(d.hour).padStart(2, "0")}:${String(d.minute ?? 0).padStart(2, "0")}` : ""} onChange={(e) => { const [h, m] = e.target.value.split(":"); set(e.target.value ? { hour: Number(h), minute: Number(m) } : { hour: undefined, minute: undefined }); }} style={{ width: 108 }} />}
    </span>
  );
}

/**
 * Meme maker: the author's caption over a picture, a line along the top and
 * one along the bottom. Empty lines leave the picture as it is.
 */
function MemeFields({ value, onChange, room }: { value?: MemeCaption; onChange: (m: MemeCaption | undefined) => void; room?: boolean }) {
  const [open, setOpen] = useState(Boolean(value?.top || value?.bottom));
  const put = (patch: MemeCaption) => {
    const m = { ...value, ...patch };
    onChange(m.top || m.bottom ? m : undefined);
  };
  if (!open && !room) return <button className="small ghost" style={{ alignSelf: "flex-start" }} onClick={() => setOpen(true)}>Caption it (meme)</button>;
  return (
    <fieldset className="stack meme-fields" style={{ gap: 6 }}>
      <legend className="small">{room ? "Your own caption (optional)" : "Caption it (meme)"}</legend>
      <input aria-label="Top line" placeholder={room ? "Top line: the setup, e.g. “When reviewer 2 asks for one more analysis”" : "Top line"} value={value?.top ?? ""} maxLength={120} onChange={(e) => put({ top: e.target.value })} />
      <input aria-label="Bottom line" placeholder={room ? "Bottom line: shown until the room's captions arrive" : "Bottom line"} value={value?.bottom ?? ""} maxLength={120} onChange={(e) => put({ bottom: e.target.value })} />
      <p className="muted small" style={{ margin: 0 }}>
        {room
          ? "The room's captions take the bottom line; your top line stays as the setup."
          : "Bold white capitals over the picture. Use a picture you may use (your own, the Library, or openly licensed) and keep its credit."}
      </p>
    </fieldset>
  );
}

/** Caption contest: a picture on a short-text poll; the room writes its captions. */
function CaptionContestFields({ block, onChange }: { block: PollBlock; onChange: (image: PollBlock["image"]) => void }) {
  const img = block.image;
  return (
    <div className="stack" style={{ gap: 6 }}>
      <div className="row small" style={{ alignItems: "center" }}>
        <ChooseFromLibrary
          kinds={["image"]}
          label={img?.src ? "Choose another picture" : "Make it a caption contest: choose a picture"}
          onChoose={(item) => onChange({ ...img, src: `library:${item.id}`, alt: item.alt || img?.alt || item.title, attribution: item.credit || img?.attribution })}
        />
        {img?.src && <button className="small ghost" onClick={() => onChange(undefined)}>Remove the picture</button>}
      </div>
      {!img?.src?.startsWith("library:") && (
        <input aria-label="Picture link" placeholder="…or a link to a picture (https://…)" value={img?.src ?? ""} onChange={(e) => onChange(e.target.value ? { alt: "", ...img, src: e.target.value } : undefined)} />
      )}
      {img?.src && (
        <>
          <input aria-label="Picture alt text" placeholder="Alt text (required)" value={img.alt} onChange={(e) => onChange({ ...img, alt: e.target.value })} />
          <input aria-label="Picture attribution" placeholder="Attribution / rights" value={img.attribution ?? ""} onChange={(e) => onChange({ ...img, attribution: e.target.value })} />
          <MemeFields room value={img.meme} onChange={(meme) => onChange({ ...img, meme })} />
          <p className="muted small" style={{ margin: 0 }}>The room writes captions on their phones; you approve each one, and approved captions take turns over the picture.</p>
        </>
      )}
    </div>
  );
}

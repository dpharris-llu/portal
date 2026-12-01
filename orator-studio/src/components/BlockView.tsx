"use client";
import type { Block, ChartBlock, ImageBlock, PollBlock } from "@/model/types";
import { useLive } from "./LiveContext";
import type { Theme } from "@/theme/types";
import { chartSeriesColors, primary } from "@/theme/rules";
import { Chart } from "./Chart";
import { LinkView, VideoView } from "./MediaBlocks";
import { useAssetUrl } from "@/lib/assets";
import { cardColumns } from "@/layout/engine";
import { TimelineView } from "./TimelineView";
import { Meme, hasMeme } from "./Meme";
import { useEffect, useState } from "react";

/** Live data shows where it's from and when: "Live · Loma Linda weather · 2:05 PM", or "as of" when the last refresh failed. */
function LiveNote({ block }: { block: Block }) {
  const live = "live" in block ? block.live : undefined;
  if (!live?.fetchedAt) return null;
  const t = new Date(live.fetchedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return <p className="b-live">{live.error ? `${live.name} · as of ${t}` : `Live · ${live.name} · ${t}`}</p>;
}

export function BlockView({ block, theme }: { block: Block; theme: Theme }) {
  const body = <BlockBody block={block} theme={theme} />;
  return "live" in block && block.live ? <div className="b-live-wrap">{body}<LiveNote block={block} /></div> : body;
}

function BlockBody({ block, theme }: { block: Block; theme: Theme }) {
  switch (block.type) {
    case "text":
      return <p className="b-text">{block.text}</p>;
    case "bullets":
      return (
        <ul className="b-bullets">
          {block.items.map((item, i) =>
            item.trim() ? (
              <li key={i} style={block.levels?.[i] ? { marginLeft: `${block.levels[i] * 1.2}em`, fontSize: "0.85em" } : undefined}>
                {item}
              </li>
            ) : null,
          )}
        </ul>
      );
    case "quote":
      return (
        <figure className="b-quote" style={{ borderColor: primary(theme).hex }}>
          <blockquote>{block.text}</blockquote>
          {block.attribution && <figcaption>{block.attribution}</figcaption>}
        </figure>
      );
    case "image":
      return <ImageView block={block} />;
    case "table":
      return (
        <table className="b-table">
          {block.caption && <caption>{block.caption}</caption>}
          <thead>
            <tr style={{ borderColor: primary(theme).hex }}>
              {block.header.map((h, i) => (
                <th key={i} scope="col">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (c === 0 ? <th key={c} scope="row">{cell}</th> : <td key={c}>{cell}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    case "chart":
      return <Chart block={block} theme={theme} />;
    case "poll":
      return <PollView block={block} theme={theme} />;
    case "link":
      return <LinkView block={block} theme={theme} />;
    case "video":
      return <VideoView block={block} theme={theme} />;
    case "cards":
      return (
        <div className="b-cards" style={{ gridTemplateColumns: `repeat(${cardColumns(block.cards.length)}, minmax(0, 1fr))` }}>
          {block.cards.map((c, i) => (
            <div key={i} className="b-card">
              {c.label && <span className="b-card-label" style={{ color: `var(--accent, ${primary(theme).hex})` }}>{c.label}</span>}
              {c.value && <span className="b-card-value" style={{ color: `var(--accent, ${primary(theme).hex})`, fontFamily: theme.fonts.heading }}>{c.value}</span>}
              {c.heading && <strong className="b-card-heading" style={{ fontFamily: theme.fonts.heading }}>{c.heading}</strong>}
              {c.text && <span className="b-card-text">{c.text}</span>}
              {c.items?.length ? <ul className="b-card-items">{c.items.map((x, j) => <li key={j}>{x}</li>)}</ul> : null}
            </div>
          ))}
        </div>
      );
    case "timeline":
      return <TimelineView block={block} theme={theme} />;
    case "stat":
      return (
        <figure className="b-stat">
          <span className="b-stat-value" style={{ color: `var(--accent, ${primary(theme).hex})`, fontFamily: theme.fonts.heading }}>{block.value || "—"}</span>
          {block.label && <span className="b-stat-label">{block.label}</span>}
          {block.source && <figcaption className="b-source">Source: {block.source}</figcaption>}
        </figure>
      );
  }
}

/**
 * A poll on a slide (A-03). Before results exist it shows the question and
 * options; while live, counts render as a chart block, and approved free text
 * as a list or word cloud.
 */
/**
 * Caption contest: the room captions the picture from their phones. Approved
 * captions take turns along the bottom (the newest first, then every few
 * seconds the next; held still for people who prefer less motion), under the
 * author's own top line if they wrote one. Before any arrive, the author's
 * caption shows, or the picture alone.
 */
function CaptionContest({ block, theme }: { block: PollBlock & { image: NonNullable<PollBlock["image"]> }; theme: Theme }) {
  const live = useLive();
  const r = live.results[block.id];
  const open = live.activePoll === block.id;
  const items = r?.kind === "texts" ? r.items : [];
  const [i, setI] = useState(0);
  useEffect(() => setI(Math.max(0, items.length - 1)), [items.length]);
  useEffect(() => {
    if (items.length < 2) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % items.length), 6000);
    return () => clearInterval(t);
  }, [items.length]);
  const own = block.image.meme;
  const caption = items.length ? { top: own?.top, bottom: items[i % items.length] } : own;
  const accent = primary(theme).hex;
  return (
    <div className="b-poll">
      {block.question && <p className="b-poll-q">{block.question}</p>}
      <div className="b-poll-meme">
        <Meme src={block.image.src} alt={block.image.alt} attribution={block.image.attribution} caption={caption} />
      </div>
      <p className="b-poll-status">
        {items.length ? <span style={{ color: accent }}>Caption {(i % items.length) + 1} of {items.length} from the room</span> : open ? "Caption contest open" : "Caption contest"}
        {open && live.join ? ` · join at ${live.join.host}/join, code ${live.join.code}` : ""}
      </p>
    </div>
  );
}

function PollView({ block, theme }: { block: PollBlock; theme: Theme }) {
  if (block.poll === "text" && block.image?.src) return <CaptionContest block={block as PollBlock & { image: NonNullable<PollBlock["image"]> }} theme={theme} />;
  return <ChoicePollView block={block} theme={theme} />;
}

function ChoicePollView({ block, theme }: { block: PollBlock; theme: Theme }) {
  const live = useLive();
  const r = live.results[block.id];
  const open = live.activePoll === block.id;
  const accent = primary(theme).hex;
  const status = (
    <p className="b-poll-status">
      {open ? "Poll open" : r ? "Poll closed" : "Poll"}
      {r ? ` · ${r.total} ${r.total === 1 ? "response" : "responses"}` : ""}
      {r?.kind === "counts" && r.average !== undefined && r.total > 0 ? ` · average ${r.average}` : ""}
      {open && live.join ? ` · join at ${live.join.host}/join, code ${live.join.code}` : ""}
    </p>
  );
  const head = <p className="b-poll-q">{block.question || "Poll question"}</p>;
  const check = block.check;
  const revealed = Boolean(check && check.correct >= 0 && live.revealed?.includes(block.id));
  const letter = (i: number) => String.fromCharCode(65 + i);
  const share = r && r.kind === "counts" && r.total > 0 && check ? Math.round(((r.counts[check.correct] ?? 0) / r.total) * 100) : null;
  const answer = revealed && check ? (
    <div className="b-check-answer">
      <strong>Answer: {letter(check.correct)}. {block.options[check.correct]}</strong>
      {share !== null && <span> · {share}% answered correctly</span>}
      {check.explanation && <p>{check.explanation}</p>}
    </div>
  ) : null;

  // Results stay off the screen until the presenter shows them (or reveals a check's answer).
  const hidden = block.poll !== "text" && live.shownResults !== undefined && !live.shownResults.includes(block.id) && !revealed;
  if (!r || r.total === 0 || hidden) {
    return (
      <div className="b-poll">
        {head}
        {(block.poll === "choice" || block.poll === "ranking") && (
          <ol className={`b-poll-options${check ? " lettered" : ""}`}>
            {block.options.map((o, i) => <li key={i} className={revealed && check?.correct === i ? "correct" : undefined}>{o}</li>)}
          </ol>
        )}
        {block.poll === "rating" && <p>Rate 1 to {block.scale ?? 5}</p>}
        {block.poll === "choice" && block.multi && !check && <p className="b-poll-status" style={{ margin: 0 }}>Choose all that apply</p>}
        {answer}
        {status}
      </div>
    );
  }
  if (r.kind === "counts" || r.kind === "ranking") {
    const chart: ChartBlock = {
      id: block.id,
      type: "chart",
      chart: check ? "hbar" : "bar",
      keepOrder: true,
      labels: check ? r.labels.map((l, i) => `${letter(i)}. ${l}`) : r.labels,
      series: [{ name: r.kind === "ranking" ? "Ranking points" : "Responses", values: r.kind === "ranking" ? r.scores : r.counts }],
      ...(revealed && check ? { highlight: check.correct } : {}),
      alt: `${block.question}: ${r.labels.map((l, i) => `${l} ${r.kind === "ranking" ? r.scores[i] : r.counts[i]}`).join(", ")}`,
    };
    return (
      <div className="b-poll">
        {head}
        <div className="b-poll-chart"><Chart block={chart} theme={theme} /></div>
        {answer}
        {status}
      </div>
    );
  }
  if (r.kind === "texts") {
    return (
      <div className="b-poll">
        {head}
        <ul className="b-poll-texts">{r.items.slice(-6).map((t, i) => <li key={i} style={{ borderColor: accent }}>{t}</li>)}</ul>
        {status}
      </div>
    );
  }
  const max = Math.max(1, ...r.words.map((w) => w.count));
  const colors = chartSeriesColors(theme, 6).filter((c) => !c.needsOutline);
  return (
    <div className="b-poll">
      {head}
      <p className="b-cloud" aria-label={`Word cloud: ${r.words.map((w) => `${w.word} ${w.count}`).join(", ")}`}>
        {r.words.map((w, i) => (
          <span key={w.word} style={{ fontSize: `${0.7 + (w.count / max) * 1.6}em`, color: colors[i % colors.length].color.hex }}>
            {w.word}
          </span>
        ))}
      </p>
      {status}
    </div>
  );
}

/** Thousands separators; decimals only when the value has them. */
export function fmt(v: number): string {
  return v.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(v) ? 0 : 2 });
}

/** Axis label size that keeps the longest word inside its group. */
function labelSize(labels: string[], groupW: number): number {
  const longest = Math.max(1, ...labels.flatMap((l) => l.split(/\s+/).map((w) => w.length)));
  return Math.max(12, Math.min(22, (groupW * 0.92) / (longest * 0.56)));
}

/** Split a label into at most two lines that fit the group width. */
function wrapLabel(label: string, groupW: number): string[] {
  const words = label.split(/\s+/);
  const perLine = Math.max(4, Math.floor((groupW * 0.92) / (labelSize([label], groupW) * 0.56)));
  if (label.length <= perLine || words.length === 1) return [label];
  let first = "";
  let i = 0;
  while (i < words.length && (first + " " + words[i]).trim().length <= perLine) first = (first + " " + words[i++]).trim();
  if (!first) first = words[i++];
  const rest = words.slice(i).join(" ");
  return [first, rest.length > perLine ? rest.slice(0, perLine - 1) + "…" : rest];
}

function ImageView({ block }: { block: ImageBlock }) {
  if (hasMeme(block.meme)) return <Meme src={block.src} alt={block.alt} attribution={block.attribution} caption={block.meme} />;
  return <PlainImage block={block} />;
}

function PlainImage({ block }: { block: ImageBlock }) {
  const { url, missing } = useAssetUrl(block.src);
  if (!block.src) return <div className="b-empty">Image: add a URL</div>;
  if (missing) return <div className="b-empty">Image not on this device</div>;
  return (
    <figure className="b-image">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && <img src={url} alt={block.alt} />}
      {block.attribution && <figcaption>{block.attribution}</figcaption>}
    </figure>
  );
}


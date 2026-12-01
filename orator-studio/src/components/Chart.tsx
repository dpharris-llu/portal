"use client";
/**
 * Charts on pages, drawn with Observable Plot (SVG, crisp at any size), and
 * pie charts with d3-shape (Plot doesn't draw them). Colors follow the
 * theme's chart rules (strong colors first, outlines on light ones); values
 * are written on the chart, so color is never the only way to read it.
 * Drawn at 800 × 440 and scaled with the page.
 */
import { useEffect, useRef, useState } from "react";
import * as Plot from "@observablehq/plot";
import { arc as d3arc, pie as d3pie } from "d3-shape";
import type { ChartBlock } from "@/model/types";
import type { Theme } from "@/theme/types";
import { chartSeriesColors } from "@/theme/rules";
import { intervalText, pieShares, rowsOf, valueText, type ChartRow } from "@/charts/spec";

const W = 800;
/** A soft drop shadow, the same in every chart: offset down and right, blurred, faint. */
const SHADOW_ID = "os-chart-shadow";
const shadowFilter = `<filter id="${SHADOW_ID}" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="2" dy="4" stdDeviation="3.5" flood-color="#0b1f3a" flood-opacity="0.28"/></filter>`;
const H = 440;
const MUTED = "#c3c8cf";

function palette(theme: Theme, n: number) {
  const c = chartSeriesColors(theme, Math.max(1, n));
  return { hex: c.map((x) => x.color.hex), light: c.map((x) => x.needsOutline) };
}

/** Room for the longest label, in pixels at the chart's font size. */
const labelRoom = (labels: string[], size: number, cap: number) => Math.min(cap, Math.max(40, ...labels.map((l) => l.length * size * 0.56)) + 16);

/** The Plot options for a chart, by kind. Exported for testing what is drawn. */
export function plotOptions(b: ChartBlock, theme: Theme, size: { width: number; height: number } = { width: W, height: H }): Plot.PlotOptions {
  const font = 20;
  const names = b.series.map((s, i) => s.name || `Series ${i + 1}`);
  const rows = rowsOf({ labels: b.labels, series: b.series.map((s, i) => ({ ...s, name: names[i] })) });
  const { hex, light } = palette(theme, b.series.length);
  const one = b.series.length === 1;
  const hl = b.highlight;
  const fillOf = (d: ChartRow) => (one ? (hl === undefined || d.i === hl ? hex[0] : MUTED) : hex[d.s]);
  const T = (d: ChartRow) => valueText(d.value, b.unit);
  const values = rows.map((r) => r.value);
  const span = (lo: number, hi: number, pad = 0.15) => [lo < 0 ? lo * (1 + pad) : 0, Math.max(hi, 0) * (1 + pad) || 1];
  /** For lines and before-and-after: the range of the values, not from zero, so differences show. */
  const fit = (lo: number, hi: number, pad = 0.25) => [lo - (hi - lo || Math.abs(hi) || 1) * pad, hi + (hi - lo || Math.abs(hi) || 1) * pad];
  const common: Plot.PlotOptions = {
    width: size.width,
    height: size.height,
    style: { fontFamily: theme.fonts.body, fontSize: `${font}px`, color: theme.text, background: "transparent", overflow: "visible" },
    color: { domain: names, range: hex },
  };
  const ref = b.reference === undefined ? [] : [b.reference];
  /** Rounded bar ends, in pixels: the far end only (the top of a column, the right of a horizontal bar). */
  const ROUND = 7;
  // Plot names corners by screen position: y1 is the top edge on screen, y2 the bottom.
  const top = b.rounded ? { ry1: ROUND } : {};
  const bottom = b.rounded ? { ry2: ROUND } : {};
  const end = b.rounded ? { rx2: ROUND } : {};
  const above = (data: ChartRow[], o: Plot.TextOptions) => [
    Plot.text(data.filter((d) => d.value >= 0), { ...o, dy: -10, lineAnchor: "bottom" }),
    Plot.text(data.filter((d) => d.value < 0), { ...o, dy: 10, lineAnchor: "top" }),
  ];

  switch (b.chart) {
    case "hbar": {
      const sorted = b.keepOrder ? rows : [...rows].sort((a, c) => c.value - a.value);
      const order = [...new Set(sorted.map((r) => r.label))];
      // Labels longer than the room on the left wrap onto two lines instead of running off the chart.
      const room = labelRoom(b.labels, font, 360);
      const wrap = Math.max(...b.labels.map((l) => l.length * font * 0.56)) + 16 > 360 && one;
      return {
        ...common,
        marginLeft: room,
        marginRight: 110,
        marginTop: 10,
        marginBottom: 10,
        x: { axis: null, domain: span(Math.min(0, ...values), Math.max(...values), 0.05) },
        y: { domain: order, label: null, tickSize: 0, padding: 0.2, ...(wrap ? { axis: null } : {}) },
        ...(one ? {} : { fy: { domain: order, label: null, tickSize: 0 } }),
        marks: [
          ...(wrap ? [Plot.axisY({ tickSize: 0, lineWidth: (room - 16) / font } as Plot.AxisOptions)] : []),
          one
            ? Plot.barX(rows, { y: "label", x: "value", fill: fillOf, className: "b-shape", ...end })
            : Plot.barX(rows, { fy: "label", y: "series", x: "value", fill: "series", className: "b-shape", ...end }),
          Plot.text(rows, { ...(one ? { y: "label" } : { fy: "label", y: "series" }), x: "value", text: T, textAnchor: "start", dx: 8 }),
          Plot.ruleX([0], { stroke: theme.text }),
          ...ref.map((r) => Plot.ruleX([r], { stroke: theme.text, strokeDasharray: "6,4" })),
        ],
      };
    }
    case "stacked": {
      const totals = b.labels.map((label, i) => ({ label, total: b.series.reduce((n, s) => n + Math.max(0, s.values[i] ?? 0), 0) }));
      const max = Math.max(1, ...totals.map((t) => t.total));
      // Across, in the order given: long labels read on the left, as in the original deck.
      if (b.horizontal)
        return {
          ...common,
          marginLeft: labelRoom(b.labels, font, 360),
          marginRight: 90,
          marginTop: 10,
          marginBottom: 10,
          y: { domain: b.labels, label: null, tickSize: 0, padding: 0.25 },
          x: { axis: null, domain: [0, max * 1.1] },
          marks: [
            Plot.barX(rows, { y: "label", x: "value", fill: "series", className: "b-shape" }),
            Plot.text(rows, Plot.stackX({ y: "label", x: "value", z: "series", text: (d: ChartRow) => (d.value > max * 0.08 ? T(d) : ""), fill: (d: ChartRow) => (light[d.s] ? theme.text : "white") })),
            Plot.text(totals, { y: "label", x: "total", text: (d: { total: number }) => valueText(d.total, b.unit), dx: 10, textAnchor: "start", fontWeight: "bold" }),
            Plot.ruleX([0], { stroke: theme.text }),
          ],
        };
      return {
        ...common,
        marginBottom: 50,
        marginTop: 34,
        x: { domain: b.labels, label: null, tickSize: 0, padding: 0.3 },
        y: { axis: null, domain: [0, max * 1.12] },
        marks: [
          Plot.barY(rows, { x: "label", y: "value", fill: "series", className: "b-shape" }),
          Plot.text(rows, Plot.stackY({ x: "label", y: "value", z: "series", text: (d: ChartRow) => (d.value > max * 0.06 ? T(d) : ""), fill: (d: ChartRow) => (light[d.s] ? theme.text : "white") })),
          Plot.text(totals, { x: "label", y: "total", text: (d: { total: number }) => valueText(d.total, b.unit), dy: -10, lineAnchor: "bottom", fontWeight: "bold" }),
          Plot.ruleY([0], { stroke: theme.text }),
        ],
      };
    }
    case "line":
      return {
        ...common,
        marginBottom: 50,
        marginTop: 40,
        marginLeft: 30,
        marginRight: 30,
        x: { type: "point", domain: b.labels, label: null, tickSize: 0, padding: 0.3 },
        y: { axis: null, domain: span(Math.min(...values), Math.max(...values), 0.2) },
        marks: [
          ...ref.map((r) => Plot.ruleY([r], { stroke: theme.text, strokeDasharray: "6,4" })),
          Plot.lineY(rows, { x: "label", y: "value", stroke: "series", z: "series", strokeWidth: 4, className: "b-shape" }),
          Plot.dot(rows, { x: "label", y: "value", fill: "series", r: 6 }),
          ...(hl === undefined ? [] : [Plot.dot(rows.filter((d) => d.i === hl), { x: "label", y: "value", r: 13, stroke: theme.text, strokeWidth: 3 })]),
          ...above(rows.filter((d) => d.i !== hl), { x: "label", y: "value", text: T }),
          Plot.text(rows.filter((d) => d.i === hl), { x: "label", y: "value", text: T, fontWeight: "bold", dy: -20, lineAnchor: "bottom" }),
        ],
      };
    case "interval": {
      const lows = rows.map((r) => r.low ?? r.value);
      const highs = rows.map((r) => r.high ?? r.value);
      const lo = Math.min(...lows, ...ref);
      const hi = Math.max(...highs, ...ref);
      const pad = (hi - lo) * 0.06 || 1;
      const n = b.series.length;
      const step = 14;
      return {
        ...common,
        marginLeft: labelRoom(b.labels, font, 300),
        marginRight: 230,
        marginTop: 10,
        marginBottom: 40,
        x: { domain: [lo - pad, hi + pad], label: null, nice: false, grid: false },
        y: { domain: b.labels, label: null, tickSize: 0, padding: 0.4 },
        marks: [
          ...ref.map((r) => Plot.ruleX([r], { stroke: theme.text, strokeDasharray: "6,4" })),
          ...b.series.flatMap((_, si) => {
            const data = rows.filter((r) => r.s === si);
            const dy = (si - (n - 1) / 2) * step;
            return [
              Plot.ruleY(data, { y: "label", x1: (d: ChartRow) => d.low ?? d.value, x2: (d: ChartRow) => d.high ?? d.value, stroke: hex[si], strokeWidth: 3, dy }),
              // Sizes and symbols are fixed per mark: as channels, Plot would scale them as data.
              Plot.dot(data.filter((d) => d.i !== hl), { y: "label", x: "value", fill: hex[si], r: 8, symbol: "square", dy }),
              Plot.dot(data.filter((d) => d.i === hl), { y: "label", x: "value", fill: hex[si], r: 13, symbol: "diamond", dy }),
              ...[false, true].map((bold) => Plot.text(data.filter((d) => (d.i === hl) === bold), { y: "label", x: hi + pad, text: (d: ChartRow) => intervalText(d.value, d.low, d.high, b.unit), textAnchor: "start", dx: 16, dy, fontWeight: bold ? "bold" : "normal" })),
            ];
          }),
        ],
      };
    }
    case "slope": {
      const left = rows.filter((d) => d.i === 0);
      const right = rows.filter((d) => d.i === 1);
      return {
        ...common,
        marginLeft: labelRoom(names.map((n, i) => `${n} ${valueText(b.series[i].values[0] ?? 0, b.unit)}`), font, 300),
        marginRight: 120,
        marginTop: 30,
        marginBottom: 50,
        x: { type: "point", domain: b.labels.slice(0, 2), label: null, tickSize: 0, padding: 0.1 },
        y: { axis: null, domain: fit(Math.min(...values), Math.max(...values), 0.15) },
        marks: [
          Plot.line(rows.filter((d) => d.i < 2), { x: "label", y: "value", stroke: "series", z: "series", strokeWidth: 4, className: "b-shape" }),
          Plot.dot(rows.filter((d) => d.i < 2), { x: "label", y: "value", fill: "series", r: 7 }),
          Plot.text(left, { x: "label", y: "value", text: (d: ChartRow) => (one ? T(d) : `${d.series} ${T(d)}`), textAnchor: "end", dx: -14 }),
          Plot.text(right, { x: "label", y: "value", text: T, textAnchor: "start", dx: 14, fontWeight: "bold" }),
        ],
      };
    }
    case "bar":
    default: {
      // Labels too long to sit under their columns (a poll's answers, say) would run into each other:
      // turn the chart on its side, labels on the left, in the order given.
      const group = size.width / Math.max(1, b.labels.length);
      const longest = Math.max(0, ...b.labels.map((l) => l.length * font * 0.56));
      if (longest > group * 0.95) return plotOptions({ ...b, chart: "hbar", keepOrder: true }, theme, size);
      return {
        ...common,
        marginBottom: 50,
        marginTop: 34,
        x: one ? { domain: b.labels, label: null, tickSize: 0, padding: 0.25 } : { axis: null, domain: names, padding: 0.1 },
        ...(one ? {} : { fx: { domain: b.labels, label: null, tickSize: 0, padding: 0.15 } }),
        y: { axis: null, domain: span(Math.min(...values), Math.max(...values)) },
        marks: [
          // Rounded at the far end: the top of a positive column, the bottom of a negative one.
          ...[rows.filter((d) => d.value >= 0), rows.filter((d) => d.value < 0)].map((data, neg) =>
            one ? Plot.barY(data, { x: "label", y: "value", fill: fillOf, className: "b-shape", ...(neg ? bottom : top) }) : Plot.barY(data, { fx: "label", x: "series", y: "value", fill: "series", className: "b-shape", ...(neg ? bottom : top) }),
          ),
          ...above(rows, one ? { x: "label", y: "value", text: T } : { fx: "label", x: "series", y: "value", text: T }),
          Plot.ruleY([0], { stroke: theme.text, strokeWidth: 2 }),
          ...ref.map((r) => Plot.ruleY([r], { stroke: theme.text, strokeDasharray: "6,4" })),
        ],
      };
    }
  }
}

/** Draw at the shape of the space given, so text stays readable in a short strip as in a tall box. */
function useShape(el: React.RefObject<HTMLDivElement | null>): number {
  const [height, setHeight] = useState(H);
  useEffect(() => {
    const node = el.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height: h } = e.contentRect;
      if (width > 0 && h > 0) setHeight(Math.round(Math.min(700, Math.max(170, (W * h) / width)) / 10) * 10);
    });
    ro.observe(node);
    return () => ro.disconnect();
  }, [el]);
  return height;
}

function PlotChart({ block, theme }: { block: ChartBlock; theme: Theme }) {
  const box = useRef<HTMLDivElement>(null);
  const height = useShape(box);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    try {
      const drawn = Plot.plot(plotOptions(block, theme, { width: W, height }));
      const svg = drawn instanceof SVGSVGElement ? drawn : drawn.querySelector("svg");
      if (svg && block.shadow) {
        svg.insertAdjacentHTML("afterbegin", `<defs>${shadowFilter}</defs>`);
        for (const g of svg.querySelectorAll(".b-shape")) g.setAttribute("filter", `url(#${SHADOW_ID})`);
      }
      el.replaceChildren(drawn);
    } catch (e) {
      console.error("Chart couldn't be drawn", e);
      el.textContent = "This chart couldn't be drawn: check its data.";
    }
    return () => el.replaceChildren();
  }, [block, theme, height]);
  return <div ref={box} className="b-plot" />;
}

function PieChart({ block, theme }: { block: ChartBlock; theme: Theme }) {
  const parts = pieShares(block);
  const { hex, light } = palette(theme, parts.length);
  const r = 190;
  const cx = 220;
  const cy = H / 2;
  const arcs = d3pie<(typeof parts)[number]>().value((d) => d.value).sort(null)(parts);
  const path = d3arc<(typeof arcs)[number]>().innerRadius(0).outerRadius(r);
  const at = d3arc<(typeof arcs)[number]>().innerRadius(r * 0.62).outerRadius(r * 0.62);
  const pct = (s: number) => `${Math.round(s * 100)}%`;
  /** Each slice's place: the centre, pulled out a little along its middle when highlighted. */
  const place = (a: (typeof arcs)[number], i: number) => {
    const [mx, my] = at.centroid(a);
    const out = block.highlight === i ? 12 : 0;
    const len = Math.hypot(mx, my) || 1;
    return `translate(${cx + (mx / len) * out}, ${cy + (my / len) * out})`;
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true" style={{ fontFamily: theme.fonts.body }}>
      {block.shadow && <defs dangerouslySetInnerHTML={{ __html: shadowFilter }} />}
      {/* The pie casts one shadow; the percentages sit above it, unshadowed. */}
      <g filter={block.shadow ? `url(#${SHADOW_ID})` : undefined}>
        {arcs.map((a, i) => (
          <path key={i} d={path(a) ?? ""} transform={place(a, i)} fill={hex[i]} stroke={light[i] ? theme.text : "#fff"} strokeWidth={2} />
        ))}
      </g>
      {arcs.map((a, i) => {
        const [mx, my] = at.centroid(a);
        return a.data.share >= 0.06 ? (
          <text key={`t${i}`} transform={place(a, i)} x={mx} y={my} textAnchor="middle" dominantBaseline="middle" fontSize={22} fontWeight="bold" fill={light[i] ? theme.text : "#fff"}>{pct(a.data.share)}</text>
        ) : null;
      })}
      {parts.map((p, i) => (
        <g key={`k${i}`} transform={`translate(460, ${Math.max(20, cy - (parts.length * 44) / 2) + i * 44})`}>
          <rect width={24} height={24} fill={hex[i]} stroke={light[i] ? theme.text : "none"} />
          <text x={36} y={19} fontSize={20} fill={theme.text} fontWeight={block.highlight === i ? "bold" : "normal"}>
            {p.label}: {valueText(p.value, block.unit)} ({pct(p.share)})
          </text>
        </g>
      ))}
    </svg>
  );
}

/** The key for several series, so color is never the only way to tell them apart. */
function Key({ block, theme }: { block: ChartBlock; theme: Theme }) {
  const { hex, light } = palette(theme, block.series.length);
  return (
    <div className="b-key" aria-hidden="true" style={{ fontFamily: theme.fonts.body }}>
      {block.series.map((s, i) => (
        <span key={i}>
          <i style={{ background: hex[i], outline: light[i] ? `1px solid ${theme.text}` : "none" }} />
          {s.name || `Series ${i + 1}`}
        </span>
      ))}
    </div>
  );
}

export function Chart({ block, theme }: { block: ChartBlock; theme: Theme }) {
  return (
    <figure className="b-chart" role="img" aria-label={block.alt || "Chart"}>
      {block.series.length > 1 && block.chart !== "pie" && block.chart !== "slope" && <Key block={block} theme={theme} />}
      {block.chart === "pie" ? <PieChart block={block} theme={theme} /> : <PlotChart block={block} theme={theme} />}
      {block.source && <figcaption className="b-source">Source: {block.source}</figcaption>}
    </figure>
  );
}

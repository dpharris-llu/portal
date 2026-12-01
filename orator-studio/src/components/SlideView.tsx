"use client";
/**
 * Renders a slide from the model: layout comes from the rule engine, colors from
 * theme tokens. Sizes are in container-query units, so the same slide renders as
 * a thumbnail, in the editor, or full screen.
 */
import { ThemePattern } from "./ThemePattern";
import { useState, type PointerEvent as ReactPointerEvent } from "react";
import type { Block, Rect, Slide } from "@/model/types";
import { HANDLES, nudge, resize, snapMove, type Guides, type Handle } from "@/layout/arrange";
import type { Theme } from "@/theme/types";
import { layoutSlide, SLIDE_W, type SlideLayout } from "@/layout/engine";
import { isDarkPage, type Frame } from "@/layout/frame";
import { BlockView } from "./BlockView";

const cq = (px: number) => `${((px / SLIDE_W) * 100).toFixed(3)}cqw`;

/**
 * Arranging a page by hand (direct editing, step 2): which box is selected
 * ("title" for the headline, else a block id), and where boxes move to. The
 * page drags, resizes and snaps; the editor keeps the arrangement.
 */
export interface ArrangeControls {
  /** The boxes selected; Shift-click adds or removes one. */
  selected: string[];
  onSelect: (ids: string[]) => void;
  /** Boxes' new places, while they move (many times a second). */
  onChange: (rects: Record<string, Rect>) => void;
  /** A move or resize finished. */
  onDone?: () => void;
  /** The theme's side margin, for snapping. */
  margin: number;
}
const pct = (n: number) => `${(n * 100).toFixed(3)}%`;

export function SlideView({
  slide,
  theme,
  layout,
  className = "",
  label,
  onClaimChange,
  claimPlaceholder = "Headline",
  frame,
  arrange,
}: {
  slide: Slide;
  theme: Theme;
  layout?: SlideLayout;
  className?: string;
  label?: string;
  /** Makes the headline editable in place; called when the author leaves it. */
  onClaimChange?: (claim: string) => void;
  claimPlaceholder?: string;
  /** Where the page sits in its talk: its section's label, its number, the footer. */
  frame?: Frame;
  /** Arranged by hand, in the editor: boxes drag, resize and snap. */
  arrange?: ArrangeControls;
}) {
  const l = layout ?? layoutSlide(slide, theme);
  const [guides, setGuides] = useState<Guides | null>(null);
  const rectOf = (id: string): Rect | undefined => (id === "title" ? l.title.rect : l.boxes.find((b) => b.blockId === id)?.rect);
  /** Start moving (or resizing from a handle) a box; drags under a few pixels are clicks that only select. */
  const begin = (e: ReactPointerEvent, id: string, mode: "move" | Handle) => {
    if (!arrange || e.button !== 0) return;
    const start = rectOf(id);
    const page = (e.currentTarget as HTMLElement).closest(".slide") as HTMLElement | null;
    if (!start || !page) return;
    // Pressing on words selects their box and puts the caret there; the box moves from elsewhere in it or its handle.
    if (mode === "move" && !e.shiftKey && (e.target as HTMLElement).closest(".in-place, .claim-edit") && !(e.target as HTMLElement).closest(".arrange-grip")) {
      e.stopPropagation();
      arrange.onSelect([id]);
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    // Shift-click adds a box to the selection, or takes it out.
    if (e.shiftKey && mode === "move") {
      arrange.onSelect(arrange.selected.includes(id) ? arrange.selected.filter((x) => x !== id) : [...arrange.selected, id]);
      return;
    }
    // Dragging one of several selected boxes moves them all; otherwise this box alone.
    const group = mode === "move" && arrange.selected.includes(id) && arrange.selected.length > 1 ? arrange.selected : [id];
    if (group.length === 1) arrange.onSelect([id]);
    const starts = Object.fromEntries(group.map((g) => [g, rectOf(g)]).filter(([, r]) => r)) as Record<string, Rect>;
    const R = page.getBoundingClientRect();
    const all = [{ id: "title", r: l.title.rect }, ...l.boxes.map((b) => ({ id: b.blockId, r: b.rect }))];
    const others = all.filter((o) => !group.includes(o.id)).map((o) => o.r);
    const x0 = e.clientX;
    const y0 = e.clientY;
    let moved = false;
    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - x0) / R.width;
      const dy = (ev.clientY - y0) / R.height;
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 4) return;
      moved = true;
      // Alt (Option) turns snapping off for fine placement.
      const res = mode === "move" ? snapMove({ ...start, x: start.x + dx, y: start.y + dy }, others, arrange.margin, ev.altKey) : resize(start, mode, dx, dy, others, arrange.margin, ev.altKey);
      setGuides(res.guides);
      if (mode !== "move" || group.length === 1) return arrange.onChange({ [id]: res.rect });
      // The group follows the dragged box (snapped), all stopping at the page's edges together.
      arrange.onChange(nudge(starts, res.rect.x - start.x, res.rect.y - start.y));
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      setGuides(null);
      if (moved) arrange.onDone?.();
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };
  const accent = theme.colors.find((c) => c.role === "primary")?.hex ?? theme.text;
  const dark = frame?.dark ?? isDarkPage(slide);
  // A quote or poll page whose headline is its own words shows them once.
  const only = slide.blocks.length === 1 ? slide.blocks[0] : undefined;
  // An event's cover (a theme with one): its brand, the talk's title and the details box.
  if (theme.cover && slide.pageType === "title") return <EventCover slide={slide} theme={theme} label={label} className={className} />;
  const repeats = !onClaimChange && Boolean(only && ((only.type === "quote" && only.text.trim() === slide.claim.trim()) || (only.type === "poll" && only.question.trim() === slide.claim.trim())));
  return (
    <div
      className={`slide ${dark ? "slide-dark" : ""} ${className}`}
      style={{ background: dark ? theme.dark ?? `linear-gradient(135deg, ${accent} 0%, color-mix(in srgb, ${accent} 55%, #000) 100%)` : theme.background, color: dark ? "#fff" : theme.text, fontFamily: theme.fonts.body, ["--accent" as string]: dark ? "#fff" : accent }}
      // Being edited, the page is a group of fields; elsewhere a picture of the slide.
      role={onClaimChange ? "group" : "img"}
      aria-label={label ?? `Slide: ${slide.claim}`}
      data-layout={l.name}
      data-page={slide.pageType ?? ""}
      data-arranging={arrange ? "" : undefined}
      // A click on the page around the boxes clears the selection.
      onPointerDown={arrange ? (e) => { if (e.target === e.currentTarget) arrange.onSelect([]); } : undefined}
    >
      {dark && theme.pattern && (
        <span className="slide-pattern right" aria-hidden="true"><ThemePattern tiles={9} /></span>
      )}
      {frame?.section !== undefined && (
        <span className="slide-section-no" style={{ left: pct(l.title.rect.x), top: pct(Math.max(0.05, l.title.rect.y - 0.2)), fontSize: cq(theme.sizes.title * 1.9), fontFamily: theme.fonts.heading }}>
          {String(frame.section).padStart(2, "0")}
        </span>
      )}
      {frame?.kicker && !dark && (
        <span className="slide-kicker" style={{ left: pct(l.title.rect.x), top: pct(l.title.rect.y - 0.055), fontSize: cq(theme.sizes.small * 0.85), color: accent }}>
          {frame.kicker}
        </span>
      )}
      {(frame?.footer || frame?.page) && slide.pageType !== "title" && (
        <span className="slide-footer" style={{ fontSize: cq(theme.sizes.small * 0.62) }}>
          <span>{frame.footer}</span>
          <span>{frame.page}</span>
        </span>
      )}
      {!repeats && <h2
        className={`slide-title${arrange ? " arrangeable" : ""}${arrange?.selected.includes("title") ? " selected" : ""}`}
        onPointerDown={arrange ? (e) => begin(e, "title", "move") : undefined}
        style={{
          left: pct(l.title.rect.x),
          top: pct(l.title.rect.y),
          width: pct(l.title.rect.w),
          height: pct(l.title.rect.h),
          fontSize: cq(l.title.fontPx),
          fontFamily: theme.fonts.heading,
          alignItems: l.name === "statement" || dark ? "center" : "flex-start",
        }}
      >
        {onClaimChange ? (
          <span
            key={`${slide.id}:${slide.claim}`}
            className="claim-edit"
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-label="Headline"
            data-placeholder={claimPlaceholder}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                (e.target as HTMLElement).blur();
              }
            }}
            onBlur={(e) => {
              const v = (e.currentTarget.textContent ?? "").replace(/\s+/g, " ").trim();
              if (v !== slide.claim) onClaimChange(v);
            }}
          >
            {slide.claim}
          </span>
        ) : (
          // Outside the editor an empty headline shows nothing: never placeholder text on a projector.
          slide.claim
        )}
      </h2>}
      {l.boxes.map((box, i) => (
        <div
          key={box.blockId}
          className={`slide-box${arrange ? " arrangeable" : ""}${arrange?.selected.includes(box.blockId) ? " selected" : ""}`}
          onPointerDown={arrange ? (e) => begin(e, box.blockId, "move") : undefined}
          data-type={slide.blocks[i]?.type}
          style={{
            left: pct(box.rect.x),
            top: pct(box.rect.y),
            width: pct(box.rect.w),
            height: pct(box.rect.h),
            fontSize: cq(theme.sizes.body * box.fontScale),
          }}
        >
          <BlockView block={slide.blocks[i] as Block} theme={theme} />
        </div>
      ))}
      {arrange?.selected.map((id) => {
        const r = rectOf(id);
        if (!r) return null;
        // One box: a handle to move it and eight to resize it. Several: a handle each, to move them together.
        return (
          <div key={id} className="arrange-frame" style={{ left: pct(r.x), top: pct(r.y), width: pct(r.w), height: pct(r.h) }}>
            <button type="button" className={`arrange-grip${r.y < 0.05 ? " inside" : ""}`} aria-label="Drag to move" title="Drag to move (hold Alt to stop snapping)" onPointerDown={(e) => begin(e, id, "move")}>⠿</button>
            {arrange.selected.length === 1 && HANDLES.map((h) => (
              <span key={h} className={`arrange-handle h-${h}`} aria-hidden="true" onPointerDown={(e) => begin(e, id, h)} />
            ))}
          </div>
        );
      })}
      {guides?.x.map((x, i) => <span key={`gx${i}`} className="arrange-guide v" style={{ left: pct(x) }} aria-hidden="true" />)}
      {guides?.y.map((y, i) => <span key={`gy${i}`} className="arrange-guide h" style={{ top: pct(y) }} aria-hidden="true" />)}
      {slide.freeform && (
        <div
          className="slide-freeform"
          style={{
            left: pct(slide.freeform.rect.x),
            top: pct(slide.freeform.rect.y),
            width: pct(slide.freeform.rect.w),
            height: pct(slide.freeform.rect.h),
            fontSize: cq(theme.sizes.body),
          }}
        >
          {slide.freeform.blocks.map((b) => (
            <BlockView key={b.id} block={b} theme={theme} />
          ))}
        </div>
      )}
    </div>
  );
}


/** The cover of a talk at an event: the pattern strip, the event's brand, the talk, and the details box. */
function EventCover({ slide, theme, label, className }: { slide: Slide; theme: Theme; label?: string; className: string }) {
  const c = theme.cover!;
  const lines = slide.blocks.flatMap((b) => (b.type === "bullets" ? b.items : b.type === "text" ? [b.text] : []));
  return (
    <div className={`slide slide-cover ${className}`} style={{ background: theme.background, fontFamily: theme.fonts.body }} role="img" aria-label={label ?? `Cover: ${slide.claim}`} data-page="title">
      {theme.pattern && <span className="slide-pattern left" aria-hidden="true"><ThemePattern tiles={9} /></span>}
      <div className="cover-body">
        <div className="cover-brand" style={{ color: c.brandColor, fontFamily: theme.fonts.heading, fontSize: cq(112) }}>{c.brand}</div>
        <div className="cover-name" style={{ color: c.nameColor, fontFamily: theme.fonts.heading, fontSize: cq(50) }}>{c.name}</div>
        <div className="cover-sub" style={{ fontSize: cq(40) }}>{c.sub}</div>
        <div className="cover-rule" style={{ background: c.rule }} />
        <div className="cover-title" style={{ color: c.nameColor, fontFamily: theme.fonts.heading, fontSize: cq(52) }}>{slide.claim}</div>
        {lines.length > 0 && <div className="cover-lines" style={{ fontSize: cq(24) }}>{lines.map((l, i) => <div key={i}>{l}</div>)}</div>}
        <div className="cover-box" style={{ background: c.boxColor, color: c.boxText, fontFamily: theme.fonts.heading, fontSize: cq(28) }}>
          {c.box.map((l, i) => <div key={i} style={{ fontStyle: i > 0 ? "italic" : undefined }}>{l}</div>)}
        </div>
      </div>
    </div>
  );
}

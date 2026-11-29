"use client";
/**
 * Renders a slide from the model: layout comes from the rule engine, colors from
 * theme tokens. Sizes are in container-query units, so the same slide renders as
 * a thumbnail, in the editor, or full screen.
 */
import type { Block, Slide } from "@/model/types";
import type { Theme } from "@/theme/types";
import { layoutSlide, SLIDE_W, type SlideLayout } from "@/layout/engine";
import { isDarkPage, type Frame } from "@/layout/frame";
import { BlockView } from "./BlockView";

const cq = (px: number) => `${((px / SLIDE_W) * 100).toFixed(3)}cqw`;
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
}) {
  const l = layout ?? layoutSlide(slide, theme);
  const accent = theme.colors.find((c) => c.role === "primary")?.hex ?? theme.text;
  const dark = frame?.dark ?? isDarkPage(slide);
  // A quote or poll page whose headline is its own words shows them once.
  const only = slide.blocks.length === 1 ? slide.blocks[0] : undefined;
  const repeats = !onClaimChange && Boolean(only && ((only.type === "quote" && only.text.trim() === slide.claim.trim()) || (only.type === "poll" && only.question.trim() === slide.claim.trim())));
  return (
    <div
      className={`slide ${dark ? "slide-dark" : ""} ${className}`}
      style={{ background: dark ? `linear-gradient(135deg, ${accent} 0%, color-mix(in srgb, ${accent} 55%, #000) 100%)` : theme.background, color: dark ? "#fff" : theme.text, fontFamily: theme.fonts.body, ["--accent" as string]: dark ? "#fff" : accent }}
      role="img"
      aria-label={label ?? `Slide: ${slide.claim}`}
      data-layout={l.name}
      data-page={slide.pageType ?? ""}
    >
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
        className="slide-title"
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
          className="slide-box"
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

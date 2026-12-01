"use client";
/**
 * Meme maker (product owner, December 1, 2026): a caption over a picture, in
 * the familiar style (bold white capitals with a black outline), a line along
 * the top and one along the bottom. The joke is the presenter's, or the
 * room's (a caption contest, see PollView); the picture is one they may use,
 * from their Library or the web, credited as any image is.
 *
 * The captions sit on the picture itself, not the box around it: the frame
 * takes the picture's shape inside whatever space the page gives it.
 */
import { useState } from "react";
import type { MemeCaption } from "@/model/types";
import { useAssetUrl } from "@/lib/assets";

/** Caption size: long lines get smaller so they still fit across the picture. */
export function memeSize(line: string): number {
  const n = line.trim().length;
  return n <= 24 ? 9 : n <= 48 ? 7 : n <= 90 ? 5.5 : 4.5;
}

export function hasMeme(m?: MemeCaption): boolean {
  return Boolean(m && (m.top?.trim() || m.bottom?.trim()));
}

export function Meme({ src, alt, attribution, caption, note }: { src: string; alt: string; attribution?: string; caption?: MemeCaption; note?: string }) {
  const { url, missing } = useAssetUrl(src);
  const [ratio, setRatio] = useState(4 / 3);
  if (!src) return <div className="b-empty">Picture: choose one to caption</div>;
  if (missing) return <div className="b-empty">Image not on this device</div>;
  const top = caption?.top?.trim() ?? "";
  const bottom = caption?.bottom?.trim() ?? "";
  const said = [top, bottom].filter(Boolean).join(" / ");
  return (
    <figure className="b-image b-meme">
      <div className="meme-area">
        <div className="meme-frame" style={{ ["--r" as string]: ratio }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {url && <img src={url} alt={said ? `${alt}. Caption: ${said}` : alt} onLoad={(e) => { const i = e.currentTarget; if (i.naturalWidth && i.naturalHeight) setRatio(i.naturalWidth / i.naturalHeight); }} />}
          {top && <p className="meme-line top" aria-hidden="true" style={{ fontSize: `${memeSize(top)}cqw` }}>{top}</p>}
          {bottom && <p className="meme-line bottom" aria-hidden="true" style={{ fontSize: `${memeSize(bottom)}cqw` }} key={bottom}>{bottom}</p>}
        </div>
      </div>
      {(attribution || note) && <figcaption>{[note, attribution].filter(Boolean).join(" · ")}</figcaption>}
    </figure>
  );
}

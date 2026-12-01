"use client";
/**
 * The join badge (product owner, December 2026): a small QR code and the join
 * code in the corner of the page on screen, so latecomers can join without the
 * page being replaced by the full join screen. The presenter switches it on
 * and off; it stays on from page to page until switched off.
 */
import { Qr } from "./Qr";

export function JoinBadge({ code, url }: { code: string; url: string }) {
  const host = new URL(url).host;
  return (
    <aside className="join-badge" aria-label={`Join at ${host}/join with code ${code}`}>
      <Qr url={url} size={160} label={`QR code to join with code ${code}`} />
      <span className="join-badge-text">
        <span>{host}/join</span>
        <strong>{code.slice(0, 3)} {code.slice(3)}</strong>
      </span>
    </aside>
  );
}

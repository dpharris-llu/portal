"use client";
/**
 * A drawer over the page: work that belongs to one item (reading a paper,
 * linking it to topics) opens here, so the list behind it stays as it was.
 * A side panel on wide screens, a full-height sheet on phones. Escape or the
 * close button dismisses it; focus moves into it when it opens. It slides in
 * from the right and back out when closed (still, for people who ask for
 * reduced motion).
 */
import { useCallback, useEffect, useRef, useState } from "react";

const SLIDE_MS = 220;

export function Drawer({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  const close = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return onClose();
    setClosing(true);
    window.setTimeout(onClose, SLIDE_MS);
  }, [onClose]);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [close]);
  return (
    <div className={`drawer-root${closing ? " closing" : ""}`}>
      <div className="drawer-backdrop" onClick={close} aria-hidden="true" />
      <div className="drawer" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={panel}>
        <header className="drawer-head">
          <strong>{title}</strong>
          <button className="small ghost" onClick={close} aria-label="Close">Close ✕</button>
        </header>
        <div className="drawer-body">{children}</div>
      </div>
    </div>
  );
}

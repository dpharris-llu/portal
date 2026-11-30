"use client";
/**
 * Every wait shows the twirling mark (product owner, November 30, 2026: "update
 * all of the '...' pauses with the spinning icon… It is more obvious when
 * something is taking time"). Rather than wrap each "Saving…", "Searching…" or
 * "Keeping…" by hand, this watches the page: any element whose words end in
 * "…" (or "...") gets data-busy, and the stylesheet puts the twirling mark in
 * front of it. When the words change, the mark goes.
 *
 * Left alone: slides (a truncated line ends in "…" too), anything typed (text
 * boxes, editable text), links (a shortened address ends in "…"), the chat's
 * answers and list, menus, text longer than a status line (an excerpt), and
 * anything that already shows a spinner (Working.tsx).
 */
import { useEffect } from "react";

export const endsBusy = (text: string) => /(…|\.\.\.)$/.test(text.trim());

const SKIP = ".slide, [contenteditable], textarea, input, select, option, a, .chat-msg, .chat-recent, [data-no-busy], .working, script, style";
/** Waits are short messages; a longer text ending in "…" is an excerpt, not a wait. */
const MAX = 140;

/** The element a busy message lives in, or null. */
export function busyHost(el: Element): boolean {
  if (el.closest(SKIP)) return false;
  if (el.querySelector(".spin-star, .spin-ring, .working")) return false;
  // Only elements that hold the words themselves, not a container of other blocks.
  const own = [...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? "").trim());
  const text = (el.textContent ?? "").trim();
  return own && text.length <= MAX && endsBusy(text);
}

export function BusyMarks() {
  useEffect(() => {
    const marked = new Set<Element>();
    let queued = false;
    const pending = new Set<Element>();
    const check = (el: Element) => {
      if (busyHost(el)) {
        if (!el.hasAttribute("data-busy")) el.setAttribute("data-busy", "");
        marked.add(el);
      } else if (marked.has(el)) {
        el.removeAttribute("data-busy");
        marked.delete(el);
      }
    };
    const flush = () => {
      queued = false;
      for (const el of marked) if (!el.isConnected || !busyHost(el)) { el.removeAttribute("data-busy"); marked.delete(el); }
      for (const el of pending) {
        if (!el.isConnected) continue;
        check(el);
        // New subtrees: look at each element inside that holds text.
        el.querySelectorAll("*").forEach((c) => { if (c.childNodes.length && endsBusy(c.textContent ?? "")) check(c); });
      }
      pending.clear();
    };
    const queue = (el: Element | null) => {
      if (!el) return;
      pending.add(el);
      if (!queued) { queued = true; requestAnimationFrame(flush); }
    };
    queue(document.body);
    const obs = new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === "attributes") continue;
        const target = r.target.nodeType === 3 ? r.target.parentElement : (r.target as Element);
        queue(target);
      }
    });
    obs.observe(document.body, { subtree: true, childList: true, characterData: true });
    return () => { obs.disconnect(); for (const el of marked) el.removeAttribute("data-busy"); };
  }, []);
  return null;
}

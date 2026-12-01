"use client";
/**
 * Editing in place (product owner, December 1, 2026: "make elements on the
 * slides … WYSIWYG editable", step 1). In Pages, a page's words are typed
 * where they sit: a text, a key point, a card, a table cell, a quote, a poll's
 * question and choices. Elsewhere (presenting, the room, thumbnails) the same
 * views render plain text, because no editor is provided.
 *
 * The editor provides `BlockEdit`: a function taking the changed block. Each
 * editable piece is an `InPlace`, which commits when the author leaves it.
 */
import { createContext, useContext, type KeyboardEvent } from "react";
import type { Block } from "@/model/types";

export const BlockEdit = createContext<((b: Block) => void) | null>(null);
export const useBlockEdit = () => useContext(BlockEdit);

/** The piece to take the caret as soon as it appears (a new key point after Enter). */
let pending: string | null = null;

function caretAtEnd(el: HTMLElement) {
  el.focus();
  const r = document.createRange();
  r.selectNodeContents(el);
  r.collapse(false);
  const s = window.getSelection();
  s?.removeAllRanges();
  s?.addRange(r);
}

/** Put the caret in the editable piece with this key (after adding a new key point, say). */
export function focusInPlace(key: string) {
  pending = key;
  // If it is already on the page (moving to an existing piece), go now; a new one takes it as it mounts.
  const el = document.querySelector<HTMLElement>(`[data-inplace="${CSS.escape(key)}"]`);
  if (el && el.isConnected && document.activeElement !== el) {
    requestAnimationFrame(() => {
      if (pending === key) {
        pending = null;
        const now = document.querySelector<HTMLElement>(`[data-inplace="${CSS.escape(key)}"]`);
        if (now) caretAtEnd(now);
      }
    });
  }
}

export function InPlace({
  value,
  onCommit,
  label,
  placeholder,
  multiline = false,
  editKey,
  onEnter,
  onEmptyBackspace,
}: {
  value: string;
  onCommit: (v: string) => void;
  /** What it is, for screen readers ("Key point 2"). */
  label: string;
  placeholder?: string;
  /** Enter makes a new line (a paragraph of text); otherwise Enter finishes. */
  multiline?: boolean;
  /** A stable key, so focus can move to it. */
  editKey?: string;
  /** Enter in a one-line piece: e.g. a new key point after this one. */
  onEnter?: (current: string) => void;
  /** Backspace in an empty piece: e.g. remove this key point. */
  onEmptyBackspace?: () => void;
}) {
  const editing = useBlockEdit();
  if (!editing) return <>{value}</>;
  const read = (el: HTMLElement) => {
    const t = el.innerText.replace(/ /g, " ");
    return multiline ? t.replace(/\n{3,}/g, "\n\n").trim() : t.replace(/\s+/g, " ").trim();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    const el = e.currentTarget;
    if (e.key === "Escape") {
      el.innerText = value;
      el.blur();
      return;
    }
    if (e.key === "Enter" && !(multiline && !e.metaKey && !e.ctrlKey)) {
      e.preventDefault();
      const v = read(el);
      if (onEnter) {
        // onEnter saves this piece's words with the new one; the blur that follows mustn't save them again over it.
        el.dataset.done = "1";
        onEnter(v);
      } else el.blur();
      return;
    }
    if (e.key === "Backspace" && onEmptyBackspace && !read(el)) {
      e.preventDefault();
      el.dataset.done = "1";
      onEmptyBackspace();
    }
  };
  return (
    <span
      key={value}
      className={`in-place${multiline ? " multiline" : ""}`}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      role="textbox"
      aria-label={label}
      aria-multiline={multiline || undefined}
      data-placeholder={placeholder ?? label}
      data-inplace={editKey}
      ref={(el) => {
        if (el && editKey && pending === editKey) {
          pending = null;
          caretAtEnd(el);
        }
      }}
      spellCheck
      onKeyDown={onKeyDown}
      // Clicking inside doesn't select the block's drag handle or start a drag (step 2).
      onPointerDown={(e) => e.stopPropagation()}
      onBlur={(e) => {
        if (e.currentTarget.dataset.done) return void delete e.currentTarget.dataset.done;
        const v = read(e.currentTarget);
        if (v !== value) onCommit(v);
      }}
    >
      {value}
    </span>
  );
}

/**
 * The room copy (product owner, November 30, 2026): in a live session the
 * audience sees the presentation on their own screens. They follow the
 * presenter, and may go back, but only to pages the presenter has shown;
 * never forward.
 *
 * At the start of a session the presenter's browser sends a copy of every
 * page as the room may see it: speaker notes removed, knowledge-check answers
 * removed (they arrive with the reveal), material set aside by a form switch
 * removed, and images turned into links that work without signing in, for a
 * week. The server keeps it a week (the room may later be allowed to save
 * it), and serves a device only the pages shown so far.
 */
import type { Block, Slide } from "@/model/types";
import type { Frame } from "@/layout/frame";

export interface RoomPageCopy {
  slide: Slide;
  frame: Frame;
  /** The sources this page rests on, numbered as in the talk's references, with the passages from them (tap a citation). */
  sources?: RoomSource[];
}

/**
 * A source as the room sees it (product owner, November 30, 2026: the room can
 * follow the chain back): its number in the talk's references, the full
 * reference, a link to open it, and the facts this page takes from it, each
 * with its quote and page and whether the presenter has checked it.
 */
export interface RoomSource {
  n: number;
  citation: string;
  short: string;
  link: string | null;
  /** The institution's own data (Our data): reported by the presenter, not a document to check against. */
  ours?: boolean;
  facts: { text: string; quote: string | null; page: number | null; checked: boolean; role: "supports" | "qualifies" | "contradicts" }[];
}

/** What the presenter sends: every page of the talk, backup pages too, made fit for the room. */
export interface RoomCopy {
  title: string;
  themeId: string;
  /** Narrative then backup, in order. */
  order: string[];
  /** Which of them are backup pages (left out of what the room saves unless shown). */
  backup?: string[];
  pages: Record<string, RoomPageCopy>;
  /** The presenter lets the room save the presentation with their notes (a week). */
  allowSave?: boolean;
}

/** What a device receives: only the pages shown so far, in the order they were first shown. */
export interface RoomPages {
  title: string;
  themeId: string;
  shown: string[];
  pages: Record<string, RoomPageCopy>;
  /** When the presenter allows saving: the address of the saved copy (/r/<saveId>). */
  saveId?: string;
}

/** What the room may save: the whole presentation (backup pages only if shown), for a week. */
export interface SavedRoom {
  code: string;
  title: string;
  themeId: string;
  pages: Array<RoomPageCopy & { id: string }>;
  expiresAt: string;
}

/** The pages saved: every narrative page, in order, and backup pages only if they were shown. */
export function savedPages(copy: RoomCopy, shown: string[]): Array<RoomPageCopy & { id: string }> {
  const backup = new Set(copy.backup ?? []);
  return copy.order.filter((id) => copy.pages[id] && (!backup.has(id) || shown.includes(id))).map((id) => ({ id, ...copy.pages[id] }));
}

export const ROOM_COPY_MAX_BYTES = 4 * 1024 * 1024;
export const ROOM_COPY_DAYS = 7;

/** A block as the room may see it. */
export function roomBlock(b: Block): Block {
  if (b.type === "poll" && b.check) {
    const rest = { ...b };
    delete rest.check;
    return rest;
  }
  return b;
}

/** A page as the room may see it: no notes, no import notes, no parked blocks, no unrevealed answers. */
export function roomSlide(s: Slide): Slide {
  const copy: Slide = { ...s, notes: "", blocks: s.blocks.map(roomBlock) };
  delete copy.importNotes;
  delete copy.parked;
  return copy;
}

/** The pages a device may have: those shown, and only those. */
export function servedPages(copy: RoomCopy, shown: string[]): RoomPages {
  const seen = shown.filter((id, i) => copy.pages[id] && shown.indexOf(id) === i);
  return { title: copy.title, themeId: copy.themeId, shown: seen, pages: Object.fromEntries(seen.map((id) => [id, copy.pages[id]])) };
}

/** Add a page to those shown (in the order first shown). */
export const withShown = (shown: string[], id: string) => (shown.includes(id) ? shown : [...shown, id]);

/**
 * Where a device may go from the page it's on: back through shown pages, and
 * forward only as far as the presenter's current page. Pages are ordered as
 * first shown.
 */
export function roomNav(shown: string[], viewing: string, current: string | null) {
  const at = shown.indexOf(viewing);
  const limit = current ? shown.indexOf(current) : shown.length - 1;
  return {
    back: at > 0 ? shown[at - 1] : null,
    forward: at >= 0 && at < limit ? shown[at + 1] : null,
    atLive: !current || viewing === current,
  };
}

/**
 * The deck model (spec section 5). A deck is a model of an argument:
 * slides hold a claim, evidence blocks and a presenter intent. Layout is
 * derived from this, never stored as positioned boxes (except freeform regions).
 */

import type { Mapping } from "@/sources/aggregate";

export type Id = string;

export type Intent = "inform" | "persuade" | "decide";

/** Who made a change. Every AI change is labeled (spec 9, guardrail 1). */
export interface Author {
  kind: "human" | "ai";
  id: string;
  /** For AI authors: the model or feature that produced the change. */
  via?: string;
}

export interface Provenance {
  author: Author;
  at: string;
  /** Source of a figure or claim, when bound or cited. */
  source?: string;
}

interface BlockBase {
  id: Id;
  /** Set when the block's current content came from AI. Persists into history and export. */
  provenance?: Provenance;
}

export interface TextBlock extends BlockBase {
  type: "text";
  text: string;
}

export interface BulletsBlock extends BlockBase {
  type: "bullets";
  items: string[];
  live?: LiveBinding;
  /** Indent level per item (0 = top). Omitted means all top level. */
  levels?: number[];
}

export interface ImageBlock extends BlockBase {
  type: "image";
  src: string;
  alt: string;
  attribution?: string;
  /** Meme maker: the author's own caption over the picture, top and bottom. */
  meme?: MemeCaption;
}

/** A meme's caption: a line over the top of the picture and one along the bottom. */
export interface MemeCaption {
  top?: string;
  bottom?: string;
}

export interface TableBlock extends BlockBase {
  type: "table";
  header: string[];
  rows: string[][];
  caption?: string;
  binding?: Binding;
}

export interface QuoteBlock extends BlockBase {
  type: "quote";
  text: string;
  attribution?: string;
}

/**
 * A block fed by a live data connection (0016): which connection, how many
 * points, and when the data on the page was fetched. The block holds the last
 * data fetched, so it shows (marked "as of") when the feed can't be reached.
 */
export interface LiveBinding {
  connectionId: string;
  /** The connection's name, shown on the page ("Loma Linda forecast"). */
  name: string;
  points: number;
  fetchedAt?: string;
  /** Keep updating while the page is on screen (otherwise: when the page is opened). */
  auto?: boolean;
  /** Why the last refresh failed, if it did. */
  error?: string;
}

/** Links a chart or table to confirmed figures in one of the deck's data sources. */
export interface Binding {
  sourceId: Id;
  seriesIds: Id[];
}

/**
 * Chart kinds (drawn with Observable Plot; pie with d3-shape):
 *   bar, hbar (horizontal, for ranked comparisons), stacked, line,
 *   interval (estimates with confidence intervals; a forest plot when a
 *   reference line is set), slope (before and after: two labels, a line per
 *   series), pie (one series, parts of a whole).
 */
export type ChartKind = "bar" | "hbar" | "stacked" | "line" | "interval" | "slope" | "pie";

export interface ChartBlock extends BlockBase {
  type: "chart";
  chart: ChartKind;
  labels: string[];
  /** Values per label; for intervals, each value's low and high ends. */
  series: { name: string; values: number[]; low?: number[]; high?: number[] }[];
  /** A reference line: 0 for a difference, 1 for a ratio (the "no effect" line of a forest plot), or a target. */
  reference?: number;
  /** The label to highlight (its index), such as the latest point or the pooled estimate. */
  highlight?: number;
  /** A soft drop shadow under bars, slices and lines (never 3D). */
  shadow?: boolean;
  /** Rounded ends on bars (the tops of vertical bars, the ends of horizontal ones); stacked bars stay square. */
  rounded?: boolean;
  /** Stacked bars run across instead of up (long category labels; imported horizontal stacked charts). */
  horizontal?: boolean;
  /** Horizontal bars in the given order instead of largest first (poll results: A, B, C). */
  keepOrder?: boolean;
  /** Text alternative describing what the chart shows. */
  alt: string;
  /** How value labels are written; plain numbers when omitted. */
  unit?: "currency" | "percent" | "number";
  /** Where the numbers came from. Required before a chart can be shown without a warning (guardrail 2). */
  source?: string;
  /** Set when the figures come from confirmed document data; the values above are a copy. */
  binding?: Binding;
  live?: LiveBinding;
}

export type PollKind = "choice" | "rating" | "ranking" | "text" | "wordcloud";

/** A live audience poll (A-02). Its results render on the slide as a chart while presenting (A-03). */
export interface PollBlock extends BlockBase {
  type: "poll";
  poll: PollKind;
  question: string;
  /** Choice and ranking polls. */
  options: string[];
  /** Rating polls: highest value. */
  scale?: number;
  /** Choice polls: "choose all that apply" (not for knowledge checks). */
  multi?: boolean;
  /**
   * A knowledge check (F-155): the correct choice (index; -1 until chosen), a
   * short explanation, the facts it rests on, and the author's approval. Only
   * approved checks can be opened in the room; phones never receive the
   * answer, which is revealed on the presenter's screen.
   */
  check?: { correct: number; explanation: string; cites: string[]; approved: boolean };
  /**
   * Caption contest (short-text polls): a picture the room captions from their
   * phones. Approved captions appear over it, meme-style; until then, the
   * author's own caption (if any) does.
   */
  image?: { src: string; alt: string; attribution?: string; meme?: MemeCaption };
}

/** One number, large, with what it measures (the "big number" form). The value is the author's or a confirmed figure's, never invented. */
export interface StatBlock extends BlockBase {
  type: "stat";
  /** As written: "12 points", "38%", "$1.2 million". */
  value: string;
  /** What it measures, in a few words. */
  label: string;
  source?: string;
  live?: LiveBinding;
}

/** A link on a page (F-162): its title, a short address, and a QR code the room can scan. */
export interface LinkBlock extends BlockBase {
  type: "link";
  url: string;
  title: string;
  /** Show a QR code (on unless turned off). */
  qr?: boolean;
  /** The Library item it came from, if any. */
  itemId?: string;
}

/** A video on a page (F-162), by link only: a still frame that plays when clicked. */
export interface VideoBlock extends BlockBase {
  type: "video";
  url: string;
  title: string;
  itemId?: string;
}

/** A row of cards (from designed slides): each with an optional number or label, a heading, and a little text or a few points. */
export interface CardsBlock extends BlockBase {
  type: "cards";
  cards: { value?: string; label?: string; heading: string; text: string; items?: string[] }[];
  live?: LiveBinding;
}

/**
 * Events in time or steps in order, on a horizontal line. A timeline puts
 * each event's date or label above its marker, evenly spaced or to scale;
 * steps are numbered markers joined by arrows.
 */
export interface TimelineDate {
  year?: number;
  month?: number;
  day?: number;
  hour?: number;
  minute?: number;
}

/** Years ("2019"), months ("Mar 2026"), days ("Mar 15", year optional), times of day ("2:30 PM"), or days and times. */
export type TimelineUnit = "year" | "month" | "day" | "time" | "datetime";

export interface TimelineBlock extends BlockBase {
  type: "timeline";
  style: "timeline" | "steps";
  /**
   * Timeline events have a date (year required; month 1–12, day, hour 0–23
   * and minute optional, shown only as precisely as given) and a label (the
   * heading). "when" is a free label for steps ("1", "Phase A") or for an
   * event whose date isn't known exactly ("Early 2027").
   */
  events: { date?: TimelineDate; when?: string; heading: string; text?: string }[];
  /** Timeline only: what the points are, which decides the date parts asked for and shown. */
  unit?: TimelineUnit;
  /** Timeline only: equal gaps (default), or gaps in proportion to the time between dates. */
  spacing?: "even" | "scale";
  /** The event to pick out ("we are here"). */
  highlight?: number;
  live?: LiveBinding;
}

export type Block = TextBlock | BulletsBlock | ImageBlock | TableBlock | QuoteBlock | ChartBlock | PollBlock | StatBlock | LinkBlock | VideoBlock | CardsBlock | TimelineBlock;
export type BlockType = Block["type"];

/** A rectangle in slide-relative units (0..1 on each axis). */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The escape hatch (principle 5): absolutely positioned blocks, exempt from layout rules. */
/**
 * A page arranged by hand (direct editing, step 2): the headline's box and each
 * block's box, where the author put them. Stored only once the author chooses
 * "Arrange by hand"; until then, and after "Back to automatic", the layout
 * engine places everything. Text sizes still fit each box (shrink to fit).
 * A block with no box here (added since) is placed where the automatic
 * layout would put it. Stacking follows the blocks' order: later on top.
 */
export interface Arrangement {
  title: Rect;
  boxes: Record<Id, Rect>;
}

export interface FreeformRegion {
  rect: Rect;
  blocks: Block[];
}

export interface SlideFlags {
  /** Voice commands may never put this slide on screen (L-06). */
  neverShowOnVoice?: boolean;
  /** Sending this slide to the audience needs a second confirmation (L-06). */
  requireConfirm?: boolean;
}

export interface Slide {
  id: Id;
  /** The one thing this slide says. Rendered as the title. */
  claim: string;
  intent: Intent;
  blocks: Block[];
  notes: string;
  flags: SlideFlags;
  freeform?: FreeformRegion;
  /** Arranged by hand: where the headline and each block sit (absent: automatic layout). */
  arranged?: Arrangement;
  /** Name of a layout to force instead of the automatic choice. */
  layoutOverride?: string;
  /** The argument point this slide was drafted from, so argument changes can show which slides they affect. */
  pointId?: string;
  /** What PPTX import could not convert or had to guess; cleared once reviewed (F-006). */
  importNotes?: string[];
  /** The outline item this page was drafted from (F-152), or the section whose page it is. */
  itemId?: string;
  sectionId?: string;
  /** The page type it was drafted as (src/build/pageTypes.ts). */
  pageType?: string;
  /** For an assertion page, its form (src/build/forms.ts): evidence, big number, chart, comparison, quote, case. */
  form?: string;
  /** Blocks set aside by a form switch, not shown, so switching back finds them as they were. */
  parked?: Block[];
}

export interface DeckMeta {
  title: string;
  goal: string;
  audience: string;
  timeLimitMin: number;
  takeaway: string;
  themeId: string;
  /** The presentation these slides were drafted from (F-136). */
  presentationId?: string;
  /** The Research argument these slides were drafted from (F-016), and its version at the time (the earlier model). */
  argumentId?: string;
  argumentVersion?: number;
}

/** One document a data source was read from, such as one month's report. */
export interface SourceDocument {
  id: Id;
  name: string;
  /** Column heading, e.g. "Jan 2026". */
  period: string;
  pages: number;
}

/** One figure: read from a page, or typed in by the author where the document had none. */
export interface SourceFigure {
  value: number | null;
  raw?: string;
  page?: number;
  /** For data URL sources: the field, or how the figure was combined from it. */
  path?: string;
  entered?: boolean;
}

/** A labeled figure across all the source's documents, confirmed by a person before use. */
export interface SourceSeries {
  id: Id;
  label: string;
  unit: "currency" | "percent" | "number";
  /** One per document, in document order. */
  figures: SourceFigure[];
  confirmedAt: string;
  confirmedBy: string;
  /** A target, budget or reference value the author supplied, shown beside the row it applies to. */
  role?: "comparison";
  compareTo?: Id;
}

/** Figures read from a set of documents (spec: start from documents). */
/** Where a data URL source came from, and how its fields were mapped, so it can be refreshed (F-014). */
export interface UrlOrigin {
  url: string;
  fetchedAt: string;
  sha256: string;
  contentType: string;
  format: "json" | "xml" | "csv";
  mapping: Mapping;
  /** The fetched response, kept as a snapshot in this browser's asset store. */
  snapshotAssetId?: string;
}

export interface DataSource {
  id: Id;
  name: string;
  kind: "documents" | "url";
  origin?: UrlOrigin;
  documents: SourceDocument[];
  series: SourceSeries[];
  createdAt: string;
}

/** A finding, limitation or method detail from a paper, with the exact words it rests on. */
export interface PaperClaim {
  /** "P1-C2": paper 1, claim 2. */
  id: Id;
  kind: "finding" | "limitation";
  /** Plain-language statement; any number in it is printed on the cited page. */
  text: string;
  /** Copied word for word from the page ("..." may skip text). */
  quote: string;
  page: number;
  confirmedAt: string;
}

/** A research paper used as evidence, read by Claude and checked against its own text. */
export interface Paper {
  /** "P1", "P2"; also its reference number. */
  id: Id;
  fileName: string;
  pages: number;
  citation: { title: string; authors: string[]; year?: string; venue?: string; doi?: string };
  design?: string;
  sample?: string;
  claims: PaperClaim[];
  /** The PDF, kept in this browser's asset store. */
  pdfAssetId?: string;
  readAt: string;
  via: string;
}

export interface Deck {
  id: Id;
  tenantId: Id;
  meta: DeckMeta;
  /** The main narrative, in order. */
  narrative: Id[];
  /** Backup material, reachable by search and jump but not by "next". */
  backup: Id[];
  slides: Record<Id, Slide>;
  /** Confirmed figures that charts and tables can be bound to. */
  sources?: Record<Id, DataSource>;
  /** Research papers the deck cites. */
  papers?: Record<Id, Paper>;
  /** Number of operations applied. */
  version: number;
}

export type Section = "narrative" | "backup";

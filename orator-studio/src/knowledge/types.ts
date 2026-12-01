/**
 * The knowledge model (spec section 5). Row shapes match the database tables
 * in supabase/migrations/0006_knowledge.sql, so nothing is translated between
 * the app and the store.
 *
 *   Body of Knowledge (Discover): Source ─has─▶ Fact
 *   Topic Library (Curate):       Topic ─has─▶ Observation, Assertion
 *   Assertion ◀─AssertionFact─▶ Fact  (supports / qualifies / contradicts)
 *   Presentation (Build): purpose, audience ─▶ topics ─▶ chosen assertions
 */

import type { PresentationKind } from "@/build/presentationTypes";

export type Id = string;

export type SourceKind = "paper" | "report" | "trial" | "statistic" | "scripture" | "document" | "data" | "web" | "own_writing" | "own_knowledge";
export type SourceOrigin = "yours" | "discovered" | "ingested" | "copied";
export type Access = "full text" | "abstract" | "registry record" | "typed" | "record";
export type Status = "active" | "discarded";

export interface Source {
  id: Id;
  owner_id: Id;
  kind: SourceKind;
  title: string;
  citation: string;
  short: string;
  url: string | null;
  year: string | null;
  /** Study design and sample, as reported ("randomized controlled trial", "412 adults with type 2 diabetes"). */
  design: string | null;
  sample: string | null;
  origin: SourceOrigin;
  access: Access | null;
  /** doi, pmid, pmcid, openalex, nct; for Scripture: version and reference. */
  ids: Record<string, string>;
  /** Names for "pages" that are really sections (full texts from PubMed Central). */
  page_labels: Record<string, string>;
  annotation: string;
  annotation_by: "author" | "claude" | null;
  /** Topics given to the source directly (0017); it also shows its facts' topics, worked out when read. */
  topics: string[];
  is_public: boolean;
  copied_from: Id | null;
  fetched_at: string | null;
  status: Status;
  discard_reason: string | null;
  created_at: string;
  updated_at: string;
}

export type FactKind = "finding" | "limitation" | "figure" | "note" | "scripture" | "statement";

export interface Fact {
  id: Id;
  source_id: Id;
  owner_id: Id;
  kind: FactKind;
  text: string;
  quote: string | null;
  page: number | null;
  /** True when the app checked the quote (and its numbers) against the source. */
  checked: boolean;
  /** Topics of this fact (0018); they roll up to its source and across to assertions it supports. */
  topics: string[];
  status: Status;
  discard_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface Topic {
  id: Id;
  owner_id: Id;
  name: string;
  description: string;
  keywords: string[];
  created_at: string;
  updated_at: string;
}

export interface TopicSource {
  topic_id: Id;
  source_id: Id;
  /** Why this source matters to this topic. */
  note: string;
  linked_by: "author" | "auto" | "claude";
  created_at: string;
}

export interface Observation {
  id: Id;
  topic_id: Id;
  made_by: "author" | "claude";
  author_id: Id;
  text: string;
  /** Claude's view from general knowledge, kept apart from what the facts show. */
  general_knowledge: string | null;
  fact_ids: Id[];
  question: string | null;
  /** What the app's checks found: citations that aren't facts of the topic, numbers not in the facts cited. */
  problems: string[];
  created_at: string;
}

export type AssertionOrigin = "typed" | "from_observation" | "own_writing";

export interface Assertion {
  id: Id;
  topic_id: Id;
  author_id: Id;
  text: string;
  origin: AssertionOrigin;
  observation_id: Id | null;
  /** The author's own words, for an assertion taken from their writing. */
  own_fact_id: Id | null;
  /** An enhanced assertion builds on someone else's. */
  builds_on: Id | null;
  still_held: boolean;
  created_at: string;
  updated_at: string;
}

export type LinkRole = "supports" | "qualifies" | "contradicts";

export interface AssertionFact {
  assertion_id: Id;
  fact_id: Id;
  role: LinkRole;
  note: string;
  created_at: string;
}

/**
 * Archive and Trash (0026): nothing the person owns is erased by the app.
 * Archived: out of sight, back any time. Deleted: in Trash, back from there.
 */
export interface Shelved {
  archived_at?: string | null;
  deleted_at?: string | null;
  deleted_by?: Id | null;
}
export type Shelf = "active" | "archived" | "deleted";
/** Which shelf a row is on: Trash wins over Archived. */
export const shelfOf = (r: Shelved): Shelf => (r.deleted_at ? "deleted" : r.archived_at ? "archived" : "active");

export interface Presentation extends Shelved {
  /** The room may save it with their notes, for a week after a live session (0022). */
  room_can_save?: boolean;
  id: Id;
  owner_id: Id;
  title: string;
  /** What kind of talk (F-148): shapes the suggested outline and the default pace. */
  kind: PresentationKind;
  purpose: string;
  audience: string;
  minutes: number | null;
  /** Where it is given ("Nursing Grand Rounds"), and when. */
  event: string;
  presented_on: string | null;
  /** Minutes per page, when the author sets their own; null uses the type's default. */
  pace: number | null;
  created_at: string;
  updated_at: string;
}

export interface PresentationTopic {
  presentation_id: Id;
  topic_id: Id;
  position: number;
}

export interface PresentationAssertion {
  presentation_id: Id;
  assertion_id: Id;
  topic_id: Id;
  position: number;
}

export type Role = "owner" | "collaborator" | "viewer";

export interface Member {
  object_type: "topic" | "presentation";
  object_id: Id;
  user_id: Id;
  role: "collaborator" | "viewer";
  added_by: Id | null;
  created_at: string;
}

export interface Comment {
  id: Id;
  object_type: "assertion" | "topic" | "presentation";
  object_id: Id;
  author_id: Id;
  text: string;
  resolved: boolean;
  created_at: string;
}

export interface ReviewFlag {
  id: Id;
  object_type: "assertion" | "presentation";
  object_id: Id;
  reason: string;
  cause_type: "fact" | "source" | "assertion" | null;
  cause_id: Id | null;
  created_at: string;
  resolved_at: string | null;
}

export interface SearchRun {
  id: Id;
  owner_id: Id;
  topic_id: Id | null;
  record: unknown;
  created_at: string;
}

/** The ingestion engine (0009): one ingestion, its items, and sources worth exploring. */
export type IngestStatus = "collecting" | "reading" | "review" | "done" | "cancelled";
export interface IngestJob {
  id: Id;
  owner_id: Id;
  title: string;
  status: IngestStatus;
  batch_id: string | null;
  method: string | null;
  estimate_usd: number | null;
  /** Topics Claude proposed from the readings, before the author accepts them. */
  topics: ProposedTopic[] | null;
  error: string | null;
  created_at: string;
  updated_at: string;
}
export interface ProposedTopic {
  name: string;
  keywords: string[];
  description: string;
  /** Positions of the items it draws on. */
  items: number[];
  /** Set when the author accepted it (the new or matching topic) or dismissed it. */
  topic_id?: Id | null;
  dismissed?: boolean;
}
export type ItemStatus = "waiting" | "no_text" | "reading" | "read" | "failed" | "kept" | "skipped";
export interface IngestItem {
  id: Id;
  job_id: Id;
  owner_id: Id;
  /** The author's own writing, or others' work they collected. */
  kind: "own" | "collected";
  origin: "openalex" | "upload" | "library";
  title: string;
  citation: string;
  short: string;
  year: string | null;
  ids: Record<string, string>;
  access: Access | null;
  pages: { page: number; text: string }[] | null;
  page_labels: Record<string, string>;
  referenced: string[];
  status: ItemStatus;
  /** Claude's checked reading (CheckedReading, plus statements for own writing). */
  reading: unknown;
  shared: boolean;
  error: string | null;
  source_id: Id | null;
  position: number;
  created_at: string;
  updated_at: string;
}
export interface ToExplore {
  id: Id;
  owner_id: Id;
  title: string;
  year: string | null;
  ids: Record<string, string>;
  url: string | null;
  came_from: string;
  came_from_item: Id | null;
  status: "waiting" | "kept" | "dismissed";
  created_at: string;
}

/** The outline (0011): a presentation's sections and items, in order (F-150, F-151). */
/** Removed from the Plan, not erased (0027): when, and the step it was removed in (one id for everything removed together). */
export interface Removable {
  removed_at?: string | null;
  removed_batch?: string | null;
}

export interface OutlineSection extends Removable {
  id: Id;
  presentation_id: Id;
  position: number;
  title: string;
  /** Whether the section opens with its own page (a divider). */
  section_page: boolean;
  /** Set once saved to the Topic Library: the topic it was filed as. */
  topic_id: Id | null;
  created_at: string;
}
export interface OutlineItem extends Removable {
  id: Id;
  presentation_id: Id;
  section_id: Id;
  position: number;
  /** A page type id (src/build/pageTypes.ts). */
  page_type: string;
  /** The author's wording; for an assertion item, the assertion itself. Empty until written. */
  label: string;
  /** What the item is for; Claude's when it suggested the item. */
  intent: string;
  minutes: number | null;
  /** Unused since 0018: an assertion's topics come from its linked facts. */
  topics: string[];
  suggested_by: "author" | "claude";
  /** Set once saved to the Topic Library: the assertion it was filed as. */
  assertion_id: Id | null;
  created_at: string;
  updated_at: string;
}

/** A fact linked directly to an outline item (0012), as an assertion's facts are. */
export interface OutlineItemFact {
  item_id: Id;
  fact_id: Id;
  presentation_id: Id;
  role: LinkRole;
  created_at: string;
}

/** The Library (0013): images, files and links that aren't evidence (F-160). */
export type LibraryKind = "image" | "file" | "link" | "video";
export interface LibraryItem extends Shelved {
  id: Id;
  owner_id: Id | null;
  /** A person's own, or the LLU library (added by administrators, used by everyone). */
  scope: "personal" | "llu";
  kind: LibraryKind;
  role: "illustration" | "evidence";
  title: string;
  tags: string[];
  url: string | null;
  /** The file's name in storage: "<user>/<id>-<name>" online, "local:<id>" in local mode. */
  storage_path: string | null;
  mime: string | null;
  size_bytes: number | null;
  width: number | null;
  height: number | null;
  alt: string;
  credit: string;
  /** For an image kept as evidence: its source in the Body of Knowledge. */
  source_id: Id | null;
  created_at: string;
  updated_at: string;
}

/** A Library item attached to a presentation (0014); `shared` puts it on the audience's phones. */
export interface PresentationMaterial {
  presentation_id: Id;
  item_id: Id;
  position: number;
  shared: boolean;
  /** While shared, the private token in its lasting link (/m/<token>); cleared when unshared. */
  share_token: string | null;
  created_at: string;
}

/** A host an administrator approved for live data (0016): the server fetches only from these. */
export interface DataHost {
  host: string;
  added_by: Id | null;
  created_at: string;
}

/**
 * Which part of a feed holds the points, and how each becomes a point: its
 * time, its label (a template such as "{temperature}°{temperatureUnit} {shortForecast}"),
 * its value and an optional line. Paths are dotted ("properties.periods").
 * "follow" names a field in the first response that holds the address to
 * fetch next (the National Weather Service gives a location's forecast that
 * way), or is an address with fields in braces filled from the first response
 * (PubMed: search for the newest articles' ids, then fetch their details).
 */
export interface DataMapping {
  follow?: string;
  list?: string;
  time?: string;
  label?: string;
  value?: string;
  text?: string;
  /** A field holding the feed's offset from UTC in seconds, for times written without one (Open-Meteo). */
  offset?: string;
  /** Weather codes to words: "wmo" adds a {weather} field ("Partly cloudy") from {weather_code}. */
  codes?: "wmo";
  /** Newest first, past points included (publications, recalls); otherwise from now on (forecasts). */
  recent?: boolean;
  /** A trusted news feed (RSS or Atom): Find evidence's Latest news draws on these, filtered by topic. */
  news?: boolean;
}

/** A live data connection (0016), set up by an administrator, usable on anyone's pages. */
export interface DataConnection {
  id: Id;
  owner_id: Id | null;
  name: string;
  url: string;
  refresh_minutes: number;
  mapping: DataMapping;
  note: string;
  created_at: string;
  updated_at: string;
}

/** Ask Claude (0023): one chat, private to its owner; the last 20 are kept. */
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  /** For Claude's answers: the model that wrote it. */
  model?: string;
  /** Three follow-up questions suggested with the answer. */
  followUps?: string[];
}
export interface Chat extends Shelved {
  id: Id;
  owner_id: Id;
  title: string;
  messages: ChatMessage[];
  presentation_id: Id | null;
  created_at: string;
  updated_at: string;
}

/** Every table, by name: the data layer works over these. */
export interface Tables {
  sources: Source;
  facts: Fact;
  topics: Topic;
  topic_relations: { topic_id: Id; related_id: Id };
  topic_sources: TopicSource;
  observations: Observation;
  assertions: Assertion;
  assertion_facts: AssertionFact;
  presentations: Presentation;
  presentation_topics: PresentationTopic;
  presentation_assertions: PresentationAssertion;
  members: Member;
  comments: Comment;
  review_flags: ReviewFlag;
  search_runs: SearchRun;
  ingest_jobs: IngestJob;
  ingest_items: IngestItem;
  to_explore: ToExplore;
  outline_sections: OutlineSection;
  outline_items: OutlineItem;
  outline_item_facts: OutlineItemFact;
  library_items: LibraryItem;
  presentation_materials: PresentationMaterial;
  data_hosts: DataHost;
  data_connections: DataConnection;
  chats: Chat;
}
export type TableName = keyof Tables;

/** Columns that identify a row, per table (single id, or a composite key). */
export const KEYS: { [T in TableName]: (keyof Tables[T])[] } = {
  sources: ["id"],
  facts: ["id"],
  topics: ["id"],
  topic_relations: ["topic_id", "related_id"],
  topic_sources: ["topic_id", "source_id"],
  observations: ["id"],
  assertions: ["id"],
  assertion_facts: ["assertion_id", "fact_id"],
  presentations: ["id"],
  presentation_topics: ["presentation_id", "topic_id"],
  presentation_assertions: ["presentation_id", "assertion_id"],
  members: ["object_type", "object_id", "user_id"],
  comments: ["id"],
  review_flags: ["id"],
  search_runs: ["id"],
  ingest_jobs: ["id"],
  ingest_items: ["id"],
  to_explore: ["id"],
  outline_sections: ["id"],
  outline_items: ["id"],
  outline_item_facts: ["item_id", "fact_id"],
  library_items: ["id"],
  presentation_materials: ["presentation_id", "item_id"],
  data_hosts: ["host"],
  data_connections: ["id"],
  chats: ["id"],
};

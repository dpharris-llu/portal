/**
 * Latest news on a topic, through GDELT's DOC 2.0 API (free, no key): news
 * worldwide, searchable by words, newest first. GDELT covers every outlet, so
 * results are ranked by the kind of outlet (official agencies, then health and
 * science journalism, then major news organizations, then everything else)
 * and every item is labeled news, not peer-reviewed. GDELT gives headlines and
 * links, not text: a story is kept as a dated news source, and "Find the
 * original study" looks for the research it reports.
 */
import type { Candidate } from "./types";

export const GDELT_BASE = "https://api.gdeltproject.org/api/v2/doc/doc";

/** GDELT rejects very short and very common words; it takes plain words and "quoted phrases". */
export function gdeltTerms(words: string): string {
  const phrases = [...words.matchAll(/"([^"]{3,})"/g)].map((m) => `"${m[1]}"`);
  const rest = words.replace(/"[^"]*"/g, " ").split(/[^\p{L}\p{N}-]+/u).filter((w) => w.length >= 3 && !STOP.has(w.toLowerCase()));
  return [...phrases, ...rest].slice(0, 8).join(" ");
}
const STOP = new Set(["the", "and", "for", "with", "from", "that", "this", "among", "about", "into", "their", "what", "how", "why", "are", "was", "were", "has", "have", "its", "our", "your"]);

export const gdeltUrl = (base: string, words: string, o: { days?: number; max?: number } = {}) =>
  `${base}?query=${encodeURIComponent(`${gdeltTerms(words)} sourcelang:english`)}&mode=ArtList&format=json&sort=DateDesc&timespan=${o.days ?? 30}d&maxrecords=${o.max ?? 50}`;

/** Outlets by kind, for ranking and a badge; anything else is "Other outlet". */
const TIERS: Array<[RegExp, string, number]> = [
  [/(^|\.)(gov|mil)$|(^|\.)(who\.int|un\.org|europa\.eu|nhs\.uk|gc\.ca)$/, "Official", 0],
  [/(^|\.)(statnews|kffhealthnews|medpagetoday|healthday|eurekalert|sciencedaily|medscape|nature|science|thelancet|bmj|nejm|jamanetwork|scientificamerican|newscientist|fiercehealthcare|beckershospitalreview|modernhealthcare|healthaffairs)\.(com|org|net|co\.uk)$/, "Health and science news", 1],
  [/(^|\.)(apnews|reuters|npr|bbc|nytimes|washingtonpost|wsj|theguardian|latimes|cnn|nbcnews|cbsnews|abcnews|pbs|usatoday|axios|bloomberg|economist|ft|time|theatlantic|politico|propublica)\.(com|org|co\.uk|net)$/, "Major news organization", 2],
  [/(^|\.)(adventist\.news|adventistreview\.org|adventistworld\.org|spectrummagazine\.org|atoday\.org|nadadventist\.org|pacificunionrecorder\.com|llu\.edu|lluh\.org)$/, "Adventist", 2],
];
export function outletKind(domain: string): { label: string; rank: number } {
  const d = domain.toLowerCase().replace(/^www\./, "");
  const t = TIERS.find(([re]) => re.test(d));
  return t ? { label: t[1], rank: t[2] } : { label: "Other outlet", rank: 3 };
}

/** GDELT's "20261129T143000Z" as a date: "2026-11-29". */
export const gdeltDate = (s?: string) => (s && /^\d{8}T/.test(s) ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}` : undefined);

interface Article { url?: string; title?: string; seendate?: string; domain?: string; language?: string; sourcecountry?: string }

export function parseGdelt(json: unknown): Candidate[] {
  const articles = (json as { articles?: Article[] })?.articles ?? [];
  const seen = new Set<string>();
  const out: Array<Candidate & { rank: number; date: string }> = [];
  for (const a of articles) {
    if (!a.url || !a.title) continue;
    // Syndicated copies of one story share a headline: keep the first (newest).
    const key = a.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (seen.has(key)) continue;
    seen.add(key);
    const domain = (a.domain ?? new URL(a.url).hostname).replace(/^www\./, "");
    const kind = outletKind(domain);
    const date = gdeltDate(a.seendate) ?? "";
    out.push({
      provider: "gdelt",
      id: `gdelt:${a.url}`,
      kind: "news",
      title: a.title.trim(),
      authors: [],
      venue: domain,
      year: date.slice(0, 4) || undefined,
      abstract: "",
      access: "link only",
      url: a.url,
      badges: ["News, not peer-reviewed", kind.label, ...(date ? [new Date(`${date}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })] : [])],
      published: date || undefined,
      rank: kind.rank,
      date,
    });
  }
  // Trusted outlets first; newest first within each kind.
  return out.sort((x, y) => x.rank - y.rank || y.date.localeCompare(x.date)).map(({ rank: _r, date: _d, ...c }) => (void _r, void _d, c));
}

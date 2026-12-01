/**
 * The source catalog (spec 10, Source scope): every database OratorStudio can
 * search, curated by the product owner and the developer under the admission
 * rule. Authors choose from the live ones per presentation; Claude proposes a
 * choice per topic, with a reason for each.
 *
 * Adding a source: write its adapter in src/find/, add it here, and give it
 * a landscape section in server.ts. The search plan picks it up from here.
 */

export type EvidenceKind = "research" | "statistics" | "guidance" | "underway" | "news" | "faith";

export type CatalogSource = {
  id: string;
  name: string;
  /** Who runs it. */
  owner: string;
  kind: EvidenceKind;
  /** What it covers, written for Claude's search plan and for the author. */
  covers: string;
  /** What the author gets from a result. */
  access: string;
  status: "live" | "planned";
  /** False for sources added from the workspace (a Bible passage), not searched by Discover. */
  discover?: boolean;
  /** Searched unless the author or Claude's plan turns it off. */
  standard: boolean;
};

export const CATALOG: CatalogSource[] = [
  {
    id: "pubmed",
    name: "PubMed",
    owner: "National Library of Medicine (NIH)",
    kind: "research",
    covers: "Biomedical and health research: medicine, nursing, public health, dentistry, allied health, health policy. Systematic reviews, guidelines and primary studies; includes CDC's MMWR",
    access: "Abstracts; free full text from PubMed Central when open access",
    status: "live",
    standard: true,
  },
  {
    id: "openalex",
    name: "OpenAlex",
    owner: "OurResearch (nonprofit), open data",
    kind: "research",
    covers: "Scholarly works in every field: education, social sciences, business, engineering, the humanities, religion and ethics, as well as medicine. Useful when a topic reaches beyond biomedicine",
    access: "Abstracts where the publisher allows; free full text when it is in PubMed Central; otherwise a link",
    status: "live",
    standard: false,
  },
  {
    id: "newsfeeds",
    name: "Trusted news",
    owner: "The agencies and outlets an administrator chose (FDA, NIH, WHO, health journalism, Adventist news)",
    kind: "news",
    covers: "The latest news on a topic from trusted feeds: context and leads, never proof. Labeled news, not peer-reviewed; each story traced to its original study where there is one",
    access: "The headline, outlet, date and summary, with a link; kept as a dated news source",
    status: "live",
    standard: true,
  },
  {
    id: "gdelt",
    name: "News (GDELT)",
    owner: "The GDELT Project",
    kind: "news",
    covers: "The latest news coverage of a topic worldwide (English): context and leads, never proof. Labeled news, not peer-reviewed; each story traced to its original study where there is one",
    access: "The headline, outlet and date, with a link; kept as a dated news source",
    status: "live",
    // Off unless chosen: GDELT allows one request every five seconds per address and often refuses shared cloud servers like Vercel's.
    standard: false,
  },
  {
    id: "clinicaltrials",
    name: "ClinicalTrials.gov",
    owner: "National Library of Medicine (NIH)",
    kind: "underway",
    covers: "Registered clinical studies that are recruiting or active: work that may change the evidence soon. Clinical and health topics only",
    access: "The registry record",
    status: "live",
    standard: true,
  },
  {
    id: "bookshelf",
    name: "NCBI Bookshelf",
    owner: "National Library of Medicine (NIH), via Europe PMC",
    kind: "guidance",
    covers: "Government evidence reports and guidance, such as AHRQ evidence reviews and health technology assessments. Health topics",
    access: "Abstract or summary",
    status: "live",
    standard: true,
  },
  {
    id: "eric",
    name: "ERIC",
    owner: "U.S. Department of Education, Institute of Education Sciences",
    kind: "research",
    covers: "Education research and professional literature in all of education, including health professions education and EDUCAUSE publications; each record marked peer-reviewed or not",
    access: "Abstract; free full text (PDF) for many reports",
    status: "live",
    standard: false,
  },
  {
    id: "medlineplus",
    name: "MedlinePlus",
    owner: "National Library of Medicine (NIH)",
    kind: "guidance",
    covers: "Plain-language health information for patients and families: conditions, tests, drugs, supplements",
    access: "The topic summary, with its sources",
    status: "planned",
    standard: false,
  },
  {
    id: "fooddata",
    name: "USDA FoodData Central",
    owner: "U.S. Department of Agriculture",
    kind: "statistics",
    covers: "Nutrient composition of foods, from lab analyses and branded product labels",
    access: "Nutrient values with their data source",
    status: "planned",
    standard: false,
  },
  {
    id: "dsld",
    name: "NIH Dietary Supplement Label Database",
    owner: "NIH Office of Dietary Supplements",
    kind: "statistics",
    covers: "The full label contents of dietary supplements sold in the U.S.",
    access: "The label record",
    status: "planned",
    standard: false,
  },
  {
    id: "cdcdata",
    name: "CDC data",
    owner: "Centers for Disease Control and Prevention (CDC WONDER, data.cdc.gov)",
    kind: "statistics",
    covers: "U.S. health statistics: mortality, births, disease surveillance, behavioral risk factors",
    access: "Values with their dataset and date",
    status: "planned",
    standard: false,
  },
  {
    id: "whogho",
    name: "WHO Global Health Observatory",
    owner: "World Health Organization",
    kind: "statistics",
    covers: "Global and country health statistics: mortality, disease burden, health systems, risk factors",
    access: "Values with their indicator, country and year",
    status: "planned",
    standard: false,
  },
  {
    id: "uspstf",
    name: "USPSTF recommendations",
    owner: "U.S. Preventive Services Task Force (AHRQ)",
    kind: "guidance",
    covers: "Evidence-graded recommendations on screening, counseling and preventive medications",
    access: "The recommendation and its grade",
    status: "planned",
    standard: false,
  },
  {
    id: "openfda",
    name: "openFDA and DailyMed",
    owner: "U.S. Food and Drug Administration; National Library of Medicine",
    kind: "guidance",
    covers: "Drug labels, adverse event reports, recalls and device data",
    access: "The label or record",
    status: "planned",
    standard: false,
  },
  {
    id: "preprints",
    name: "Preprints (medRxiv, bioRxiv)",
    owner: "Cold Spring Harbor Laboratory, via Europe PMC",
    kind: "research",
    covers: "New health research before peer review; labeled not peer-reviewed",
    access: "Abstract and full text",
    status: "planned",
    standard: false,
  },
  {
    id: "reporter",
    name: "NIH RePORTER",
    owner: "National Institutes of Health",
    kind: "underway",
    covers: "Funded research projects: what is being studied now, by whom",
    access: "The project record",
    status: "planned",
    standard: false,
  },
  {
    id: "epistemonikos",
    name: "Epistemonikos",
    owner: "Epistemonikos Foundation",
    kind: "research",
    covers: "Systematic reviews across health sources, linked to the studies they include",
    access: "The review record",
    status: "planned",
    standard: false,
  },
  {
    id: "datacommons",
    name: "Data Commons",
    owner: "Google, combining Census, CDC, BLS, WHO, World Bank and others",
    kind: "statistics",
    covers: "Statistics for places: population, health, economy, education",
    access: "Values with their original source and date",
    status: "planned",
    standard: false,
  },
  {
    id: "federalregister",
    name: "Federal Register",
    owner: "U.S. National Archives",
    kind: "guidance",
    covers: "Proposed and final federal rules and notices",
    access: "The full document",
    status: "planned",
    standard: false,
  },
  {
    id: "newsrooms",
    name: "Government newsrooms and research news",
    owner: "NIH, CDC, FDA, CMS, WHO; EurekAlert! (AAAS); KFF Health News",
    kind: "news",
    covers: "Official announcements and research press releases; labeled not peer-reviewed, each traced to its primary source",
    access: "The announcement, as a dated snapshot",
    status: "planned",
    standard: false,
  },
  {
    id: "bible",
    name: "The Bible (NIV, NKJV, NLT)",
    owner: "API.Bible (American Bible Society), under each publisher's license",
    kind: "faith",
    covers: "Scripture passages by reference, in the author's chosen version, labeled as Scripture, not research; added from the workspace with “Add a Bible passage”. The Passion Translation is entered by the author",
    access: "The passage text, with the version's copyright notice",
    status: "live",
    discover: false,
    standard: false,
  },
  {
    id: "egw",
    name: "Ellen G. White's writings",
    owner: "Ellen G. White Estate (EGW Writings API)",
    kind: "faith",
    covers: "Her published writings and the Adventist pioneer library, searchable, with standard references (book, page, paragraph)",
    access: "Brief quotations under the Estate's fair-use terms",
    status: "planned",
    standard: false,
  },
  {
    id: "adventist",
    name: "Adventist news and records",
    owner: "Adventist News Network, Adventist Review, Office of Archives, Statistics and Research, Encyclopedia of Seventh-day Adventists",
    kind: "news",
    covers: "Official church news, statistics (Annual Statistical Reports, Yearbook) and history; news labeled not peer-reviewed",
    access: "The article or record, as a dated snapshot",
    status: "planned",
    standard: false,
  },
];

/** Live sources Discover can search. */
export const LIVE = CATALOG.filter((s) => s.status === "live" && s.discover !== false);
export const LIVE_IDS = LIVE.map((s) => s.id);
export const STANDARD_IDS = LIVE.filter((s) => s.standard).map((s) => s.id);

export const sourceName = (id: string) => CATALOG.find((s) => s.id === id)?.name ?? id;

/** Only live catalog ids, in catalog order; the standard set when none are left. */
export function cleanSelection(ids: readonly string[] | undefined): string[] {
  const chosen = LIVE_IDS.filter((id) => ids?.includes(id));
  return chosen.length ? chosen : STANDARD_IDS;
}

/** The chosen sources (cleaned) in the order given: the order the plan wants them read, best fit first. */
export function inOrder(ids: readonly string[]): string[] {
  const clean = cleanSelection(ids);
  return [...clean].sort((a, b) => (ids.indexOf(a) < 0 ? 99 : ids.indexOf(a)) - (ids.indexOf(b) < 0 ? 99 : ids.indexOf(b)));
}

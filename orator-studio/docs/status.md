# OratorStudio: status, decisions and open items

Last updated: November 28, 2026. The product spec ([`product-spec.md`](product-spec.md)) says what OratorStudio should be; [`deployment.md`](deployment.md) says how it is set up. This file records where the work stands, the decisions made along the way and why, and what is open, so progress isn't lost between working sessions.

## Where it runs

- **Live site:** https://orator-studio-dusky.vercel.app (Vercel project `dpharris-llu/orator-studio`), deployed automatically from branch `claude/wonderful-lamport-y0ycay` of `dpharris-llu/portal`, which is the repository's default branch.
- **Database and sign-in:** Supabase project `orators-studio` (us-east-2). Sign-up is closed: people join by invitation.
- **Keys in Vercel:** Supabase (URL, publishable key, secret key), `ANTHROPIC_API_KEY`, `OPENALEX_API_KEY`, `API_BIBLE_KEY`. Optional: `NCBI_API_KEY`, `AI_MONTHLY_BUDGET_USD`.

## What is built (version .3)

**Curate**
- A presentation starts from a topic. The workspace holds sources and facts (short ids S2, F7), each fact quoted and checked against its source; sources and facts can be discarded with a reason and restored.
- **Discover** (F-020, F-121, F-122): Claude plans the searches and proposes which sources fit the topic, with a reason for each; the author can change the choice, which is saved. Sections: strongest evidence and newest studies (PubMed), research in all fields (OpenAlex), ongoing trials (ClinicalTrials.gov), government reports (NCBI Bookshelf). Each run is kept as a search record; the latest three keep their results, so a reload doesn't lose them.
- **Reading sources:** papers (full text from PubMed Central or the abstract), uploaded PDFs, data URLs; Claude proposes facts with quotes, or the author ticks sentences.
- **Probing** (F-118): questions to Claude answered only from the workspace's facts, with checked citations and proposals the author accepts or dismisses.
- **Message and outline:** candidate messages with points, from the facts.
- **Scripture** (F-123, F-128): Bible passages found by theme (Claude proposes references; the app fetches the wording in NIV, NKJV, NLT or KJV through API.Bible) or by words, looked up by reference, or The Passion Translation typed by the author. Word study shows the Greek or Hebrew of any verse and every occurrence of a word (STEPBible data).

**Build, Present, Engage:** slides drafted from the outline, layout from the LLU theme, PPTX import, presenter with search and private preview, live polls and Q&A from phones (see the README's status table).

**Platform**
- **Claude usage and cost** (F-114): every request recorded (person, presentation, task, model, tokens, cost); `/usage`; optional monthly limit per person.
- **Invitations** (F-126): `/people` for administrators: invite by email, see last sign-in and Claude cost per person, block or restore, make administrators.

## Decisions and why

- **One core, three uses** (product owner, November 29, 2026): the core (Body of Knowledge, Find evidence, checked facts, assertions, outlines, tags) serves a lecture now, then a paper, then a research plan. The lecture tool is finished for its first users first; meanwhile the core stays general. Spec: the revision note before section 1, and section 13, "One core, three uses".

- **Live data** (product owner, November 29, 2026): pages can show a feed and keep it current, weather first. Administrators alone set up connections and approve the hosts they come from; the server fetches only from approved hosts (https, 2 MB, 10 seconds, one fetch a minute per address, shared). A connection's mapping says which list in the feed holds the points and which fields give time, label, value and line. A timeline, chart or big number can be fed by one; it keeps the last data with its time, so it shows "as of" when the feed fails. While presenting, a page refreshes when opened; "Keep updating" refreshes at the connection's interval. Live values are labeled as such, not as checked facts. Later: Claude proposing the mapping from a sample, and "Keep as evidence" (a dated snapshot into the Body of Knowledge).

- **Every page is a headline and a content form** (product owner, November 29, 2026). The page type says what the page is for; the content form how it shows it: key points, cards, big number, chart, table, image, quote, text, or text and image. Each type starts in its usual form (agenda and process as numbered cards, hook as a big number, story as text and image, definition as a quote) and the author can switch; what's written carries over (points to cards and back, a card's number to a big number) and anything else is set aside until switched back. Title, section, Q&A and thank-you pages, polls and knowledge checks keep their own shape. **Timeline and steps** (November 29, 2026): a timeline is a horizontal line with a marker per point; each point is a date and a label (plus an optional line). The timeline's points are years, months, days (year optional), times of day, or days and times, and each date is shown only that precisely. Points are evenly spaced or to scale; one can be highlighted; when they crowd, labels alternate above and below the line. Steps are numbered markers joined by arrows. Process pages start as a timeline; a numbered row of boxes in an imported deck comes in as steps. On assertion pages the forms are named for the evidence ("Headline with evidence", "Comparison", "Case or story"), and evidence and Claude's drafting stay with assertions.

- **No more slide decks; everything is a presentation** (product owner, November 28, 2026). Import from PowerPoint makes a presentation: its Plan is read from the slides (section dividers become sections, repeated labels group slides, each slide an item with a page type) and its Pages are the slides. Designed decks (free text boxes, as made by code generators such as PptxGenJS, with no title placeholders) are read by position and text size: headlines, cards, big numbers, quotes, live polls, section dividers; footers, page numbers, logos, icons and backgrounds repeated across slides are left out. "Open the demo" makes a demo presentation (a board briefing with sections, evidence, a poll and a knowledge check; illustrative figures). The slide-deck lists are gone from Build, Engage and Home; older decks remain reachable only by their address.

- **Menu: Build · Engage · Curate** (product owner, November 28, 2026). The talk's flow first; Curate last as the ongoing work behind every talk. Curate opens a page with three parts: **Discover** (`/discover`: find evidence, add your own, bring in your body of work), **Body of Knowledge** (`/knowledge`: what you've kept) and **Library** (`/library`). Replaces the "Your collections" group.


| Decision | Why |
| --- | --- |
| **The knowledge model** (spec section 5, F-130 to F-141): a personal **Body of Knowledge** (sources have facts), a **Topic Library** (topics have assertions), **assertions supported by facts** (many to many, each link marked supports / qualifies / contradicts), and **presentations** with a purpose and an audience, made from a series of topics with the assertions that suit them | Knowledge is curated once and reused across presentations; evidence and interpretation stay apart. Decided by the product owner on November 28, 2026; replaces "each presentation owns its workspace and one message" |
| **Five modules: Discover, Curate, Build, Present, Engage** | Finding evidence is a different activity from making sense of it. Discover owns the Body of Knowledge (sources and facts; explore an idea, find evidence); Curate owns the Topic Library (topics, observations, assertions); Build makes presentations. Two ways in: start in Build when you know what you want to say, or in Discover when you're exploring |
| **Ingestion engine** (F-143 to F-147) | Scholars have a large body of work: their writing (papers, books, sermons, lectures, decks, drafts) and collected papers are read into the Body of Knowledge and a proposed Topic Library; what they wrote counts as their assertions, quoted and cited; the works they cited become sources worth exploring. Runs in the background at batch prices; personal for now |
| **Build first: from the presentation forward** (spec section 3, "Orator Build in detail"; F-148 to F-159) | The presentation is the goal. Work proceeds from the presentation forward, then circles back to topics and evidence as supporting functions. Decided by the product owner on November 28, 2026 |
| **Presentation → outline → pages** | A presentation has a type (lecture, conference talk, board briefing, workshop; sermons and Bible studies later), purpose, audience and minutes. Claude suggests an outline of sections and items; the author shapes it; then each item gets a page type and form. The author thinks about the talk's flow before its looks |
| **"Page", not "slide"**, in what the author sees | Product owner's choice. Pages are assertion pages (in several forms), framing pages, or engagement pages (polls, and knowledge checks with a correct answer, drafted by Claude from the facts) |
| **Two-pane editor: outline left, page right**, desktop first | Product owner's design. Outline labels and page headlines stay in sync; a section's header is its (optional) section page; phones get their own pass later |
| **The outline stands apart from the Topic Library, for now** | Product owner, November 28, 2026: Claude suggests the outline from the purpose and audience, not from topics; topic reuse may matter less than designed (a talk given many times is reuse of the presentation). Sections may turn out to be topics. Claude writes intents; the author writes every assertion |
| **Charts: Observable Plot; pie included, no donuts** | Product owner, November 28, 2026. Plot draws crisp SVG that prints and projects well and can draw forest plots and intervals; Chart.js draws on a canvas (softer when scaled, harder for screen readers and later PowerPoint export). Pie is drawn with d3-shape because people will ask for it; donuts are left out. Charts arrive with the assertion-page forms |
| **Evidence links directly to the outline; "Save to Topic Library" files a section** | Product owner, November 28, 2026: evidence attaches to outline items directly for now, and a section can be saved to the Topic Library (as a topic, its assertions with their facts) for reuse in other talks |
| **A Library of images, files and links** (F-160 to F-163) | Product owner, November 28, 2026: attach for all three uses (gathering while building, handouts for the audience, placed on pages); personal, plus an LLU library of brand images; video by link only; the audience gets shared materials on their phones. Also fixes images living only in the browser they were added in |
| **Images are always brought to projector quality** | Product owner, November 28, 2026: print-quality images are downsampled, always. 1920 pixels on the long side (a full-HD projector shows it pixel for pixel); re-saving also removes GPS location and other hidden details. Originals aren't kept |
| **Don't store evidence documents; keep the details to recreate them** (F-164) | Product owner, November 28, 2026: the Library (shown) differs from documents Claude reads for facts. Originals aren't stored; their name, type, size, fingerprint, where they live and the data's date are, so a re-upload is recognized and re-read |
| **Shared files get lasting, withdrawable links, not expiring ones** | Product owner, November 28, 2026: a link that never expires would make a file public; a fixed expiry is too short. A lasting OratorStudio link checks on each use that the file is still shared |
| **No backwards compatibility while nothing is in real use** | Product owner, November 28, 2026: old addresses aren't kept; forwarding pages removed |
| **Present and Engage merged, named Engage** | Product owner, November 28, 2026: engaging the room is the purpose of presenting. One Engage page: each presentation with Present and Present with the room (starts the audience session); after-the-talk results (F-158) will gather there |
| **Menu: Build, Engage; then "Your collections": Library and Body of Knowledge** | Product owner, November 28, 2026: Build is now Curate; "we're discovering all along". Discover becomes the Body of Knowledge page (/knowledge), leading with your sources, then ways to add; Explore an idea moved into Build. Curate leaves the menu (its pages stay, reachable from links) |
| **Topics are labels on assertions and sources** | Product owner, November 28, 2026: a topic is a label, not a container; an assertion can have several. Claude keeps them tidy. **Topics carry up** (November 29, 2026): an assertion's topics go to the sources whose facts are linked to it; a source can also be given topics directly. **The word is "topics", not "tags"** (November 30, 2026). **Revised November 30, 2026 after the live walkthrough: topics belong to sources and facts, not assertions.** Copying an assertion's topics onto every source behind it was too aggressive. A source shows its own topics plus its facts'; an assertion shows the topics of the facts linked to it (read-only). Topics given to assertions while testing were dropped (0018) |
| **Sharing is on presentations** | Product owner, November 28, 2026: can view, can comment, can edit; when other users are addressed |
| **Minutes set a budget** | A pace per type (about 1 minute a page for lectures, 2 for board briefings); the outline warns when it runs over |
| **Ingestion reads Office files in the browser** (.docx in sections at headings, .pptx per slide with speaker notes, .xlsx per sheet) | Sermons and lectures live in Word and PowerPoint; reading them in the browser keeps uploads private and needs no new library (the app already unzips PPTX). Quotes are checked against those parts like PDF pages. Old binary formats are saved as the newer ones first |
| **Never make the author ask twice** (design principle 3) | The author's experience, not cost: per-item work opens in a drawer so the list stays; searches, explorations, readings, passage suggestions and observations are saved to reopen as they were. Running again is the author's choice |
| **Claude observes; people assert** | Observations come from the author or Claude, labeled by who made them; Claude may offer observations, labeling its general knowledge separately; a person types every assertion in their own words ("Do you agree? How would you say this?"). Nobody edits another person's assertion: collaborators comment or write an enhanced assertion |
| **Start fresh** for the knowledge model | Nothing is in real use yet; existing presentations and decks are deleted and the database rebuilt |
| Four modules: **Curate → Build → Present → Engage** | "Curate" names what the author does with evidence: gather, judge, keep, discard. It replaced "Research" and "Discover". |
| Vocabulary: a **presentation** has one **message** and several **points**; Curate produces the **outline** | Plain words an author uses; "argument" and "thesis" sounded combative. (The code still says `Argument` internally.) |
| The premise is the **desire for evidence-based presentations** | Not fear of being wrong. Tagline: "Curate the evidence. Hone your message. Each point backed by evidence, every fact traceable to its source." |
| **Claude proposes, the data confirms** | Everywhere: quotes checked word for word, numbers checked against cited facts, Bible wording fetched rather than recalled, Greek and Hebrew from STEPBible data. The author accepts every fact. |
| **Models: Sonnet 5.5 as standard, Haiku 5.5 for low-stakes work** (search plans) | Chosen by the product owner after seeing real costs. One table: `src/ai/models.ts`. Fallback to another model on a refusal is on for Sonnet. |
| **Track every Claude request's cost** | "This can get very expensive very fast." Estimates at list prices; the Claude Console is the bill. Measured: search plan about $0.0005 (Haiku), paper read $0.02–0.07, question about $0.04; roughly $3–5 per student research paper. |
| **Source scope in layers:** the catalog (product owner and developer), the institution (later), the presentation (author) | Any topic needs a curated set of trustworthy sources, not the open web. Admission rule: authority, verifiability, access, coverage gain, cost and upkeep, privacy. |
| **Scripture and faith tradition is its own kind of evidence** | Verifiable like a source, but authoritative for faith, not science: labeled so a slide never presents it as a research finding. |
| **Bible versions: NIV, NKJV, NLT** through API.Bible's free non-commercial plan; **TPT** typed by the author and labeled a paraphrase | The product owner's preferred versions; TPT has no API. API.Bible's terms are built in (copyright lines, link, usage reporting, 30-day refresh). The NKJV cap is 5,000 monthly users. |
| **Invite-only; only administrators invite; invitees get their own private space** | Protects the Claude budget and privacy. Sharing a single presentation comes later (F-127). |
| **Learning mode for students** (F-209, F-210) | When the goal is teaching research, students read and summarize; Claude coaches instead of reading; instructors see the record. |
| The database was redesigned to fit the model | Presentations own their curation and slides; every change is an operation in an append-only log. |

## Waiting on the product owner

- **Run in Supabase** (if not done): `supabase/make-admin.sql` with your address.
- **Custom SMTP in Supabase** before inviting colleagues: Authentication → Emails → SMTP Settings (LLU mail or a transactional provider). The built-in sender is for testing.
- **Optional:** `AI_MONTHLY_BUDGET_USD` in Vercel; a spending limit in the Claude Console; `NCBI_API_KEY`; a Data Commons API key (`DATACOMMONS_API_KEY`) when statistics are built.
- **Decisions open in the spec** (section 13): co-authors' Claude limits (F-127), learning-mode defaults (F-209), the evaluation topics, EGW API terms (F-124), LLU licenses for commentaries and lexicons.

## Next, in order

**Now: Build first** (spec section 3, "Orator Build in detail"; F-148 to F-159). In order: presentation details and types (**done**); the outline as a list, suggested by Claude from the talk's details, kept apart from the Topic Library for now (**done**); the two-pane page editor, first version, with pages drafted from templates by type, and Redraft (**done**); charts with Observable Plot, shadows and rounded tops (**done**); the assertion-page forms (**done**); evidence for each section and pages built from it, with Save to Topic Library (**done**; migration 0012 to run); the Library, step 1, with images always at projector quality (**done**); materials of a presentation, step 2 (**done**; migrations 0013 and 0014 to run); images, links with QR codes and videos on pages, step 3 (**done**); materials on the audience's phones, step 4, with lasting links that the presenter can withdraw (**done**; migration 0015 to run); knowledge checks, drafted by Claude from the facts, approved by the author, revealed by the presenter, with each phone told whether it was right (**done**); Claude's drafting from evidence: suggesting the form, drafting charts and points, every number checked (**done**) (the product owner, November 28, 2026: "Presentation first. From each section, search for evidence. Then build the slides based on the evidence."); the outline (suggested by Claude, edited by the author); page types and forms with drafting; the two-pane editor; knowledge checks in Build and Engage. Then topics and evidence as supporting functions reached from the outline. The list below is paused behind it, with the pinned TODO.

0. **Rebuild on the knowledge model**: phases A (database and data layer), B (Discover), C (Curate), D (Build) and E (ingestion) are done. The live database was switched to the knowledge model on November 28, 2026 (0004 to 0008 run; **0009 to run** for ingestion). Next: a GitHub Action that applies migrations, so they no longer need pasting. **Cleanup done (November 28, 2026):** the old Curate and Research screens and components, the documents and data-URL flows, "Draft the pages" and the topics list on a presentation's page, Save to Topic Library (returns as tags), and "Bring them into your Library" are removed. Claude availability is now `/api/claude`. Topics remain in the database and in ingestion's proposals until tags replace them; the older argument model (`src/model/argument.ts`) still backs Find evidence and Scripture, and goes when those move fully onto the knowledge model.
   **Review the knowledge model in the spec** (sections 2, 3, 5 and F-130 to F-147), then rebuild onto it (F-141), including the ingestion engine.
1. **The talk** (in a few days): use the live site; fix only what the dry run shows.
2. **A slight redesign** (requested; scope to be agreed).
3. **Word study:** follow a concept across related words (Claude suggests, data confirms); spell out grammar codes.
4. **Bible study** as an output type: study guide with questions, discussion prompts, leader notes.
5. **Statistics:** Data Commons source.
6. **Ellen G. White's writings** (F-124) once the Estate's API terms are confirmed; Adventist news (F-125).
7. **Collaborating on a presentation** (F-127); learning mode (F-209, F-210).
8. **Cost:** prompt caching for questions; medium effort for paper reading, tested against quality.
9. **Evaluation set** of 25–30 topics to decide which sources to add next.

## TODO: pinned November 28, 2026

Paused for a change of direction; picked up again only when the product owner says so. Sources marked "planned" are in the catalog (`src/find/catalog.ts`), so the search plan lists them as not yet available.

**Sources: started**
- [ ] **ERIC** (education research, EDUCAUSE): search and parsing done and checked against live ERIC (`src/find/eric.ts`, commit 1ae034a). To do: an "Education research" section in Find evidence, switching the catalog entry to live, reading the free full-text PDFs (files.eric.ed.gov), tests with made-up records. Note: ERIC flags *EDUCAUSE Review* as peer-reviewed; the app shows ERIC's flag.

**Sources: planned, free**
- [ ] MedlinePlus (plain-language health information)
- [ ] USDA FoodData Central (food composition; free key)
- [ ] NIH Dietary Supplement Label Database
- [ ] CDC data (CDC WONDER, data.cdc.gov)
- [ ] WHO Global Health Observatory
- [ ] USPSTF recommendations (API with a key)
- [ ] openFDA and DailyMed (drug labels, adverse events)
- [ ] Preprints: medRxiv and bioRxiv, labeled not peer-reviewed
- [ ] NIH RePORTER (funded research underway)
- [ ] Epistemonikos (systematic reviews; API on request)
- [ ] Data Commons (statistics; needs `DATACOMMONS_API_KEY`)
- [ ] Federal Register
- [x] **Latest news through GDELT** (November 29, 2026): a "Latest news" section in Find evidence (last 30 days, English; official sources first, then health and science news, then major news organizations; syndicated copies dropped; each labeled news, not peer-reviewed), "Keep as news" (a dated news source with the headline as its one fact) and "Find the original study"; also a live-data preset for a page. GDELT is asked at most once every five seconds and answers are cached for ten minutes. **Off by default** (tick it under "Where to search"): from the live site, GDELT timed out, and from a browser it answered with its rate-limit notice (one request every five seconds per address; heavy users sent elsewhere). Shared cloud servers like Vercel's are a poor fit. "Latest news on this topic" moves to trusted feeds filtered by topic (next).
- [x] **Trusted news feeds** (November 29, 2026): administrators add RSS or Atom feeds in Curate → Live data → Trusted news feeds (suggested: FDA, NIH, WHO, KFF Health News, STAT, ScienceDaily, Adventist Review; each checked with a sample before saving). Find evidence's Latest news gathers the last 30 days from them, keeps items mentioning at least half the topic's words, ranks official sources first, and names any feed it couldn't reach. Standard; GDELT is an extra. Still to add: CDC's and Adventist News Network's feeds (addresses to confirm).
- [ ] Ellen G. White's writings (F-124; register at cpanel.egwwritings.org, confirm the Estate's terms)
- [ ] Adventist news and records (F-125), and Adventist periodicals with open archives (*Ministry*, *Adventist Review*, *Spectrum*, *Adventist Today*, *Andrews University Seminary Studies*, Andrews University's repository)

**Sources: licensed through the LLU library (ask the library first)**
- [ ] Do LLU's licenses allow searching from an application and use with AI? CINAHL, APA PsycINFO, Embase and the ATLA Religion Database first; then JBI, Dentistry & Oral Sciences Source, Scopus, Web of Science, Cochrane Library, Global Health, SPORTDiscus, the Evidence Analysis Library. Point-of-care tools (UpToDate, DynaMed, Lexicomp, Micromedex, Natural Medicines) stay outside the app.

**Free to search by people, no software access:** link to these rather than search them: PEDro, OTseeker, speechBITE, TRIP, SAMHSA's Evidence-Based Practices Resource Center, PTSDpubs.

**Ingestion**
- [ ] "Someone else's work" mode: another scholar's writing kept as collected sources, their positions as facts attributed to them, never the author's assertions (found with Karl Haffner and Richard Rice)
- [ ] Better author confirmation: years and sample titles per OpenAlex profile, several profiles at once, removing works that aren't theirs
- [ ] For books with no text, find reviews of them
- [ ] Notify the author when the review queue is ready; pause and resume
- [ ] References extracted from uploaded files, for sources worth exploring
- [ ] First real ingestion run to check: the OpenAlex author search, the "What you wrote" statements, and cost against the estimate

**Build**
- [ ] Duplicate a presentation (a talk given many times: copy last year's and adapt it)

**From the live walkthrough (November 30, 2026)**
- [x] Home greets by first name; New presentation hides the list while open, puts examples under labels (aria-describedby) instead of inside boxes, and Explore an idea is its own action on Build
- [x] A twirling ✦ while Claude works, a ring for other waits (`src/components/Working.tsx`)
- [x] Plan: sections fold (open by default); each item links to its page, and assertions to Find evidence for it (Pages opens with the search open)
- [x] Find evidence: results say **Review**; the review ends with Keep the source with N facts, Remove from list (hidden from this search), Defer (left in the list, marked), Cancel, kept in view while scrolling (also for uploaded decks); recent searches list each topic once; Find the original study has Claude read the story for the study's clues
- [x] Link from your Body of Knowledge: grouped by source, related to the assertion first, then most recent
- [x] **The presentation on the room's screens, step 1** (November 30, 2026; migration 0020): a room copy (no speaker notes, no unrevealed answers, images as week-long links) kept a week; a device gets only the pages shown so far; it follows the presenter and may go back, never forward (product owner); on a wide screen the page fills the left with polls, questions and materials beside it; a poll is answered right under its page. **Step 2 done** (migration 0021): a question can be about any page the person can see (ticked by default for the page in view) and carries its number and headline; the presenter gets a pulsing **⚑ N new questions** flag in the live panel and a questions drawer (to review, approved by votes, answered; Approve, Dismiss, Answered, and Show page N to me, a private preview); participants keep private notes per page, saved as they type in that browser only. **Step 3 done** (migration 0022): the switch "Let the room save it with their notes (for a week)", per presentation, off by default, in the presenter's live panel; when on, devices show **Save with my notes** (kept on the device, also on the ended screen), which opens /r/<id>: the whole presentation (backup pages only if shown), each page followed by that person's notes from their device (never sent anywhere), with **Save as PDF or print** and an option to leave ruled space under every page; switching it off stops the page; it lasts a week
- [x] **Ask AI** (November 30, 2026; migration 0023): a **✦ Ask AI** button in the top bar of every screen opens a chat in a drawer, over whatever you're doing (product owner: "a front door to query AI"). Answers stream in, labelled as general knowledge, not evidence; inside a presentation, "Use (its title)" (on by default) gives the AI its title, purpose, audience and outline. Each answer offers **Find evidence for this**, **Add to my outline** (inside a presentation; a selected passage, or the answer's first sentence) and **Ask again with a stronger model**. Haiku by default (the product owner's choice), set by `CHAT_MODEL`; the last 20 chats kept, private. Explore an idea stays as it is
- [x] **Add your own → A web page** (November 30, 2026): the server fetches a public https page (private network addresses refused, checked again at every redirect; 3 MB; 12 seconds), pulls out the article as a reader view does (Mozilla Readability, page chrome stripped first), with headline, outlet, author, date and any DOIs; reviewed like any paper; kept as a web page marked context, not proof, with **Find the study it reports** (by its DOI when the page gives one). Paywalls and sites that refuse automated reading get a plain message and the PDF route
- [x] **Engage fixed (November 30, 2026; migration 0019), to be confirmed live:** the page on screen (headline, page N of M), a revealed answer and the shared materials are kept with the session on the server, so phones that reload or join late get them; the presenter re-sends shared materials every 30 seconds, so a withdrawal reaches phones without "Send again"; an emptied list no longer falls back to the phone's saved copy while the session exists; a presentation's pages deck is readable by anyone with a role on it, so collaborators can present. The trace that found the problems (November 30, 2026), most likely blockers first: (1) phones never get the current page: the room view has no page, which goes only to the presenter's second window; (2) a reveal isn't stored on the server, so the phone's 20-second reload clears it, and late joiners never get it (the presenter skips resending an identical room message); (3) materials: late joiners get none, withdrawal needs "Send again", and an emptied list falls back to the phone's saved copy (the /m links themselves do stop working); (4) a collaborator from another tenant can't load the pages deck (decks are read by tenant), so Present shows "Draft its pages first" or hangs on Loading; (5) needs SUPABASE_SERVICE_ROLE_KEY on Vercel; (6) Supabase Realtime's "Allow public access" should be off. Polls, results, joining and the knowledge check's correct answer work as written. Fix: keep the page, reveal and materials in the session on the server (as polls are), and read pages decks by presentation role

**Topics as labels (replacing topic containers)**
- [x] Revised (November 30, 2026; migration 0018): topics on sources and on single facts (a picker under each fact on the source's page); a source shows its facts' topics outlined; a Plan item shows its linked facts' topics, read-only; the topic drawer and page list sources (directly or through their facts), then the assertions using those facts; rename, merge and remove work on sources and facts. The step-1 notes below describe the earlier model
- [x] Step 1 (November 30, 2026; migration 0017): topics on Plan items and sources (several each; capitalization kept, case and spacing ignored when matching); an assertion's topics carry up to the sources of the facts linked to it (any role: the source is about the topic whichever way it points), shown outlined as inherited and worked out when read, never stored; Body of Knowledge filters by topic and shows each source's topics; **Topics** page (all topics, with counts) and a page per topic (its assertions by presentation, sources given it directly, sources it carried up to); rename a topic everywhere, which merges it into an existing one of the same name; remove a topic from everything; existing topic containers copied in as labels
- [x] Step 2 (November 30, 2026): **✦ Suggest** beside an assertion's topics in the Plan (from the assertion, the presentation and its linked facts) and a source's topics (from its citation, annotation and facts); Claude reuses topics already in use, spelled as they are, and proposes new ones only when none fits (marked "new"); nothing is added until the author clicks a suggestion or **Add all**. The Topics page lists **Duplicates**: spelling variants found at once without Claude (singular and plural, hyphens, "&" and "and"), and, when asked, topics Claude judges to mean the same thing (an acronym and its words, synonyms; not merely related ones); the author picks which name to keep and merges
- [x] Clicking a topic anywhere opens it in a **drawer** (product owner, November 30, 2026: "so I don't lose my current context"): its assertions and sources, **Find more evidence** (Discover, searching the topic), **Open the topic page**, and, from a list, **Show only this topic here**
- [ ] Later: topics on a whole section ("Save to Topic Library" becomes this); retire the topic containers once nothing reads them

**Other users**
- [ ] Sharing a presentation: can view, can comment, can edit (replaces sharing topics); with collaborators' Claude limits (F-127)

**Body of Knowledge documents**
- [ ] F-164: details for recreating a source file (name, type, size, pages or sheets, SHA-256 fingerprint, where it lives, data date); recognize a re-upload by its fingerprint and read it again; spreadsheet facts tied to sheet and cell. After the Library's steps 3 and 4

**Web articles**
- [ ] Add a web article by its link, kept as professional literature. Not possible for EDUCAUSE's sites (a Cloudflare bot check, which is not to be bypassed); for those, save the page as PDF and upload it

**Other open items:** see "Next, in order" above (word study across related words, Bible study output, collaborating on a presentation, learning mode, prompt caching, the evaluation set) and the follow-ups in phase 0 (documents and data URLs onto the Body of Knowledge, removing the old Curate components).

## Working notes

- The development sandbox reaches outside sites only through its allow list (environment settings → Network access). Added so far: OpenAlex, Data Commons, API.Bible, the NLT API, The Passion Translation, EGW Writings, Adventist news sites, GitHub raw files, STEPBible.
- Fixtures in tests are made up. Personal data (for example the credit card statements discussed early on) never goes into the repository, the demo or outside services.
- Version .3 is for non-sensitive content only.

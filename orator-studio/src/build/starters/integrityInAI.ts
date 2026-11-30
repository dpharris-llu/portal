/**
 * Starter presentation: "Scientific Integrity in the AI Era" (prepared for
 * the product owner, November 30, 2026): 40 minutes plus 10 of Q&A, for an
 * international group of Christian (Seventh-day Adventist) healthcare
 * professionals, clinicians and researchers together, using the room's
 * response features: a hook poll, a knowledge check at the end of each
 * section, three case studies to vote on, and a word cloud.
 *
 * The case studies are fictional composites (said so in the speaker notes).
 * The papers' findings were confirmed through search summaries, not read
 * from the abstracts (the build environment couldn't reach the journals), so
 * every fact is kept UNCHECKED with its DOI link: check each against its
 * source before presenting. Knowledge checks start unapproved: the author
 * approves each answer.
 */
import type { Block, Deck, Slide } from "@/model/types";
import { newId } from "@/model/ids";
import { emptyDeck } from "@/model/factory";
import { applyOp, makeOp, type OpBody } from "@/model/ops";
import { citeMark, numberSources, referenceLine, splitReferences } from "../citations";
import type { NewFact, NewSource, Repo } from "@/knowledge/repo";
import { currentAuthorId, getRepo } from "@/lib/repo";
import { presentationFromSlides, type SlideKind } from "../fromSlides";

const b = <T extends Omit<Block, "id">>(x: T) => ({ id: newId("b"), ...x }) as unknown as Block;
const page = (claim: string, blocks: Block[] = [], notes = ""): Slide => ({ id: newId("s"), claim, intent: "inform", blocks, notes, flags: {} });
const check = (question: string, options: string[], correct: number, explanation: string) =>
  b({ type: "poll", poll: "choice", question, options, check: { correct, explanation, cites: [], approved: false } });
const poll = (question: string, options: string[]) => b({ type: "poll", poll: "choice", question, options });

const NOTE = "Added by Claude Code from search summaries on November 30, 2026; the abstract couldn't be opened from the build environment. Open the source and check the wording and numbers before presenting.";

const OWN = "Your lecture, uploaded November 30, 2026. The principles are quoted or lightly condensed from its slides; three are named 'Guiding Principles' there, the rest are scattered through it. Add the date you gave it to the citation.";

/** The sources: real, published, each with its key findings (unchecked). */
const SOURCES: Record<string, { source: NewSource; facts: NewFact[] }> = {
  topaz: {
    source: { kind: "paper", title: "Fabricated citations: an audit across 2.5 million biomedical papers", citation: "Topaz M, Roguin N, Gupta P, Zhang Z, Peltonen LM. Fabricated citations: an audit across 2.5 million biomedical papers. Lancet. 2026 May 9;407:1779-81.", short: "Topaz et al., Lancet, 2026", year: "2026", url: "https://retractionwatch.com/2026/05/07/one-in-277-pubmed-indexed-papers-in-2026-shows-fabricated-references-says-analysis/", design: "Audit of PubMed Central open-access papers", sample: "About 2.5 million papers (January 2023 to February 2026); 97.1 million references", ids: {} },
    facts: [
      { kind: "finding", text: "In early 2026, about 1 in 277 biomedical papers had at least one fabricated reference, up from about 1 in 2,828 in 2023." },
      { kind: "finding", text: "4,046 fabricated references were found in 2,810 papers; almost none of those papers had received any publisher action." },
      { kind: "finding", text: "In one 2025 paper, 18 of 30 verifiable references (60%) were fabricated, each tailored to the topic and attributed to real specialists." },
      { kind: "limitation", text: "A separate Lancet commentary judged the qualitative finding robust but questioned the size of the reported increase; the audit measures precision, not recall, and cannot show the cause of each fabrication." },
    ],
  },
  nejm: {
    source: { kind: "paper", title: "Retraction: Bronchial Casts from Inhalation of Forest-Fire Smoke", citation: "Wang Y, Mu X. Retraction: Bronchial casts from inhalation of forest-fire smoke. N Engl J Med. 2026;394:1634. doi:10.1056/NEJMc2605962", short: "NEJM retraction, 2026", year: "2026", url: "https://www.nejm.org/doi/full/10.1056/NEJMc2605962", design: "Retraction notice", sample: "", ids: { doi: "10.1056/NEJMc2605962" } },
    facts: [
      { kind: "finding", text: "The authors of an NEJM clinical image used an AI tool to move the ruler in the photograph, and asked to retract the image and case report (April 2026)." },
      { kind: "statement", text: "NEJM's note: authors are required to disclose any use of AI tools and any changes made to images." },
      { kind: "note", text: "A retraction is not a finding of misconduct." },
    ],
  },
  ori: {
    source: { kind: "document", title: "ORI Guidance on Generative Artificial Intelligence (42 CFR Part 93)", citation: "Office of Research Integrity (US). Guidance on generative artificial intelligence: Public Health Service policies on research misconduct, 42 CFR Part 93 [Internet]. Washington (DC): Department of Health and Human Services (US); 2026 Aug [cited 2026 Nov 30]. Available from: https://ori.hhs.gov/sites/default/files/2026-08/ORI%20Generative%20Artificial%20Intelligence%20Guidance_final.pdf", short: "ORI guidance, 2026", year: "2026", url: "https://ori.hhs.gov/sites/default/files/2026-08/ORI%20Generative%20Artificial%20Intelligence%20Guidance_final.pdf", design: "Federal guidance (nonbinding)", sample: "", ids: {} },
    facts: [
      { kind: "statement", text: "Research misconduct is fabrication, falsification or plagiarism; a finding needs a significant departure from accepted practice, committed intentionally, knowingly or recklessly, proven by a preponderance of the evidence (42 CFR Part 93)." },
      { kind: "statement", text: "The same standards apply with or without generative AI; there is no separate AI misconduct category, and using AI is not itself misconduct." },
      { kind: "statement", text: "Disclose the tools and how you used them: disclosure can protect you but does not guarantee protection." },
      { kind: "statement", text: "Undisclosed or inaccurately described AI data generation or processing may be evidence of fabrication or falsification; do not rely on AI detectors alone." },
    ],
  },
  travis: {
    source: { kind: "web", title: "Medical journal publishes a letter on AI with a fake reference to itself", citation: "Travis K. Medical journal publishes a letter on AI with a fake reference to itself [Internet]. Retraction Watch. 2026 Jan 28 [cited 2026 Nov 30]. Available from: https://retractionwatch.com/2026/01/28/medical-journal-publishes-a-paper-on-ai-with-a-fake-reference-to-itself/", short: "Retraction Watch, 2026", year: "2026", url: "https://retractionwatch.com/2026/01/28/medical-journal-publishes-a-paper-on-ai-with-a-fake-reference-to-itself/", design: "News report", sample: "", ids: {} },
    facts: [
      { kind: "finding", text: "A 750-word letter in Intensive Care Medicine had 15 references; only 5 matched real papers, and one cited a non-existent paper in the journal itself." },
      { kind: "finding", text: "The authors said the references came from using generative AI to turn PubMed IDs into a formatted reference list; the editor-in-chief retracted the letter." },
    ],
  },
  nih: {
    source: { kind: "document", title: "NIH: Generative AI prohibited in peer review (NOT-OD-23-149)", citation: "National Institutes of Health (US). The use of generative artificial intelligence technologies is prohibited for the NIH peer review process. Notice number NOT-OD-23-149 [Internet]. 2023 Jun 23 [cited 2026 Nov 30]. Available from: https://grants.nih.gov/grants/guide/notice-files/NOT-OD-23-149.html", short: "NIH NOT-OD-23-149", year: "2023", url: "https://grants.nih.gov/grants/guide/notice-files/NOT-OD-23-149.html", design: "Funder policy", sample: "", ids: {} },
    facts: [{ kind: "statement", text: "NIH reviewers may not use generative AI to analyze applications or write critiques, because confidential material could be sent, saved or reused." }],
  },
  cope: {
    source: { kind: "web", title: "COPE case 26-02: Editors suspect that reviewers are using artificial intelligence", citation: "Committee on Publication Ethics. Editors suspect that reviewers are using artificial intelligence. Case 26-02 [Internet]. 2026 [cited 2026 Nov 30]. Available from: https://publicationethics.org/guidance/case/editors-suspect-reviewers-are-using-artificial-intelligence", short: "COPE case 26-02", year: "2026", url: "https://publicationethics.org/guidance/case/editors-suspect-reviewers-are-using-artificial-intelligence", design: "Ethics case", sample: "", ids: {} },
    facts: [{ kind: "finding", text: "Journals received long, specific-sounding reviews describing problems that were not in the manuscript; asked for their original comments, reviewers often did not respond or denied using AI." }],
  },
  llu: {
    source: { kind: "document", title: "LLUH Guidelines for the use of AI: research activities", citation: "Loma Linda University Health. Guidelines for the use of artificial intelligence (AI): research activities. Loma Linda (CA): Loma Linda University Health; [date not stated]. Internal document.", short: "LLUH AI guidelines", year: null, url: null, design: "Institutional policy", sample: "", ids: {} },
    facts: [
      { kind: "statement", text: "Use approved systems only; no protected health information without approval." },
      { kind: "statement", text: "No analyses or results generated without independent validation and human review." },
    ],
  },
  refs: {
    source: { kind: "paper", title: "High Rates of Fabricated and Inaccurate References in ChatGPT-Generated Medical Content", citation: "Bhattacharyya M, Miller VM, Bhattacharyya D, Miller LE. High rates of fabricated and inaccurate references in ChatGPT-generated medical content. Cureus. 2023 May 19;15(5):e39238. doi:10.7759/cureus.39238", short: "Bhattacharyya et al., 2023", year: "2023", url: "https://doi.org/10.7759/cureus.39238", design: "Cross-sectional analysis of ChatGPT-3.5 output", sample: "30 short medical papers; 115 references", ids: { doi: "10.7759/cureus.39238", pmcid: "PMC10277170" } },
    facts: [
      { kind: "finding", text: "Of 115 references ChatGPT-3.5 produced for 30 short medical papers, 47% were fabricated (they did not exist)." },
      { kind: "finding", text: "A further 46% were real articles cited with wrong details; only 7% were authentic and accurate." },
    ],
  },
  abstracts: {
    source: { kind: "paper", title: "Comparing scientific abstracts generated by ChatGPT to real abstracts with detectors and blinded human reviewers", citation: "Gao CA, Howard FM, Markov NS, et al. Comparing scientific abstracts generated by ChatGPT to real abstracts with detectors and blinded human reviewers. NPJ Digit Med. 2023;6:75. doi:10.1038/s41746-023-00819-6", short: "Gao et al., 2023", year: "2023", url: "https://doi.org/10.1038/s41746-023-00819-6", design: "Blinded comparison of generated and original abstracts", sample: "Abstracts from high-impact journals; blinded reviewers", ids: { doi: "10.1038/s41746-023-00819-6" } },
    facts: [
      { kind: "finding", text: "Blinded human reviewers correctly identified 68% of ChatGPT-generated abstracts as generated." },
      { kind: "finding", text: "The same reviewers wrongly labelled 14% of real abstracts as AI-generated." },
      { kind: "limitation", text: "The study was small, with few reviewers." },
    ],
  },
  fakedata: {
    source: { kind: "paper", title: "Large Language Model Advanced Data Analysis Abuse to Create a Fake Data Set in Medical Research", citation: "Taloni A, Scorcia V, Giannaccare G. Large language model advanced data analysis abuse to create a fake data set in medical research. JAMA Ophthalmol. 2023;141(12):1174-5. doi:10.1001/jamaophthalmol.2023.5162", short: "Taloni et al., 2023", year: "2023", url: "https://doi.org/10.1001/jamaophthalmol.2023.5162", design: "Research letter: demonstration", sample: "A fabricated keratoconus surgery data set", ids: { doi: "10.1001/jamaophthalmol.2023.5162" } },
    facts: [
      { kind: "finding", text: "GPT-4 with Advanced Data Analysis produced a fake clinical-trial data set supporting a false conclusion: that one corneal transplant technique had worse outcomes than another." },
      { kind: "finding", text: "To an untrained eye the data looked real; only forensic checks revealed telltale patterns, such as too many ages ending in 7 or 8." },
    ],
  },
  automation: {
    source: { kind: "paper", title: "Automation Bias in Mammography: The Impact of Artificial Intelligence BI-RADS Suggestions on Reader Performance", citation: "Dratsch T, Chen X, Rezazade Mehrizi M, et al. Automation bias in mammography: the impact of artificial intelligence BI-RADS suggestions on reader performance. Radiology. 2023;307(4):e222176. doi:10.1148/radiol.222176", short: "Dratsch et al., 2023", year: "2023", url: "https://doi.org/10.1148/radiol.222176", design: "Prospective reader experiment", sample: "27 radiologists; 50 mammograms", ids: { doi: "10.1148/radiol.222176" } },
    facts: [
      { kind: "finding", text: "When the purported AI suggested the wrong category, inexperienced radiologists' accuracy fell from about 80% to 19.8%." },
      { kind: "finding", text: "Even very experienced radiologists (over 15 years) fell from 82% to 45.5% accuracy when the suggestion was wrong." },
      { kind: "limitation", text: "A controlled experiment with 27 readers and 50 cases, not real-world practice." },
    ],
  },
  peerreview: {
    source: { kind: "paper", title: "Monitoring AI-Modified Content at Scale: A Case Study on the Impact of ChatGPT on AI Conference Peer Reviews", citation: "Liang W, Izzo Z, Zhang Y, et al. Monitoring AI-modified content at scale: a case study on the impact of ChatGPT on AI conference peer reviews. In: Proceedings of the 41st International Conference on Machine Learning. PMLR. 2024;235:29575-620.", short: "Liang et al., 2024", year: "2024", url: "https://proceedings.mlr.press/v235/liang24b.html", design: "Corpus-level estimation", sample: "Peer reviews at ICLR 2024, NeurIPS 2023, CoRL 2023, EMNLP 2023", ids: {} },
    facts: [
      { kind: "finding", text: "An estimated 10.6% of ICLR 2024 peer-review sentences, and 16.9% at EMNLP, were substantially modified by ChatGPT." },
      { kind: "finding", text: "AI-modified text was more likely in reviews submitted close to the deadline and in reviews reporting lower confidence." },
    ],
  },
  fanelli: {
    source: { kind: "paper", title: "How Many Scientists Fabricate and Falsify Research? A Systematic Review and Meta-Analysis of Survey Data", citation: "Fanelli D. How many scientists fabricate and falsify research? A systematic review and meta-analysis of survey data. PLoS One. 2009;4(5):e5738. doi:10.1371/journal.pone.0005738", short: "Fanelli, 2009", year: "2009", url: "https://doi.org/10.1371/journal.pone.0005738", design: "Systematic review and meta-analysis", sample: "21 surveys (18 in the meta-analysis)", ids: { doi: "10.1371/journal.pone.0005738", pmid: "19478950" } },
    facts: [
      { kind: "finding", text: "A pooled 1.97% of scientists admitted fabricating, falsifying or modifying data at least once." },
      { kind: "finding", text: "Up to 33.7% admitted other questionable research practices." },
      { kind: "finding", text: "Asked about colleagues, 14.12% reported falsification and up to 72% other questionable practices." },
    ],
  },
  retractions: {
    source: { kind: "web", title: "More than 10,000 research papers were retracted in 2023 — a new record", citation: "Van Noorden R. More than 10,000 research papers were retracted in 2023 — a new record. Nature. 2023;624:479-81. doi:10.1038/d41586-023-03974-8", short: "Van Noorden, Nature, 2023", year: "2023", url: "https://www.nature.com/articles/d41586-023-03974-8", design: "News analysis", sample: "Retraction data, 2023", ids: { doi: "10.1038/d41586-023-03974-8" } },
    facts: [
      { kind: "finding", text: "More than 10,000 research papers were retracted in 2023, a record." },
      { kind: "finding", text: "More than 8,000 of them were retracted by Hindawi, a Wiley subsidiary whose special issues were exploited by paper mills." },
      { kind: "finding", text: "The retraction rate has more than tripled in a decade." },
    ],
  },
  consequences: {
    source: { kind: "paper", title: "Financial costs and personal consequences of research misconduct resulting in retracted publications", citation: "Stern AM, Casadevall A, Steen RG, Fang FC. Financial costs and personal consequences of research misconduct resulting in retracted publications. eLife. 2014;3:e02956. doi:10.7554/eLife.02956", short: "Stern et al., 2014", year: "2014", url: "https://doi.org/10.7554/eLife.02956", design: "Analysis of ORI misconduct findings and NIH funding", sample: "291 retracted articles", ids: { doi: "10.7554/eLife.02956", pmcid: "PMC4132287" } },
    facts: [
      { kind: "finding", text: "After a finding of misconduct, researchers' publication output fell by a median of 91.8%, with large, lasting drops in funding." },
      { kind: "finding", text: "Papers retracted for misconduct accounted for about $58 million in direct NIH funding from 1992 to 2012." },
    ],
  },
  scribes: {
    source: { kind: "paper", title: "Use of Ambient AI Scribes to Reduce Administrative Burden and Professional Burnout", citation: "Use of ambient AI scribes to reduce administrative burden and professional burnout. JAMA Netw Open. 2025. PMID: 41037268. [Authors to be added from PubMed.]", short: "JAMA Netw Open, 2025 (ambient AI scribes)", year: "2025", url: "https://pubmed.ncbi.nlm.nih.gov/41037268/", design: "Quality improvement study, before and after", sample: "263 physicians and advanced practice practitioners, 6 health systems", ids: { pmid: "41037268" } },
    facts: [
      { kind: "finding", text: "After 30 days with an ambient AI scribe, burnout among ambulatory clinicians fell from 51.9% to 38.8%." },
      { kind: "limitation", text: "Uncontrolled before-and-after surveys: association, not proof that the scribe caused the change." },
    ],
  },
  icmje: {
    source: { kind: "document", title: "ICMJE Recommendations: Artificial Intelligence (AI)-Assisted Technology", citation: "International Committee of Medical Journal Editors. V. Use of artificial intelligence in publishing. In: Recommendations for the conduct, reporting, editing, and publication of scholarly work in medical journals [Internet]. 2026 Jan [cited 2026 Nov 30]. Available from: https://www.icmje.org/recommendations/browse/artificial-intelligence/", short: "ICMJE Recommendations", year: "2024", url: "https://www.icmje.org/recommendations/browse/artificial-intelligence/ai-use-by-authors.html", design: "Policy", sample: "", ids: {} },
    facts: [
      { kind: "statement", text: "Chatbots and other AI-assisted tools should not be listed as authors, because they cannot take responsibility for the accuracy, integrity and originality of the work." },
      { kind: "statement", text: "Humans are responsible for any submitted material that used AI-assisted technologies, and should disclose how they used them." },
      { kind: "statement", text: "AI output can be incorrect, incomplete or biased, and AI-generated material may not be cited as a primary source." },
      { kind: "statement", text: "Reviewers must not upload a manuscript to an AI tool where confidentiality cannot be assured, should follow the journal's AI policy, and should disclose any use." },
    ],
  },
  proverbs: {
    source: { kind: "scripture", title: "Proverbs 11:3 (KJV)", citation: "Proverbs 11:3, King James Version.", short: "Proverbs 11:3", year: null, url: null, design: null, sample: null, ids: { version: "KJV", reference: "Proverbs 11:3" } },
    facts: [{ kind: "scripture", text: "The integrity of the upright shall guide them: but the perverseness of transgressors shall destroy them.", quote: "The integrity of the upright shall guide them: but the perverseness of transgressors shall destroy them." }],
  },
  luke: {
    source: { kind: "scripture", title: "Luke 16:10 (KJV)", citation: "Luke 16:10, King James Version.", short: "Luke 16:10", year: null, url: null, design: null, sample: null, ids: { version: "KJV", reference: "Luke 16:10" } },
    facts: [{ kind: "scripture", text: "He that is faithful in that which is least is faithful also in much: and he that is unjust in the least is unjust also in much.", quote: "He that is faithful in that which is least is faithful also in much: and he that is unjust in the least is unjust also in much." }],
  },
  daniel: {
    source: { kind: "scripture", title: "Daniel 6:4 (KJV)", citation: "Daniel 6:4, King James Version.", short: "Daniel 6:4", year: null, url: null, design: null, sample: null, ids: { version: "KJV", reference: "Daniel 6:4" } },
    facts: [{ kind: "scripture", text: "They could find none occasion nor fault; forasmuch as he was faithful, neither was there any error or fault found in him.", quote: "but they could find none occasion nor fault; forasmuch as he was faithful, neither was there any error or fault found in him." }],
  },
  education: {
    source: { kind: "document", title: "Education (Ellen G. White, 1903), page 57", citation: "White EG. Education. Mountain View (CA): Pacific Press; 1903. p. 57.", short: "White, Education, p. 57", year: "1903", url: "https://text.egwwritings.org/read/29.236", design: null, sample: null, ids: {} },
    facts: [{ kind: "statement", text: "The greatest want of the world is the want of men who will not be bought or sold, who are true and honest, and who will stand for the right though the heavens fall.", quote: "The greatest want of the world is the want of men—men who will not be bought or sold; men who in their inmost souls are true and honest; men who do not fear to call sin by its right name; men whose conscience is as true to duty as the needle to the pole; men who will stand for the right though the heavens fall." }],
  },
  rtt: {
    source: { kind: "own_writing", title: "Research Takes Time: Scientific Integrity in the Era of Artificial Intelligence", citation: "Harris DP. Research takes time: scientific integrity in the era of artificial intelligence [lecture slides]. Biomedical Communication and Integrity. Loma Linda (CA): Loma Linda University; [date not stated].", short: "Harris, Research Takes Time (lecture)", year: null, url: null, design: "Lecture", sample: "", ids: {} },
    // Its guiding principles: three named as such, the rest scattered through the lecture (the theme, the "Now you try" lists, the slides on responsibility and authorship).
    facts: [
      { kind: "statement", text: "Trust the humans; use the technology." },
      { kind: "statement", text: "Imagined by humans; designed by humans; validated by humans." },
      { kind: "statement", text: "AI is fast; truth (discovery) still takes time. Research takes time; slow down." },
      { kind: "statement", text: "AI is powerful; ethics make it purposeful." },
      { kind: "statement", text: "Machines predict; humans discern." },
      { kind: "statement", text: "Verify the machine before you believe the result." },
      { kind: "statement", text: "Transparency builds trust; secrecy builds suspicion." },
      { kind: "statement", text: "AI can generate text; only humans can generate trust." },
      { kind: "statement", text: "AI doesn't care who gets credit, but you should. Authorship is intellectual contribution, not tool operation: acknowledge how AI supported the work, but credit only accountable humans." },
      { kind: "statement", text: "AI repeats patterns; science breaks them." },
      { kind: "statement", text: "Every dataset tells a story; make sure it's true. The data remembers what the humans forgot." },
      { kind: "statement", text: "When AI assists, ethics insist." },
      { kind: "statement", text: "AI thinks your ideas are brilliant, but are they really? AI can help with anything; just ask it (and then check)." },
      { kind: "statement", text: "AI is reshaping discovery, authorship and communication, but not responsibility. Ethical accountability cannot be delegated to an algorithm." },
      { kind: "statement", text: "Technology accelerates analysis, but ethics, rigor and human discernment sustain integrity; research still depends on human curiosity, ethics and discernment." },
    ],
  },
  blau: {
    source: { kind: "paper", title: "Protecting scientific integrity in an age of generative AI", citation: "Blau W, Cerf VG, Enriquez J, Francisco JS, Gasser U, Gray ML, et al. Protecting scientific integrity in an age of generative AI. Proc Natl Acad Sci U S A. 2024 May 28;121(22):e2407886121. doi:10.1073/pnas.2407886121", short: "Blau et al., PNAS, 2024", year: "2024", url: "https://doi.org/10.1073/pnas.2407886121", design: "Editorial (consensus of a convening of scientists, ethicists and technologists)", sample: "", ids: { doi: "10.1073/pnas.2407886121" } },
    facts: [
      { kind: "statement", text: "Scientists remain accountable for work that uses generative AI; the editorial sets out five principles of human accountability." },
      { kind: "statement", text: "Transparent disclosure and attribution: disclose the AI tools used and how, and attribute human and AI sources." },
      { kind: "statement", text: "Verification: scientists are accountable for the accuracy of AI-generated content, data, imagery and inferences." },
      { kind: "statement", text: "Documentation: keep records of AI-generated data so the work can be traced and reproduced." },
      { kind: "statement", text: "Ethics and equity: identify and mitigate biases and inequities that come from AI algorithms and training data." },
      { kind: "statement", text: "Continuous monitoring, oversight and public engagement: keep watching AI's effect on science and adapt practices as it evolves." },
    ],
  },
};

/**
 * In-text citations. A page writes ⟦topaz,refs⟧ where it cites; once the
 * evidence is linked, the talk's one numbering (build/citations.ts, the same
 * one "Fill from the evidence" and the room use) turns it into "[1, 2]", and
 * the References pages are filled from the same numbering, so the two agree.
 */
type Key = keyof typeof SOURCES;
const cite = (...keys: Key[]) => `⟦${keys.join(",")}⟧`;
const CITE = /⟦([^⟧]+)⟧/g;
const keysIn = (x: unknown) => [...JSON.stringify(x).matchAll(CITE)].flatMap((m) => m[1].split(","));

export async function makeIntegrityInAI(k: Repo): Promise<string> {
  // ---------- Opening ----------
  const title = page("Scientific Integrity in the AI Era", [b({ type: "bullets", items: ["Faithful in little, faithful in much", "DP Harris, PhD · Loma Linda University Health"] })],
    "Welcome. Thank the hosts. Then go straight to who you are and how this talk was made: an integrity talk has to begin with its own disclosure.");
  const speaker = page("About the speaker", [b({ type: "cards", cards: [
    { label: "Today", heading: "DP Harris, PhD", text: "Senior Vice President and Chief Digital and Information Officer, Loma Linda University Health. Associate Professor, health informatics and public health." },
    { label: "Experience", heading: "Forty years in technology", text: "Leads more than 400 Information Services professionals." },
    { label: "Education", heading: "Computer science, management of technology", text: "BS, La Sierra University. MS and PhD, Claremont Graduate University." },
    { label: "On AI", heading: "Use it, and learn its limits", text: "I require my IT staff to use AI daily, so they learn where it helps and where human judgment is essential." },
  ] })], "Keep it to thirty seconds. The last card is the bridge to the talk.");
  const disclosure = page("AI-use disclosure: of course I used AI", [b({ type: "bullets", items: [
    "I prepared this talk in OratorStudio with Claude (Anthropic), in November 2026.",
    "From my framing questions and my earlier lecture, Claude drafted the outline, pages, speaker notes, fictional cases and reference list.",
    "I checked every source, revised the content, and I alone am responsible for its accuracy.",
    "No patient or participant data were entered. The case studies are fictional and labelled as such.",
  ] })], "BEFORE PRESENTING: make sure every line here is true (in particular, that you have checked every source in the Body of Knowledge). Say it plainly: the talk practises what it preaches.");
  const hook = page("Where is AI already in your work?", [poll("In the past month, what have you most often asked an AI tool to do?", ["Nothing yet", "Summarize or explain an article", "Draft or polish writing", "Answer a clinical question", "Analyze data or write code", "Find references"])],
    "Show the join screen first so everyone can scan the QR code. Open the poll, give 60 seconds, then show the results. Name what you see: 'Most of us already use it, so the question is not whether, but how faithfully.' You'll come back to these results at the end.");
  const objectives = page("Objectives", [b({ type: "text", text: "By the end of this session, you will be able to:" }), b({ type: "bullets", items: [
    "Explain how a chatbot produces an answer, and why a fluent answer can be false",
    "Recognise the ways AI goes wrong in research and patient care, and where it genuinely helps",
    "Decide when AI-assisted work becomes misconduct, who can be an author, and what you must disclose",
    "Practise six habits of trustworthy AI use as an expression of faithfulness",
  ] })],
    "Say the lists aloud rather than show them: the ways AI goes wrong are invented references, invented data, altered images, automation bias, flattery and leaked patient data; the six habits are verify, disclose, record, own, protect, keep watching. One objective per section; each section ends with a check on it (sections 1 to 3 with a knowledge check, section 4 with the word cloud). Read them briefly. Promise one thing: no one will leave thinking AI is all good or all bad.");

  // ---------- 1. What AI is ----------
  const s1 = page("What AI is, and how it works");
  const try1 = page("Your turn: finish the sentence", [b({ type: "quote", text: "“Peanut butter and ______.”", attribution: "Say it out loud" })],
    "Let the room call it out: 'jelly' (or 'jam'). Easy: you've seen it thousands of times.");
  const try2 = page("Your turn: one more", [b({ type: "quote", text: "“The mitochondria is the ______ of the cell.”", attribution: "Say it out loud" })],
    "'Powerhouse.' Everyone knows it; few could explain why. Fluency without understanding.");
  const try3 = page("Your turn: the last one", [
    b({ type: "quote", text: "“A 2018 paper in Cell by Johnson et al. found that intermittent fasting improves ______ in mice.”", attribution: "Complete it on your phone" }),
    b({ type: "poll", poll: "wordcloud", question: "What word completes the sentence?", options: [] }),
  ], "Open the word cloud; watch confident answers appear. Then reveal: 'There is no such paper. I made it up. Your brain completed it anyway, because it sounded like something you've read.' That is exactly what a language model does, all day.");
  const predicts = page("Language models predict the next word; they do not look up facts", [
    b({ type: "cards", cards: [
      { label: "1", heading: "Trained on text", text: "Billions of pages of books, articles and websites, good and bad." },
      { label: "2", heading: "Learns patterns", text: "Which words tend to follow which, in what contexts." },
      { label: "3", heading: "Writes one word at a time", text: "Each word is the statistically likely next one, not a checked fact. You are responsible for what it says." },
    ] }),
  ], "Tie it to the three sentences: you just did what the model does. It has no built-in sense of true or false, only of what sounds right; that's why its errors sound as confident as its truths. AI has no intent or conscience; researchers bear the responsibility. (General explanation.)");
  const topazPoll = page("Before the next page: how common are fake references?", [check("Of every 1,000 biomedical papers published in early 2026, how many cite a paper that does not exist?", ["Fewer than 1", "1 to 5", "6 to 50", "More than 50"], 1, "About 1 in 277 papers, or roughly 3 to 4 in every 1,000, had at least one fabricated reference in early 2026 (Topaz et al., Lancet, 2026).")],
    "Approve this check before the talk. Open it, give 30 seconds, reveal, then go to the next page for the numbers.");
  const topaz = page("Fabricated references are entering the literature", [b({ type: "stat", value: "1 in 277", label: "biomedical papers in early 2026 cited at least one reference that does not exist, up from about 1 in 2,828 in 2023", source: `Topaz et al., Lancet, 2026 ${cite("topaz")}` })],
    "The audit checked about 2.5 million papers and 97 million references: 4,046 fabricated references in 2,810 papers, and almost none had any publisher action. One 2025 paper had 18 of 30 verifiable references fabricated, each attributed to real specialists. Be fair: a separate Lancet commentary questioned the size of the increase, though not the finding; and the audit can't say whether AI caused each one. Earlier evidence: when ChatGPT-3.5 wrote medical papers in 2023, 47% of its references were fabricated " + cite("refs") + ".");
  const check1 = page("Check your understanding: how AI works", [check("Why can an AI chatbot give a confident answer that is false?", ["It is designed to deceive", "It predicts likely words rather than retrieving verified facts", "It always searches the internet before answering", "Its training data contains no errors"], 1, "Language models generate the statistically likely next word. They have no built-in fact-check, so false statements come out as fluently as true ones.")],
    "Approve this check before the talk (tick Approved in Pages). Open it, give 45 seconds, then Reveal answer. Phones show each person whether they were right.");

  // ---------- 2. Powerful and dangerous ----------
  const s2 = page("Why AI is powerful, and why it is dangerous");
  const scribes = page("Used well, AI gives clinicians time and joy back", [b({ type: "stat", value: "52% → 39%", label: "burnout among ambulatory clinicians after 30 days with an ambient AI scribe", source: `JAMA Network Open, 2025 ${cite("scribes")}` })],
    "This is the power side: less typing, more eye contact with patients. Fair caveat: a before-and-after survey, not a randomized trial. Ask the room: 'What would you do with an extra hour a day?'");
  const fakedata = page("The same fluency can manufacture data that looks real", [b({ type: "text", text: `Researchers asked GPT-4 to build a clinical-trial data set supporting a false conclusion about two corneal transplant techniques. To an untrained eye, it looked like real patient data. ${cite("fakedata")}` })],
    "Taloni and colleagues did this deliberately, to warn us. Only forensic checks exposed it (for example, too many ages ending in 7 or 8). What once took weeks of deliberate fraud now takes minutes. The barrier to fabrication has fallen; the barrier must now be our character.");
  const nejm = page("Real case: a ruler moved by AI", [b({ type: "text", text: `The authors of a clinical image in the New England Journal of Medicine used an AI tool to move the ruler in a photograph of bronchial casts. The image and case report were retracted in 2026. NEJM requires authors to disclose any use of AI tools and any change made to an image. ${cite("nejm")}` })],
    "Real and cited. The authors said the edit was cosmetic and changed no clinical information; the notice says they were unaware of the journal's image policies. A retraction is not a misconduct finding. Ask: 'What would quality have looked like?' (Keep the original; disclose; or don't edit.) Ask too: which of your tools change images without asking? Phone cameras do.");
  const bias = page("Wrong AI advice pulls even experts off course", [b({ type: "chart", chart: "bar", labels: ["Inexperienced", "Very experienced"], series: [{ name: "AI suggestion correct", values: [80, 82] }, { name: "AI suggestion wrong", values: [19.8, 45.5] }], alt: "When the AI suggestion was correct, accuracy was about 80% for inexperienced and 82% for very experienced radiologists; when it was wrong, accuracy fell to 19.8% and 45.5%.", source: `Dratsch et al., Radiology, 2023 ${cite("automation")}`, unit: "percent" })],
    "27 radiologists read 50 mammograms with suggestions labelled as AI. When the suggestion was wrong, accuracy collapsed, even for readers with 15+ years of experience. This is automation bias: we defer to the machine. It applies to every clinician who reads an AI summary or a decision-support alert.");
  const flatter = page("What a chatbot says to everyone", [b({ type: "bullets", items: ["“Perfect. That makes beautiful practical sense.”", "“Excellent, and very practical question.”", "“That's excellent. That's a very strong position.”", "“That's a very thoughtful question. Very discerning.”", "“You said it perfectly.”"] })],
    "Read two or three aloud, warmly, then pause. These are real replies a chatbot gave. Chatbots are tuned to please: they agree with you. Flattery plus fluency is a dangerous combination for a researcher who wants to hear that the result is significant. Treat praise from a chatbot as noise.");
  const luis = page("Case study: Luis's spreadsheet", [
    b({ type: "text", text: "Luis Ortega, a graduate student in epidemiology, has a spreadsheet of 2,000 patients from a clinic study. He deletes the names but keeps ages, zip codes and visit dates. To speed up his analysis, he pastes it into a free public chatbot and asks for the statistics. The study's ethics approval did not cover any AI tool." }),
    poll("Was it safe to paste the spreadsheet into a public chatbot?", ["Yes: there are no names", "No", "Only with approval, in an approved system", "I'm not sure"]),
  ], `Fictional case, constructed for teaching (from the earlier IBGS 501 lecture). Vote first, then discuss: ages, zip codes and dates together can identify patients; the data may be stored and reused; the approval didn't cover it. Use approved systems only, and no protected health information without approval ${cite("llu")}. Ask: where did AI assist, and where did it subvert integrity?`);
  const case1 = page("Case study: Grace's midnight references", [
    b({ type: "text", text: "Dr. Grace Mensah, a pulmonology fellow in Accra, must submit a manuscript by morning. At midnight she asks an AI tool to strengthen the discussion. It returns three polished paragraphs and six references. She checks two; she can't find the other four, but they look exactly like real papers." }),
    poll("What should Grace do?", ["Submit: the references look plausible", "Delete the four and submit", "Ask the AI to replace them with real ones", "Ask for an extension, verify every claim and reference at its source, and disclose her AI use"]),
  ], `Fictional composite case, for discussion. Open the poll, let them vote, show results, then invite two people to defend different answers. Draw out: 'asking the AI to fix it' risks new inventions; deleting references leaves claims unsupported; an extension costs a day, a retraction costs a career. Connect to 1 in 277 ${cite("topaz", "refs")}.`);
  const check2 = page("Check your understanding: power and danger", [check("Radiologists followed incorrect AI suggestions and their accuracy dropped. What is this called?", ["Confirmation bias", "Automation bias", "Recall bias", "Publication bias"], 1, "Automation bias is the tendency to over-rely on an automated system's suggestion, even against one's own judgement. It affected readers at every level of experience.")],
    "Approve before the talk. Open, 45 seconds, reveal.");

  // ---------- 3. Career: the floor and the ceiling ----------
  const s3 = page("Your career: the wrong path and the catapult");
  const floor = page("Rules are the floor: what counts as misconduct", [b({ type: "cards", cards: [
    { label: "The definitions", heading: "Fabrication, falsification, plagiarism", text: "Making up data; changing or omitting data so the record is inaccurate; taking others' ideas or words without credit." },
    { label: "The test", heading: "Significant, intentional, proven", text: "A significant departure from accepted practice, committed intentionally, knowingly or recklessly, proven more likely than not." },
    { label: "And AI?", heading: "Same standards", text: `Disclosure can protect you, but doesn't guarantee protection. Undisclosed AI data generation may be evidence of fabrication. Don't rely on detectors alone. ${cite("ori", "abstracts")}` },
  ] })], "42 CFR Part 93 (US), as ORI's August 2026 guidance on generative AI applies it. Most countries' research-integrity codes use the same three definitions. Inattention alone is not misconduct, but it can still end in a retraction. On detectors: blinded expert reviewers caught only 68% of AI-written abstracts and wrongly accused 14% of real ones.");
  const prevalence = page("Misconduct is not rare, and AI lowers its cost", [
    b({ type: "cards", cards: [
      { value: "1.97%", heading: "admitted fabricating or falsifying", text: "data at least once" },
      { value: "33.7%", heading: "admitted other questionable practices", text: "such as dropping inconvenient data" },
      { value: "10,000+", heading: "papers retracted in 2023", text: `a record, most from paper-mill special issues ${cite("fanelli", "retractions")}` },
    ] }),
  ], "Fanelli's meta-analysis of 18 surveys (2009) came before AI, and self-reports underestimate. Then 2023: over 10,000 retractions, more than 8,000 from one publisher's special issues exploited by paper mills. The temptation hasn't changed; AI has lowered its cost.");
  const icm = page("Real case: a reference to the journal itself", [b({ type: "text", text: `A 750-word letter in Intensive Care Medicine had 15 references. Only five matched real papers; one cited a paper in the journal itself that does not exist. The authors said generative AI had turned PubMed IDs into the reference list. The letter was retracted. ${cite("travis")}` })],
    "Real and cited. Formatting a reference list looks like harmless help; here it produced references that never existed. The authors' institution said the content was original and a correction would have sufficed. Ask: 'What would have caught this?' (Opening every reference.)");
  const spot = page("Spot the change", [
    b({ type: "cards", cards: [
      { label: "You wrote", heading: "“Mice on the diet gained less weight (p = 0.04, n = 8 per group).”", text: "" },
      { label: "The tool returned", heading: "“The diet prevents weight gain in mice.”", text: "" },
    ] }),
    poll("What did the tool change?", ["Only the style", "It dropped the p-value and sample size", "It turned an association into a cause", "Both of the last two"]),
  ], "Thirty seconds on their own, then vote. Changes: 'gained less weight' became 'prevents weight gain' (a causal claim); the p-value and the small sample vanished. Polishing can change meaning; you answer for every word.");
  const reviews = page("AI is already writing parts of peer review", [b({ type: "stat", value: "10.6%", label: "of ICLR 2024 peer-review sentences estimated to be substantially modified by ChatGPT", source: `Liang et al., 2024 ${cite("peerreview")}` })],
    `More AI-modified text came near deadlines and from less confident reviewers. The rules: NIH forbids generative AI for analyzing applications or writing critiques ${cite("nih")}; ICMJE says don't upload a manuscript where confidentiality can't be assured, follow the journal's policy, and disclose ${cite("icmje")}. A real case: journals received long, specific-sounding reviews describing problems that weren't in the manuscript ${cite("cope")}.`);
  const cost = page("Integrity failures follow you for the rest of your career", [b({ type: "stat", value: "−91.8%", label: "median drop in publication output after a finding of research misconduct", source: `Stern et al., eLife, 2014 ${cite("consequences")}` })],
    "Along with large and lasting drops in funding. Retractions are public, permanent and searchable. The wrong path is rarely one dramatic fraud; it is a series of small shortcuts under pressure.");
  const rules = page("The rules are clear: you remain the author", [b({ type: "cards", cards: [
    { heading: "No AI authors", text: "Chatbots cannot take responsibility for accuracy, integrity and originality." },
    { heading: "Disclose", text: "Say which tools you used and how, as your journal requires." },
    { heading: "Own every word", text: `You are responsible for everything you submit, AI-assisted or not. ${cite("icmje")}` },
  ] })], "ICMJE recommendations, followed by most medical journals. Also: AI-generated material may not be cited as a primary source, and undisclosed AI use can be treated as misconduct.");
  const case2 = page("Case study: Samuel's inconvenient data", [
    b({ type: "text", text: "Samuel Reyes, a nurse researcher in Manila, is two months from his promotion review. His supervisor says the trial's results are 'messy' and suggests he ask an AI tool to 'clean' the data set. The AI offers to impute plausible values for 40 missing outcomes and to remove 'outliers' that weaken the effect." }),
    poll("What would you advise Samuel?", ["Accept: the AI's methods sound standard", "Accept, but mention 'data cleaning' briefly in the methods", "Report the results as they are, with pre-specified methods for missing data", "Quietly drop the study"]),
  ], `Fictional composite case. Vote, then discuss. The pressure comes from someone he respects; that's how it usually happens. Imputation and outlier rules must be pre-specified and reported; 'cleaning' toward a desired result is falsification ${cite("ori")}. Who could Samuel talk to? (A research-integrity office, a mentor, the ethics committee.)`);
  const case3 = page("Case study: Lina's catapult", [
    b({ type: "text", text: "Dr. Lina Haddad, a family physician in Beirut, uses AI to screen 3,000 abstracts for a systematic review. She checks every included study herself, keeps a log of her prompts, and discloses the AI's role in her methods. Her review is published within a year and cited in a national guideline; she is invited to lead her hospital's AI committee." }),
    b({ type: "poll", poll: "rating", question: "How ready are you to use AI the way Lina did?", options: [], scale: 5 }),
  ], "Fictional composite case. This is the catapult: AI multiplies the reach of a careful, honest person. What made her trustworthy: verification, a record, disclosure. Note the rating results and ask a high scorer and a low scorer what would help them.");
  const habits = page("Habits that catapult a career", [b({ type: "cards", cards: [
    { label: "Verify", heading: "Check at the source", text: "Every fact, number, reference and image, against the original." },
    { label: "Disclose", heading: "Say what AI did", text: "Name the tool, the purpose, and how you used it." },
    { label: "Record", heading: "Keep a trail", text: "Prompts, versions, dates, and what you checked." },
    { label: "Own", heading: "Take responsibility", text: "You sign it; the machine cannot." },
    { label: "Protect", heading: "Guard patients and fairness", text: "Approved systems only; no identifiable patient data in a public tool; look for bias." },
    { label: "Keep watching", heading: "Revisit as AI changes", text: `Today's good practice will need updating. ${cite("icmje", "ori", "llu", "blau")}` },
  ] })], `Make these memorable: Verify, Disclose, Record, Own, Protect, Keep watching. They follow the five principles of human accountability that a group of scientists, ethicists and technologists set out in PNAS in 2024 ${cite("blau")}: transparent disclosure and attribution; verification; documentation; ethics and equity; continuous monitoring and oversight. 'Own' is the thread through all five. Invite them to write these in their notes on their phones.`);
  const check3 = page("Check your understanding: authorship", [check("Under the ICMJE recommendations, can an AI chatbot be listed as an author?", ["Yes, if it wrote most of the text", "Yes, if its use is disclosed", "No: authors must be humans who can take responsibility for the work", "Only for review articles"], 2, "Chatbots cannot take responsibility for the accuracy, integrity and originality of the work, so they cannot be authors. Humans remain responsible and must disclose AI use.")],
    "Approve before the talk. Open, 45 seconds, reveal.");

  // ---------- 4. Faithfulness ----------
  const s4 = page("Integrity as faithfulness");
  const path = page("AI hasn't lived your path", [b({ type: "bullets", items: ["Your background, your experience and your questions are why you are here.", "AI can recombine what has been written. It hasn't lived your path.", "So pay attention: protect what makes your work yours.", "Your work requires your time, your attention and your perspective."] })],
    "From the earlier lecture's close. Slow down here; this is the turn from rules to calling.");
  const prov = page("The integrity of the upright shall guide them", [b({ type: "quote", text: "The integrity of the upright shall guide them: but the perverseness of transgressors shall destroy them.", attribution: `Proverbs 11:3 (KJV) ${cite("proverbs")}` })],
    "For us, integrity is not merely compliance with journal policy; it is the shape of a faithful life. Guidance runs both ways: integrity guides, and its absence destroys, slowly.");
  const daniel = page("Daniel kept his integrity inside a powerful system", [b({ type: "quote", text: "They could find none occasion nor fault; forasmuch as he was faithful, neither was there any error or fault found in him.", attribution: `Daniel 6:4 (KJV) ${cite("daniel")}` })],
    "Daniel served in the most advanced administration of his day, used its tools, rose to the top, and his rivals could find no fault. He did not reject Babylon's learning (Daniel 1); he refused to let it rule his conscience. That is our model for AI: use the tools excellently; never surrender the conscience.");
  const white = page("Men and women who will not be bought or sold", [b({ type: "quote", text: "The greatest want of the world is the want of men—men who will not be bought or sold; men who in their inmost souls are true and honest; men who do not fear to call sin by its right name; men whose conscience is as true to duty as the needle to the pole; men who will stand for the right though the heavens fall.", attribution: `Ellen G. White, Education, p. 57 ${cite("education")}` })],
    "In an age when words, images and data can be manufactured at no cost, truthful people become rarer and more valuable. Our institutions' reputation, and the credibility of our witness, rest on this.");
  const faithful = page("Faithful in little, faithful in much", [b({ type: "quote", text: "He that is faithful in that which is least is faithful also in much: and he that is unjust in the least is unjust also in much.", attribution: `Luke 16:10 (KJV) ${cite("luke")}` })],
    "The 'least' things in research today: one unchecked reference, one undisclosed paragraph, one 'cleaned' outlier, one moved ruler. Small faithfulness is where integrity lives.");
  const word = page("One word for your integrity this week", [b({ type: "poll", poll: "wordcloud", question: "In one word: what will integrity look like in your use of AI this week?", options: [] })],
    "This closes section 4 in place of a knowledge check: there is no right answer, only a commitment. Open the word cloud, let it build for a minute, read a few words aloud and tie one or two to the principles just shown. Approve responses as they come in (you'll be asked to moderate text). Then the summary.");
  const check4 = page("Check your understanding: the habits", [check("Which practice best protects scientific integrity when using AI?", ["Use AI only for final drafts", "Verify every claim and reference at its original source, and disclose AI use", "Avoid AI entirely", "Ask a second AI to check the first"], 1, "Verifying at the source and disclosing AI use keeps a human accountable for every fact. Avoiding AI forfeits its benefits; a second AI can share the first one's errors.")],
    "Approve before the talk. Open, 45 seconds, reveal. This closes section 3 with the authorship check before it; then on to section 4.");

  // ---------- Close ----------
  const principles = page("Principles to carry home", [b({ type: "cards", cards: [
    { label: "1", heading: "Trust the humans; use the technology", text: "Imagined, designed and validated by humans." },
    { label: "2", heading: "AI is fast; truth still takes time", text: "Research takes time. Slow down." },
    { label: "3", heading: "Machines predict; humans discern", text: "AI repeats patterns; science breaks them." },
    { label: "4", heading: "Verify the machine before you believe the result", text: "Every dataset tells a story: make sure it's true." },
    { label: "5", heading: "Transparency builds trust; secrecy builds suspicion", text: "AI can generate text; only humans can generate trust." },
    { label: "6", heading: "When AI assists, ethics insist", text: `Accountability cannot be delegated to an algorithm. ${cite("rtt")}` },
  ] })], "From my lecture 'Research Takes Time'. Read the six headings slowly; don't explain them, they are meant to be remembered. If there's time, add: 'AI is powerful; ethics make it purposeful', 'AI doesn't care who gets credit, but you should', and 'The data remembers what the humans forgot.' Invite them to pick one and write it in their notes.");
  const summary = page("Summary", [b({ type: "text", text: "Today you have learned to:" }), b({ type: "bullets", items: [
    "Explain: a chatbot predicts likely words, so a fluent answer can be false",
    "Recognise: invented references and data, altered images, automation bias, flattery and leaked patient data, and where AI genuinely helps",
    "Decide: misconduct is the same with or without AI; you are the author, and you disclose",
    "Practise: verify, disclose, record, own, protect, keep watching, faithful in little",
  ] })],
    "The same four promises as the objectives, now kept. Return to the hook poll results: 'Most of us already use AI. Let us be the people whose work can be trusted.'");
  // The bibliography, numbered as cited, five to a page, in a fixed smaller type, so it stays readable on a projector.
  // Filled from the links once the evidence is kept (below); about five to a page.
  const refPages = Array.from({ length: Math.ceil(Object.keys(SOURCES).length / 5) }, (_, i) =>
    page(`References (${i + 1})`, [b({ type: "bullets", items: [] })], i === 0 ? "Show briefly; participants who were allowed to save the talk have the full list, and on their phones each page lists its sources: tapping one shows the passage it rests on." : ""));
  const qa = page("Questions", [], "Open questions on phones if they're closed. Use the questions drawer: approve, show the page a question is about, mark answered. About 10 minutes.");

  const narrative = [title, speaker, disclosure, hook, objectives, s1, try1, try2, try3, predicts, topazPoll, topaz, check1, s2, scribes, fakedata, nejm, bias, flatter, luis, case1, check2, s3, floor, prevalence, icm, spot, reviews, cost, rules, case2, case3, habits, check3, check4, s4, path, prov, daniel, white, faithful, principles, word, summary, ...refPages, qa];
  const kinds: Record<string, SlideKind> = { [title.id]: "title", [hook.id]: "poll", [s1.id]: "section", [s2.id]: "section", [s3.id]: "section", [s4.id]: "section", [prov.id]: "quote", [daniel.id]: "quote", [white.id]: "quote", [faithful.id]: "quote" };

  const repo = getRepo();
  const made = await presentationFromSlides(
    k,
    {
      title: "Scientific Integrity in the AI Era",
      kind: "lecture",
      purpose: "Healthcare professionals can explain how a chatbot produces an answer and why a fluent answer can be false; recognise the ways AI goes wrong in research and patient care, and where it helps; decide when AI-assisted work becomes misconduct, who can be an author and what to disclose; and practise six habits of trustworthy AI use (verify, disclose, record, own, protect, keep watching) as an expression of faithfulness",
      audience: "International healthcare professionals (clinicians and researchers), Seventh-day Adventist",
      minutes: 40,
      event: "40 minutes plus 10 minutes of Q&A",
    },
    narrative,
    [],
    kinds,
    {},
    await repo.tenantId(),
    emptyDeck,
  );
  const me = { kind: "human" as const, id: await currentAuthorId() };
  const log = made.bodies.map((x) => makeOp(x, me, "Created the starter presentation"));
  // The conference's look: GHLA colours and cover (December 1–5, 2026, Silang, Philippines).
  log.push(makeOp({ kind: "deck.setMeta", patch: { themeId: "ghla" } }, me, "Used the GHLA conference look"));
  let deck: Deck = log.reduce(applyOp, made.deck);

  // The evidence: keep each source with its facts (unchecked), then link facts to the pages that use them.
  const kept: Record<string, { id: string; limitation: boolean }[]> = {};
  const sourceIds: Record<string, string> = {};
  for (const [key, { source, facts }] of Object.entries(SOURCES)) {
    const r = await k.keepSource({ origin: "yours", access: source.kind === "scripture" ? "typed" : "record", annotation: source.kind === "scripture" ? "" : source.kind === "own_writing" ? OWN : NOTE, ...source }, facts.map((f) => ({ checked: source.kind === "own_writing", ...f })));
    kept[key] = r.facts.map((f) => ({ id: f.id, limitation: f.kind === "limitation" }));
    sourceIds[key] = r.source.id;
  }
  const uses: Array<[Slide, string[]]> = [
    [topaz, ["topaz"]], [topazPoll, ["topaz"]], [check1, ["topaz", "refs"]], [scribes, ["scribes"]], [fakedata, ["fakedata"]], [nejm, ["nejm"]], [bias, ["automation"]],
    [luis, ["llu"]], [case1, ["topaz", "refs"]], [check2, ["automation"]], [floor, ["ori", "abstracts"]], [prevalence, ["fanelli", "retractions"]], [icm, ["travis"]],
    [reviews, ["peerreview", "nih", "icmje", "cope"]], [cost, ["consequences"]], [rules, ["icmje"]], [case2, ["ori", "fanelli"]], [habits, ["icmje", "ori", "llu", "blau"]], [check3, ["icmje"]],
    [prov, ["proverbs"]], [daniel, ["daniel"]], [white, ["education"]], [faithful, ["luke"]], [check4, ["icmje", "topaz"]], [principles, ["rtt"]], [flatter, ["rtt"]],
  ];
  // A page is linked to every source it cites in its text, too, so its numbers are always in the numbering.
  for (const slide of narrative) {
    const cited = keysIn(slide);
    if (!cited.length) continue;
    const entry = uses.find(([s]) => s === slide);
    if (entry) entry[1] = [...new Set([...entry[1], ...cited])];
    else uses.push([slide, [...new Set(cited)]]);
  }
  for (const [slide, keys] of uses) {
    const itemId = Object.values(deck.slides).find((s) => s.claim === slide.claim)?.itemId;
    if (!itemId) continue;
    const facts = keys.flatMap((key) => kept[key] ?? []);
    const item = { id: itemId, presentation_id: made.presentation.id };
    await k.linkItemFacts(item, facts.filter((f) => !f.limitation).map((f) => f.id));
    // A limitation qualifies the point rather than supporting it.
    await k.linkItemFacts(item, facts.filter((f) => f.limitation).map((f) => f.id), "qualifies");
  }
  // Number the sources from the links, then write the numbers into the pages and the bibliography into the References pages.
  const { refs } = numberSources(deck, await k.outlineEvidence(made.presentation.id));
  const number = new Map(refs.map((r) => [r.source.id, r.n]));
  const mark = (_: string, keys: string) => citeMark(keys.split(",").map((key) => number.get(sourceIds[key]) ?? 0).filter(Boolean));
  const fill: OpBody[] = [];
  const refIds = deck.narrative.filter((id) => refPages.some((r) => r.claim === deck.slides[id].claim));
  const parts = splitReferences(refs.map(referenceLine), refIds.length);
  for (const id of deck.narrative) {
    const s = deck.slides[id];
    const at = refIds.indexOf(id);
    for (const blk of s.blocks) {
      if (at >= 0 && blk.type === "bullets") fill.push({ kind: "block.replace", slideId: id, block: { ...blk, items: parts[at] } });
      else if (JSON.stringify(blk).includes("⟦")) fill.push({ kind: "block.replace", slideId: id, block: JSON.parse(JSON.stringify(blk).replace(CITE, mark)) });
    }
    if (s.notes.includes("⟦")) fill.push({ kind: "slide.update", slideId: id, patch: { notes: s.notes.replace(CITE, mark) } });
  }
  const numbered = fill.map((x) => makeOp(x, me, "Numbered the references from the evidence"));
  deck = numbered.reduce(applyOp, deck);
  await repo.save(deck, [...log, ...numbered], true);

  // Minutes per page: about 40 in all, with Q&A's 10 minutes on top.
  const minutes: Array<[Slide, number]> = [
    [title, 0.5], [speaker, 0.5], [disclosure, 1], [hook, 1.5], [objectives, 0.5],
    [try1, 0.5], [try2, 0.5], [try3, 1], [predicts, 1], [topazPoll, 1], [topaz, 1], [check1, 1],
    [scribes, 0.75], [fakedata, 0.75], [nejm, 1], [bias, 1], [flatter, 0.5], [luis, 1.5], [case1, 2], [check2, 1],
    [floor, 1.25], [prevalence, 1], [icm, 0.75], [spot, 1], [reviews, 0.75], [cost, 0.5], [rules, 0.5], [case2, 2], [case3, 1], [habits, 1.25], [check3, 1],
    [path, 0.75], [prov, 0.5], [daniel, 0.75], [white, 0.75], [faithful, 0.5], [word, 0.75], [check4, 1], [principles, 1],
    [summary, 0.75], ...refPages.map((r): [Slide, number] => [r, 0.25]), [qa, 0.25],
  ];
  for (const [slide, m] of minutes) {
    const itemId = Object.values(deck.slides).find((s) => s.claim === slide.claim)?.itemId;
    if (itemId) await k.updateItem(itemId, { minutes: m });
  }
  return made.presentation.id;
}

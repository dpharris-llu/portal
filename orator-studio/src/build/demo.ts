/**
 * The demo presentation: a short board briefing that shows the whole flow,
 * a Plan with sections, Pages in several forms, evidence linked to an
 * assertion, a poll and an approved knowledge check. Its figures are
 * illustrative and say so.
 */
import type { Block, Deck, Slide } from "@/model/types";
import { newId } from "@/model/ids";
import { emptyDeck } from "@/model/factory";
import { applyOp, makeOp } from "@/model/ops";
import type { Repo } from "@/knowledge/repo";
import { currentAuthorId, getRepo } from "@/lib/repo";
import { presentationFromSlides, type SlideKind } from "./fromSlides";

const b = <T extends Omit<Block, "id">>(x: T) => ({ id: newId("b"), ...x }) as unknown as Block;
const page = (claim: string, blocks: Block[] = [], notes = ""): Slide => ({ id: newId("s"), claim, intent: "inform", blocks, notes, flags: {} });

export async function makeDemoPresentation(k: Repo): Promise<string> {
  const title = page("Why OratorStudio", [b({ type: "bullets", items: ["LLU leadership briefing", "A demo presentation: its figures are illustrative"] })]);
  const hook = page("Where would a pilot help most?", [b({ type: "poll", poll: "choice", question: "Which presentations cost your team the most time?", options: ["Board and budget", "Enrollment reports", "Accreditation", "Lectures"] })], "Open the poll, let the room answer, then show the results.");
  const problem = page("The problem");
  const boxes = page("PowerPoint stores boxes, not arguments", [
    b({ type: "cards", cards: [
      { heading: "Restyling", text: "Every box is nudged by hand." },
      { heading: "Numbers", text: "A figure can't show where it came from." },
      { heading: "Length", text: "One deck can't become a 5-minute and a 45-minute version." },
    ] }),
  ]);
  const numbers = page("Board decks need sourced numbers", [
    b({ type: "chart", chart: "bar", labels: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "Decks reviewed", values: [12, 15, 19, 22] }, { name: "Errors caught", values: [3, 4, 2, 5] }], alt: "Decks reviewed rose from 12 to 22 over four quarters; errors caught ranged from 2 to 5.", source: "Illustrative figures for the demo", shadow: true, rounded: true }),
  ], "Every number on a page traces back to a fact in the Body of Knowledge. Open the Evidence panel below the page to see this one's.");
  const approach = page("The approach");
  const model = page("A presentation should be a model of its argument", [
    b({ type: "quote", text: "Authors edit meaning; layout follows.", attribution: "OratorStudio design principle" }),
    b({ type: "text", text: "Plan the talk first: its sections and what each part says. Pages follow, each one tied to its place in the Plan and to its evidence." }),
  ]);
  const how = page("How it works", [
    b({ type: "cards", cards: [
      { label: "Build", heading: "Plan, then Pages", text: "Describe the talk, shape the outline, find evidence, build the pages." },
      { label: "Engage", heading: "The room takes part", text: "Polls, knowledge checks and questions from phones, with no account." },
      { label: "Curate", heading: "Knowledge that lasts", text: "Sources and checked facts, kept for every talk." },
    ] }),
  ]);
  const check = page("Check your understanding", [
    b({ type: "poll", poll: "choice", question: "Where does every number on a page come from?", options: ["The author's memory", "A checked fact in the Body of Knowledge", "Claude's general knowledge"], check: { correct: 1, explanation: "Numbers trace to facts kept from a source and checked against it; Claude never invents them.", cites: [], approved: true } }),
  ]);
  const ask = page("The ask");
  const pilot = page("Approve a pilot with five administrators", [b({ type: "bullets", items: ["Each administrator gives three real presentations", "We measure time saved and errors caught", "A decision on the next stage after eight weeks"] })]);
  const qa = page("Questions");
  const security = page("Security and privacy", [b({ type: "bullets", items: ["Non-sensitive content only in this version", "Row Level Security on every table", "No training on your content"] })]);

  const narrative = [title, hook, problem, boxes, numbers, approach, model, how, check, ask, pilot, qa];
  const kinds: Record<string, SlideKind> = { [title.id]: "title", [hook.id]: "poll", [problem.id]: "section", [approach.id]: "section", [ask.id]: "section" };

  const repo = getRepo();
  const made = await presentationFromSlides(
    k,
    { title: "Why OratorStudio (demo)", kind: "briefing", purpose: "LLU leaders approve a pilot of OratorStudio with five administrators", audience: "LLU leadership", minutes: 25, event: "Demo" },
    narrative,
    [security],
    kinds,
    {},
    await repo.tenantId(),
    emptyDeck,
  );
  const me = { kind: "human" as const, id: await currentAuthorId() };
  const log = made.bodies.map((x) => makeOp(x, me, "Created the demo presentation"));
  const deck: Deck = log.reduce(applyOp, made.deck);
  await repo.save(deck, log, true);

  // Evidence behind the numbers page: an illustrative source with two facts, linked to its item.
  const { facts } = await k.keepSource(
    { kind: "own_knowledge", title: "OratorStudio demo figures (illustrative)", short: "Demo figures", citation: "OratorStudio demo figures (illustrative)", origin: "yours", access: "typed" },
    [
      { kind: "note", text: "Decks reviewed rose from 12 in Q1 to 22 in Q4 (illustrative).", checked: true },
      { kind: "note", text: "Errors caught ranged from 2 to 5 a quarter (illustrative).", checked: true },
    ],
  );
  const itemId = Object.values(deck.slides).find((s) => s.claim === numbers.claim)?.itemId;
  if (itemId) await k.linkItemFacts({ id: itemId, presentation_id: made.presentation.id }, facts.map((f) => f.id));
  return made.presentation.id;
}

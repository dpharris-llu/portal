/**
 * Asking Claude to read a deck for the Plan, from the browser (planFromDeck.ts
 * has the prompt and checks), and filling the presentation's details with it.
 */
import { askClaudeFor, ClaudeError } from "./analysis-client";
import { deckDigest, planFromDeckPrompt, PlanProposal, tidyProposal } from "./planFromDeck";
import type { Deck } from "@/model/types";
import type { Repo } from "@/knowledge/repo";
import type { Presentation } from "@/knowledge/types";
import { typeOf } from "@/build/presentationTypes";

export async function proposePlan(deck: Deck, fileName = ""): Promise<PlanProposal> {
  const req = deckDigest(deck, fileName);
  try {
    const { value } = await askClaudeFor({
      prompt: planFromDeckPrompt(req),
      parse: (raw) => {
        const r = PlanProposal.safeParse(raw);
        return r.success ? r.data : null;
      },
      route: "/api/plan/from-deck",
      payload: req,
      key: "value",
    });
    return tidyProposal(value);
  } catch (e) {
    throw new Error(e instanceof ClaudeError ? e.message : "Claude couldn't read the deck. Fill in the details yourself, or try again.");
  }
}

/** Where the Plan page finds what Claude filled in, to show it for confirming (per browser; the details themselves are saved). */
export const proposalKey = (presentationId: string) => `orator-plan-proposal-${presentationId}`;

/**
 * Fill the details from the deck: type, purpose and audience always (the author
 * confirms them on the Plan); event, date and minutes only when the deck gives
 * them. Returns what was filled, for the Plan page to show.
 */
export async function fillPlanFromDeck(k: Repo, p: Presentation, deck: Deck, fileName = ""): Promise<{ proposal: PlanProposal; filled: string[] }> {
  const proposal = await proposePlan(deck, fileName);
  const patch: Partial<Presentation> = { kind: proposal.kind };
  const filled = ["type"];
  if (proposal.purpose) (patch.purpose = proposal.purpose), filled.push("purpose");
  if (proposal.audience) (patch.audience = proposal.audience), filled.push("audience");
  if (proposal.event && !p.event) (patch.event = proposal.event), filled.push("event");
  if (proposal.presented_on && !p.presented_on) (patch.presented_on = proposal.presented_on), filled.push("date");
  // The length: as the deck states it; otherwise an estimate from its pages at the type's pace, so the
  // budget matches the deck instead of calling it too long (a 22-slide briefing at 2 minutes a page).
  const pages = deck.narrative.length;
  if (proposal.minutes > 0) (patch.minutes = proposal.minutes), filled.push("length");
  else if (pages && !p.pace) (patch.minutes = Math.round(pages * typeOf(proposal.kind).pace)), filled.push(`length (an estimate: ${pages} pages at about ${typeOf(proposal.kind).pace} minute${typeOf(proposal.kind).pace === 1 ? "" : "s"} each; set your time slot)`);
  await k.updatePresentation(p.id, patch);
  try {
    localStorage.setItem(proposalKey(p.id), JSON.stringify({ why: proposal.why, filled, at: new Date().toISOString() }));
  } catch {
    // Without storage the details are still filled; only the note on the Plan page is lost.
  }
  return { proposal, filled };
}

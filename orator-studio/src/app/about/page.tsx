/**
 * About OratorStudio: what the tool is, for someone who hasn't used it yet
 * (product owner, November 30, 2026, before sharing with the first
 * colleagues). Open to anyone, signed in or not, so the link can go in an
 * invitation.
 */
import Link from "next/link";
import type { Metadata } from "next";
import { Wordmark } from "@/components/Wordmark";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = {
  title: "About OratorStudio",
  description: "Presentations built on evidence you can trace: plan the talk, find and check the sources behind it, and present it with the room taking part.",
};

const STEPS = [
  { icon: "build" as const, name: "Build", text: "Describe the talk: its audience, its purpose and its minutes. Claude suggests an outline; you shape it, find evidence for each part, and the pages are drafted from it." },
  { icon: "curate" as const, name: "Curate", text: "Search PubMed, OpenAlex, ClinicalTrials.gov and government reports, or bring your own papers, web pages and Scripture. Keep the facts worth keeping, each with the passage it came from." },
  { icon: "engage" as const, name: "Engage", text: "Present with the room on their phones: polls, knowledge checks, questions about any page, private notes, and a copy to keep if you allow it." },
];

const DIFFERENT = [
  { head: "Every fact can be traced", text: "A fact keeps the exact passage and page it came from. A figure on a page leads back to its source." },
  { head: "You decide; Claude helps", text: "Claude searches, reads, drafts and suggests. Nothing enters your presentation unless you keep it, and what Claude found is marked unchecked until you confirm it." },
  { head: "Content first, slides last", text: "You work on what you are saying. Layout follows rules, so a page is never a pile of boxes to nudge into place." },
  { head: "The room takes part", text: "No app to install: the audience scans a code and answers, asks and takes notes on whatever device they have." },
  { head: "No lock-in", text: "Bring in an existing PowerPoint, and save any presentation as an editable PowerPoint, speaker notes included." },
];

export default function AboutPage() {
  return (
    <main className="wide stack about" style={{ gap: 44 }}>
      <Link href="/" className="about-brand" aria-label="OratorStudio home">
        <img src="/brand/mark.svg" alt="" width={36} height={36} />
        <Wordmark size={24} />
      </Link>

      <header className="stack" style={{ gap: 12 }}>
        <p className="eyebrow">Ideas first. Slides follow.</p>
        <h1 style={{ margin: 0 }}>Presentations built on evidence you can trace</h1>
        <p className="lede">
          OratorStudio is for people who present at a health sciences university and want their talks to stand on current evidence: a lecture,
          grand rounds, a board meeting, a conference talk. It helps you find out what is known, keep what matters, say it in your own words, and
          show where every fact comes from.
        </p>
      </header>

      <section className="stack" style={{ gap: 12 }} aria-labelledby="why">
        <h2 id="why" style={{ margin: 0 }}>Why it exists</h2>
        <p style={{ margin: 0, maxWidth: "70ch" }}>
          Today that work happens outside the presentation tool, if at all: a literature search in one window, notes in another, slides typed by
          hand, and nothing linking a number on a slide to the passage it came from. AI added to that way of working writes fluent text that nobody
          can check. OratorStudio starts from the evidence instead, and keeps the link to it all the way to the screen.
        </p>
      </section>

      <section className="stack" style={{ gap: 16 }} aria-labelledby="how">
        <h2 id="how" style={{ margin: 0 }}>How it works</h2>
        <div className="module-grid">
          {STEPS.map((s) => (
            <div key={s.name} className="module-card">
              <span className="icon-tile"><Icon name={s.icon} /></span>
              <h3 style={{ margin: 0 }}>{s.name}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
        <p className="small muted" style={{ margin: 0 }}>Everything you keep goes into your Body of Knowledge, so the next talk starts from what the last one found.</p>
      </section>

      <section className="stack" style={{ gap: 16 }} aria-labelledby="different">
        <h2 id="different" style={{ margin: 0 }}>What makes it different</h2>
        <ul className="about-list">
          {DIFFERENT.map((d) => (
            <li key={d.head}><strong>{d.head}.</strong> {d.text}</li>
          ))}
        </ul>
      </section>

      <section className="stack" style={{ gap: 12 }} aria-labelledby="ai">
        <h2 id="ai" style={{ margin: 0 }}>Where AI fits</h2>
        <p style={{ margin: 0, maxWidth: "70ch" }}>
          OratorStudio uses Claude, from Anthropic. Claude plans searches, reads papers and proposes the facts in them, suggests outlines,
          drafts pages, writes knowledge checks, and answers questions in Ask AI. It does not decide what you say. Quotes are checked word for word
          against their source, Claude&apos;s suggestions are labelled, and every change can be undone.
        </p>
      </section>

      <section className="stack" style={{ gap: 12 }} aria-labelledby="data">
        <h2 id="data" style={{ margin: 0 }}>Your work and your data</h2>
        <ul className="about-list">
          <li><strong>Private by default.</strong> Each person has their own space; nobody sees your presentations unless you present them.</li>
          <li><strong>Non-sensitive content only, for now.</strong> This early version is not for patient images or identifiable patient information.</li>
          <li><strong>A copy is yours.</strong> Save any presentation as PowerPoint at any time.</li>
        </ul>
      </section>

      <section className="stack" style={{ gap: 12 }} aria-labelledby="who">
        <h2 id="who" style={{ margin: 0 }}>Who is behind it</h2>
        <p style={{ margin: 0, maxWidth: "70ch" }}>
          OratorStudio is being built at Loma Linda University Health by DP Harris, with Claude Code. This is version .3, an early release shared
          with a small group of colleagues by invitation. What confuses you, what breaks and what you wish it did are exactly what this round is for.
        </p>
      </section>

      <div className="row" style={{ gap: 12 }}>
        <Link href="/" className="button primary" style={{ minHeight: 44, padding: "0 20px" }}>Open OratorStudio</Link>
        <span className="small muted">Invited? You&apos;ll be asked for your email and sent a sign-in link.</span>
      </div>
    </main>
  );
}

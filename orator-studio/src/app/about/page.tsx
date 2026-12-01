/**
 * About OratorStudio (product owner, November 30, 2026): the brand as settled
 * that day. The promise ("Your message matters."), the journey ("From
 * curiosity to connection."), the four pillars in the owner's words, the
 * distinctive capability ("Stay connected to your sources") and the
 * philosophy: worthy of trust. Open to anyone, signed in or not, so the link
 * can go in an invitation.
 */
import Link from "next/link";
import type { Metadata } from "next";
import { Wordmark } from "@/components/Wordmark";
import { AboutVisits } from "./AboutVisits";

export const metadata: Metadata = {
  title: "About OratorStudio",
  description: "Your message matters. From curiosity to connection: explore ideas, ground them in evidence you can trace, create presentations and engage your audience in real time.",
};

/** The pillars' colours, shared by the journey graphic and the pillar icons. */
const C = { explore: "#477C9C", ground: "#278579", create: "#B78D42", engage: "#876CA7" };

const PILLARS = [
  {
    key: "explore", color: C.explore, head: "Explore deeply.",
    text: "Follow your curiosity. Discover knowledge, examine perspectives and challenge assumptions.",
    how: "Find evidence in PubMed, OpenAlex, ClinicalTrials.gov, government reports and the news; explore an idea; ask AI.",
    icon: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></>,
  },
  {
    key: "ground", color: C.ground, head: "Ground rigorously.",
    text: "Build your message on evidence. Preserve the connection between what you say and how you know it.",
    how: "Keep facts with the exact passage and page they came from; check them; grow your Body of Knowledge.",
    icon: <><path d="M3 5.5A1.5 1.5 0 0 1 4.5 4H10a2 2 0 0 1 2 2v13a1.5 1.5 0 0 0-1.5-1.5H3z" /><path d="M12 6a2 2 0 0 1 2-2h5.5A1.5 1.5 0 0 1 21 5.5V11" /><path d="m14.5 17 2 2 4-4" /></>,
  },
  {
    key: "create", color: C.create, head: "Create purposefully.",
    text: "Give your ideas form. Shape your message around your purpose and the people you serve.",
    how: "Plan the talk for its audience and minutes, draft each page from its evidence, and save it as PowerPoint whenever you like.",
    icon: <><path d="m12 19 7-7 3 3-7 7z" /><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18z" /><path d="m2 2 7.6 7.6" /><circle cx="11" cy="11" r="2" /></>,
  },
  {
    key: "engage", color: C.engage, head: "Engage meaningfully.",
    text: "Invite participation. Encourage questions, deepen understanding and create connection.",
    how: "The room joins from their own phones: polls, knowledge checks, questions about any page, private notes, and the sources behind every point.",
    icon: <><path d="M14 9a2 2 0 0 1-2 2H6l-3 3V4a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2z" /><path d="M18 9h2a2 2 0 0 1 2 2v11l-3-3h-6a2 2 0 0 1-2-2v-1" /></>,
  },
];

/**
 * The journey: from curiosity to connection, rising toward the audience, with
 * the Body of Knowledge as the foundation every stage draws on (not a step
 * passed through).
 */
function Journey() {
  const stops = [
    { x: 60, y: 168, top: "Curiosity", verb: "Explore", color: C.explore },
    { x: 200, y: 128, top: "Knowledge", verb: "Ground", color: C.ground },
    { x: 340, y: 88, top: "Message", verb: "Create", color: C.create },
    { x: 480, y: 48, top: "Connection", verb: "Engage", color: C.engage },
  ];
  return (
    <figure className="about-journey">
      <svg viewBox="0 0 540 290" role="img" aria-labelledby="journey-title journey-desc">
        <title id="journey-title">The OratorStudio journey</title>
        <desc id="journey-desc">Four stages rising from left to right: Curiosity (explore), Knowledge (ground), Message (create) and Connection (engage), all resting on a growing Body of Knowledge.</desc>
        <defs>
          <linearGradient id="journeyline" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor={C.explore} />
            <stop offset="35%" stopColor={C.ground} />
            <stop offset="65%" stopColor={C.create} />
            <stop offset="100%" stopColor={C.engage} />
          </linearGradient>
        </defs>
        {/* Every stage draws on the foundation. */}
        {stops.map((s) => <line key={`tie-${s.verb}`} x1={s.x} y1={s.y + 40} x2={s.x} y2={248} stroke={C.ground} strokeOpacity=".22" strokeWidth="1.5" />)}
        <path d="M60 168 C110 168 140 128 200 128 S290 88 340 88 S430 48 480 48" stroke="url(#journeyline)" strokeWidth="5" fill="none" strokeLinecap="round" />
        {stops.map((s) => (
          <g key={s.verb}>
            <circle cx={s.x} cy={s.y} r="22" fill={s.color} fillOpacity=".15" />
            <circle cx={s.x} cy={s.y} r="9" fill={s.color} />
            <text x={s.x} y={s.y - 32} textAnchor="middle" className="j-top">{s.top}</text>
            <text x={s.x} y={s.y + 38} textAnchor="middle" className="j-verb" fill={s.color}>{s.verb}</text>
          </g>
        ))}
        <rect x="20" y="248" width="500" height="30" rx="15" fill={C.ground} />
        <text x="270" y="268" textAnchor="middle" className="j-base">A growing Body of Knowledge</text>
      </svg>
      <figcaption>From the spark of an idea to the minds of your audience.</figcaption>
    </figure>
  );
}

export default function AboutPage() {
  return (
    <main className="wide stack about" style={{ gap: 48 }}>
      <Link href="/" className="about-brand" aria-label="OratorStudio home">
        <img src="/brand/mark.svg" alt="" width={36} height={36} />
        <Wordmark size={24} />
      </Link>

      <header className="stack" style={{ gap: 14 }}>
        <p className="eyebrow">Your message matters.</p>
        <h1 style={{ margin: 0 }}>From curiosity to connection.</h1>
        <p className="about-lead">Most presentation tools begin with a slide. OratorStudio begins with an idea.</p>
        <p className="lede">
          OratorStudio brings together the entire journey of meaningful communication: exploring ideas, grounding them in traceable evidence,
          creating compelling presentations and engaging audiences in real time.
        </p>
        <p className="lede">
          Your knowledge grows with every presentation. Your audience becomes part of the experience. And the connection between your message
          and its supporting evidence remains intact.
        </p>
        <p className="lede">Spend less time managing tools and more time thinking, creating and connecting.</p>
      </header>

      <Journey />

      <section className="stack" style={{ gap: 4 }} aria-labelledby="pillars">
        <h2 id="pillars" style={{ margin: "0 0 8px" }}>Four commitments</h2>
        <ul className="about-pillars">
          {PILLARS.map((p) => (
            <li key={p.key}>
              <span className="about-pillar-icon" style={{ color: p.color, background: `${p.color}1f` }} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{p.icon}</svg>
              </span>
              <div className="stack" style={{ gap: 4 }}>
                <h3>{p.head}</h3>
                <p>{p.text}</p>
                <p className="small muted">{p.how}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="about-connected stack" aria-labelledby="connected">
        <p className="eyebrow" style={{ color: C.ground }}>Stay connected to your sources</p>
        <h2 id="connected" style={{ margin: 0 }}>Don&apos;t just cite your sources. Stay connected to them.</h2>
        <p>A citation should be more than a number at the bottom of a slide.</p>
        <p>
          OratorStudio preserves the connection between the original evidence, the facts you have gathered, the assertions you make and the
          message your audience receives.
        </p>
        <p>
          Your audience can explore the evidence behind your presentation, examine the supporting passages, understand the limitations and
          visit the original sources, directly from their own devices.
        </p>
        <p className="about-trust">
          Because meaningful communication isn&apos;t simply about being persuasive.
          <strong>It&apos;s about being worthy of trust.</strong>
        </p>
      </section>

      <section className="stack" style={{ gap: 12 }} aria-labelledby="ai">
        <h2 id="ai" style={{ margin: 0 }}>Where AI fits</h2>
        <p style={{ margin: 0, maxWidth: "70ch" }}>
          OratorStudio uses Claude, from Anthropic, at every step: planning searches, reading papers and proposing the facts in them, suggesting
          outlines, drafting pages, writing knowledge checks, and answering questions in Ask AI. It does not decide what you say. Quotes are
          checked word for word against their source, what Claude finds stays unchecked until you confirm it, and every change can be undone.
        </p>
      </section>

      <section className="stack" style={{ gap: 12 }} aria-labelledby="data">
        <h2 id="data" style={{ margin: 0 }}>Your work and your data</h2>
        <ul className="about-list">
          <li><strong>Private by default.</strong> Each person has their own space; nobody sees your presentations unless you present them.</li>
          <li><strong>Non-sensitive content only, for now.</strong> This early version is not for anything that could identify a patient, student or employee: no names, ID numbers, records, or photos of patients. Aggregate figures (&ldquo;277 students flagged&rdquo;) are fine.</li>
          <li><strong>A copy is yours.</strong> Save any presentation as an editable PowerPoint at any time.</li>
        </ul>
      </section>

      <section className="stack" style={{ gap: 12 }} aria-labelledby="who">
        <h2 id="who" style={{ margin: 0 }}>Who is behind it</h2>
        <p style={{ margin: 0, maxWidth: "70ch" }}>
          OratorStudio is being built at Loma Linda University Health by DP Harris, with Claude Code. This is an alpha version, shared with a
          small group of colleagues by invitation. What confuses you, what breaks and what you wish it did are exactly what this round is for.
        </p>
      </section>

      <div className="row" style={{ gap: 12 }}>
        <Link href="/" className="button primary" style={{ minHeight: 44, padding: "0 20px" }}>Open OratorStudio</Link>
        <Link href="/login?ask=1&from=about" className="button" style={{ minHeight: 44, padding: "0 20px" }}>Request a login link</Link>
      </div>

      <footer className="stack" style={{ gap: 16 }}>
        <p className="small muted" style={{ margin: 0 }}>
          Visits to this page are counted. Visits by signed-in colleagues, and through personal links, are seen by name by the OratorStudio team.
        </p>
        <AboutVisits />
      </footer>
    </main>
  );
}

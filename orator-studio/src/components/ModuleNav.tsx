"use client";
/**
 * The modules as the app's main navigation (spec Appendix C): a sidebar on
 * desktop, an icon rail on iPad, a bottom tab bar on phones. The current one is
 * marked for screen readers (aria-current) and by more than color.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import { Wordmark } from "./Wordmark";

export type ModuleKey = "build" | "engage" | "curate";

/**
 * Build · Engage · Curate (product owner, November 28, 2026). The flow of a
 * talk comes first: Build it, then Engage the room while presenting it.
 * Curate is the ongoing work behind every talk, so it comes last, as a main
 * module rather than a footer: the Body of Knowledge is the secret sauce.
 */
export const MODULES: { key: ModuleKey; name: string; href: string; job: string }[] = [
  { key: "build", name: "Build", href: "/build", job: "Describe the talk, shape the outline, find evidence for it, and build the pages" },
  // Presenting and involving the room are one step, named for its purpose.
  { key: "engage", name: "Engage", href: "/engage", job: "Present your talk with the room taking part" },
  { key: "curate", name: "Curate", href: "/curate", job: "Discover sources, keep your Body of Knowledge, and gather your Library" },
];
/** The parts of Curate, each its own page. Your body of work has its own door (it had been a link inside Discover). */
export const CURATE_PARTS: { key: string; name: string; href: string; job: string }[] = [
  { key: "discover", name: "Discover", href: "/discover", job: "Find evidence in trusted databases, or add your own files, web pages, figures and knowledge" },
  { key: "work", name: "Your body of work", href: "/discover/ingest", job: "Bring in your own publications (by name or ORCID iD), papers and files, and your reference library, ready to cite in every talk" },
  { key: "knowledge", name: "Body of Knowledge", href: "/knowledge", job: "Your sources and the facts drawn from them, checked and kept for every talk" },
  { key: "library", name: "Library", href: "/library", job: "Images, files, links and videos to show" },
  { key: "live", name: "Live data", href: "/curate/live", job: "Feeds a page can show and keep current, such as a weather forecast" },
];

export function moduleFor(path: string): ModuleKey | null {
  if (/^\/(curate|library|knowledge|discover)(\/|$)/.test(path)) return "curate";
  if (/^\/decks\/[^/]+\/present/.test(path)) return "engage";
  if (/^\/(engage|join|j)(\/|$)/.test(path) || /^\/decks\/[^/]+\/audience/.test(path)) return "engage";
  if (/^\/(build|import|decks)(\/|$)/.test(path)) return "build";
  return null;
}

export function ModuleNav({ compact = false }: { compact?: boolean }) {
  const path = usePathname() ?? "/";
  const current = path === "/" ? "home" : moduleFor(path);
  const items = [{ key: "home", name: "Home", href: "/" }, ...MODULES];
  return (
    <nav className={compact ? "side-nav compact" : "side-nav"} aria-label="Modules">
      <Link href="/" className="side-brand" aria-label="OratorStudio home">
        {/* The mark: three rooms turning around a gold hub. */}
        <img className="brand-mark" src="/brand/mark.svg" alt="" width={28} height={28} />
        <span className="brand-full"><Wordmark size={20} /></span>
      </Link>
      {items.map((m) => (
        <Link key={m.key} href={m.href} className="side-link" aria-current={current === m.key ? "page" : undefined}>
          <Icon name={m.key} size={22} />
          <span>{m.name}</span>
        </Link>
      ))}
      <Link href="/trash" className="side-link side-about" aria-current={path === "/trash" ? "page" : undefined}>
        <Icon name="trash" size={22} />
        <span>Trash</span>
      </Link>
      <Link href="/about" className="side-link" aria-current={path === "/about" ? "page" : undefined}>
        <Icon name="info" size={22} />
        <span>About</span>
      </Link>
    </nav>
  );
}

"use client";
/**
 * The modules (spec 3) as the app's main navigation (spec Appendix C): a sidebar on
 * desktop, an icon rail on iPad, a bottom tab bar on phones. The current one is
 * marked for screen readers (aria-current) and by more than color.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import { Wordmark } from "./Wordmark";

export type ModuleKey = "discover" | "research" | "build" | "present" | "engage";

/**
 * The flow of a talk (product owner, November 28, 2026): Build, then Engage (presenting with the room taking part).
 * Build now includes curating (the outline, its assertions and their evidence).
 * Discover and the Library serve all along, so they sit apart, below.
 */
export const MODULES: { key: ModuleKey; name: string; href: string; job: string }[] = [
  { key: "build", name: "Build", href: "/build", job: "Describe the talk, shape the outline, find evidence for it, and build the pages" },
  // Presenting and involving the room are one step, named for its purpose (product owner, November 28, 2026).
  { key: "engage", name: "Engage", href: "/engage", job: "Present your talk with the room taking part" },
];
/** Your collections: used all along, not steps in the flow. The Body of Knowledge is what every talk stands on. */
export const SUPPORT: { key: string; name: string; href: string; job: string }[] = [
  { key: "library", name: "Library", href: "/library", job: "Images, files and links to show" },
  { key: "knowledge", name: "Body of Knowledge", href: "/knowledge", job: "Your sources and the facts drawn from them, checked and kept for every talk" },
];

export function moduleFor(path: string): ModuleKey | "library" | "knowledge" | null {
  if (/^\/library(\/|$)/.test(path)) return "library";
  if (/^\/(knowledge|discover)(\/|$)/.test(path)) return "knowledge";
  if (/^\/(research|curate|documents|data|evidence)(\/|$)/.test(path)) return "research";
  if (/^\/decks\/[^/]+\/present/.test(path) || /^\/present(\/|$)/.test(path)) return "engage";
  if (/^\/(engage|join|j)(\/|$)/.test(path) || /^\/decks\/[^/]+\/audience/.test(path)) return "engage";
  if (/^\/(build|new|import|decks)(\/|$)/.test(path)) return "build";
  return null;
}

export function ModuleNav({ compact = false }: { compact?: boolean }) {
  const path = usePathname() ?? "/";
  const current = path === "/" ? "home" : moduleFor(path);
  const items = [{ key: "home", name: "Home", href: "/" }, ...MODULES];
  return (
    <nav className={compact ? "side-nav compact" : "side-nav"} aria-label="Modules">
      <Link href="/" className="side-brand" aria-label="OratorStudio home">
        <span className="brand-full"><Wordmark size={20} /></span>
        <span className="brand-mono" aria-hidden="true">O<span>S</span></span>
      </Link>
      {items.map((m) => (
        <Link key={m.key} href={m.href} className="side-link" aria-current={current === m.key ? "page" : undefined}>
          <Icon name={m.key} size={22} />
          <span>{m.name}</span>
        </Link>
      ))}
      {/* Your collections: used all along, not steps in the flow. */}
      <span className="side-group">Your collections</span>
      {SUPPORT.map((m) => (
        <Link key={m.key} href={m.href} className="side-link" aria-current={current === m.key ? "page" : undefined}>
          <Icon name={m.key} size={22} />
          <span>{m.name}</span>
        </Link>
      ))}
    </nav>
  );
}

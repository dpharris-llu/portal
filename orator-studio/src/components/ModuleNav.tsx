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
 * The flow of a talk (product owner, November 28, 2026): Build, Present, Engage.
 * Build now includes curating (the outline, its assertions and their evidence).
 * Discover and the Library serve all along, so they sit apart, below.
 */
export const MODULES: { key: ModuleKey; name: string; href: string; job: string }[] = [
  { key: "build", name: "Build", href: "/build", job: "Describe the talk, shape the outline, find evidence for it, and build the pages" },
  { key: "present", name: "Present", href: "/present", job: "Deliver it" },
  { key: "engage", name: "Engage", href: "/engage", job: "Involve the audience" },
];
/** Used all along, not steps in the flow. */
export const SUPPORT: { key: string; name: string; href: string; job: string }[] = [
  { key: "library", name: "Library", href: "/library", job: "Images, files and links to show" },
  { key: "discover", name: "Discover", href: "/discover", job: "Explore an idea, find evidence, and keep it in your Body of Knowledge" },
];

export function moduleFor(path: string): ModuleKey | "library" | null {
  if (/^\/library(\/|$)/.test(path)) return "library";
  if (/^\/discover(\/|$)/.test(path)) return "discover";
  if (/^\/(research|curate|documents|data|evidence)(\/|$)/.test(path)) return "research";
  if (/^\/decks\/[^/]+\/present/.test(path) || /^\/present(\/|$)/.test(path)) return "present";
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
      {/* Used all along, not steps in the flow: the Library and Discover. */}
      {SUPPORT.map((m, i) => (
        <Link key={m.key} href={m.href} className={`side-link${i === 0 ? " side-extra" : ""}`} aria-current={current === m.key ? "page" : undefined}>
          <Icon name={m.key} size={22} />
          <span>{m.name}</span>
        </Link>
      ))}
    </nav>
  );
}

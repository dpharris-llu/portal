/**
 * A presentation's two parts in Build (product owner, November 28, 2026):
 * Plan (its details and outline), then Pages (the page editor).
 */
import Link from "next/link";

export function BuildSteps({ id, current }: { id: string; current: "plan" | "pages" }) {
  const steps = [
    { key: "plan", n: 1, name: "Plan", href: `/build/p/${id}` },
    { key: "pages", n: 2, name: "Pages", href: `/build/p/${id}/edit` },
  ] as const;
  return (
    <nav className="build-steps" aria-label="Presentation steps">
      {steps.map((s) => (
        <Link key={s.key} href={s.href} aria-current={current === s.key ? "step" : undefined}>
          <span className="n" aria-hidden="true">{s.n}</span> {s.name}
        </Link>
      ))}
    </nav>
  );
}

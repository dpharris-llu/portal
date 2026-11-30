"use client";
/**
 * A status line that shows work under way (product owner, November 30, 2026:
 * "Need to give indication that Claude is thinking… twirl the favicon SVG").
 * Every wait twirls the OratorStudio mark (product owner: "update all of the
 * '...' pauses with the spinning icon"); see also BusyMarks.tsx.
 * Only a message still in progress (ending in "…") moves, so a finished
 * message never looks busy. Screen readers hear the words, not the icon.
 */
export const isWorking = (text: string) => /(…|\.\.\.)\s*$/.test(text);
export const isClaude = (text: string) => /\bClaude\b/.test(text);

/** The twirling OratorStudio mark (the favicon). `claude` is kept for callers; every wait now looks the same. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Spinner({ claude }: { claude?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="spin-star" src="/brand/mark.svg" alt="" aria-hidden="true" />;
}

export function Working({ children, style, as = "p" }: { children: string; style?: React.CSSProperties; as?: "p" | "span" }) {
  const Tag = as;
  const moving = isWorking(children);
  return (
    <Tag className={`small working${moving ? " moving" : ""}`} role="status" style={style}>
      {moving && <Spinner claude={isClaude(children)} />}
      {children}
    </Tag>
  );
}

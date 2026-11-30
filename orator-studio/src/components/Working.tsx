"use client";
/**
 * A status line that shows work under way (product owner, November 30, 2026:
 * "Need to give indication that Claude is thinking… twirl the favicon SVG").
 * While Claude works, the OratorStudio mark twirls; any other wait gets a ring.
 * Only a message still in progress (ending in "…") moves, so a finished
 * message never looks busy. Screen readers hear the words, not the icon.
 */
export const isWorking = (text: string) => /(…|\.\.\.)\s*$/.test(text);
export const isClaude = (text: string) => /\bClaude\b/.test(text);

export function Spinner({ claude }: { claude?: boolean }) {
  // While Claude works, the OratorStudio mark (the favicon) twirls (product owner).
  // eslint-disable-next-line @next/next/no-img-element
  return claude ? <img className="spin-star" src="/brand/mark.svg" alt="" aria-hidden="true" /> : <span className="spin-ring" aria-hidden="true" />;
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

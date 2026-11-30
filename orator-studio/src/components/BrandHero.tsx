import { Wordmark } from "./Wordmark";

/** The name, tagline and motto, as on the brand card. */
export function BrandHero() {
  return (
    <div className="brand-hero">
      <img src="/brand/mark.svg" alt="" width={84} height={84} style={{ display: "block", marginBottom: 12 }} />
      <Wordmark size={44} tagline />
      <hr />
      <p className="motto">From curiosity to connection.</p>
    </div>
  );
}

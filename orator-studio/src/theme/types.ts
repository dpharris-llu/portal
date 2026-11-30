export interface ThemeColor {
  token: string;
  name: string;
  hex: string;
  pms?: string;
  cmyk?: [number, number, number, number];
  role?: "primary" | "secondary" | "accent";
}

export interface Theme {
  id: string;
  name: string;
  background: string;
  text: string;
  colors: ThemeColor[];
  fonts: { heading: string; body: string };
  /** Type scale in px at a 1600x900 slide. */
  sizes: { title: number; body: number; small: number };
  /** Outer margin and gap, as fractions of slide width. */
  spacing: { margin: number; gap: number };
  /** Background of dark pages (title, section, closing); the primary colour's gradient when not set. */
  dark?: string;
  /** A decorative strip down the left of the cover and section pages (an event's look). */
  pattern?: "ghla";
  /** An event's cover: its brand above the talk's title, and a box of details (dates, place). */
  cover?: { brand: string; name: string; sub: string; box: string[]; brandColor: string; nameColor: string; rule: string; boxColor: string; boxText: string };
}

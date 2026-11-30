/**
 * Global Healthcare Leadership Academy (GHLA), December 1–5, 2026, Silang,
 * Philippines: the conference's colours and cover (from the product owner's
 * cover artwork, November 30, 2026). Colours sampled from the artwork.
 */
import type { Theme } from "./types";

const SERIF = "'Source Serif 4 Variable', 'Source Serif 4', Georgia, 'Times New Roman', serif";

export const ghlaTheme: Theme = {
  id: "ghla",
  name: "GHLA conference",
  background: "#ffffff",
  text: "#1f2040",
  fonts: { heading: SERIF, body: "'Inter Variable', Inter, system-ui, -apple-system, 'Segoe UI', sans-serif" },
  sizes: { title: 60, body: 34, small: 22 },
  spacing: { margin: 0.06, gap: 0.03 },
  dark: "#24255a",
  pattern: "ghla",
  cover: {
    brand: "GHLA",
    name: "Global Healthcare",
    sub: "Leadership Academy",
    box: ["December 1–5, 2026", "Silang, Philippines"],
    brandColor: "#7a1f22",
    nameColor: "#24255a",
    rule: "#e9cc4f",
    boxColor: "#24255a",
    boxText: "#c9a75a",
  },
  colors: [
    { token: "maroon", name: "Maroon", hex: "#7a1f22", role: "primary" },
    { token: "navy", name: "Navy", hex: "#24255a", role: "secondary" },
    { token: "gold", name: "Gold", hex: "#e9cc4f", role: "accent" },
    { token: "blue", name: "Blue", hex: "#3a4d9c" },
    { token: "cream", name: "Cream", hex: "#fdf5e9" },
    { token: "gold-text", name: "Gold (text)", hex: "#c9a75a" },
  ],
};

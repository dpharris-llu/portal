// A small stroke icon set (24×24 grid, 1.8px lines) drawn for SunPlus, so the
// app needs no icon font or network fetch. Icons always sit beside a text
// label or carry an aria-label; they never carry meaning alone.

const PATHS: Record<string, string> = {
  home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3",
  userPlus: "M15 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M8.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19 8v6M22 11h-6",
  stethoscope: "M5 3v6a5 5 0 0 0 10 0V3M10 14v2a5 5 0 0 0 10 0v-2M20 11a2 2 0 1 0 0 .01",
  siren: "M7 18v-6a5 5 0 0 1 10 0v6M5 21h14M12 3v2M4.2 7.2l1.4 1.4M19.8 7.2l-1.4 1.4M5 18h14",
  bed: "M3 18V6M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6M7 11.5a1.5 1.5 0 1 0 0-.01",
  pill: "M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7zM7 10l7 7",
  baby: "M12 5a3 3 0 1 0 0 .01M9 21v-5l-3-3 2-3 4 2 4-2 2 3-3 3v5",
  scalpel: "M3 21l9-9M12 12l7-7a2 2 0 0 1 2 2l-6 8zM8 16l3 3",
  flask: "M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7 15h10",
  capsule: "M4 20h16M6 20V9a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v11M9 7V4h6v3M12 11v5M9.5 13.5h5",
  scan: "M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 12h8M12 8v8",
  leaf: "M5 21c0-9 5-15 15-16-1 10-7 15-15 16zM5 21l8-8",
  heartHand: "M12 8.5C10.5 5 5 5.5 5 10c0 3 3.5 5.5 7 8 3.5-2.5 7-5 7-8 0-4.5-5.5-5-7-1.5z",
  village: "M3 21h18M5 21v-8l5-4 5 4v8M15 21v-6l3-2 3 2v6M9 21v-4h2v4",
  video: "M3 7h12v10H3zM15 11l6-4v10l-6-4",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h4",
  cash: "M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM6 10v4M18 10v4",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4",
  book: "M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-7a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7z",
  swap: "M7 7h13l-3-3M17 17H4l3 3",
  coins: "M8 6a6 3 0 1 0 0 .01M2 6v4c0 1.7 2.7 3 6 3s6-1.3 6-3V6M10 14v4c0 1.7 2.7 3 6 3s6-1.3 6-3v-4M16 11c3.3 0 6 1.3 6 3s-2.7 3-6 3",
  chartPie: "M12 3v9h9a9 9 0 1 1-9-9zM15 3.5A9 9 0 0 1 20.5 9H15z",
  box: "M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9",
  wrench: "M14.5 6.5a4 4 0 0 0 5 5L21 13l-8 8-3-3 8-8-1.5-1.5a4 4 0 0 0-5-5l3 3-2 2z",
  people: "M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM21 19v-1a4 4 0 0 0-3-3.9M15.5 3.2a3.5 3.5 0 0 1 0 6.6",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  file: "M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6",
  sync: "M20 8a8 8 0 0 0-14.5-2M4 4v4h4M4 16a8 8 0 0 0 14.5 2M20 20v-4h-4",
  lock: "M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11",
  plug: "M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4",
  gear: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  menu: "M4 6h16M4 12h16M4 18h16",
  chevron: "M9 6l6 6-6 6",
  close: "M6 6l12 12M18 6L6 18",
  user: "M20 21v-1a5 5 0 0 0-5-5H9a5 5 0 0 0-5 5v1M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  moon: "M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z",
  wifi: "M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5v.01",
  server: "M4 4h16v6H4zM4 14h16v6H4zM8 7v.01M8 17v.01",
  alert: "M12 3l10 18H2zM12 10v5M12 18v.01",
  check: "M5 12l5 5 9-11",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  undo: "M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3",
  sidebar: "M4 4h16v16H4zM10 4v16",
  // The widely used "文A" language glyph: a character from one script beside a
  // letter from another. Drawn as paths so it needs no CJK font.
  language: "M7 2.5v2M2.5 5h9M4.5 5c.8 4.5 3.2 8 6.5 9.5M9.5 5c-.8 4.5-3.2 8-6.5 9.5M12.5 21.5l4.5-11 4.5 11M14 18h6",
};

export type IconName = keyof typeof PATHS | string;

export function Icon({ name, size = 18, label, className, style }: { name: IconName; size?: number; label?: string; className?: string; style?: React.CSSProperties }) {
  const d = PATHS[name] ?? PATHS.file;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      style={{ flex: "none", ...style }}
    >
      <path d={d} />
    </svg>
  );
}

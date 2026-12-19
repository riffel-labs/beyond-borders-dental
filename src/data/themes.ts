// The site's color themes. Each id must have matching blocks in
// src/styles/tokens.css. Rules: standards/themes.md.
export const THEMES = [
  { id: 'a', name: "Terri's colors" },
  { id: 'b', name: 'Navy and teal' },
  { id: 'c', name: 'Plum and sage' },
] as const;

// Used when no theme is chosen. Must match the :root:not([data-palette]) blocks in tokens.css.
export const DEFAULT_THEME = 'c';

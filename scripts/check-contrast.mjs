// Checks every theme in src/styles/tokens.css against standards/themes.md.
// Run: npm run check:contrast   (exits with an error if anything fails)
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '');

// Collect every block of --color-* values, keyed by its selector text.
const blocks = [];
for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  const vars = Object.fromEntries(
    [...m[2].matchAll(/--color-([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((v) => [v[1], v[2]]),
  );
  if (Object.keys(vars).length) blocks.push({ sel: m[1].trim(), vars });
}

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// [foreground, background, minimum ratio]. 4.5 = WCAG AA for normal text.
const PAIRS = [
  ['ink', 'surface', 4.5], ['ink', 'card', 4.5],
  ['muted', 'surface', 4.5], ['muted', 'card', 4.5],
  ['heading', 'surface', 4.5], ['heading', 'card', 4.5],
  ['brand-contrast', 'brand', 4.5], ['brand', '#ffffff', 4.5],
  ['action-contrast', 'action', 4.5],
  ['accent', 'surface', 4.5], ['accent', 'card', 4.5],
  ['link', 'surface', 4.5], ['link', 'card', 4.5],
  ['#ffffff', 'deep', 7],
  ['preview-ink', 'preview', 7],
];

const themeIds = [...new Set(blocks.flatMap((b) => [...b.sel.matchAll(/data-palette="(\w+)"/g)].map((m) => m[1])))];
const base = blocks.find((b) => b.sel === '@theme')?.vars ?? {};
let failures = 0;
const pick = (want) => blocks.filter((b) => b.sel.split(',').some((s) => want(s.trim())));

for (const id of themeIds) {
  const light = pick((s) => s === `:root[data-palette="${id}"]`);
  const dark = pick((s) => s === `:root[data-palette="${id}"][data-mode="dark"]`);
  const auto = pick((s) => s === `:root[data-palette="${id}"]:not([data-mode="light"])`);
  if (light.length !== 1 || dark.length !== 1 || auto.length !== 1) {
    console.error(`Theme ${id}: needs exactly one light block, one dark block and one prefers-color-scheme block.`);
    failures++;
    continue;
  }
  if (JSON.stringify(dark[0].vars) !== JSON.stringify(auto[0].vars)) {
    console.error(`Theme ${id}: the [data-mode="dark"] block and the prefers-color-scheme block differ.`);
    failures++;
  }
  for (const [mode, vars] of [['light', { ...base, ...light[0].vars }], ['dark', { ...base, ...dark[0].vars }]]) {
    for (const [fg, bg, min] of PAIRS) {
      const a = fg.startsWith('#') ? fg : vars[fg];
      const b = bg.startsWith('#') ? bg : vars[bg];
      if (!a || !b) { console.error(`Theme ${id} ${mode}: missing --color-${a ? bg : fg}`); failures++; continue; }
      const r = ratio(a, b);
      const ok = r >= min;
      if (!ok) failures++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${id} ${mode.padEnd(5)} ${fg} on ${bg}: ${r.toFixed(2)}:1 (needs ${min})`);
    }
  }
}
if (!themeIds.length) { console.error('No themes found in tokens.css'); failures++; }
console.log(failures ? `\n${failures} problem(s).` : `\nAll ${themeIds.length} themes pass.`);
process.exit(failures ? 1 : 0);

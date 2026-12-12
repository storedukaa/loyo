// Mesure le contraste WCAG de chaque paire texte/fond utilisée dans Loyo.
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
const bloc = (re) => Object.fromEntries([...re.exec(css)[1].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
const clair = bloc(/:root \{([\s\S]*?)\n\}/);
const sombre = bloc(/prefers-color-scheme: dark\) \{\s*:root \{([\s\S]*?)\n  \}/);

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const paires = [
  ["texte", "fond"], ["texte", "surface"], ["texte", "surface-2"],
  ["texte-doux", "fond"], ["texte-doux", "surface"], ["texte-doux", "surface-2"],
  ["sur-accent", "accent"], ["sur-accent", "accent-survol"], ["accent-texte", "surface"], ["accent-texte", "fond"], ["accent-texte", "accent-doux"],
  ["succes", "succes-doux"], ["succes", "surface"], ["alerte", "alerte-doux"], ["alerte", "surface"],
  ["danger", "danger-doux"], ["danger", "surface"], ["accent", "surface"],
];
let ok = true;
for (const [nom, t] of [["clair", clair], ["sombre", sombre]]) {
  for (const [a, b] of paires) {
    const r = ratio(t[a], t[b]);
    const pass = r >= 4.5;
    ok &&= pass;
    console.log(`${nom.padEnd(7)} ${a.padEnd(13)} sur ${b.padEnd(13)} ${r.toFixed(2).padStart(5)} ${pass ? "AA" : "ÉCHEC"}`);
  }
}
process.exit(ok ? 0 : 1);

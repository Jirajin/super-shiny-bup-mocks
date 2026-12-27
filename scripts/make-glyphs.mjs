// Turns Anton letters into plain path data: a to z for the 3D words, plus the
// "BUP MOCKS" wordmark: one line for wide screens, two for phones. "super shiny" is small text in the page.
import fs from "node:fs";
import wawoff2 from "wawoff2";
import opentype from "opentype.js";

const src = new URL("../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2", import.meta.url);
const ttf = Buffer.from(await wawoff2.decompress(fs.readFileSync(src)));
const font = opentype.parse(ttf.buffer.slice(ttf.byteOffset, ttf.byteOffset + ttf.byteLength));
const k = 1 / font.unitsPerEm, r = (n) => Math.round(n * 1e4) / 1e4;
const read = (ch) => {
  const g = font.charToGlyph(ch);
  return { adv: r(g.advanceWidth * k), cmds: g.path.commands.map((c) => [c.type, ...["x1", "y1", "x2", "y2", "x", "y"].filter((q) => c[q] !== undefined).map((q) => r(c[q] * k))]) };
};
const glyphs = Object.fromEntries([..."abcdefghijklmnopqrstuvwxyz"].map((c) => [c, read(c)]));
glyphs[" "] = { adv: 0.2, cmds: [] };

/** Every line is stretched to 1000 wide, so the block has straight sides. */
function mark(lines, gap) {
  let y = 0, d = "";
  for (const line of lines) {
    let x = 0;
    const cmds = [];
    for (const ch of line) {
      const g = ch === " " ? glyphs[" "] : read(ch);
      for (const c of g.cmds) cmds.push([c[0], ...c.slice(1).map((n, i) => (i % 2 ? n : n + x))]);
      x += g.adv;
    }
    const xs = cmds.flatMap((c) => c.slice(1).filter((_, i) => i % 2 === 0)), ys = cmds.flatMap((c) => c.slice(1).filter((_, i) => i % 2));
    const x0 = Math.min(...xs), s = 1000 / (Math.max(...xs) - x0), top = Math.max(...ys), h = (top - Math.min(...ys)) * s;
    for (const c of cmds) d += c[0] + c.slice(1).map((n, i) => (i % 2 ? Math.round(((top - n) * s + y) * 10) / 10 : Math.round((n - x0) * s * 10) / 10)).join(" ");
    y += h + gap;
  }
  return { d, h: Math.round(y - gap) };
}
const out = { glyphs, wide: mark(["BUP MOCKS"], 0), tall: mark(["BUP", "MOCKS"], 34) };
fs.writeFileSync(new URL("../src/lib/glyphs.json", import.meta.url), JSON.stringify(out));
console.log("wordmark height", out.wide.h, out.tall.h);

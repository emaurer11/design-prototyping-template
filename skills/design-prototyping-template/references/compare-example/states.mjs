// Compare every directory state, opened by ID, in the original and the port:
// at 1440px and 390px, light and dark. For each, the markup inside the fake
// browser, the address bar, the heading above it, the notes text and a
// screenshot of the page inside the fake browser.
//   node scripts/build.mjs && node scripts/compare/states.mjs [ids…]
// Writes scripts/compare/out/states.json (every difference) and prints a summary.
import { SIDES, KNOWN, launch, snapshot, shot, pixelDiff, compareSnaps, save, firstDiff } from "./lib.mjs";

const browser = await launch();
const only = process.argv.slice(2);
const report = [];
const SIZES = [[1440, 900], [390, 844]];

for (const scheme of ["light", "dark"]) for (const [width, height] of SIZES) {
  const ctx = { old:await browser.newContext({ viewport:{ width, height }, colorScheme:scheme }), new:await browser.newContext({ viewport:{ width, height }, colorScheme:scheme }) };
  const page = { old:await ctx.old.newPage(), new:await ctx.new.newPage() };
  await page.new.goto(SIDES.new.url);
  const ids = only.length ? only : await page.new.evaluate(() => Proto.ids());
  for (const id of ids) {
    const snap = {}, png = {};
    for (const side of ["old", "new"]) {
      await page[side].goto("about:blank");
      await page[side].goto(`${SIDES[side].url}#${id}`);
      await page[side].waitForTimeout(60);
      snap[side] = await snapshot(page[side], side);
      png[side] = await shot(page[side], side);
    }
    const diffs = compareSnaps(snap.old, snap.new, ["hash", "url", "head", "markup", "notes"]);
    const px = await pixelDiff(browser, png.old, png.new);
    const row = { id, scheme, width, diffs, pixels:+px.diff.toFixed(4), ...(px.note ? { pxNote:px.note } : {}) };
    for (const k of diffs) row[k] = k === "markup" || k === "notes" ? firstDiff(KNOWN[k](snap.old[k]), KNOWN[k](snap.new[k])) : { old:snap.old[k], new:snap.new[k] };
    report.push(row);
  }
  await ctx.old.close(); await ctx.new.close();
}
await browser.close();

save("states.json", report);
const by = {};
for (const r of report) {
  const key = `${r.width}px ${r.scheme}`;
  by[key] ??= { states:0, same:0, fields:{}, maxPixels:0, overPx:0 };
  const b = by[key]; b.states++;
  if (!r.diffs.length && r.pixels === 0) b.same++;
  for (const k of r.diffs) b.fields[k] = (b.fields[k] || 0) + 1;
  b.maxPixels = Math.max(b.maxPixels, r.pixels); if (r.pixels > 0.001) b.overPx++;
}
for (const [k, b] of Object.entries(by)) console.log(`${k}: ${b.same}/${b.states} identical; fields differing: ${JSON.stringify(b.fields)}; screenshots over 0.1% different: ${b.overPx} (max ${(b.maxPixels * 100).toFixed(2)}%)`);

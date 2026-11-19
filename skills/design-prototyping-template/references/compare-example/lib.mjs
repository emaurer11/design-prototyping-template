// Shared pieces for comparing the original SSO prototype (sso-prototype-source/built)
// with this port (dist/index.html). See states.mjs, paths.mjs and sidebar.mjs.
//
// Needs Playwright. If it isn't installed in this folder, point NODE_PATH at one that is:
//   NODE_PATH=$(npm root -g) node scripts/compare/states.mjs
// Uses Playwright's Chromium, or the installed Google Chrome if that isn't downloaded.
import { resolve, dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const OUT = join(root, "scripts", "compare", "out");
mkdirSync(OUT, { recursive:true });

let chromium;
try { ({ chromium } = await import("playwright")); }
catch { ({ chromium } = createRequire(import.meta.url)("playwright")); }

export async function launch() {
  try { return await chromium.launch(); }
  catch { return await chromium.launch({ channel:"chrome" }); }
}

// The two prototypes, and where each keeps the same things.
export const SIDES = {
  old: {
    url: pathToFileURL(resolve(root, "../sso-prototype-source/built/index.html")).href,
    viewport: "#stage.viewport",
    urlbar: ".urlbar",
    head: ".stage-meta h1",
    notes: ".page-notes .notes-grid",
    guide: ".guide", off: ".guide .off", done: ".guide .done-box", fill: ".guide .fill",
    back: '[data-act="back"]', forward: '[data-act="forward"]',
    sw: (k) => `[data-set="${k}"], [data-adm="${k === "owner" ? "role" : k}"]`,
    email: (e) => `[data-fill="${e}"]`,
    card: ".handoff",
    pathBtn: (id) => `[data-path="${id}"]`,
  },
  new: {
    url: pathToFileURL(join(root, "dist", "index.html")).href,
    viewport: ".hx-viewport",
    urlbar: ".hx-urlbar",
    head: ".hx-meta h1",
    notes: ".hx-notes .hx-notes-grid",
    guide: ".hx-guide", off: ".hx-guide .hx-off", done: ".hx-guide .hx-done", fill: ".hx-guide .hx-fill",
    back: '[data-hx="back"]', forward: '[data-hx="forward"]',
    sw: (k) => `[data-hx-scn="${k}"]`,
    email: (e) => `.hx-pick[data-arg="${e}"]`,
    card: ".hx-card",
    pathBtn: (id) => `[data-hx-path="${id}"]`,
  },
};

export const norm = (t) => String(t || "").replace(/[·•]/g, " ").replace(/\s+/g, " ").trim();

// What one moment looks like: the address, the screen's markup, notes, guide.
export async function snapshot(page, side) {
  const { viewport, urlbar, head, notes, guide, off, done } = SIDES[side];
  return page.evaluate((S) => {
    const q = (sel) => document.querySelector(sel);
    const t = (sel) => (q(sel)?.textContent || "");
    const guide = q(S.guide);
    return {
      hash: location.hash,
      url: t(S.urlbar),
      head: t(S.head),
      markup: q(S.viewport)?.innerHTML || "",
      notes: t(S.notes),
      step: guide ? (guide.querySelector("[class*=eyebrow] span")?.textContent || "") : "",
      now: guide ? (guide.querySelector(".now .txt, .hx-now .hx-txt")?.textContent || "") : "",
      off: !!q(S.off), done: !!q(S.done),
    };
  }, { viewport, urlbar, head, notes, guide, off, done }).then(s => ({ ...s, url:norm(s.url), head:norm(s.head), notes:norm(s.notes), markup:normMarkup(s.markup) }));
}
// Same markup, whatever the harness: drop whitespace between tags.
export const normMarkup = (m) => m.replace(/>\s+</g, "><").replace(/\s+/g, " ").trim();
// Known differences that don't change what anyone sees, set aside so real ones stand out
// (listed in PORT-NOTES.md): the kit's logo SVG has no Tailwind class (the original's
// class="block h-auto w-full" isn't styled by its CSS), and the harness separates the
// notes' source links with a gap instead of a dot. The port also adds data-change and
// data-input to a few controls, where the original listened on the whole document.
export const KNOWN = {
  markup: (m) => m.replace(/ class="block h-auto w-full"/g, "").replace(/ data-(change|input)="[^"]*"/g, ""),
  notes: (t) => t.replace(/\s+/g, ""),
};

export async function shot(page, side) {
  const el = await page.$(SIDES[side].viewport);
  return el ? el.screenshot({ animations:"disabled" }) : null;
}

// Fraction of pixels that differ between two PNGs (drawn on a canvas in a blank page).
let diffPage;
export async function pixelDiff(browser, a, b) {
  if (!a || !b) return { diff:1, note:"missing" };
  if (!diffPage) diffPage = await browser.newPage();
  return diffPage.evaluate(async ([a, b]) => {
    const load = (s) => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = "data:image/png;base64," + s; });
    const [A, B] = await Promise.all([load(a), load(b)]);
    // Compare the area both share; a 1px difference in height is noted.
    const w = Math.min(A.width, B.width), h = Math.min(A.height, B.height);
    const note = A.width !== B.width || A.height !== B.height ? `size ${A.width}x${A.height} vs ${B.width}x${B.height}` : undefined;
    const px = (img) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.drawImage(img, 0, 0); return x.getImageData(0, 0, w, h).data; };
    const da = px(A), db = px(B); let n = 0;
    for (let k = 0; k < da.length; k += 4) if (Math.abs(da[k] - db[k]) > 24 || Math.abs(da[k+1] - db[k+1]) > 24 || Math.abs(da[k+2] - db[k+2]) > 24) n++;
    return { diff:n / (da.length / 4), note };
  }, [a.toString("base64"), b.toString("base64")]);
}

export function compareSnaps(a, b, keys) {
  const out = [], same = (k, x) => KNOWN[k] ? KNOWN[k](x) : JSON.stringify(x);
  for (const k of keys) if (same(k, a[k]) !== same(k, b[k])) out.push(k);
  return out;
}

export function save(name, data) {
  writeFileSync(join(OUT, name), typeof data === "string" ? data : JSON.stringify(data, null, 2));
  console.log(`Wrote scripts/compare/out/${name}`);
}

// First place two strings differ, with some context, for reports.
export function firstDiff(a, b, ctx = 80) {
  let k = 0; while (k < a.length && a[k] === b[k]) k++;
  return { at:k, old:a.slice(Math.max(0, k - 20), k + ctx), new:b.slice(Math.max(0, k - 20), k + ctx) };
}

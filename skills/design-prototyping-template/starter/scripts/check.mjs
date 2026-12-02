// Check the built prototype: every directory ID opens and shows that ID, no
// screen throws, every guided-path step has a matching state, change log IDs
// exist, and nothing scrolls sideways at phone width.
// Needs Playwright (`npm install` in this folder installs it from package.json; a global
// one or one in npx's cache works too) and a browser: Playwright's Chromium
// (`npx playwright install chromium`) or an installed Google Chrome. Run after build: `node scripts/check.mjs`.
import { resolve, dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const url = pathToFileURL(join(root, "dist", "index.html")).href;
// Find Playwright: installed in this folder (`npm install`), global (NODE_PATH), or in npx's cache.
async function findPlaywright() {
  try { return (await import("playwright")).chromium; } catch {}
  const { createRequire } = await import("node:module");
  try { return createRequire(import.meta.url)("playwright").chromium; } catch {}
  const { readdirSync, existsSync } = await import("node:fs");
  const { homedir } = await import("node:os");
  const cache = join(homedir(), ".npm", "_npx");
  if (existsSync(cache)) for (const d of readdirSync(cache)) {
    const pkg = join(cache, d, "node_modules", "playwright", "package.json");
    if (existsSync(pkg)) { try { return createRequire(pkg)("playwright").chromium; } catch {} }
  }
  return null;
}
const chromium = await findPlaywright();
if (!chromium) { console.error("Playwright isn't installed. Run `npm install` in this folder (it's in package.json), or `npm i -D playwright`."); process.exit(2); }

// Playwright's own Chromium if it's downloaded; otherwise the Chrome installed on this computer.
let browser;
try { browser = await chromium.launch(); }
catch (err) {
  try { browser = await chromium.launch({ channel:"chrome" }); console.log("Using the installed Google Chrome (Playwright's Chromium isn't downloaded)."); }
  catch { console.error("No browser to run the checks in. Run `npx playwright install chromium`, or install Google Chrome."); process.exit(2); }
}
const problems = [], warnings = [];
async function run(width, label) {
  const page = await browser.newPage({ viewport:{ width, height:900 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" || (m.type() === "warning" && m.text().startsWith("[prototype]"))) errors.push(m.text()); });
  await page.goto(url);
  await page.waitForFunction(() => window.Proto);
  const ids = await page.evaluate(() => Proto.ids());
  const dupes = ids.filter((v, i) => ids.indexOf(v) !== i);
  if (dupes.length) problems.push(`Duplicate IDs: ${[...new Set(dupes)].join(", ")}`);
  for (const id of ids) {
    errors.length = 0;
    await page.evaluate((x) => Proto.open(x), id);
    const shown = await page.evaluate(() => Proto.currentId());
    if (shown !== id) problems.push(`${label}: opening ${id} shows ${shown}. Check the states' match functions (the first match wins).`);
    const failed = await page.locator(".hx-viewport").innerText().then(t => t.includes("This screen failed to render"));
    if (failed) problems.push(`${label}: ${id} failed to render`);
    if (errors.length) problems.push(`${label}: ${id} logged: ${errors.join(" | ")}`);
    if (width < 500) {
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (over > 1) problems.push(`${label}: ${id} scrolls sideways by ${over}px at ${width}px wide`);
    }
  }
  if (width >= 500) {
    const paths = await page.evaluate(() => Proto.paths());
    for (const p of paths) for (const st of p.steps) if (!st.state) problems.push(`Path "${p.title}", step ${st.step}: no directory state matches it ("${st.text}"). Add a state so reviewers can link to it and name it in comments.`);
    const hasChanges = await page.locator('.hx-seg [data-hx-view="chg"]').count() > 0;
    for (const v of ["dir", "map", "dec", ...(hasChanges ? ["chg"] : [])]) {
      errors.length = 0;
      await page.click(`.hx-seg [data-hx-view="${v}"]`);
      if (errors.length) problems.push(`${v} view logged: ${errors.join(" | ")}`);
    }
    // Change log IDs that aren't in the directory (fine for removed states, otherwise a typo).
    const unknown = await page.evaluate(() => [...document.querySelectorAll(".hx-qid-gone")].map(e => e.textContent));
    if (unknown.length) warnings.push(`Change log IDs not in the directory: ${[...new Set(unknown)].join(", ")}. Fine for removed states; otherwise fix the ID.`);
    // Links people share: a state, a directory state and a guided path, opened fresh.
    const last = ids[ids.length - 1];
    await page.goto("about:blank"); await page.goto(`${url}#${last}`); await page.waitForFunction(() => window.Proto);
    if (await page.evaluate(() => Proto.currentId()) !== last) problems.push(`A link to #${last} doesn't open ${last}`);
    await page.goto("about:blank"); await page.goto(`${url}#dir-${last}`); await page.waitForFunction(() => window.Proto);
    if (await page.evaluate(() => Proto.state.view) !== "dir") problems.push(`A link to #dir-${last} doesn't open the directory`);
    if (paths[0]) {
      await page.goto("about:blank"); await page.goto(`${url}#path-${paths[0].id}`); await page.waitForFunction(() => window.Proto);
      if (await page.evaluate(() => Proto.state.path) !== paths[0].id) problems.push(`A link to #path-${paths[0].id} doesn't start that path`);
    }
    // Every guided path survives a refresh, at its start and partway through, and Back and
    // Forward bring the guide back along with the screen.
    const guide = () => page.evaluate(() => ({ path:Proto.state.path, step:Proto.state.step, off:Proto.state.off, id:Proto.currentId(), hash:location.hash }));
    const same = (a, b) => a.path === b.path && a.step === b.step && a.off === b.off && a.id === b.id;
    const show = (g) => g.path ? `${g.id}, path "${g.path}" step ${g.step + 1}${g.off ? " (off the path)" : ""}` : `${g.id}, no guide`;
    for (const p of paths) {
      await page.goto("about:blank"); await page.goto(`${url}#path-${p.id}`); await page.waitForFunction(() => window.Proto);
      const start = await guide();
      if (start.hash !== `#path-${p.id}`) problems.push(`Opening #path-${p.id} changes the address to ${start.hash}, so a refresh loses the guide`);
      await page.reload(); await page.waitForFunction(() => window.Proto);
      if (!same(await guide(), start)) problems.push(`Refreshing #path-${p.id} shows ${show(await guide())} instead of ${show(start)}`);
      // Walk the path through each step's directory state, then press Back all the way:
      // each step should come back with its screen and its place in the guide.
      const seen = [start];
      for (const st of p.steps.slice(1)) {
        if (!st.state) continue;
        await page.evaluate((x) => Proto.visit(x), st.state);
        const g = await guide();
        if (!same(g, seen[seen.length - 1])) seen.push(g);
      }
      for (let k = seen.length - 2; k >= 0; k--) {
        await page.goBack(); await page.waitForFunction(() => window.Proto);
        if (!same(await guide(), seen[k])) { problems.push(`Path "${p.title}": Back from ${show(seen[k + 1])} shows ${show(await guide())} instead of ${show(seen[k])}`); break; }
      }
      // Forward to the end, refresh, then Back again: history has to survive the refresh.
      for (let k = 1; k < seen.length; k++) { await page.goForward(); await page.waitForFunction(() => window.Proto); }
      await page.reload(); await page.waitForFunction(() => window.Proto);
      if (!same(await guide(), seen[seen.length - 1])) problems.push(`Path "${p.title}": refreshing ${seen[seen.length - 1].hash} shows ${show(await guide())} instead of ${show(seen[seen.length - 1])}`);
      for (let k = seen.length - 2; k >= 0; k--) {
        await page.goBack(); await page.waitForFunction(() => window.Proto);
        if (!same(await guide(), seen[k])) { problems.push(`Path "${p.title}": after a refresh, Back from ${show(seen[k + 1])} shows ${show(await guide())} instead of ${show(seen[k])}`); break; }
      }
      // Copied addresses: each place opened fresh in a new tab, then refreshed.
      for (const g of seen.slice(1)) {
        await page.goto("about:blank"); await page.goto(url + g.hash); await page.waitForFunction(() => window.Proto);
        await page.reload(); await page.waitForFunction(() => window.Proto);
        if (!same(await guide(), g)) problems.push(`Path "${p.title}": refreshing ${g.hash} shows ${show(await guide())} instead of ${show(g)}`);
      }
    }
    if (paths[0]) {
      // Start a path from a state, then go back (guide closes) and forward (guide returns).
      await page.goto("about:blank"); await page.goto(`${url}#${last}`); await page.waitForFunction(() => window.Proto);
      const before = await guide();
      await page.click(`[data-hx-path="${paths[0].id}"]`);
      const during = await guide();
      await page.goBack(); await page.waitForFunction(() => window.Proto);
      if (!same(await guide(), before)) problems.push(`Back after starting path "${paths[0].title}" shows ${show(await guide())} instead of ${show(before)}`);
      await page.goForward(); await page.waitForFunction(() => window.Proto);
      if (!same(await guide(), during)) problems.push(`Forward to path "${paths[0].title}" shows ${show(await guide())} instead of ${show(during)}`);
    }
    if (hasChanges) {
      await page.goto("about:blank"); await page.goto(`${url}#changes`); await page.waitForFunction(() => window.Proto);
      if (await page.evaluate(() => Proto.state.view) !== "chg") problems.push("A link to #changes doesn't open the change log");
    }
    console.log(`${ids.length} states, ${paths.length} guided paths`);
  }
  await page.close();
}
await run(1440, "desktop");
await run(390, "phone");
await browser.close();
warnings.forEach(w => console.log("warning: " + w));
if (problems.length) { problems.forEach(p => console.log("problem: " + p)); console.log(`\n${problems.length} problem(s).`); process.exit(1); }
console.log("All checks passed.");

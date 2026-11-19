// Replay every guided path in the original and the port with the same clicks,
// in light and dark at 1440px. After each click: the address (state ID), the
// markup inside the fake browser, the guide's step, whether the reviewer has
// left the path or finished it, and a screenshot.
//   node scripts/build.mjs && node scripts/compare/paths.mjs [path ids…]
// Writes scripts/compare/out/paths.json and prints one line per path.
//
// Each path is a list of moves:
//   "fill"            press the guide's helper button (Fill in email, Go to the AI app…)
//   "Text"            press the button in the fake browser whose text contains Text
//   ["css", sel]      press the element in the fake browser matching sel
//   ["type", sel, v]  type v into the field sel
//   ["select", sel, v] pick option v in the select sel
//   ["radio", v]      pick the radio option with value v
//   "back"            the fake browser's back arrow
import { SIDES, KNOWN, launch, snapshot, shot, pixelDiff, compareSnaps, save, firstDiff } from "./lib.mjs";

const IDP = "Continue to Northwind Media";
const MOVES = {
  first:     ["fill", "Continue", IDP, "Sign in", "Join Brand"],
  button:    ["Continue with SSO", "fill", "Continue", IDP, "Sign in"],
  remembered:["Continue as Priya", "Sign in"],
  existing:  ["fill", "Continue", IDP, "Sign in", "Continue", "Join Brand"],
  google:    ["Google", "Continue with Northwind Media SSO", IDP, "Sign in"],
  typo:      ["Continue with SSO", "fill", "Continue"],
  owner:     ["fill", "Continue", IDP, "IdP doesn't respond", "Team owner? Sign in another way", ["type", "#otp", "123456"], "Verify"],
  invite:    ["Continue with Northwind Media SSO", IDP, "Sign in", ["css", ".dash .foot"]],
  errors:    ["fill", "Continue", IDP, "Not assigned to Spacefast", "back", "Person cancels"],
  reauth:    ["Continue with SSO", IDP, "Sign in"],
  expired:   ["Sign in again", IDP, "Sign in"],
  cli:       ["Approve"],
  "v2-dash": ["Set up SSO", ["select", "#v2-idp", "okta"], "Next", "fill", "Connect", "Continue", ["type", "#v2-dom", "northwind.media"], "Add", "Continue", "Test sign-in", "Continue", ["radio", "optional"], "Turn on SSO"],
  "v2-lose": [["radio", "required"], "Add domain", "See people", "Back to SSO setup"],
  "v2-testfail": ["Test sign-in", "fill", "Test again"],
  "v2-agent": ["Set up with your agent", "fill", ["css", ".composer button"], "Go ahead", "Finish in Spacefast", ["type", "#ap-sec", "secret-123"], "Save secret", "Test sign-in", "Continue", ["radio", "optional"], "Approve and turn on", "fill"],
  "v2-agentfail": ["Test sign-in", "Ask your agent to fix it", "Back to Spacefast", "Test sign-in"],
  "v2-admin": [["css", ".composer button"], "Go ahead"],
};

async function move(page, side, m) {
  page.setDefaultTimeout(2500);   // a move that can't be made fails fast
  const S = SIDES[side], vp = page.locator(S.viewport);
  if (m === "fill") return page.locator(S.fill).first().click();
  if (m === "back") return page.locator(S.back).first().click();
  if (typeof m === "string") return vp.locator("button, [role=button]", { hasText:m }).first().click();
  const [kind, a, b] = m;
  if (kind === "css") return vp.locator(a).first().click();
  if (kind === "type") return vp.locator(a).fill(b);
  if (kind === "select") return vp.locator(a).selectOption(b);
  if (kind === "radio") return vp.locator(`input[type=radio][value="${a}"]`).check();
}
// Wait out the mock IdP's delay (and any other busy button).
async function settle(page) {
  await page.waitForTimeout(80);
  await page.waitForFunction(() => !document.querySelector('[aria-busy="true"]'), null, { timeout:3000 }).catch(() => {});
  await page.waitForTimeout(80);
}

const browser = await launch();
const only = process.argv.slice(2);
const report = [];
for (const scheme of ["light", "dark"]) {
  const ctx = { old:await browser.newContext({ viewport:{ width:1440, height:900 }, colorScheme:scheme }), new:await browser.newContext({ viewport:{ width:1440, height:900 }, colorScheme:scheme }) };
  const page = { old:await ctx.old.newPage(), new:await ctx.new.newPage() };
  for (const [id, moves] of Object.entries(MOVES)) {
    if (only.length && !only.includes(id)) continue;
    const row = { path:id, scheme, steps:[] };
    for (const side of ["old", "new"]) { await page[side].goto("about:blank"); await page[side].goto(`${SIDES[side].url}#path-${id}`); await settle(page[side]); }
    for (let k = 0; k <= moves.length; k++) {
      const snap = {}, png = {}, err = {};
      if (k > 0) for (const side of ["old", "new"]) {
        try { await move(page[side], side, moves[k - 1]); } catch (e) { err[side] = e.message.split("\n")[0]; }
        await settle(page[side]);
      }
      for (const side of ["old", "new"]) { snap[side] = await snapshot(page[side], side); png[side] = await shot(page[side], side); }
      const diffs = compareSnaps(snap.old, snap.new, ["hash", "url", "markup", "step", "now", "off", "done"]);
      const px = await pixelDiff(browser, png.old, png.new);
      const st = { move:k ? moves[k - 1] : "(start)", id:snap.new.hash, step:snap.new.step, off:snap.new.off, done:snap.new.done, diffs, pixels:+px.diff.toFixed(4) };
      if (Object.keys(err).length) st.err = err;
      for (const d of diffs) st[d] = d === "markup" ? firstDiff(KNOWN.markup(snap.old.markup), KNOWN.markup(snap.new.markup)) : { old:snap.old[d], new:snap.new[d] };
      row.steps.push(st);
    }
    const last = row.steps.at(-1);
    row.ok = row.steps.every(s => !s.diffs.length && !s.err) ;
    row.maxPixels = Math.max(...row.steps.map(s => s.pixels));
    report.push(row);
    console.log(`${scheme} ${id}: ${row.ok ? "same" : "DIFFERS"} · ${row.steps.length - 1} clicks · ends on ${last.id} ${last.step}${last.done ? " (done)" : last.off ? " (left the path)" : ""} · max screenshot difference ${(row.maxPixels * 100).toFixed(2)}%`);
  }
  await ctx.old.close(); await ctx.new.close();
}
await browser.close();
save("paths.json", report);

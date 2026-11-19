// Compare the sidebar and history in the original and the port: linked switches,
// "Emails to try", back and forward after switch and setup changes, the "Go to
// the AI app" hand-off, the setup switches' heading and old-ID aliases.
//   node scripts/build.mjs && node scripts/compare/sidebar.mjs
// Prints each check with both results; writes scripts/compare/out/sidebar.json.
import { SIDES, launch, save } from "./lib.mjs";

const browser = await launch();
const pages = {};
for (const side of ["old", "new"]) pages[side] = await (await browser.newContext({ viewport:{ width:1440, height:900 } })).newPage();
const open = async (side, hash) => { const p = pages[side]; p.setDefaultTimeout(2500); await p.goto("about:blank"); await p.goto(`${SIDES[side].url}#${hash}`); await p.waitForTimeout(80); };
const wait = (side) => pages[side].waitForTimeout(120);
const sw = (side, k) => pages[side].locator(SIDES[side].sw(k)).first();
const flip = async (side, k) => { await sw(side, k).evaluate(el => { el.closest("details")?.setAttribute("open", ""); el.click(); }); await wait(side); };
const checked = (side, ...keys) => Promise.all(keys.map(k => sw(side, k).evaluate(el => el.type === "checkbox" ? el.checked : el.value)));
const hash = (side) => pages[side].evaluate(() => location.hash);
const click = async (side, text) => { await pages[side].locator(`${SIDES[side].viewport} button`, { hasText:text }).first().click(); await wait(side); };
// Press back if it's enabled; return whether it was (both prototypes disable it at the first step).
const back = async (side) => { const b = pages[side].locator(SIDES[side].back).first(); if (await b.isDisabled()) return false; await b.click(); await wait(side); return true; };

const CHECKS = {
  "SSO off turns off the two switches below it": async (s) => { await open(s, "1a"); await flip(s, "sso"); return checked(s, "sso", "verified", "required"); },
  "Domains verified off turns off Require SSO": async (s) => { await open(s, "1a"); await flip(s, "verified"); return checked(s, "sso", "verified", "required"); },
  "Emails to try fills and focuses the field": async (s) => {
    await open(s, "1a");
    await pages[s].locator(SIDES[s].email("priya.shah@northwind.media")).first().evaluate(el => { el.closest("details")?.setAttribute("open", ""); el.click(); });
    await pages[s].waitForTimeout(150);
    return pages[s].evaluate(() => [document.activeElement?.id, document.activeElement?.value, location.hash]);
  },
  "Back keeps a switch changed after moving on": async (s) => {
    await open(s, "1a"); await pages[s].locator("#email").fill("priya.shah@northwind.media"); await click(s, "Continue");
    const at = await hash(s); await flip(s, "personalSession"); await back(s);
    return [at, await hash(s), ...(await checked(s, "personalSession"))];
  },
  // Test sign-in shows its result on the same step, so it adds no history step. Then go
  // back a step with the setup's own Back, change the switch, and use the back arrow.
  "Test sign-in adds no history step; back keeps a setup switch": async (s) => {
    await open(s, "37a"); await sw(s, "test").evaluate(el => el.closest("details")?.setAttribute("open", ""));
    await sw(s, "test").selectOption("redirect"); await wait(s); await click(s, "Test sign-in");
    const a = [await hash(s), await pages[s].locator(SIDES[s].back).first().isDisabled()];
    await click(s, "Back"); const b = await hash(s);
    await sw(s, "test").selectOption("secret"); await wait(s); await back(s);
    return [...a, b, await hash(s), ...(await checked(s, "test"))];
  },
  "Back rewinds the setup data": async (s) => {
    await open(s, "33"); await click(s, "Set up SSO"); const a = await hash(s);
    await pages[s].locator("#v2-idp").selectOption("okta"); await wait(s); const b = await hash(s);
    const steps = [];
    while (await back(s)) steps.push(await hash(s));
    await pages[s].locator(SIDES[s].forward).first().click(); await wait(s);
    return [a, b, steps, await hash(s)];
  },
  "Hand-off card on 40, and where it goes": async (s) => {
    await open(s, "40"); const card = pages[s].locator(SIDES[s].card);
    const text = (await card.count()) ? (await card.first().innerText()).replace(/\s+/g, " ").trim() : null;
    if (text) { await card.locator("button").first().click(); await wait(s); }
    return [text, await hash(s)];
  },
  "No hand-off card on 33": async (s) => { await open(s, "33"); return pages[s].locator(SIDES[s].card).count(); },
  "Setup switches' heading": async (s) => pages[s].evaluate(() => [...document.querySelectorAll("p")].map(p => p.textContent.trim()).find(t => t.startsWith("For the setup screens")) || null),
  "Old IDs redirect (25, 30c, 38c, 38d)": async (s) => { const out = []; for (const id of ["25", "30c", "38c", "38d"]) { await open(s, id); out.push(await hash(s)); } return out; },
  "Account switcher by keyboard": async (s) => {
    await open(s, "10a"); await flip(s, "personalSession");
    if (!(await pages[s].locator(`${SIDES[s].viewport} [role=button][data-act]`).count())) { await pages[s].locator(`${SIDES[s].viewport} .dash .foot`).click(); await wait(s); }
    const r = pages[s].locator(`${SIDES[s].viewport} [role=button][data-act]`).first();
    if (!(await r.count())) return "no switcher row";
    await r.focus(); await pages[s].keyboard.press("Enter"); await wait(s);
    return [await hash(s), (await pages[s].locator(`${SIDES[s].viewport} .crumbs`).first().innerText().catch(() => "")).trim()];
  },
};

const report = [];
for (const [name, fn] of Object.entries(CHECKS)) {
  const r = {};
  for (const side of ["old", "new"]) { try { r[side] = await fn(side); } catch (e) { r[side] = `error: ${e.message.split("\n").slice(0, 6).join(" / ")}`; } }
  const same = JSON.stringify(r.old) === JSON.stringify(r.new);
  report.push({ name, same, ...r });
  console.log(`${same ? "same   " : "DIFFERS"} ${name}\n        old ${JSON.stringify(r.old)}\n        new ${JSON.stringify(r.new)}`);
}
await browser.close();
save("sidebar.json", report);

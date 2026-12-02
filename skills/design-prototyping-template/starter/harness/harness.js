/* Design prototyping template: the harness.
   Reads window.PROJECT (project/project.js) and runs the whole review tool around it:
   Prototype, Directory, Flow map and Decisions views, guided paths, screen IDs,
   back/forward history, notes and dark mode.
   Don't edit this file for a project. Everything project-specific lives in project/. */
(() => {
"use strict";
const P = window.PROJECT;
if (!P) { document.body.innerHTML = "<p style='padding:24px'>No project found. Define window.PROJECT in project/project.js.</p>"; return; }

// ---- Project shape -------------------------------------------------------
const META = { title:"Prototype", badge:"", logo:"", intro:"", switchesTitle:"Adjust the scenario", ...(P.meta || {}) };
const SCREENS = P.screens || {};
const STATES = P.states || [];
const GROUPS = P.paths || [];
const ALL_PATHS = GROUPS.flatMap(g => g.items || []);
const DEFAULTS = JSON.parse(JSON.stringify(P.defaults || {}));
const ACTIONS = P.actions || {};
const FORMS = P.forms || {};
const ALIASES = P.aliases || {};          // old ID -> current ID, so shared links keep working
const CHANGES = P.changes || [];          // the change log, newest first
const stateById = (id) => STATES.find(v => v.id === id);
const SWITCH_KEYS = (P.switches || []).filter(w => w.key).map(w => w.key);

// ---- Small helpers (also handed to the project as `h`) --------------------
const clone = (o) => JSON.parse(JSON.stringify(o ?? null));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const enc = (o) => encodeURIComponent(JSON.stringify(o || {}));
const i = (n, cls = "") => `<i class="ph ph-${n} ${cls}" aria-hidden="true"></i>`;
function navAttrs(o = {}) {
  const a = [];
  if (o.go) a.push(`data-go="${o.go}"`, `data-p="${enc(o.p)}"`);
  if (o.state) a.push(`data-state="${o.state}"`);
  if (o.act) a.push(`data-act="${o.act}"`);
  if (o.arg !== undefined) a.push(`data-arg="${esc(o.arg)}"`);
  return a.join(" ");
}
// A product button. v: primary | secondary | outline | ghost. Projects style .btn in project.css (or a kit does).
const btn = (label, o = {}) => `<button type="button" class="btn ${o.v || "primary"} ${o.w === false ? "" : "w"} ${o.cls || ""}" ${navAttrs(o)} ${o.disabled ? "disabled" : ""}>${o.icon ? i(o.icon) : ""}${label}</button>`;
const link = (label, o = {}) => `<button type="button" class="textlink ${o.cls || ""}" ${navAttrs(o)}>${label}</button>`;
const h = { i, esc, enc, btn, link, attrs:navAttrs };

// ---- State ---------------------------------------------------------------
// screen + p: what's on screen and its parameters. scn: the scenario (the
// sidebar switches), shared by every screen. path/step/off: the guided path.
const S = { view:"proto", screen:null, p:{}, scn:clone(DEFAULTS), path:null, step:0, off:false, open:{}, dirId:null };
const ctx = () => ({ screen:S.screen, p:S.p, scn:S.scn, view:S.view });

function currentId(st = S) {
  const options = STATES.filter(v => v.screen === st.screen);
  const c = { screen:st.screen, p:st.p || {}, scn:st.scn || {} };
  return (options.find(v => !v.match || v.match(c)) || options[0] || STATES[0] || { id:"?" }).id;
}
// Put the prototype into exactly the state an ID describes.
function applyId(id, target = S) {
  const v = stateById(id); if (!v) return false;
  Object.assign(target, { screen:v.screen, p:clone(v.p || {}), scn:{ ...clone(DEFAULTS), ...clone(v.set || {}) }, path:null, step:0, off:false });
  return true;
}
const idLink = (id) => `${location.origin.replace(/--v\d+(?=\.space\.fast$)/, "")}${location.pathname}#${id}`;
// The address bar. During a guided path it keeps the path: "#path-x" on the path's first
// screen, "#path-x/3b" after that, so a refresh or a copied address reopens the walkthrough.
function hashId() {
  if (S.view === "chg") return "changes";
  if (S.view === "dir") return "dir-" + currentId();
  const id = currentId(), path = currentPath();
  if (!path) return id;
  if (S.step === 0 && !S.off && id === pathStartId(path)) return "path-" + path.id;
  return `path-${path.id}/${S.step + 1}${S.off ? "-off" : ""}/${id}`;   // the step, since two steps can share a state
}

// ---- History ---------------------------------------------------------------
// Every visit is saved with what it needs to redraw, so the fake browser's
// arrows and the real browser's back button return to exactly that moment.
const HIST = []; let hi = -1;
let protoPlace = null;   // the prototype's own place while the directory is open
const snap = () => clone({ view:S.view === "dir" ? "dir" : "proto", screen:S.screen, p:S.p, scn:S.scn, path:S.path, step:S.step, off:S.off });
// Each browser history entry also carries its snapshot, so back and forward still work
// after a refresh (when HIST, which lives in the page, starts over).
const entry = () => ({ hi, s:HIST[hi] });
function pushHist() { HIST.length = hi + 1; HIST.push(snap()); hi = HIST.length - 1; history.pushState(entry(), "", "#" + hashId()); }
function replaceHist() { HIST[hi] = snap(); history.replaceState(entry(), "", "#" + hashId()); }
function resetHistory() { HIST.length = 0; HIST.push(snap()); hi = 0; history.replaceState(entry(), "", "#" + hashId()); }
function restoreAt(k) {
  const s = HIST[k]; if (!s) return;
  hi = k;
  // Sidebar switches are the reviewer's setup, so back and forward leave them as they are;
  // every other scenario value (data the screens changed) is restored with its step.
  const keep = Object.fromEntries(SWITCH_KEYS.filter(k => k in S.scn).map(k => [k, S.scn[k]]));
  // The guide comes back exactly as it was at that step, or closes if that step had none.
  Object.assign(S, { view:s.view || "proto", screen:s.screen, p:clone(s.p), scn:{ ...clone(s.scn), ...keep },
    path:s.path || null, step:s.step || 0, off:!!s.off });
  render();
}
window.addEventListener("popstate", (e) => {
  const k = e.state?.hi;
  if (typeof k === "number" && e.state.s) HIST[k] = e.state.s;   // an entry from before a refresh
  if (typeof k === "number" && HIST[k]) return restoreAt(k);
  // An address typed into the bar: the browser already added the entry, so fill it in.
  if (openHash(location.hash.slice(1))) { HIST.length = hi + 1; HIST.push(snap()); hi = HIST.length - 1; history.replaceState(entry(), "", "#" + hashId()); render(); }
});

// Navigate to a screen (adds a history step unless nothing changed).
// opts.scn changes the scenario in the same step (one redraw, one history entry).
function go(screen, p = {}, opts = {}) {
  if (!SCREENS[screen]) { console.warn(`[prototype] No screen called "${screen}"`); return; }
  if (opts.scn) S.scn = { ...S.scn, ...clone(opts.scn) };
  S.screen = screen; S.p = clone(p); if (S.view !== "dir") S.view = "proto";
  trackPath();
  const cur = HIST[hi];
  // Same screen, same params (only the data changed, like a test result shown in place):
  // update this history step instead of adding one, and keep the scroll position.
  const inPlace = cur && cur.screen === screen && JSON.stringify(cur.p) === JSON.stringify(S.p);
  if (inPlace) replaceHist(); else pushHist();
  render();
  if (!inPlace) document.querySelector(".hx-stage")?.scrollTo({ top:0 });
}
// Change the current screen's params in place (open a dropdown, pick a row): no new history step.
function update(patch = {}) { S.p = { ...S.p, ...patch }; trackPath(); replaceHist(); render(); }
function setScn(patch = {}) { S.scn = { ...S.scn, ...patch }; trackPath(); replaceHist(); render(); }
const api = { get s() { return ctx(); }, go, update, setScn, h, openState:(id) => { applyId(id); pushHist(); render(); } };

// ---- Hash links ------------------------------------------------------------
// "#4a" opens that state, "#dir-4a" opens it in the directory, "#path-x" starts a guided path.
function openHash(raw) {
  let hsh = decodeURIComponent(raw || "");
  if (hsh === "changes" && CHANGES.length) { if (!S.screen) applyId(P.start || STATES[0]?.id); S.view = "chg"; return true; }
  if (hsh.startsWith("path-")) {
    // "#path-x" starts the path. "#path-x/5/3b" reopens it at step 5 on state 3b, and
    // "#path-x/4-off/2a" off the path after step 4 (a refreshed or copied address).
    const [pid, at, sid] = hsh.slice(5).split("/"), p = ALL_PATHS.find(x => x.id === pid);
    if (!p) return false;
    const v = sid && stateById(ALIASES[sid] || sid);
    if (!v) { beginPath(p); return true; }
    Object.assign(S, { view:"proto", screen:v.screen, p:clone(v.p || {}), scn:{ ...clone(DEFAULTS), ...clone(p.setup || {}), ...clone(v.set || {}) },
      path:p.id, step:Math.min(Math.max((parseInt(at, 10) || 1) - 1, 0), p.steps.length - 1), off:false });
    if (/-off$/.test(at || "")) { S.off = true; return true; }
    // Keep the step if the state still fits it; otherwise find the step it fits.
    let fits = false; try { fits = !!p.steps[S.step].at(ctx()); } catch (_) {}
    if (!fits) { S.step = 0; trackPath(); }
    return true;
  }
  const dir = hsh.startsWith("dir-"); if (dir) hsh = hsh.slice(4);
  if (ALIASES[hsh]) hsh = ALIASES[hsh];
  if (applyId(hsh)) { S.view = dir ? "dir" : "proto"; S.dirId = hsh; return true; }
  if (SCREENS[hsh]) { S.view = "proto"; S.screen = hsh; S.p = {}; return true; }
  return false;
}

// ---- Guided paths ----------------------------------------------------------
const currentPath = () => ALL_PATHS.find(p => p.id === S.path);
function beginPath(p) {
  // A path starts from a directory state (startState) or a screen ([screen, params]).
  if (p.startState && stateById(p.startState)) applyId(p.startState);
  else { const [screen, params] = p.start || [STATES[0]?.screen, {}]; S.screen = screen; S.p = clone(params || {}); S.scn = clone(DEFAULTS); }
  Object.assign(S, { view:"proto", path:p.id, step:0, off:false, scn:{ ...S.scn, ...clone(p.setup || {}) } });
  trackPath();
}
// The state a path opens on, so the address can stay "#path-x" there.
function pathStartId(p) {
  const t = {};
  if (p.startState && stateById(p.startState)) applyId(p.startState, t);
  else { const [screen, params] = p.start || [STATES[0]?.screen, {}]; Object.assign(t, { screen, p:clone(params || {}), scn:clone(DEFAULTS) }); }
  t.scn = { ...t.scn, ...clone(p.setup || {}) };
  return currentId(t);
}
function startPath(id) { const p = ALL_PATHS.find(x => x.id === id); if (!p) return; beginPath(p); pushHist(); render(); }
// Move forward when the current screen matches a later step; mark the path left when none match.
function trackPath() {
  const path = currentPath(); if (!path) return;
  const c = ctx();
  for (let j = S.step; j < path.steps.length; j++) { if (path.steps[j].at(c)) { S.step = j; S.off = false; return; } }
  S.off = true;
}

// ---- Rendering -------------------------------------------------------------
// Optional extra content: a string, or a function of (s, h) that returns one.
const slot = (x) => typeof x === "function" ? x(ctx(), h) : (x || "");
const notesOf = (sc) => { const n = typeof sc.notes === "function" ? sc.notes(ctx(), h) : sc.notes; return n || null; };
function notesHtml(sc) {
  const n = notesOf(sc); if (!n) return "";
  const srcs = [...(n.links || []), ...(P.sources || [])].map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${s.label}</a>`).join("");
  return `<details class="hx-notes" data-fold="notes" ${S.open.notes === false ? "" : "open"}>
    <summary>Notes on this screen${i("caret-down")}</summary>
    <div class="hx-notes-grid">
      <div class="hx-ncol">
        ${n.when ? `<section><h3>When this shows</h3><p>${n.when}</p></section>` : ""}
        ${n.do?.length ? `<section><h3>How it behaves</h3><ul>${n.do.map(x => `<li>${x}</li>`).join("")}</ul></section>` : ""}
        ${n.src || srcs ? `<section><h3>${n.srcLabel || META.srcLabel || "Source"}</h3>${n.src ? `<p class="hx-quote">${n.src}</p>` : ""}${srcs ? `<p class="hx-srcs">${srcs}</p>` : ""}</section>` : ""}
      </div>
      <div>${n.q?.length ? `<aside class="hx-ncol hx-q" aria-label="Open questions"><h3>Open questions</h3>${n.q.map(x => `<p>${x}</p>`).join("")}</aside>` : ""}</div>
    </div></details>`;
}
const failed = (err) => `<p style="padding:24px;color:#eb0e00">This screen failed to render: ${esc(err.message)}</p>`;
// The last mount's cleanup, run before the next redraw replaces its element.
let unmount = null;
function runMount() {
  const el = document.querySelector("[data-hx-mount]"), sc = SCREENS[S.screen];
  if (!el || !sc || typeof sc.mount !== "function") return;
  try { const r = sc.mount(el, ctx(), api); unmount = typeof r === "function" ? r : null; }
  catch (err) { console.error(err); el.innerHTML = failed(err); }
}
function browserFrame(sc, id) {
  const url = typeof sc.url === "function" ? sc.url(ctx(), h) : (sc.url || "");
  let body = "";
  // A screen draws itself either as an HTML string (render) or into an element (mount),
  // which is how real components (React, Web Components…) plug in.
  if (typeof sc.mount === "function") body = `<div class="hx-mount" data-hx-mount></div>`;
  else try { body = sc.render(ctx(), h); } catch (err) { console.error(err); body = failed(err); }
  return `<div class="hx-browser">
    <div class="hx-urlbar"><span class="hx-dots" aria-hidden="true"><span></span><span></span><span></span></span>
      <span class="hx-navs"><button type="button" class="hx-nav" data-hx="back" aria-label="Back" ${hi > 0 ? "" : "disabled"}>${i("arrow-left")}</button><button type="button" class="hx-nav" data-hx="forward" aria-label="Forward" ${hi < HIST.length - 1 ? "" : "disabled"}>${i("arrow-right")}</button></span>
      <span class="hx-url">${i("lock-simple")}<span>${url}</span></span></div>
    <div class="hx-viewport" id="stage" tabindex="-1">${body}</div>
    <button type="button" class="hx-id" data-hx="copyId" data-id="${id}" title="Copy a link to screen ${id}" aria-label="Screen ${id}. Copy link">${i("link-simple")}<span>${id}</span></button>
  </div>`;
}
// The prototype shows the screen's title; the directory names the state (name · note).
function stateHead(id, extra = "") {
  const v = stateById(id) || {}, sc = SCREENS[S.screen] || {};
  const dir = S.view === "dir";
  const name = dir ? (v.name || sc.title || S.screen) : (sc.title || v.name || S.screen);
  return `<div class="hx-meta"><h1>${name}${dir && v.note ? ` <span class="hx-h1-note">· ${v.note}</span>` : ""}</h1>${extra}
    <button class="hx-icon-btn" type="button" data-hx="theme" aria-label="Toggle dark mode">${i("circle-half")}</button></div>`;
}
function guideCard(path) {
  const n = path.steps.length, finished = !S.off && S.step === n - 1 && path.steps[n - 1].end;
  const steps = path.steps.map((st, j) => {
    const now = j === S.step && !S.off;
    const a = st.action;
    const fill = now && !finished && a ? `<button type="button" class="hx-fill" ${navAttrs(a)}>${a.label}</button>` : "";
    return `<li class="hx-step ${now ? "hx-now" : ""}"><span class="hx-dot" aria-hidden="true">${j + 1}</span><span><span class="hx-txt">${st.text}</span>${fill}</span></li>`;
  }).join("");
  return `<section class="hx-guide" aria-live="polite" aria-label="Guided path">
    <div class="hx-eyebrow"><span>Step ${Math.min(S.step + 1, n)} of ${n}</span><button type="button" class="hx-link" data-hx="exitPath">Exit</button></div>
    <h2>${path.title}</h2>${path.sub ? `<p>${path.sub}</p>` : ""}
    <ol class="hx-steps">${steps}</ol>
    ${S.off ? `<div class="hx-off">You've left this path. That's fine, everything still works. Use the back arrow or restart the path to pick it up again.</div>` : ""}
    ${finished ? `<div class="hx-done">${META.doneText || "That's the whole path. Exit to pick another one."}</div>` : ""}
    <div class="hx-actions"><button type="button" class="hx-btn" data-hx="restartPath">${i("arrow-counter-clockwise")}Restart path</button><button type="button" class="hx-btn hx-sq" data-hx="copyPath" data-id="${path.id}" title="Copy link to this path" aria-label="Copy link to this path">${i("link-simple")}</button></div>
  </section>`;
}
function pathList() {
  if (!GROUPS.length) return "";
  return `<div class="hx-groups">${GROUPS.map(g => `<div class="hx-group"><h3>${g.group}</h3>
    <ul class="hx-plist">${(g.items || []).map(p => `<li><button type="button" class="hx-path" data-hx-path="${p.id}"><b>${p.title}</b>${p.sub ? `<span class="hx-sub">${p.sub}</span>` : ""}<span class="hx-go" aria-hidden="true">${i("arrow-right")}</span></button></li>`).join("")}</ul></div>`).join("")}</div>`;
}
function fold(key, title, body) {
  return `<details class="hx-fold" data-fold="${key}" ${S.open[key] ? "open" : ""}><summary><span>${title}</span>${i("caret-down")}</summary><div class="hx-fold-body">${body}</div></details>`;
}
function switchesBody() {
  const c = ctx();
  const rows = (P.switches || []).map(w => {
    if (w.heading) return `<p class="hx-lead-s hx-ctl-h">${w.heading}</p>`;
    if (w.show && !w.show(c)) return "";
    const dis = w.disabled ? w.disabled(c) : false, sub = w.sub ? `<span class="hx-sub">${w.sub}</span>` : "";
    if (w.type === "select") return `<label class="hx-ctl"><span>${w.label}${sub}</span><select data-hx-scn="${w.key}" ${dis ? "disabled" : ""}>${w.options.map(([v, l]) => `<option value="${esc(v)}" ${String(S.scn[w.key]) === String(v) ? "selected" : ""}>${l}</option>`).join("")}</select></label>`;
    return `<label class="hx-ctl"><span>${w.label}${sub}</span><span class="hx-switch"><input type="checkbox" data-hx-scn="${w.key}" ${S.scn[w.key] ? "checked" : ""} ${dis ? "disabled" : ""}><span></span></span></label>`;
  }).join("");
  const def = switchDefaults(), changed = Object.keys(def).some(k => JSON.stringify(S.scn[k]) !== JSON.stringify(def[k]));
  const reset = `<button type="button" class="hx-link hx-ctl-reset" data-hx="resetSwitches" ${changed ? "" : "disabled"}>Restore default settings</button>`;
  return `<p class="hx-lead-s">${S.path ? (META.switchesLeadPath || "This path set these for you. Change them to see the same steps in a different situation.") : (META.switchesLead || "Change these to see how the screens behave in a different situation.")}</p><div class="hx-ctls">${rows}</div>${reset}`;
}
// The switches' starting values: the project's defaults, or what the running path set.
function switchDefaults() {
  const path = currentPath(), base = { ...DEFAULTS, ...(path ? clone(path.setup || {}) : {}) };
  return Object.fromEntries(SWITCH_KEYS.map(k => [k, base[k]]));
}
function sidebar() {
  const path = currentPath();
  const folds = [
    ...(P.folds || []).filter(f => !f.show || f.show(ctx())).map(f => fold(f.key, f.title, f.body(ctx(), h))),
    ...((P.switches || []).length ? [fold("scn", META.switchesTitle, switchesBody())] : []),
  ].join("");
  return `<div class="hx-intro"><h2>How to use this prototype</h2>
      <p>${META.intro || "Everything on the page works, so you can click through it the way a real person would. Pick a path below for step-by-step guidance, or explore on your own."}</p></div>
    ${folds ? `<div class="hx-folds">${folds}</div>` : ""}
    ${(P.cards || []).filter(c => !c.show || c.show(ctx(), { path:path?.id || null })).map(c => `<section class="hx-card">${c.body(ctx(), h)}</section>`).join("")}
    ${path ? guideCard(path) : pathList()}`;
}
function protoView() {
  const sc = SCREENS[S.screen], id = currentId();
  return `<div class="hx-layout">
    <aside class="hx-side" aria-label="How to use this prototype">${sidebar()}</aside>
    <section class="hx-stage" aria-label="Prototype">
      ${stateHead(id, `<button class="hx-btn" type="button" data-hx="restart" title="Reset everything and go back to the start">${i("arrow-counter-clockwise")}Start over</button>`)}
      ${browserFrame(sc, id)}${notesHtml(sc)}
    </section></div>`;
}
// Directory: every state once, by ID. Live, so a state can be clicked through
// and the list follows along; "Open in prototype" carries on from there.
function dirView() {
  const id = currentId(); S.dirId = id;
  const sc = SCREENS[S.screen];
  let lastGroup = null;
  const items = STATES.map(v => {
    const head = v.group && v.group !== lastGroup ? `<li class="hx-dhead">${v.group}</li>` : ""; if (v.group) lastGroup = v.group;
    return `${head}<li><button type="button" class="hx-dbtn" data-hx-dir="${v.id}" ${v.id === id ? `aria-current="true"` : ""}><span class="hx-did">${v.id}</span><span class="hx-dname">${v.name || SCREENS[v.screen]?.title || v.screen}${v.note ? `<span class="hx-dnote">${v.note}</span>` : ""}</span></button></li>`;
  }).join("");
  return `<div class="hx-layout">
    <aside class="hx-side" aria-label="Screen directory">
      <div class="hx-intro"><h2>Screen directory</h2><p>Every screen and state in the prototype, each with its own ID.</p></div>
      <ol class="hx-dlist">${items}</ol></aside>
    <section class="hx-stage" aria-label="Screen preview">
      ${stateHead(id, `<button class="hx-btn" type="button" data-hx="openProto" title="Keep going from here in the prototype">${i("arrow-square-out")}Open in prototype</button>`)}
      ${browserFrame(sc, id)}${notesHtml(sc)}
    </section></div>`;
}
// For a guided-path step, the first state in the directory that the step accepts.
function stateForStep(step, path) {
  for (const v of STATES) {
    const t = {}; applyId(v.id, t);   // each state exactly as the directory opens it
    try { if (step.at({ screen:t.screen, p:t.p, scn:t.scn })) return v.id; } catch (_) {}
  }
  return null;
}
function nodeHtml(n) {
  const v = n.state ? stateById(n.state) : null;
  const title = n.title || v?.name || "", text = n.text ?? (v?.note || "");
  const target = n.state ? `data-hx-open="${n.state}"` : n.go ? `data-go="${n.go[0]}" data-p="${enc(n.go[1])}"` : "";
  return `<button type="button" class="hx-node ${n.kind || ""}" ${target}><b>${title}</b>${text ? `<span>${text}</span>` : ""}${n.state ? `<span class="hx-nid">${n.state}</span>` : ""}</button>${n.note ? `<p class="hx-node-note">${n.note}</p>` : ""}`;
}
function mapView() {
  const m = P.map || {};
  let body = "";
  if (m.columns?.length) {
    body = `<div class="hx-flow" style="--hx-cols:${m.columns.length}">${m.columns.map(c => `<div class="hx-col"><h2>${c.title}</h2>${c.nodes.map(nodeHtml).join("")}</div>`).join("")}</div>`;
  }
  // Every guided path, drawn as a row of the states it passes through.
  const rows = ALL_PATHS.map(p => {
    const nodes = p.steps.map((st, j) => {
      const sid = stateForStep(st, p);
      return sid ? nodeHtml({ state:sid, title:stateById(sid).name, text:`Step ${j + 1}` }) : `<div class="hx-node missing"><b>Step ${j + 1}</b><span>No directory state matches this step yet.</span></div>`;
    }).join(`<span class="hx-arrow">${i("arrow-right")}</span>`);
    return `<h3 style="font-size:14px;font-weight:500;margin:20px 0 8px">${p.title} <button type="button" class="hx-link" data-hx-path="${p.id}">Start path</button></h3><div class="hx-row">${nodes}</div>`;
  }).join("");
  return `<div class="hx-doc"><h1>Flow map</h1>
    <p class="hx-lead">${m.lead || "Each guided path as the states it passes through. Click a box to open that state."}</p>
    ${slot(m.before)}${body}${slot(m.after)}${rows ? `${body ? `<h2>Guided paths</h2>` : ""}${rows}` : (body ? "" : `<p class="hx-empty">Add guided paths to see them here.</p>`)}</div>`;
}
function decView() {
  const d = P.decisions || {};
  const sections = (d.sections || []).map(s => `<h2>${s.title}</h2>${s.lead ? `<p class="hx-sec-lead">${s.lead}</p>` : ""}<${s.numbered === false ? "ul" : "ol"}>${s.items.map(x => `<li>${x}</li>`).join("")}</${s.numbered === false ? "ul" : "ol"}>`).join("");
  // Open questions, gathered from every state's notes.
  const seen = new Set(), qs = [];
  const saved = clone({ screen:S.screen, p:S.p, scn:S.scn, path:S.path, step:S.step, off:S.off });
  for (const v of STATES) {
    applyId(v.id, S);
    const sc = SCREENS[v.screen]; if (!sc) continue;
    let n = null; try { n = notesOf(sc); } catch (_) {}
    (n?.q || []).forEach(q => { if (!seen.has(q)) { seen.add(q); qs.push([v.id, q]); } });
  }
  Object.assign(S, saved);
  return `<div class="hx-doc hx-dec"><h1>Decisions and open questions</h1>
    ${d.lead ? `<p class="hx-lead">${d.lead}</p>` : ""}${sections}
    <h2>Open questions from the screens</h2>
    ${qs.length ? `<ul>${qs.map(([id, q]) => `<li><button type="button" class="hx-qid" data-hx-open="${id}">${id}</button>${q}</li>`).join("")}</ul>` : `<p class="hx-empty">None yet. Add <code>q</code> to a screen's notes and it shows up here.</p>`}
    ${slot(d.after)}</div>`;
}
// ---- Change log -------------------------------------------------------------
// The project's changes to the mockups, newest first. Each change names the states it touched.
function chgIds(c) {
  return (c.ids || []).map(raw => {
    const id = ALIASES[raw] || raw, v = stateById(id);
    return v ? { id, label:raw, name:[v.name, v.note].filter(Boolean).join(" · "), v } : { id:null, label:raw, name:"" };
  });
}
function chgView() {
  const entries = CHANGES.map((e, k) => {
    const items = (e.items || []).map(c => {
      const ids = chgIds(c).map(x => x.id
        ? `<button type="button" class="hx-qid" data-hx-open="${x.id}" title="${esc(x.name)}">${x.label}</button>`
        : `<span class="hx-qid hx-qid-gone" title="No longer in the prototype">${x.label}</span>`).join("");
      return `<li>${ids}${c.text}</li>`;
    }).join("");
    return `<section class="hx-chg-entry"><div class="hx-chg-head"><h2>${e.date}${e.title ? ` <span>· ${e.title}</span>` : ""}</h2>
      <button type="button" class="hx-btn" data-hx="copyChange" data-k="${k}">${i("copy")}Copy</button></div>
      ${e.summary ? `<p class="hx-sec-lead">${e.summary}</p>` : ""}<ul>${items}</ul></section>`;
  }).join("");
  return `<div class="hx-doc hx-dec hx-chg"><h1>Changes</h1>
    <p class="hx-lead">${P.changesLead || "What changed in the screens, newest first. Click an ID to open that state. Copy an entry to paste it into Slack or a P2."}</p>
    ${entries}</div>`;
}
// One entry as text for Slack or a P2: rich (IDs link to their states) with a plain-text fallback.
function changeText(e) {
  const plain = (html) => { const d = document.createElement("div"); d.innerHTML = html; return d.textContent.trim(); };
  const head = `${META.title}: changes${e.title ? ` (${plain(e.title)})` : ""}, ${plain(e.date)}`;
  const lines = [head], html = [`<p><b>${esc(head)}</b></p>`];
  if (e.summary) { lines.push(plain(e.summary)); html.push(`<p>${esc(plain(e.summary))}</p>`); }
  const lis = [];
  for (const c of e.items || []) {
    const ids = chgIds(c), text = plain(c.text);
    const named = ids.map(x => x.id ? `${x.label} (${x.name})` : `${x.label} (removed)`).join(", ");
    lines.push(`- ${named ? named + ": " : ""}${text}`);
    ids.filter(x => x.id).forEach(x => lines.push(`  ${x.label}: ${idLink(x.id)}`));
    lis.push(`<li>${ids.map(x => x.id ? `<a href="${esc(idLink(x.id))}">${esc(x.label)}</a> (${esc(x.name)})` : `${esc(x.label)} (removed)`).join(", ")}${ids.length ? ": " : ""}${esc(text)}</li>`);
  }
  html.push(`<ul>${lis.join("")}</ul>`);
  return { text:lines.join("\n"), html:html.join("") };
}
function copyRich({ text, html }, done) {
  try {
    if (window.ClipboardItem && navigator.clipboard?.write) {
      navigator.clipboard.write([new ClipboardItem({ "text/plain":new Blob([text], { type:"text/plain" }), "text/html":new Blob([html], { type:"text/html" }) })]).then(done, () => copy(text, done));
      return;
    }
  } catch (_) {}
  copy(text, done);
}
function render() {
  if (unmount) { try { unmount(); } catch (err) { console.error(err); } unmount = null; }
  document.querySelectorAll(".hx-seg [data-hx-view]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.hxView === S.view)));
  const app = document.getElementById("hx-app");
  const side = document.querySelector(".hx-side"), sideTop = side?.scrollTop || 0;
  const stageTop = document.querySelector(".hx-stage")?.scrollTop || 0;
  const sameView = render.lastView === S.view, sameScreen = render.lastScreen === S.screen;
  if (S.view === "proto") app.innerHTML = protoView();
  else if (S.view === "dir") app.innerHTML = dirView();
  else app.innerHTML = `<div class="hx-doc-page" id="stage" tabindex="-1">${S.view === "map" ? mapView() : S.view === "chg" ? chgView() : decView()}</div>`;
  const ns = document.querySelector(".hx-side");
  if (ns && sameView) ns.scrollTop = sideTop;
  if (S.view === "dir") {
    const cur = document.querySelector('.hx-dbtn[aria-current="true"]');
    if (!sameView) cur?.scrollIntoView({ block:"center" });
    else if (cur && ns) { const r = cur.getBoundingClientRect(), b = ns.getBoundingClientRect(); if (r.top < b.top || r.bottom > b.bottom) cur.scrollIntoView({ block:"nearest" }); }
  }
  const st = document.querySelector(".hx-stage"); if (st && sameView && sameScreen) st.scrollTop = stageTop;
  render.lastView = S.view; render.lastScreen = S.screen;
  if (S.view === "proto" || S.view === "dir") runMount();
  if (typeof P.afterRender === "function") { try { P.afterRender(ctx(), api); } catch (err) { console.error(err); } }
}

// ---- Header ----------------------------------------------------------------
function header() {
  return `<a class="hx-skip" href="#stage">Skip to prototype</a>
  <header class="hx-top">
    <div class="hx-name">${META.logo ? `<span class="hx-logo">${META.logo}</span><span class="hx-sep" aria-hidden="true"></span>` : ""}<span class="hx-title">${META.title}</span>${META.badge ? (CHANGES.length ? `<button type="button" class="hx-badge hx-badge-btn" data-hx-view="chg" title="See what changed">${META.badge}</button>` : `<span class="hx-badge">${META.badge}</span>`) : ""}</div>
    <div class="hx-spacer"></div>
    <div class="hx-seg" role="group" aria-label="View">
      <button type="button" data-hx-view="proto" aria-pressed="true">Prototype</button>
      <button type="button" data-hx-view="dir" aria-pressed="false">Directory</button>
      <button type="button" data-hx-view="map" aria-pressed="false">Flow map</button>
      <button type="button" data-hx-view="dec" aria-pressed="false">Decisions</button>
      ${CHANGES.length ? `<button type="button" data-hx-view="chg" aria-pressed="false">Changes</button>` : ""}
    </div>
  </header><div id="hx-app"></div>`;
}

// ---- Events ----------------------------------------------------------------
function copy(text, done) {
  try { navigator.clipboard.writeText(text).then(done, () => window.prompt("Copy this link:", text)); } catch (_) { window.prompt("Copy this link:", text); }
}
function switchView(v) {
  if (v === S.view) return;
  if (S.view === "proto") protoPlace = clone(S);
  if (v === "dir") {
    const id = S.view === "proto" ? currentId() : (S.dirId || STATES[0]?.id);
    applyId(id); S.view = "dir"; S.dirId = id; pushHist();
  } else if (v === "proto") {
    if (protoPlace) Object.assign(S, protoPlace);
    S.view = "proto"; protoPlace = null; pushHist();
  } else { S.view = v; }
  render(); window.scrollTo({ top:0 });
}
function runAction(name, arg, el, value) {
  const fn = ACTIONS[name];
  if (!fn) { console.warn(`[prototype] No action called "${name}". Add it to PROJECT.actions.`); return; }
  fn(api, arg, el, value);
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-hx],[data-hx-view],[data-hx-dir],[data-hx-path],[data-hx-open],[data-go],[data-state],[data-act]");
  if (!t) return;
  const d = t.dataset;
  if (t.closest("a[href='#']")) e.preventDefault();
  if (d.hxView) return switchView(d.hxView);
  if (d.hxDir) { applyId(d.hxDir); S.view = "dir"; S.dirId = d.hxDir; pushHist(); render(); document.querySelector(".hx-stage")?.scrollTo({ top:0 }); return; }
  if (d.hxPath) return startPath(d.hxPath);
  if (d.hxOpen) { applyId(d.hxOpen); S.view = "proto"; protoPlace = null; pushHist(); render(); return; }
  if (d.hx === "copyId") return copy(idLink(d.id), () => { t.classList.add("hx-copied"); t.querySelector("span").textContent = "Link copied"; setTimeout(render, 1400); });
  if (d.hx === "copyChange") return copyRich(changeText(CHANGES[+d.k]), () => { t.innerHTML = `${i("check")}Copied`; setTimeout(() => { if (t.isConnected) t.innerHTML = `${i("copy")}Copy`; }, 1600); });
  if (d.hx === "copyPath") return copy(idLink("path-" + d.id), () => { t.innerHTML = i("check"); t.setAttribute("aria-label", "Link copied"); setTimeout(() => { if (t.isConnected) { t.innerHTML = i("link-simple"); t.setAttribute("aria-label", "Copy link to this path"); } }, 1600); });
  if (d.hx === "back") { if (hi > 0) history.back(); return; }
  if (d.hx === "forward") { if (hi < HIST.length - 1) history.forward(); return; }
  if (d.hx === "theme") return toggleTheme();
  if (d.hx === "exitPath" || d.hx === "restart") { restart(); return; }
  if (d.hx === "restartPath") return startPath(S.path);
  if (d.hx === "resetSwitches") return setScn(switchDefaults());
  if (d.hx === "openProto") { S.view = "proto"; protoPlace = null; pushHist(); render(); return; }
  if (d.state) { const v = stateById(d.state); if (!v) return console.warn(`[prototype] No state "${d.state}"`); S.scn = { ...S.scn, ...clone(v.set || {}) }; return go(v.screen, v.p || {}); }
  if (d.go) return go(d.go, JSON.parse(decodeURIComponent(d.p || "%7B%7D")));
  if (d.act) return runAction(d.act, d.arg, t);
});
document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.dataset.hxScn) {
    const k = t.dataset.hxScn, v = t.type === "checkbox" ? t.checked : t.value, w = (P.switches || []).find(x => x.key === k);
    const patch = { [k]: v };
    // onChange can change other scenario values with it (turning SSO off turns its sub-switches off).
    const more = w?.onChange ? w.onChange(v, { ...ctx(), scn:{ ...S.scn, ...patch } }) : null;
    setScn({ ...patch, ...(more || {}) }); return;
  }
  const c = t.closest("[data-change]");
  if (c) runAction(c.dataset.change, c.dataset.arg, c, t.type === "checkbox" ? t.checked : t.value);
});
document.addEventListener("input", (e) => {
  const c = e.target.closest("[data-input]");
  if (c) runAction(c.dataset.input, c.dataset.arg, c, e.target.value);
});
document.addEventListener("submit", (e) => {
  const f = e.target.closest("form[data-form]"); if (!f) return; e.preventDefault();
  const fn = FORMS[f.dataset.form] || ACTIONS[f.dataset.form];
  if (!fn) { console.warn(`[prototype] No form handler called "${f.dataset.form}". Add it to PROJECT.forms.`); return; }
  fn(api, Object.fromEntries(new FormData(f)), f);
});
document.addEventListener("toggle", (e) => {
  const d = e.target.closest?.("details[data-fold]"); if (d) S.open[d.dataset.fold] = d.open;
}, true);

// ---- Theme -----------------------------------------------------------------
const root = document.documentElement;
try { const t = localStorage.getItem("hx-theme"); if (t) root.dataset.theme = t; } catch (_) {}
function toggleTheme() {
  const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = dark ? "light" : "dark";
  try { localStorage.setItem("hx-theme", root.dataset.theme); } catch (_) {}
}

// ---- Start -----------------------------------------------------------------
function restart() {
  const startId = P.start || STATES[0]?.id;
  if (startId && stateById(startId)) applyId(startId);
  else { S.screen = Object.keys(SCREENS)[0]; S.p = {}; S.scn = clone(DEFAULTS); }
  Object.assign(S, { view:"proto", path:null, step:0, off:false });
  resetHistory(); render();
}
document.title = P.meta?.pageTitle || META.title;
document.body.insertAdjacentHTML("afterbegin", header());
const startHash = location.hash.slice(1), saved = history.state;   // read before restart() rewrites them
restart();
if (typeof saved?.hi === "number" && saved.s) {
  // A refresh: reopen exactly this step (guide, switches and all) and keep its place in history.
  Object.assign(S, clone(saved.s)); HIST.length = 0; hi = saved.hi; HIST[hi] = snap();
  history.replaceState(entry(), "", "#" + hashId()); render();
} else if (startHash && openHash(startHash)) { resetHistory(); render(); }

// For scripts/check.mjs and for debugging in the console.
window.Proto = {
  ids:() => STATES.map(v => v.id),
  open:(id) => { const ok = openHash(id); if (ok) { resetHistory(); render(); } return ok; },
  currentId:() => currentId(),
  // Go to a state the way a link inside a screen does: keeps the guided path and adds a history step.
  visit:(id) => { const v = stateById(id); if (!v) return false; S.scn = { ...S.scn, ...clone(v.set || {}) }; go(v.screen, v.p || {}); return true; },
  paths:() => ALL_PATHS.map(p => ({ id:p.id, title:p.title, steps:p.steps.map((st, j) => ({ step:j + 1, text:st.text, state:stateForStep(st, p) })) })),
  screens:() => Object.keys(SCREENS),
  get state() { return clone(S); },
};
})();

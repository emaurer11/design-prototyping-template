# The project format

A project is one object, `window.PROJECT`, in `project/project.js`. The harness reads it and does the rest. The example in `starter/project/project.js` (requiring SSO when members would lose access) uses most parts; start from it.

## The model

The harness keeps three things:

- **screen**: which page is showing (a key of `screens`).
- **p**: that page's parameters, like an error message, an open dropdown or a toast. Anything that makes this visit differ from another visit to the same page.
- **scn**: the scenario, shared by every screen. Facts about the world the reviewer can change from the sidebar ("Team has members", "Plan is full", "You're an admin").

Every function in the project receives `s = { screen, p, scn }`. Treat it as read-only and change it through `api` (below).

Rule of thumb: if it changes because the person clicked something on this page, it's `p`. If it's a fact about the situation that a reviewer would want to flip, it's `scn`.

## Fields

### meta

```js
meta: {
  title: "Company SSO sign-in",       // header (and the browser tab, unless pageTitle is set)
  pageTitle: "SSO sign-in prototype · Spacefast",   // browser tab title (optional)
  badge: "Prototype · Nov 17",        // small pill after the title (optional)
  logo: SF.logo,                      // SVG string shown before the title (optional)
  intro: "…",                         // sidebar intro (optional)
  switchesTitle: "Adjust company setup",   // label of the scenario fold (optional)
  switchesLead: "Change these to see how the flow behaves for a different company setup.",   // the fold's first line (optional)
  switchesLeadPath: "This path set these for you…",   // the same line while a guided path runs (optional)
  srcLabel: "From the thread",        // heading over every screen's source quote (optional; a screen's notes can override it)
  doneText: "That's the whole path. Exit to pick another one.",   // the guide's message at the end of a path (optional)
}
```

### defaults and switches

```js
defaults: { hasMembers: true, plan: "pro" },
switches: [
  { key:"hasMembers", label:"Team has members", sub:"Off: a brand-new team" },
  { key:"plan", label:"Plan", type:"select", options:[["free", "Free"], ["pro", "Pro"]] },
  { key:"required", label:"Require SSO", disabled:(s) => !s.scn.ssoOn },
],
```

Switches are toggles unless `type:"select"`. Changing one redraws the current screen in place. Under the list, "Restore default settings" puts every switch back to `defaults` (or to what the running path's `setup` set); it's greyed out until something changes.

- **Headings:** a `{ heading:"For the setup screens in Team settings:" }` entry puts a small heading between switches.
- **Linked switches:** `onChange: (value, s) => patch` returns other scenario values to change with it. For example, turning SSO off turns its sub-switches off: `{ key:"sso", label:"SSO set up", onChange:(on) => on ? null : { verified:false, required:false } }`.
- **Hiding:** `show: (s) => bool` hides a switch when it doesn't apply; `disabled: (s) => bool` greys it out.
- **History:** switches are the reviewer's setup, so back and forward leave them as they are. Every other scenario value (data the screens change, like the person signing in or a setup's progress) is restored with its history step. If a value should survive back and forward, make it a switch; if it should rewind, keep it out of `switches`.

### folds (optional)

Extra sidebar sections above the scenario, such as "Emails to try":

```js
folds: [{ key:"emails", title:"Emails to try", body:(s, h) => `…html…`, show:(s) => true }],
```

`show` is optional; a fold without it always shows.

### cards (optional)

Short sidebar messages that appear only in some states, above the guided paths. For example, a hand-off when the next step happens outside the product:

```js
cards: [{
  show: (s, { path }) => !path && s.screen === "access" && s.p.agentPrompt,
  body: (s, h) => `<p>The owner would now paste this prompt into their AI app.</p>${h.btn("Go to the AI app", { go:"chat", v:"outline", w:false, icon:"arrow-right" })}`,
}],
```

`show` gets the current guided path's ID (or `null`).

### screens

```js
screens: {
  invite: {
    title: "Invite people",                                   // fallback name
    url: (s) => `<b>app.example.com</b>/team/invite`,           // the fake address bar; bold the host
    render: (s, h) => `…html…`,                                 // the page (or mount, below)
    notes: (s) => ({ when, do:[…], q:[…], src, links:[{ label, url }] }),   // or a plain object
  },
},
```

`render` returns an HTML string. Use template literals and the helpers in `h`. Keep markup semantic (real buttons, labels for fields, headings in order).

To render real components instead (React, Web Components), give the screen `mount: (el, s, api) => { …; return cleanup; }` in place of `render`. The harness gives it an empty element inside the fake browser after each redraw and calls the cleanup before the next one. Details in `bring-your-own-ui.md`.

`notes` explain the screen to reviewers. `when` is when it shows; `do` is a list of how it behaves; `q` is open questions (they also appear on the Decisions page); `src` is a short quote or citation, under the heading `srcLabel` (default "Source"); `links` are sources. Write them for the state on screen: notes can depend on `s`.

The heading above the fake browser is the screen's `title`. The directory shows the state's `name` and `note` instead.

### states (the directory)

```js
states: [
  { id:"2a", screen:"invite", name:"Invite people", note:"Empty form", group:"Inviting", match:(s) => !s.p.err },
  { id:"2b", screen:"invite", name:"Invite people", note:"Email missing", p:{ err:"Enter an email address." }, match:(s) => !!s.p.err },
  { id:"2c", screen:"invite", name:"Invite people", note:"No seats left", set:{ seatsLeft:false }, match:(s) => !s.scn.seatsLeft },
],
start: "1a",
aliases: { "2d": "2b" },
```

- `id`: short and stable. Number screens in flow order and letter their states (`2a`, `2b`). Don't reuse an ID for something else.
- `p` and `set`: applied when the ID is opened (`set` overrides the scenario defaults).
- `match`: how the harness knows which ID is on screen. For each screen, the **first** state whose `match` passes wins, so order states from most to least specific, or make matches exclusive. A state with no `match` always matches.
- `group`: optional heading in the directory list.
- Every state that a reviewer might comment on needs an entry. The check fails if opening an ID shows a different one.

### paths (guided paths)

```js
paths: [
  { group:"Inviting", items:[
    { id:"invite", title:"Invite a teammate", sub:"An admin invites someone by email",
      startState:"1a",                       // or start:["members", { …p }]
      setup:{ seatsLeft:true },              // scenario for this path (optional)
      steps:[
        { at:(s) => s.screen === "members", text:"Press Invite people." },
        { at:(s) => s.screen === "invite", text:"Type an email and press Send invite.", action:{ label:"Fill in email", act:"fillEmail" } },
        { at:(s) => s.screen === "members" && !!s.p.toast, text:"The invite is sent.", end:true },
      ]},
  ]},
],
```

- The guide moves to the furthest step whose `at` passes. If none pass, it tells the reviewer they've left the path (everything still works).
- `action` adds a helper button to the current step: `{ label, act, arg }`, `{ label, go, p }` or `{ label, state }`.
- Mark the last step `end:true`.
- Write step text as an instruction for the reviewer ("Press Continue"), not a description of the UI.
- Each step must land on a state that has a directory ID, so reviewers can link to it and name it in comments. The check fails when one doesn't.
- Paths link as `#path-<id>`, and the guide has a copy-link button. During the path the address bar keeps it: `#path-<id>/5/3b` is step 5 on state 3b, and `#path-<id>/4-off/2a` is off the path after step 4. A refresh or a copied address reopens the walkthrough there, and back and forward bring the guide back as it was at each step, including after a refresh.

### actions and forms

Navigation needs no code:

| Attribute | Does |
| --- | --- |
| `data-go="screen" data-p="…"` | Go to a screen with params (`h.btn(label, { go, p })` writes these) |
| `data-state="2b"` | Go to a directory state's screen and params, keeping the guided path |
| `data-act="name" data-arg="…"` | Run `actions.name(api, arg, el)` |
| `data-change="name"` | On change, run `actions.name(api, arg, el, value)` |
| `data-input="name"` | On each keystroke, run `actions.name(api, arg, el, value)` |
| `<form data-form="name">` | On submit, run `forms.name(api, data, form)` with the fields as an object |

```js
actions: {
  toggleList: (api) => api.update({ open: !api.s.p.open }),
  pickTeam:   (api, arg) => api.update({ team: arg, open: false }),
},
forms: {
  sendInvite: (api, data) => data.email ? api.go("members", { toast:`Invite sent to ${data.email}` }) : api.update({ err:"Enter an email address." }),
},
```

`api`:

| Call | Does |
| --- | --- |
| `api.s` | The current `{ screen, p, scn }` |
| `api.go(screen, p)` | Go to a screen. Adds a history step (back works). |
| `api.go(screen, p, { scn })` | Go to a screen and change the scenario in the same step: one redraw, one history entry. Use this whenever an action changes data. If the screen and its params stay the same (a result shown in place), it updates the current history step instead of adding one and keeps the scroll position, like `api.setScn`. |
| `api.update(patch)` | Merge into the current `p` and redraw, without a history step. Use for opening menus, picking options, inline errors. |
| `api.setScn(patch)` | Change the scenario and redraw in place, without a history step. Don't follow it with `api.go`; use `api.go(…, { scn })`. |
| `api.openState(id)` | Open a directory state. |
| `api.h` | The helpers. |

`data-act`, `data-go` and `data-state` work anywhere on the page, not only inside the fake browser: in folds, cards, notes, the flow map and decisions.

Filtering a list as someone types is easiest in place: in a `data-input` action, show and hide the rows with `el.closest(…)` and DOM calls instead of redrawing, so the field keeps focus.

### decisions and sources

```js
decisions: {
  lead: "What this prototype assumes, and where each assumption came from.",
  sections: [
    { title:"Assumed in the prototype", items:["<b>One email per invite.</b> Bulk invites later. <span>Source</span>"] },
    { title:"API changes the design asks for", items:["…"] },
    { title:"Not covered yet", lead:"A line under the heading (optional).", items:["…"], numbered:false },
  ],
  after: (s, h) => `…html…`,   // anything after the open questions, such as a sources line (optional)
},
sources: [{ label:"Brief", url:"https://…" }],   // shown under every screen's notes
```

### changes (the change log, optional)

What changed in the mockups between rounds, newest first. When there's at least one entry, the header gets a **Changes** tab, the header badge opens it, and `#changes` links to it. Each entry has a **Copy** button that copies it for Slack or a P2: IDs link to their states, with a plain-text fallback.

```js
changes: [
  { date:"Nov 20, 2026", title:"Round 2", summary:"After design review.", items:[
    { ids:["1b"], text:"The warning groups members by domain." },
    { ids:["1e", "2"], text:"External access has a way back to setup." },
    { ids:["4c"], text:"Removed: the separate admin warning." },
  ]},
],
changesLead: "…",   // optional: replaces the page's description
```

- **Only changes to the mockups:** screens, copy, layout, new and removed states. Not changes to how the prototype works (switches, paths, actions, harness updates).
- **`ids`** are directory IDs. Renamed IDs resolve through `aliases`. An ID that's no longer in the prototype shows crossed out, so keep removed states' old IDs in the entry that removed them.
- **`text`** is one short sentence a reviewer understands without opening the screen. `title` and `summary` are optional.
- Don't edit old entries except to fix mistakes; add a new one per round.

### map (optional)

The flow map draws every guided path automatically. Add hand-made columns above that when a flow has branches worth showing at a glance:

```js
map: {
  lead: "Every way in, the check that decides the lane, and every way it ends.",
  columns: [
    { title:"1 · Ways in", nodes:[{ state:"1a", title:"Email on the sign-in page", text:"Most people." }] },
    { title:"2 · Which lane", nodes:[{ state:"4a", kind:"gate", title:"Domain verified?", text:"Yes: hand off." }] },
  ],
},
```

`kind` is `ok`, `bad`, `warn` (a colored dot) or `gate` (an outlined decision box). A node's `note` adds a short grey line under its box. `map.before` and `map.after` (a string, or a function of `(s, h)`) add content above or below the columns, such as a table (`<table class="hx-table">`).

### afterRender (optional)

`afterRender(s, api)` runs after each redraw, for things like focusing a field that just appeared. Don't change state from it: anything that calls `api.update` or `api.setScn` redraws and runs `afterRender` again. For switches that depend on each other, use a switch's `onChange`.

## Helpers (`h`)

| Helper | Returns |
| --- | --- |
| `h.btn(label, { go, p, state, act, arg, v, w, icon, cls, disabled })` | A `<button class="btn …">`. `v`: primary, secondary, outline, ghost. Full width unless `w:false`. |
| `h.link(label, { … })` | A text button (`.textlink`). |
| `h.i("name")` | A Phosphor icon (phosphoricons.com). |
| `h.esc(text)` | Text made safe for HTML. Use it for anything typed by the reviewer. |
| `h.attrs({ go, p, act, arg, state })` | Just the navigation attributes, for your own elements. |

`.btn` and `.textlink` are styled by the product's UI (a kit or `project.css`), not by the harness.

## Styling

**Inside the fake browser:** the product's look comes from the UI the project brings (see `bring-your-own-ui.md`), linked in `index.html`. Anything extra goes in `project/project.css`, scoped under `.hx-viewport`. That includes mock pages from other companies, like an identity provider's sign-in page or an AI app; they belong to the project, not to a product kit.

**Outside it** (folds, cards, notes, the flow map, decisions), use the harness's public classes:

| Class | For |
| --- | --- |
| `hx-lead-s` | A small grey lead line, like the one at the top of a fold |
| `hx-lead` | A lead paragraph on the flow map or decisions |
| `hx-picks` on a `<ul>`, `hx-pick` on each `<button>` (with `<b>` for the value and `<span>` for the line under it) | A list of things to try, like example emails that fill a field |
| `hx-tag` (`info`, `warn`, `ok`) | A small tag, like "API change" in notes |
| `hx-table` | A table on the flow map or decisions |
| `hx-muted`, `hx-mono` | Grey text; monospace text |
| `hx-card` | Wraps each `cards` entry (added for you) |

`h.btn` and `h.link` work outside the fake browser too: there they look like the harness's own buttons (`primary` is the dark one), because product kits only style the inside. Links follow the text color.

The harness's own chrome (header, sidebar, notes, map, decisions) uses the system font, whatever the product's font is. That's on purpose: it keeps the review tool separate from the design under review.

For anything else, give your own class names (never starting with `hx-`) and style them in `project.css` under `.hx-side`, `.hx-notes` or `.hx-doc`. Every other `hx-` class is the harness's own: don't use or restyle it.

Support dark mode: the page sets `data-theme="dark"` or follows the system, so define colors as variables and redefine them for dark, as the kits do.

## Debugging

In the browser console, `Proto.ids()`, `Proto.open("2b")`, `Proto.currentId()`, `Proto.paths()` and `Proto.state` help find a state that won't match. The harness logs `[prototype]` warnings for a missing screen, action or form.

## Patterns from the example

- **Choice redraws in place.** Picking Optional or Required runs `api.update({ mode })`: same page, no history step, and the warning appears under the choice.
- **A detour keeps the way back.** `seePeople` goes to the other page with the setup's params in `p.back`; `backToSetup` goes back with them, so the choice survives. The "back" state has its own ID (1e).
- **Exclusive matches.** 1b, 1c and 1e all show the setup page with Required; their `match` functions don't overlap, so each opens as itself.
- **Scenario switches change the same screen.** "You're the team owner" off turns 1b into 1d, the read-only version.

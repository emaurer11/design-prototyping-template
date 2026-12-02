---
name: design-prototyping-template
description: "Build a clickable, multi-screen prototype of a product flow for design review: guided paths, scenario switches, a directory of every state with short IDs for comments, a flow map, decisions, a change log and notes under every screen, as one self-contained HTML page. Use when a designer wants to prototype a flow end to end with its edge cases and error states, port an existing prototype onto the template, or asks what the template can do. For exploring visual styles or page templates for a website, use design-mockups instead."
keywords: [design, prototyping, prototype, flows, ux]
---

# Design prototyping template

A prototype built from this template is one HTML page that reviewers can click through like the real product. Around the product UI, the template's harness adds the review tooling:

- **Prototype view:** the product inside a fake browser. Everything works. A sidebar offers guided paths (step-by-step walkthroughs) and switches that change the scenario.
- **Directory:** every state, each with a short ID ("2b") people use in comments. It's live: clicking through moves the highlight.
- **Flow map:** each guided path drawn as the states it passes through.
- **Decisions:** the project's assumptions and asks, plus every open question from the screens' notes.
- **Changes:** what changed in the mockups each round, by state ID, ready to copy into Slack or a P2.
- **Notes under each screen:** when it shows, how it behaves, the source, and open questions.
- **Links:** every state and every guided path can be linked directly. History, back/forward and dark mode come built in.

You write only the project: screens, states, paths and decisions in `project/project.js`, and styles in `project/project.css`. Never edit `harness/`.

## When the designer asks what this does

When the designer invokes this skill without a task, or asks what it can do, don't start building. Reply briefly, in your own words, with:

1. **What they get,** in two or three lines: one link where reviewers click through the flow like the real product, with guided paths, scenario switches, a directory of every state with short IDs for comments, a flow map, a decisions page, a change log, and notes under every screen.
2. **The example to look at:** https://design-prototyping-template.space.fast/ (the Require SSO flow from the Spacefast SSO prototype). Suggest they start a guided path and try the switches.
3. **What to bring:** the flow and its edge cases, the source material (brief, Figma, PRs, threads), who reviews it, and which product it's for.
4. **A question:** what they'd like to prototype.

Keep it to a short message. Then follow "Start a prototype" once they answer.

## Start a prototype

1. Copy `starter/` from this skill to a new folder named for the project (for example `invite-flow-prototype/`). Ask the designer where if they haven't said.
   - If the copy has a `.spacefast/` folder, delete it before the first publish. It links to the template's example Space, and publishing with it would replace the example. Delete `dist/` too if it's there.
2. Read `references/project-api.md` before writing anything. It's the whole format.
3. Read `references/conventions.md`. These are the rules designers here expect.
4. Bring the product's UI. Read `references/bring-your-own-ui.md`: use the product's kit skill if one exists, or its real components through a screen's `mount`, or the basic kit.
   - Remove the example's `project/spacefast/` folder and its two lines in `index.html`. For a Spacefast prototype with the Spacefast kit skill, copy the kit skill's own files in instead (they're the current version).
   - Remove `kits/basic/` if the prototype doesn't use it.
   - Rename the project in `package.json`.
5. Replace the example in `project/project.js` with the project. Keep the example's structure. The example (requiring SSO when members would lose access, from the Spacefast SSO prototype) shows scenario switches, a guided path, an inline warning, a detour to another page with a way back, notes with sources, and a product kit brought into `project/`.
6. Build and check (below) after every meaningful change, not just at the end.
7. Publish when the designer asks (see `references/publishing.md`).

**Porting an existing prototype** onto the template is different from starting one: keep every ID, path and link reviewers know, and compare old and new state by state. Read `references/porting.md`.

Before building, get what you need from the designer in one round: the flow and its edge cases, the source material (brief, Figma, PRs, threads), who reviews it, and which product it's for (so you can find its kit or components). Research the source material first; quote it in each screen's notes.

## Build and check

```sh
node scripts/build.mjs     # writes dist/index.html, a single self-contained file
node scripts/check.mjs     # needs Playwright (see the script's header)
```

The check opens every state ID and confirms it shows that ID, that no screen throws, that every guided-path step has a matching directory state, that each guided path survives a refresh and the back and forward buttons at every step, and that nothing scrolls sideways at 390px. Fix every problem it reports. Then click through each guided path yourself (or with Playwright) and look at screenshots of the screens you changed, in light and dark.

## How to work with the designer

- Show a mockup or describe the change before building anything large, and confirm the state ID it lands on.
- Give state IDs when you report changes ("the empty state is now 1b"), and keep IDs stable. When you renumber, add the old ID to `aliases` so links in comments keep working.
- When the designer sends feedback, change the smallest thing that answers it, then say which IDs changed.
- Log every change to the mockups in `changes` (see `project-api.md`): one entry per round, newest first, each change with the state IDs it touched. Skip changes to how the prototype works. At the end of a round, offer the entry's text so the designer can post it in Slack or a P2.
- Keep one unified UI unless a condition is really necessary; ask before adding a variant for a team size, role or plan.
- Mark what's real today, what's proposed and what's open in the notes, so nobody mistakes a proposal for shipped behavior.

## Files

```
starter/
  index.html             loads the harness, the product's UI, then the project
  harness/               the review tool. Don't edit.
  project/project.js     the project: screens, states, paths, actions, decisions (the example to replace)
  project/project.css    anything the project needs beyond the product's UI
  project/spacefast/     the example's product UI: a copy of the Spacefast kit
  kits/basic/            neutral components for products with nothing to bring yet
  vendor/phosphor/       the Phosphor icon font (h.i("name"))
  scripts/build.mjs      single-file build into dist/
  scripts/check.mjs      automated checks
  .gitignore             keeps builds and Spacefast CLI temp files out of git
references/
  project-api.md         the project format, field by field
  conventions.md         design and prototyping rules
  bring-your-own-ui.md   product kits, real components (mount), the basic kit, making a kit
  porting.md             moving an existing prototype onto the template
  compare-example/       scripts that compare an original and its port (from the SSO port)
  publishing.md          publishing to Spacefast and other hosts
```

## Task

$ARGUMENTS

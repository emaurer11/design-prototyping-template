# Porting an existing prototype

Use this when a designer has a prototype built some other way (a hand-written HTML file, an older harness, a Figma prototype with written notes) and wants it on the template. Reviewers already know it by its state IDs and links, so the goal is the same prototype on a new base, not a redesign.

## Before you start

- **Find what reviewers rely on:** state or screen IDs, guided paths or walkthroughs, links that have been shared, notes, decisions. These must survive the port unchanged.
- **Open the original and click through all of it.** If it has a directory or a list of states, that's your checklist.
- **Read its source** for how state works: what decides which screen shows, what's kept per visit, what's a setting the reviewer changes.

## Map the original's state

The template keeps three things (see `project-api.md`): `screen`, `p` (this visit's parameters) and `scn` (the scenario). Sort everything the original tracks into them:

- **`p`:** what one visit to a screen carries: an error, an open menu, a toast, a step number.
- **Switches in `scn`:** settings the reviewer changes from the sidebar. They aren't rewound by back and forward.
- **Other `scn` values:** data the screens change as the reviewer clicks through (who's signing in, what's been set up so far). These are rewound by back and forward.

If the original reads one global state object, it's fine to keep its screen code and add a small adapter at the top of `project.js`. The adapter rebuilds that object from `s` and applies changes with `api.go(screen, p, { scn })`, `api.update` and `api.setScn`. Mark anything you change in the original's code with a short comment (`// Port: …`).

## Keep IDs and links

- **Same IDs, same names, same notes.** Old IDs that already redirected keep redirecting: put them in `aliases`.
- **Same guided-path IDs and steps,** so `#path-…` links keep working.
- **Demo data, icons and other assets** move into `project/` as they are.

## Work in sections

Port one area at a time (for example sign-in, then setup, then the rest). After each one, build and run the check. Keep the counts in your notes (states and paths ported so far).

## Compare old and new

The check confirms each ID opens as itself; it can't tell whether the port matches the original. Compare them with Playwright scripts that open both. Start from `references/compare-example/` (from the SSO port): copy it into the project's `scripts/compare/`, set the original's selectors in `lib.mjs`, and rewrite the paths' clicks and the sidebar checks. Keep the scripts in the project so the comparison can be run again after later changes.

- **Every state, by ID,** in light and dark, at desktop and phone width: the markup inside the fake browser, the address bar, the notes, and a screenshot.
- **Every guided path, click by click:** after each click, the state ID, the guide's step and a screenshot.
- **The sidebar:** switches, folds, back and forward.

Fix differences in the project. When a difference comes from the template itself (the harness decides it), list it rather than working around it.

## Report

Finish with a short port report in the project folder (`PORT-NOTES.md`):

1. What was ported, with counts.
2. How it was compared.
3. What still differs and why.
4. Anything in the template or a kit that was unclear, missing or wrong. That last part improves the template for the next port.

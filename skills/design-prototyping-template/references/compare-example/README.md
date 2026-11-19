# Comparison scripts (example from the SSO port)

These compare an original prototype with its port, side by side in Playwright. They were written for the Spacefast SSO port (Nov 2026) and are a starting point for the next port: copy them into the new project's `scripts/compare/` and adapt them.

- `lib.mjs`: what the scripts share. **Adapt `SIDES.old`**: the original's file and the selectors its own harness uses for the same things (product area, address bar, heading, notes, guide, back button, switches). `SIDES.new` is the template's and stays as is. Update `KNOWN` with differences you've decided to set aside, and list them in `PORT-NOTES.md`.
- `states.mjs`: every directory state, opened by ID in both, at 1440px and 390px, light and dark. It compares the markup inside the fake browser, the address bar, the heading, the notes and a screenshot. It works for any port once `SIDES.old` is right.
- `paths.mjs`: replays every guided path with the same clicks in both. **Rewrite `MOVES`** for the project's paths.
- `sidebar.mjs`: switches, folds, history and aliases. **Rewrite `CHECKS`** for the project's sidebar.

Run them after a build, from the project folder:

```sh
node scripts/build.mjs
node scripts/compare/states.mjs
node scripts/compare/paths.mjs
node scripts/compare/sidebar.mjs
```

Results go to `scripts/compare/out/`. They need Playwright, found the same way as `scripts/check.mjs` (set `NODE_PATH` to a folder that has it if it isn't installed in the project).

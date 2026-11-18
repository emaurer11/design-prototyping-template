# Publishing

`node scripts/build.mjs` writes `dist/index.html`: one self-contained file (styles, scripts and the icon font inlined). Anything that can host one HTML file can host the prototype. Fonts from Google Fonts load from the web.

Always run `node scripts/check.mjs` before publishing.

## Spacefast (recommended at Automattic)

A Space gives reviewers a stable link and comments on the page itself.

- Publish `dist/` to a Space with the Spacefast MCP tools or the `sf` CLI, whichever the session has. Follow the Spacefast instructions the tools give (they cover choosing the team and the Space).
- Ask the designer which team and Space. Default to their design team with **team access** (never public) for unreleased work, and turn comments on.
- Keep publishing to the same Space so the link and its comments stay. Each publish makes a new version; older versions stay reachable at `--vN` links.
- After publishing, give the designer the link and the IDs that changed. Remind reviewers to refresh if they had it open.

## Other hosts

- **Claude Artifacts:** publish `dist/index.html` as an artifact page.
- **Files:** `dist/index.html` opens straight from disk, so it can be sent as an attachment.
- **Any static host:** upload `dist/index.html`.

## Links

- A state: `<url>#2b`. In the directory: `<url>#dir-2b`.
- A guided path: `<url>#path-<id>`.
- Links to `--vN` addresses are rewritten to the live address when copied from the page.

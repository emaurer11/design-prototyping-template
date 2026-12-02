# Publishing

`node scripts/build.mjs` writes `dist/index.html`: one self-contained file (styles, scripts and the icon font inlined). Anything that can host one HTML file can host the prototype. Fonts from Google Fonts load from the web.

Always run `node scripts/check.mjs` before publishing.

## Spacefast (recommended at Automattic)

A Space gives reviewers a stable link and comments on the page itself.

**Use the Spacefast CLI.** A built prototype is one file of several hundred KB. The Spacefast MCP tools upload file contents through the conversation in small chunks, which takes dozens of calls for a file that size, so publish with the CLI instead:

- Run it with `npx -y spacefast@latest …` (no install needed), or use an installed `sf`. If it isn't signed in, its first run asks the designer to sign in in the browser; with the Spacefast MCP connected, its `cli_login` tool can sign the CLI in. Ask the designer before installing or signing in anything.
- **First publish** (creates the Space): `npx -y spacefast@latest publish dist --prebuilt --wait --team <team> --access private --name "<Prototype name>" --slug <short-name>`. `--access private` means the designer's team only. Ask which team; default to their design team, and never publish unreleased work as public.
- **Later publishes** go to the same Space, so the link and its comments stay: `npx -y spacefast@latest publish dist --prebuilt --wait --space <space id or slug>`. Each publish makes a new version; older versions stay reachable at `--vN` links.
- **If a first publish is interrupted,** the Space may already exist, empty. The CLI saves it in `.spacefast/` in the project, so run the publish again from the same folder (or with `--space`) instead of creating a second Space.
- **Before the first publish,** make sure the project has no `.spacefast/` copied from the starter. That one points at the template's example Space; delete it so the first publish creates the prototype's own.

**Turn comments on everywhere.** A new Space starts with comments on version links only, which is confusing for reviewers. Turn them on for the live link too, right after the first publish:

- With the CLI: read the current revision with `npx -y spacefast@latest api GET /v1/spaces/<space id>/collaboration`, then `npx -y spacefast@latest api PATCH /v1/spaces/<space id>/collaboration -i '{"expectedRevision":<revision>,"settings":{"surface":"everywhere"}}'`.
- With the Spacefast MCP: `updateSpaceCollaboration` with the same body.
- It applies right away, without a republish.

After publishing, give the designer the link and the IDs that changed. Remind reviewers to refresh if they had it open. If the prototype replaces an older one people already comment on, ask before publishing over that Space.

## Other hosts

- **Claude Artifacts:** publish `dist/index.html` as an artifact page.
- **Files:** `dist/index.html` opens straight from disk, so it can be sent as an attachment.
- **Any static host:** upload `dist/index.html`.

## Links

- A state: `<url>#2b`. In the directory: `<url>#dir-2b`.
- A guided path: `<url>#path-<id>`. Partway through, the address is `<url>#path-<id>/3/2b` (step 3, on state 2b), which reopens the path there.
- Links to `--vN` addresses are rewritten to the live address when copied from the page.

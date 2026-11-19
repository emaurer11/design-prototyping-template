# Prototyping conventions

How designers using this template expect prototypes to be built. These came out of real review rounds; follow them unless the designer says otherwise.

## What a prototype is for

- **It's a design prototype.** Mock everything behind the UI: data, accounts, sign-in, agents, third-party pages. Nothing calls a real service.
- **Stay close to the real product.** Build on the product's current components, tokens and copy: its kit, its real components, or its code as reference (see `bring-your-own-ui.md`). Invent only what the design changes, and say so in the notes.
- **Cover the whole flow, including the edges.** Empty states, errors, permissions (owner vs admin vs member), limits, expired links, the way back after a detour. Reviewers find the gaps in edge states, not the happy path.
- **Keep demo data apart from screens.** People, teams and content live in constants at the top of `project.js` (or a separate data file), so a later version can swap them.
- **Label what's real.** In notes, separate what exists today, what this design proposes and what's still open. Put the API or backend changes the design needs on the Decisions page.

## Structure

- **One unified UI.** Don't add conditional variants (small team vs large team, one item vs many) unless the difference is really necessary. Ask the designer first.
- **No modal on top of a modal.** A flow started from a dialog or settings window becomes a page inside it, with a way back.
- **Detours keep the way back.** When a step sends people to another page (to see a list, fix a setting), give that page a clear link back to where they were, and restore their place.
- **Saved progress is visible.** If a flow can be left halfway, the entry point shows what's done and offers to continue or discard.
- **The step is in the URL.** Show realistic addresses in the address bar (`/settings/access/sso?step=3`) so engineers can see the routing.

## States and IDs

- Every state a reviewer might comment on gets a directory ID. Number screens in flow order; letter their variants (`3a`, `3b`).
- Keep IDs stable. When you remove or renumber one, add the old ID to `aliases`.
- When you report a change, name the IDs it touched.
- Each guided path should pass through states that have IDs, so the flow map and comments line up.

## Guided paths

- One path per story a reviewer needs to see: the happy path, then each important branch.
- Titles say the situation ("Requiring SSO when members would lose access"); the line under it says the point in a few words.
- Steps are instructions to the reviewer: "Press Continue", "Type a work email".
- Use step `action` buttons for anything tedious (filling an email, toggling a setting).

## Notes

- **When this shows** in one sentence; **how it behaves** in short bullets; **source** as a quote or citation; **open questions** for things the designer or engineering must decide.
- Cite where a decision came from (a thread, a ticket, a PR, a Figma frame). Reviewers trust notes that point at their source.
- Write for the state on screen, not the screen in general.

## Copy

- Plain words. Name things the way the product does.
- Buttons say what happens ("Send invite", "Turn on SSO"), and match the product's capitalization.
- Errors say what happened and what to do next.
- No "Note:", no exclamation marks, no filler.

## Visual

- Use a spacing scale on a 4px grid and keep it consistent across screens (the Spacefast kit's rules in the example's `project/spacefast/` are one example).
- Text links aren't underlined unless the product does it.
- Dividers inside colored notices use the neutral border color, not a tint of the notice.
- Support dark mode and phone width (390px) without horizontal scrolling.

## Working rhythm

- Before a big change, show a quick mockup or description and agree on it.
- After each change, build, run the check, and look at the screens you touched.
- Publish to the shared link when the designer asks, then tell them what changed and where (IDs).

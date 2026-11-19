# Spacefast prototype kit

Spacefast's product look for prototypes: tokens (light and dark), the Strichpunkt Sans font, the sign-in card, buttons, fields, alerts, badges, the dashboard shell and the Team settings window with its cards, rows, fact rows and warning notice. It was taken from the SSO prototype (Nov 2026), which followed `apps/my` and the "VIP x Spacefast" Figma file.

## Use it in a prototype

1. Copy `files/kit.css` and `files/kit.js` into the prototype's `project/spacefast/` folder.
2. In the prototype's `index.html`, link `project/spacefast/kit.css` after the harness stylesheet, and load `project/spacefast/kit.js` before `project/project.js`. Remove the basic kit if it's linked.
3. Build screens with `SF.*` (below). The design-prototyping-template's own example is built this way, so it's a good model for settings screens, a setup step with a choice and a warning, and a dashboard page with a way back.

`files/demo-project.js` shows the rest of the kit: the sign-in card, fields and alerts. To see it, point the prototype's project `<script>` at a copy of it, build, and open `dist/index.html`.

When the kit is updated here, prototypes keep their own copy until someone copies the new files in.

## Helpers

Every helper returns an HTML string. Navigation options are the harness's: `{ go, p }`, `{ state }`, `{ act, arg }`.

| Helper | What it draws |
| --- | --- |
| `SF.logo` | The Spacefast wordmark SVG (use for `meta.logo` too) |
| `SF.auth(title, desc, body)` | The sign-in card (AuthShell): logo, 448px card, title, description |
| `SF.btn(label, { v, w, icon, cls, badge, submit, go, p, act })` | Product button; `v`: primary (green), secondary, outline, ghost; `cls` adds classes like `grow` or `sm` |
| `SF.field({ id, label, type, value, placeholder, err, hint })` | Label, input and error or hint |
| `SF.alert(kind, html)` | `error`, `warning` or `info` alert |
| `SF.badge(text)`, `SF.toast(text, tone)` | Small pill; toast (`tone:"error"` for a red one) |
| `SF.dash({ nav, active, user, crumbs, title, main })` | Team dashboard: sidebar, search, nav, account button, main column |
| `SF.settings({ nav, active, main, close, sub, toast })` | Team settings window over the dimmed dashboard; `toast` is a string or `{ text, tone }` |
| `SF.cards(...)`, `SF.card({ title, desc, body, status })` | Settings cards |
| `SF.rows(...)`, `SF.row(label, desc, ctl)`, `SF.toggle(on)` | Rows with hairlines between them |
| `SF.inset({ icon, title, text, buttons, left })` | Grey inset: empty state, or a left-aligned summary |
| `SF.sbtn(label, { primary, danger, disabled, … })`, `SF.sbtns(...)` | Small pill buttons for settings, right-aligned group |
| `SF.flow({ back, title, desc, body, buttons, foot })` | A page inside the settings window (a setup step), with "← back" |
| `SF.group(label, inner)`, `SF.fact(icon, k, v, aside)`, `SF.value(k, v)`, `SF.hint(text)` | Building blocks for setup steps |
| `SF.radios({ name, value, options:[{ value, title, desc, tag }], change, disabled })` | Large radio options; `change` names the action that runs when one is picked; `tag` is HTML after an option's title |
| `SF.warn({ title, text, rows:[{ label, note, action }] })` | The dashboard's warning notice, with optional rows that each have an action |
| `SF.chips(selected, [[label, count]])`, `SF.person(name, email, badge)` | Filter chips; a person row |

The kit's CSS also includes the class names those helpers use (`ts-*`, `dash`, `auth`, `card`, `pill-tag`, `w-dot` for setup step dots, `radio-row`), so you can write the markup by hand when a helper doesn't fit.

**How close the helpers are:** they produce the same markup and classes as the SSO prototype, so screens built with them look the same. Where a screen needs markup they don't offer, write it by hand with the kit's classes rather than bending a helper.

**Scoping:** every class rule applies only inside the prototype's fake browser (`.hx-viewport`), including the Strichpunkt Sans font; the harness's chrome around it stays in the system font. The tokens (`--background`, `--muted`, `--sf-green`…) are global CSS variables, so a project's own content in the sidebar or notes can use them.

**Not in the kit:** pages from other companies that a Spacefast flow passes through, like an identity provider's sign-in page or the user's AI app. Those are mocks that belong to the prototype; put them in its `project.css`.

## Spacing rules (4px grid)

From Emily Maurer's Figma frames for Team settings:

- **2–4:** a label and the value under it, inside a row or a grey box.
- **8:** label → field, field → hint, title → description, between stacked boxes or rows of one list; a notice under the control it belongs to.
- **12:** a heading → its list or box; between parts inside a grey box.
- **16:** padding inside cards and grey boxes; icon → text in a row; between numbered steps.
- **24:** between blocks of a step; card header → body; between cards.
- **32:** before a step's buttons, and between a choice and what it reveals (24 when buttons follow a list).
- **Fixed:** setup column 600px wide, 100px from the top; "← back" 30px in from the corner.

## Spacefast patterns to follow

- Multi-step setup flows are routed pages with the step in the URL, like Add domain (`apps/my/src/components/team/domains/add-flow/`), and offer an agent handoff on each step.
- Warnings use `Alert variant="warning"`.
- A setup started from Team settings is a page inside the settings window, never a dialog on top of it.
- Full lists (people, spaces) live on dashboard pages outside settings; link to them with a way back.

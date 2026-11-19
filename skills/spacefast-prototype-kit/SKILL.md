---
name: spacefast-prototype-kit
description: Spacefast's product UI (tokens, sign-in card, dashboard, Team settings window, cards, rows, warning notice) for clickable prototypes built with the design-prototyping-template skill. Use with that skill whenever the prototype is of Spacefast.
keywords: [design, prototyping, spacefast, ui-kit]
---

# Spacefast prototype kit

A copy of Spacefast's look for prototypes: light and dark tokens, the Strichpunkt Sans font, the sign-in card (AuthShell), buttons, fields, alerts and badges, the team dashboard, and the Team settings window with its cards, rows, fact rows, radio choices and the warning notice. Every piece is a helper (`SF.settings`, `SF.flow`, `SF.warn`…) that returns HTML for a screen's `render()`.

It's a product kit for the **design-prototyping-template** skill: that skill provides the review harness, this one provides what Spacefast looks like. Load both.

## Use it

1. Start the prototype with design-prototyping-template.
2. Copy `files/kit.css` and `files/kit.js` into the prototype's `project/spacefast/`, and link them in its `index.html` (details in `reference.md`).
3. Read `reference.md` for every helper, the spacing rules and the Spacefast patterns to follow, then build the screens with `SF.*`.

## Keep it close to the product

The kit was taken from the Spacefast SSO prototype (Nov 2026), which followed `apps/my` (`packages/app-shell`) and the "VIP x Spacefast" Figma file. When a prototype needs something the kit doesn't have, build it from the real component's code or Figma frame, add it to the prototype, and if it's reusable, add it here too.

## Files

```
files/kit.css            tokens and component styles, scoped to the prototype's fake browser
files/kit.js             SF.* helpers
files/demo-project.js    a small project that uses every helper
reference.md             helpers, spacing rules, Spacefast patterns
```

Owner: Emily Maurer. Kept in Emily's repo for now; not part of the a8c-design plugin.

# Emily's Design Prototyping Template

A template for clickable design prototypes that your AI agent builds for you. You describe a flow; the agent builds it into this template; reviewers get one link where everything works like the real product, plus the tools to review it:

- **Prototype**: the product in a fake browser, with guided paths that walk reviewers through each story step by step, and switches that change the scenario (plan, role, empty team…).
- **Directory**: every state with a short ID ("2b") to use in comments. It's live: click through it and the list follows along.
- **Flow map**: each guided path drawn as the states it passes through.
- **Decisions**: the assumptions, the API changes the design asks for, and every open question from the screens.
- **Changes**: what changed in the mockups each round, by state ID, with a Copy button for Slack or a P2.
- **Notes** under every screen, links to every state and path, back/forward, dark mode and phone width.

It started as the Spacefast SSO prototype. The template itself is product-agnostic: each prototype brings its product's UI, from a product kit, the product's real components, or a neutral basic kit.

## Use it

1. **Give your agent the skill.** The skill is `skills/design-prototyping-template/`. For Spacefast prototypes, add `skills/spacefast-prototype-kit/` too.
   - Claude Code: copy the folders into `~/.claude/skills/` (or into a project's `.claude/skills/`).
   - Other agents: point them at each folder's `SKILL.md`.
2. **Ask your agent what the template can do** (for example, run the skill with no task). It gives a short overview, links the example and lists what to bring.
3. **Ask for a prototype**, for example: "Use the design prototyping template to prototype the invite flow from this brief, including the errors and the no-seats state."
4. **Review it** in your browser. The agent builds `dist/index.html` and can publish it to a Space for comments.

The agent copies `starter/` into a new folder for each prototype and only edits that copy's `project/` files.

## What's in here

```
skills/design-prototyping-template/
  SKILL.md                 instructions for the agent
  references/              the project format, conventions, bringing your own UI, publishing
  starter/                 copy this to start a prototype
    harness/               the review tool (not edited per project)
    project/               the example project (requiring SSO, from the Spacefast SSO prototype), with
                           its product UI in project/spacefast/: replace it with yours
    kits/basic/            neutral components for products with nothing to bring yet
    scripts/               build (one self-contained HTML file) and automated checks
skills/spacefast-prototype-kit/
  SKILL.md, reference.md   Spacefast's UI for prototypes: tokens, sign-in card, dashboard,
  files/                   Team settings window, warning notice, and SF.* helpers
```

The example is live at https://design-prototyping-template.space.fast/ (VIP Product Design team access). To build it yourself: `cd skills/design-prototyping-template/starter && node scripts/build.mjs`, then open `dist/index.html`.

## Adding a kit for another product

See `references/bring-your-own-ui.md` › "Making a kit for a product". A kit is its own small skill, like `spacefast-prototype-kit`, owned by people who prototype that product.

## Status

v1, Nov 2026. Lives in a personal repo for now; it'll move to Automattic's GitHub and the Agent Skills Directory once it's settled. Feedback and ideas welcome.

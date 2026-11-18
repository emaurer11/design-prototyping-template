# Emily's Design Prototyping Template

A template for clickable design prototypes that your AI agent builds for you. You describe a flow; the agent builds it into this template; reviewers get one link where everything works like the real product, plus the tools to review it:

- **Prototype**: the product in a fake browser, with guided paths that walk reviewers through each story step by step, and switches that change the scenario (plan, role, empty team…).
- **Directory**: every state with a short ID ("2b") to use in comments. It's live: click through it and the list follows along.
- **Flow map**: each guided path drawn as the states it passes through.
- **Decisions**: the assumptions, the API changes the design asks for, and every open question from the screens.
- **Notes** under every screen, links to every state and path, back/forward, dark mode and phone width.

It started as the Spacefast SSO prototype and was split into a reusable harness, an agent skill, a blank example and an optional Spacefast kit.

## Use it

1. **Give your agent the skill.** The skill is `skills/design-prototyping-template/`.
   - Claude Code: copy that folder into `~/.claude/skills/` (or into a project's `.claude/skills/`).
   - Other agents: point them at `skills/design-prototyping-template/SKILL.md`.
2. **Ask for a prototype**, for example: "Use the design prototyping template to prototype the invite flow from this brief, including the errors and the no-seats state."
3. **Review it** in your browser. The agent builds `dist/index.html` and can publish it to a Space for comments.

The agent copies `starter/` into a new folder for each prototype and only edits that copy's `project/` files.

## What's in here

```
skills/design-prototyping-template/
  SKILL.md                 instructions for the agent
  references/              the project format, conventions, the Spacefast kit, publishing
  starter/                 copy this to start a prototype
    harness/               the review tool (not edited per project)
    project/               the example project (requiring SSO, from the Spacefast SSO prototype): replace it with yours
    kits/spacefast/        Spacefast look and helpers
    kits/basic/            neutral components for other products
    scripts/               build (one self-contained HTML file) and automated checks
```

The example is live at https://design-prototyping-template.space.fast/ (VIP Product Design team access). To build it yourself: `cd skills/design-prototyping-template/starter && node scripts/build.mjs`, then open `dist/index.html`.

## Status

v1, Nov 2026. Lives in a personal repo for now; it'll move to Automattic's GitHub and the Agent Skills Directory once it's settled. Feedback and ideas welcome.

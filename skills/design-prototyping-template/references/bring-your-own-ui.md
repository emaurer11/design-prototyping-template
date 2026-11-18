# Bring your own UI

The template is product-agnostic. The harness (sidebar, fake browser, directory, notes) is the same for every prototype; what's inside the fake browser is the product's own UI, and the project brings it. There are three ways, in this order of preference:

## 1. A product kit, if one exists

Some products have a kit: their look rebuilt as plain CSS, sometimes with small helpers, made for prototyping. Kits are their own skills, owned by people who prototype that product. For example, **spacefast-prototype-kit** has Spacefast's tokens, sign-in card, dashboard and Team settings window.

- Check the skills you have and the Automattic Agent Skills Directory for a kit for the product (search "prototype kit" and the product name).
- Follow the kit's instructions. Kits put their files in the project, under `project/<product>/` (for example `project/spacefast/kit.css` and `kit.js`), and link them in `index.html`.
- Build screens with the kit's helpers or class names, and add what it's missing from the product's real components.

Kits are fast and need no setup, but they're copies: check them against the product when it matters, and say in the notes when something is approximated.

## 2. The product's real components

When the product's design system can run in a browser page (for example `@wordpress/components`), screens can render real components. Use a screen's `mount` instead of `render`:

```js
screens: {
  settings: {
    title: "Settings",
    url: () => `<b>example.com</b>/settings`,
    // el is an empty element inside the fake browser. Return a cleanup function.
    mount: (el, s, api) => {
      const root = ReactDOM.createRoot(el);
      root.render(React.createElement(SettingsScreen, { s, api }));
      return () => root.unmount();
    },
    notes: { … },
  },
},
```

- Load the libraries before `project/project.js` in `index.html`. For the single-file build, put their browser builds in `vendor/` and link them locally (the build inlines local files); a CDN link also works but needs a connection.
- Keep anything that matters for review in the harness state (`s.p`, `s.scn`) and change it with `api.update` and `api.go`, not only in component state. The harness redraws (and remounts) on every navigation and in-place update, so component state resets then; that's what makes state IDs, links and back/forward work.
- Components can navigate by calling `api.go(screen, p)`, `api.update(patch)` or `api.openState(id)` directly.
- Mock what the components fetch (data, the current user). Nothing in a prototype calls a real service.
- If the design system needs a bundler, bundle the screens into one browser script (`project/ui.bundle.js`) with the bundler of your choice and load that. Keep the source next to it.

Real components are exact and stay current, but take more setup, and new components the design proposes still have to be built by hand alongside them.

## 3. The basic kit

For products with neither, `kits/basic/kit.css` is a small neutral component set: buttons, fields, rows, cards, empty states, alerts and a toast. Link it in `index.html` and match the product's look in `project/project.css` as far as the prototype needs.

## Making a kit for a product

If you find yourself rebuilding the same product's look for a second prototype, make it a kit so the next designer starts further along:

1. Build `kit.css` from the product's real tokens and components (its codebase, design system package or Figma). Scope every rule under `.hx-viewport`, define colors as variables with dark values, and don't use the `hx-` prefix.
2. Add `kit.js` helpers only for layouts that repeat (a settings window, a dashboard shell).
3. Write a small `demo-project.js` that uses every part, and run the template's checks on it.
4. Write a `SKILL.md` that says what the kit covers, how to install it into a project, where it came from and who owns it. Model it on spacefast-prototype-kit.
5. Share it as its own skill, next to the template.

## Rules for any UI

- Everything inside the fake browser is scoped under `.hx-viewport`. The harness's classes start with `hx-`; never use or restyle them.
- Support light and dark: the page sets `data-theme="dark"` on the root or follows the system.
- Work at 390px wide without sideways scrolling.
- Use the harness's navigation (`data-go`, `data-state`, `data-act`, `data-form`, or `api` from components) so every state is reachable, linkable and covered by the check.

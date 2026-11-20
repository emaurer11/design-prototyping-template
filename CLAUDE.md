# Working on this repo

## Every change updates the example

Any change to the template (`skills/design-prototyping-template/`) or the Spacefast kit (`skills/spacefast-prototype-kit/`) also updates the live example at https://design-prototyping-template.space.fast/. A change isn't done until the example shows it.

1. If the kit changed, copy `skills/spacefast-prototype-kit/files/kit.css` and `kit.js` into `starter/project/spacefast/`.
2. In `skills/design-prototyping-template/starter/`, run `node scripts/build.mjs` and `node scripts/check.mjs`. Fix anything the check reports.
3. Publish `dist/` to the example's Space (VIP Product Design, team access):

   ```sh
   npx -y spacefast@latest publish dist --prebuilt --wait --space spc_ab68f5e60d2242398f8a5dcb3b1b139a
   ```

   This is standing approval to publish over the example Space. Ask before publishing to any other Space, and never change its access.
4. Say in your summary which example version went live.

## Reinstalling the skills

Copy a skill into `~/.claude/skills/` with rsync, leaving out the build output and the Spacefast CLI's local state. Publishing the example writes `starter/.spacefast/`, which links the starter to the example's Space; a prototype copied from an installed skill that has it would publish over the example.

```sh
rm -rf ~/.claude/skills/design-prototyping-template
rsync -a --exclude dist --exclude node_modules --exclude .spacefast --exclude .DS_Store skills/design-prototyping-template ~/.claude/skills/
```

Do the same for `skills/spacefast-prototype-kit` when the kit changed.

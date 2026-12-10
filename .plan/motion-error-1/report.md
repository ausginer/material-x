# #658 r0: the reduced-motion check's error names the module's path and the source names

Implemented on `vite-custom-element-assets/motion-error-1`, from `e73f5b60a`, on the coordinator's task for #658 r0. The finding's required property 1 applies `repo:RD-148` property 4.

## What changed

- `compileCSS` (`packages/vite-custom-element-assets/src/css/css.ts`) passes the module's whole path less `.ts`, not its base name, to `format` and `transform` as the file's name. The visitor's error starts with that path, such as `…/src/core/styles/elevation/elevation.css`.
- `transform` takes `renamedProperties`, the private-property list that a production build renames with, and gives it to the motion visitor. `compileCSS` passes the list it loaded, or nothing in a development build. When the visitor refuses a declaration, it maps each renamed custom property in the declaration's text back to its source name. It builds the inverse map only when it throws, so a sheet that compiles pays nothing.

The rename still runs before `transform`, as `RD-148` property 5's reason describes.

## Verification

- **Witness:** `tests/css.node.test.ts`, node rows that compile `a/main.css.ts` and `b/main.css.ts` through `compileCSS`, with and without `isProd`. `b` holds `:host { transition-property: --_level; }`, which `RD-148` property 4 refuses (#651). The rows mock `loadPropList` with `--_level` → `--mx-a`. With `src/css` at `e73f5b60a`, three rows fail, as the finding expects: the path in both builds, and the name with `isProd` ([reading](checks/rows-base.txt)). At the head, all six pass ([reading](checks/rows-head.txt)).
- **Real build:** with the rule appended to `elevation.styles.css`, material-x's `build-lib`, which passes `isProd: true`, fails with `/workspaces/worktrees/b/packages/material-x/src/core/styles/elevation/elevation.css: … in "transition-property: --_level"` ([reading](checks/build-elevation-rule-added.txt)).
- **Output unchanged:** material-x's `build-lib`, with the plugin built from `e73f5b60a` and then from the head, wrote 198 `.js` files that `diff -r` found identical.
- The package's `fmt`, `lint` and `typecheck` pass, and its 50 node rows pass. No browser row applies.

## Not read

- The dev server's overlay, which prints the same message.

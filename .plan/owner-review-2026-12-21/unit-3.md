# Unit 3: the lint plugin, implemented

**By the implementer, 2026-12-22, on `repo/oxlint-plugin-1`,** from unit 1's branch at `cd8ac593c`. It implements [`repo:RD-209`](../decisions/RD-209.md) properties 1, 3, 4 and 6 as the [plan](owner-review-plan.md#unit-3-the-lint-plugin) gives them, and every rule of property 2, off. The readings are in [`checks/unit-3.txt`](checks/unit-3.txt).

## What changed

- `packages/oxlint-plugin` holds the plugin `ydin`, one module for each rule in `src/rules/`. The root `.oxlintrc.json` loads it from its source.
- On, at `error`: `ydin/bind-overload` in every TypeScript file, and `ydin/no-added-nodes` in material-x's source without the stories and the token modules. ESLint's two entries are gone.
- Off, in `core`'s and `material-x`'s source without the stories: `ydin/host-first`, `ydin/no-use-this`, `ydin/no-alias` and `ydin/no-mutation-observer`. A unit turns one on by changing its word in both packages' `.oxlintrc.json`.
- The package's tests run the installed oxlint on each rule, and on the repository's own configurations for the scopes of the two rules that are on. They replace `shadow-tree-lint.node.test.ts`, whose row over material-x's sources is `just lint`.

## For the units that follow

- **A rule for some folders of a package is in that package's `.oxlintrc.json`.** oxlint matches an override's `files` from the directory of the configuration that it runs with, so the root's file can't name `packages/material-x/src`.
- **The three shapes of an alias are one rule,** `no-alias`, so a suppression names one rule. An array pattern counts as a destructured parameter.
- **Unit 7 has one more place:** `toolbar/styles/color/tokens.ts:57` destructures a parameter. The trial left the `styles` folders out, and RD-209 leaves out only the stories.

## ESLint's `no-restricted-syntax` is off

`eslint-config-vaadin` sets the rule against `for…in`, labels and `with`. RD-150's entry replaced that list for every TypeScript file, so removing the entry alone would have turned the list on again. The root `eslint.config.ts` turns the rule off, and the repository refuses what it refused before: oxlint's `no-labels` and `no-with` refuse labels and `with`, and `for…in` over an object is allowed ([`repo:RD-216`](../decisions/RD-216.md)).

## Verification

- The root `just lint`, `just typecheck` and `just fmt-check` exit 0.
- The package's 30 rows, and the `repo` project, pass. No browser ran, because the unit changes no source that a browser loads.
- The witness of the move and the mutations in the readings.

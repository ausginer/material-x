# A misuse in a part's module is placed in the file as written (#592): the report

**Implemented 2026-12-07 by the implementer, on `repo/part-error-place-1`,** for #592 r1, decisions at `42699a18c`, from `origin/main` at `42699a18c`. The repair is `ef0a56f86`. The rows for #608's feature proof, `reviewer-1`, and this report, `reviewer-2`, are in the commit that adds this file.

## What changed

In `packages/vite-traits-plugin/src/plugin.ts`, `place()` still counts the line and the column of a misuse in the module's lowered text. When the flattener read the module with its `@attribute` accessors lowered, `place()` then maps both back to the file. It uses the decoded hires map of the lowering's own edits, and takes the last segment of the line that starts at or before the column.

- `lowering()` returns those edits, and `lowered()` returns their text, as before.
- A misuse is never inside an edit, because the lowering overwrites only `@attribute` accessors and removes only `attribute`'s import.

## Rows

In `packages/vite-traits-plugin/tests/parts.node.test.ts`, _"in a build, a misuse in a part's module"_ has three new rolldown rows. Each one expects the message to name the place of `$again]` in `a.ts` as written.

- **The witness of #592:** a trait with two `@attribute` accessors above the misuse. At the base, the message names line 20 for line 15.
- **The misuse on a line with edits** (`reviewer-1`):
  - after a one-line trait whose accessors the lowering overwrites;
  - on the line of the import that loses `attribute`.

## Mutations

[`probes/mutations.py`](probes/mutations.py) ([transcript](checks/mutations.txt)) runs the plugin's whole suite under the feature proof's three mutations of `place()`. Unmutated, 314 of 314 rows pass.

| Mutation | Rows that fail |
| --- | --- |
| m1: no mapping, as at the base | 3: the witness and both same-line rows |
| m2: the line is mapped and the column isn't | 2: both same-line rows |
| m3: the line's first segment | 1: the row on the import's line |

## Checks

- Format, lint and typecheck of the plugin pass.
- The plugin's 314 rows pass, and the plugin and material-x build.

## CI

- **`verify` on the repair, run 47809630434 on `ef0a56f86`: failure.** The only failing row is `split-button.visual` in the `chromium` job, which is #552, open, and outside this unit. The plugin's node rows passed.
- **`verify` on the feature proof's records, run 47813966976 on `d543f0e97`:** in progress when this commit was made.
- **`verify` on the commit that adds this report:** pending, because it runs on the push.

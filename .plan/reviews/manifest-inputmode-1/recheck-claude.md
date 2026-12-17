# #821, the text fields' `inputmode` in the manifest (#747): recheck

**Files read at `55ba8c1cc`**, the head of `material-x/manifest-inputmode-1` and of #821, in slot e. Written by the reviewer on 2026-12-17, on the coordinator's task. **Change reviewed:** `62410d65e..55ba8c1cc`, which is the architect's records (`03b7be6ab`), a merge of `main` at `f5e56f7be` (`92b2ed886`), and the site's entry with its row (`55ba8c1cc`).

**Governing record:** #747, revision 4. Its body names no decision. This recheck follows the [feature proof](feature-proof-claude.md) at `571289a00`.

**Verdict: accepted at `55ba8c1cc`, with no findings.** Property 3 holds with its witness, the acceptance of properties 1 and 2 stands for this head, and `verify` passes on it.

## Property 3

| What it requires | State | Evidence |
| --- | --- | --- |
| The built page has no control for `inputmode` and no _Variants_ section | holds | In Chromium, Firefox and WebKit the page's controls are _Outlined_, _Disabled_, _Error_ and _Readonly_, its tabs are _Playground_, _Tokens_ and _Accessibility_, and it has no variant |
| The entry names `inputmode` in `omitted` | holds | `packages/site/src/components/content/text-fields.ts`, line 15 |
| The witness reads the page's sections and tabs, and fails at `571289a00` | holds | With `inputmode` taken out of `omitted`, as the entry was at `571289a00`, the row fails in each engine, because the page has `variants` |

The whole site built at the head is byte for byte the site built with `main`'s three files, so the change leaves nothing new on any page.

The [readings](checks/recheck-readings.txt) hold the runs.

## The other points

- **Properties 1 and 2 stand.** `packages/material-x` is the same at `571289a00` and at the head. The manifest built at the head lists one `inputmode` on each field with the required type and description, and none of its 178 attributes is without a name. `manifest-exports.node.test.ts` passes in `verify`.
- **The merge keeps both sides.** Its tree is the one that Git's automatic merge gives, and no file is changed on both sides. The merge brings the list of files that `@ydinjs/core` publishes, the two rows of `picker.node.test.ts` (#814), and those units' records.
- **The pull request's description is true at the head.** It names the three properties' rows, why `inputmode` is left out, and the page's sections. It says `Closes #747`.
- **The proof's findings are settled.** `reviewer-1` is property 3. `reviewer-2` is #824, which is open.

## `verify` on the head

Run [50029471392](https://github.com/ausginer/material-x/actions/runs/50029471392) passes. The site's `components.node.test.ts`, with its 110 rows, and the text fields' files pass in its `chromium`, `firefox` and `webkit` jobs. The row of #814 that failed the run on `571289a00` passes in the three.

## Scope

- **Mutation repeated in the three engines:** the entry without `inputmode`. None is read from the implementer's record.
- **Ran in slot e:** the site's `components.node.test.ts` unmutated in Chromium, 110 of 110; the mutation; the proof's probe in the three engines; and a build of the site with `main`'s three files. Another session's runs loaded the machine at the same time. The sources are restored, and the slot's package and site were built again at the head.
- **Not run again:** the mutations of properties 1 and 2, whose source and rows haven't changed since the proof.
- **Baselines:** the branch changes no visual test and no baseline. None is owed, and the `baselines` pass wasn't launched.
- **Not covered:** the width of the playground's field (#824), and the two commits that reached `main` after `f5e56f7be`.

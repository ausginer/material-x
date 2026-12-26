# A lint rule for the elements that a component imports

The plan of [#1172](https://github.com/ausginer/material-x/issues/1172), part 2. Written 2026-12-26 by the architect, from `main` at `7943425f5`. The decision is [`repo:RD-261`](../decisions/RD-261.md), and its properties are the contract.

**Part 1 isn't in this plan.** The three unused imports, `icon-button.ts` and `icon.ts` in `text-field.ts` and `option.ts` in `select.ts`, go with #1142.

## The request's readings, on `main`

| Reading | Result at `7943425f5` |
| --- | --- |
| The tag follows from the file's name | True for all 58 elements. The rule doesn't rely on it (property 4) |
| A rule of oxlint can read the template with its includes | True, in a trial with the installed 1.93.0 |
| No suppression is needed | True. The only reports are the three imports of part 1, and none is left on #1142's branch at `d0e348d57` |

The same three imports, or some of them, are all that the trial reports in the worktrees of the carousel, the FAB menu, the side sheets, the date and time pickers and the scroll field. The [trial rule](probes/trial.ts.txt) is evidence and not a model. Its [readings](checks/readings.txt) are beside it.

## The work

In `packages/oxlint-plugin`:

- the rule, in a file of its own in `src/rules/`, and its line in `src/index.ts`;
- its rows. `tests/support/lint.ts` writes one file for a run today, and these rows need the files beside it too.

In `packages/material-x/.oxlintrc.json`: the rule at `error`, in the override that has the other rules for the source without the stories.

**The approach:** the rule starts from the file's own import declarations. It reads each template that the file imports, with its includes, and the modules that the file imports by a relative path, and compares the tags. It needs no index of the package and no list of names. The include's form is `repo:RD-208`'s. The plugin runs from source with no build before it, so the rule can't import the build of `@ydinjs/vite-custom-element-assets`.

**A fault in reading needs no code of its own.** When a rule throws, oxlint reports an error with the linted file's name and exits with 1. That covers a missing file and an include that includes itself.

## Rows

In `rules.node.test.ts`, each run by the installed oxlint:

| Row | Property | Expected |
| --- | --- | --- |
| 1. A side-effect import of an element that the template doesn't use | 2, 3 | A report at the import |
| 2. The same import in a file without a template | 2 | A report at the import |
| 3. A tag whose module the file doesn't import | 1, 3 | A report at the template's import |
| 4. Two such tags in one template | 3 | Two reports |
| 5. A tag that only an include of an include has, with its import | 1 | No report. Without the import, a report |
| 6. A tag whose module is imported with `import type` alone, and one whose module only another imported module imports | 1 | A report for each |
| 7. An import that takes a name from the element's module | 1, 2 | No report, with the tag in the template and without it |
| 8. A side-effect import of a module that defines no element | 4 | No report |
| 9. An element whose file has another name than its tag, with a `define` call over several lines | 4 | No report when the template uses the tag, and a report when it doesn't |
| 10. A tag that is only in a comment, with its import | 5 | A report at the import |
| 11. An include that doesn't exist | 6 | The run fails |

In `configuration.node.test.ts`:

| Row | Property | Expected |
| --- | --- | --- |
| 12. material-x's configuration, on a file in `src/`, a story and a test | 7 | A report in the first alone |

## Witnesses

Each is made by hand, recorded in the handoff and not committed:

1. `just lint` in `packages/material-x` passes on the finished branch, with no suppression of the rule.
2. With `import '../icon/icon.ts'` deleted from `checkbox/checkbox.ts`, it fails and names `mx-icon`.
3. With `import '../button/icon-button.ts'` put back in `text-field/text-field.ts`, it fails and names `mx-icon-button`.

## The order of the merges

- **#1142 merges first.** The rule is on from the pull request that adds it (`repo:RD-209` property 5), so its branch has `main` with #1142 in it.
- **It can share the pull request of #1151 and #1152.** Nothing in the code speaks against it: they change no common file, that pull request has a full run anyway because it changes `.github/`, and the rule changes nothing that is drawn. The owner's wish for no run of its own is the reason to depart from [one pull request per unit](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit).
- **The rule stays in commits of its own,** after this branch is merged into that unit's. If #1142 isn't on `main` when #1151 and #1152 are ready, they don't wait, and the rule goes with the next change of the tooling.
- **An unused or missing import that reaches `main` before the rule** is repaired in the rule's pull request.

## A text for a documentation unit

It goes to `CONTRIBUTING.md`, _Shadow tree structure_, after the item on `#include`, in a pull request of its own that merges after the rule. That section's change record gets its row then.

> - **A file that imports a template also imports each `mx-` element that the template uses, and imports no other element for its side effect.** The tags of the included parts count. `ydin/element-imports` reports both. Record: `repo:RD-261`.

## Not read

- The rule in an editor.
- The sizes, which are the Explainer's readings. Nothing was built for this plan.
- Whether a page, a story or a test gets `mx-icon` or `mx-icon-button` only through the text field. That is part 1's check.

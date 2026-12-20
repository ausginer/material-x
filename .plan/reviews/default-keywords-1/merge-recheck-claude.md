# Every other component's default has a keyword — recheck of the merge with main

**Files were read at:** `c4967830a` (`material-x/default-keywords-1`, slot `i`, clean, equal to `origin`), the head of #889. It merges `origin/main` at `fcb150092` (parent 2) into `f5d2060f5` (parent 1). Their merge base is `20120038e`. This recheck comes after my [limited recheck](recheck-claude.md) at `3aff2869f`. **Requested by** the coordinator.

**Governing records:** the plan's _The merge with `main` at `fcb150092`_ (`.plan/default-keywords-1/default-keywords-plan.md`), and the note's line on the merge.

**Lens:** a recheck of the merge. I changed nothing in the tree.

**Verdict: the merge is accepted. `verify` run `50630269381` passes on `c4967830a`, in every job.** The resolution keeps both sides' intent. #872's site rows and #881's and #853's rows pass on the merged tree.

## The resolution

- **Every file that only one side changes merges exactly.** Under `packages/`, each file that only the branch changes has the same patch from parent 2 to the merge as from the base to parent 1. Each file that only `main` changes has the same patch from parent 1 to the merge as from the base to parent 2. I compared them file by file with `git patch-id --stable`. Only the three files that both sides change differ, as expected.
- **`floating-action-button.ts`, the one conflict.** `main`'s #885 changes one line, `tokenSets` from `['md.comp.fab.small']` to `['md.comp.fab']`, and the merge has it. The branch replaces `absences: { color: 'Tertiary' }` with `defaults: { size: 'regular', color: 'tertiary', extended: 'none' }`, and the merge has that too, with no `absences`. `omitted: ['extended']` is unchanged. This is what the plan's merge section asks for.
- **`extended-fab.ts`** has the branch's `defaults` and no `absences`, `alwaysPresent: ['extended']`, and `main`'s `rows` with _Directions_ (_Right_, _Left_, _Down_) from #878.
- **`content.ts`** has the branch's JSDoc of `alwaysPresent`, and `main`'s `rows` field and `VariantRow` type.
- In the built pages of the merged tree, the FAB page shows the token set `md.comp.fab` and offers _Regular_ (absent), _Medium_, _Large_ and _Tertiary_ (absent), _Primary_, _Secondary_. The extended FAB page offers the same, offers `extended` as _Open_ and _Closed_, and has the _Directions_ row.

## Rows

- **Locally, Chromium:** the site's rows on a fresh build of the merged tree: 19 files, 677 passed. They include #848's describe and #872's control rows, #881's row _"should show the regular FAB's token set on the FAB page …"_, and #853's describe _"the extended FAB opens to the right, to the left and down"_. `tests/default-keywords.browser.test.ts`: 26 passed.
- **From CI,** run `50630269381` on `c4967830a`: conclusion success. `tests/rows/components.node.test.ts` passes in `rows/site` (144), `rows/site/firefox` and `rows/site/webkit` (144, 2 skipped). The skipped rows are #853's `it.runIf` rows for an input that runs in one engine only. `tests/default-keywords.browser.test.ts` (26) and `select.browser.test.ts`, to which #829 adds rows, pass in all three engines. Totals: `chromium` 390 files passed, `firefox` 277 passed and 3 skipped, `webkit` 276 passed and 4 skipped.

## Not covered

The material-x changes from `main` (#829) beyond the rows above, which `main` accepted. Typecheck, format and lint, which I read from CI's `static` job, which passes.

## Findings

None.

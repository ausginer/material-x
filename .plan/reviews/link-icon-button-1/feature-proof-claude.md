# PR #546: feature proof of `mx-link-icon-button` and `mx-link-fab` (`repo:RD-122`, `repo:RD-124`, #534, W7), without LF-4

**Files read at:** `e4b47b883`, the head of PR #546 (`material-x/link-icon-button-1`), checked out in worktree f. The branch's base is `9a0357551`. `origin/main` is now at `863c09c7b`, which the branch hasn't merged. The branch didn't change during the review.

**Subject:**

- [`repo:RD-122`](../../decisions/RD-122.md) and [`repo:RD-124`](../../decisions/RD-124.md);
- [the plan](../../link-icon-button-1/link-forms-plan.md), rows LF-1 to LF-5, with its [rulings of 2026-12-05](../../link-icon-button-1/link-forms-plan.md#rulings-on-the-implementations-two-stops-2026-12-05);
- [the implementer's report](../../link-icon-button-1/link-forms-report.md), with its stops and [the rulings' pass](../../link-icon-button-1/link-forms-report.md#the-rulings-pass-2026-12-05);
- the change from `9a0357551` to `e4b47b883`: 39 files.

**Not in scope:** LF-4 and the rail's `fab` selector, which wait for #525, as the task says. `accessibility.md`'s line on the disabled link's role, which the implementer names as open, belongs to the documentation unit in the plan's _Owed after the merge_.

The browsers are Playwright's Chromium, Firefox and WebKit, headless, on Linux.

**Verdict: findings.** The two elements meet RD-122 (LF-1 to LF-3 and LF-5) and RD-124 in the three engines, and every mutation that removes a required property's mechanism fails its rows in each engine. `verify` fails on the head for two reasons that this unit's own files cause:

- reviewer-1 (B): four LF-2 rows of the open extended link FAB fail in Firefox, in CI and locally. The link FAB draws `mx-fab`'s width. The row compares a value that, in Firefox, depends on where the element is on the page.
- reviewer-2 (B): CI's `docs` job fails. `link-icon-button.mdx` and `link-fab.mdx` each declare `<Meta>` twice, with a stray `# Link Button` heading between the two declarations.
- reviewer-3 (C): the implementer's report miscounts the parity rows, and its rulings' pass doesn't give the head or `verify`'s state.

## `verify`

Run [47537563012](https://github.com/ausginer/material-x/actions/runs/47537563012) on `e4b47b883`. Every job that a full run needs ran.

- passed: `scope`, `static`, `system-deps` (3), `chromium`, `webkit` and `measurements`;
- skipped: `records` and `deploy`;
- **`docs` failed:** Storybook's indexer stopped with _"Unable to index files: ./src/button/link-icon-button.mdx: Meta can only be declared once; ./src/fab/link-fab.mdx: Meta can only be declared once"_ (reviewer-2). The coordinator's task doesn't mention this failure.
- **`firefox` failed:** 1 file of 187 failed, `tests/fab/link-fab.spec.browser.test.ts`, with 4 rows (reviewer-1). Every other file passed.
- **`verify` failed.** Nothing is accepted until a run on a later head passes.

**The affected files in CI's `firefox` and `webkit` jobs:** in each engine, these files passed: core's `traits/linkable.browser.test.ts`; and material-x's `link-icon-button.browser`, `link-icon-button.spec.browser`, `link-fab.browser`, `fab.spec.browser`, `button.browser`, `button-group-disabled.browser`, `list-roles.browser`, `aria-own-value.browser`, `focus-forwarding.browser`, `press-target.browser` and `core/press-target.spec.browser`. `link-fab.spec.browser` passed in WebKit and failed reviewer-1's 4 rows in Firefox. `axe.browser.test.ts` runs in Chromium only, by its own `runIf`. The rows that read Chromium's accessibility tree are skipped in the other two engines by their stated condition.

## Baselines

No baselines proposal exists for this branch, and none is expected: the unit has no visual row, and CI's `chromium` job, which runs the visual rows, passed on the head. So no `baselines` pass was launched.

## Readings

1. **The affected files, unmutated, in Chromium** ([transcript](checks/unmutated.txt)): the test files that the unit adds or changes, and the files that test `linkable.ts`, `fab.ts` and the elements that use them, 30 files. 2273 rows passed and 2 were skipped.

2. **Firefox's failure, reproduced in its file:** `link-fab.spec.browser.test.ts` fails the same 4 rows as in CI, with the same values ([transcript](checks/unmutated.txt)). The analysis is in reviewer-1.

3. **Mutations, repeated in the three engines.** [`mutate.mjs`](probes/mutate.mjs) applies one mutation and [`run.sh`](probes/run.sh) runs its files in one engine at a time, then restores the tree with `git checkout` ([transcript](checks/mutations.txt)). In Firefox, `link-fab.spec.browser.test.ts` fails reviewer-1's 4 rows without a mutation as well, and the counts below include them where they apply.

   | Mutation | Property | Chromium | Firefox | WebKit |
   | --- | --- | --- | --- | --- |
   | M1: the icon sheet left out of the link icon button | LF-2 | 60 of 60 parity rows | the same 60 | the same 60 |
   | M2: the size sheet left out of the link icon button | LF-2 | **none** | **none** | **none** |
   | M3: the link FAB's `cursor` rule left out | LF-2 | 23 of 33 | 27: the same 23 and reviewer-1's 4 | the same 23 |
   | M4: `text-decoration: underline` on both anchors | LF-2 | 93 of 93 | the same 93 | the same 93 |
   | M5: the press target left out of the link icon button's template | LF-2 | 106: the 60 parity rows and 46 press-target rows | the same 106 | the same 106 |
   | M6 (this review's): `useLinkable` left out of the link FAB | LF-1 | 8, among them the 2 rows of Chromium's tree | 6. The tree rows are skipped | the same as Firefox |
   | M7 (this review's): `useDownloadable` left out | LF-1 | 2: the `download` rows | the same 2 | the same 2 |
   | M8 (this review's): the link icon button's shadow root doesn't delegate focus | LF-1 | **none** | **none** | **none** |
   | M9 (this review's): no `role="link"` while disabled | LF-3, RD-124 p1 | 3: core's role row, the link icon button's role row and the list-roles row. In `axe.browser.test.ts`, 1: the disabled link icon button with `aria-prohibited-attr` ([transcript](checks/axe-M9.txt)) | the same 3 | the same 3 |
   | M10 (this review's): the disabled anchor's `click` neither prevented nor stopped | LF-3 | 11 | the same 11 | the same 11 |
   | M11 (this review's): the disabled anchor keeps `href` | LF-3 | 20 | the same 20 | the same 20 |
   | M12 (this review's): a `click` listener on the anchor while enabled, as at `81f8bdc38` | RD-124 p2 | 3: the _"should not be a link without href"_ rows of the link icon button, `mx-link-button` and `mx-list-link-item` | not run. The tree rows exist in Chromium only | not run |
   | M13 (this review's): the role kept after re-enable | LF-3, RD-124 p1 | 2: core's and the link icon button's re-enable rows | the same 2 | the same 2 |
   | M14 (this review's): `tabIndex` not set to `-1` while disabled | LF-3 | 21 | the same 21 | the same 21 |

   **Mutation results don't differ between engines.** The only differences are the tree rows, which are skipped outside Chromium by their stated condition, and reviewer-1's rows.

   **Read from the implementer's Chromium record:** the witness of the rulings' pass, `linkable.ts` at `81f8bdc38`, with seven rows failing. M9, M12 and M13 together cover its mechanisms, in the engines that show them.

4. **M2, the size sheet, is equivalent.** The implementer's reason is that the icon sheet sets each property that the size sheet sets, except the label's. [A probe](probes/icon-button-size-sheet.spec.browser.test.ts.txt) read `mx-icon-button`'s LF-2 values at rest for 150 combinations of `size`, `color`, `width` and `shape`, with and without the size sheet. The two readings are byte-identical ([reading](checks/size-sheet.txt)). Without the sheet, the button form draws the same, so no row of the link form can fail. The plan's witness can't be made, and this isn't a blind spot of the instrument.

5. **M8, `delegatesFocus`, survives in each engine.** `useFocusForwarding` gives `focus()` and Tab what LF-1 asks for, so no LF-1 row depends on the shadow root's `delegatesFocus`. RD-122 property 2 names that flag. The behavior that LF-1 requires holds, and `mx-link-button` and `mx-icon-button` share it through `useButtonCore`. This isn't a finding.

6. **`target=""` after the host's `target` is removed.** `Linkable` writes `target=""` rather than removing the attribute. The report says that the empty value names no browsing context. A [probe](probes/base-target.browser.test.ts.txt) put a `<base target>` that names an iframe on the page, then removed the host's `target` and pressed Enter on the link. The plain `<a>`, `mx-link-fab` and `mx-link-button` each navigated the iframe, in each engine ([reading](checks/base-target.txt)). So the engines treat the empty value as no `target`, and LF-1's _"removed"_ holds in what the user sees. This isn't a finding.

7. **The rest of the source, read against the decisions:**
   - `useDisableableLinkable` listens for `click` only while disabled, through an `AbortController`. Its role, `aria-disabled`, `tabIndex` and `href` writes are those of RD-124 property 1. `Linkable` is unchanged, as the rulings say.
   - `Downloadable` is composed by `mx-link-icon-button` only (RD-122 property 10).
   - `useFABCore` is `mx-fab`'s former constructor, in the same order. `mx-fab` adds `useDisableable` and `mx-link-fab` adds `useLinkable`. `fab/fab` grows by 10 bytes (LF-5). `fab.spec.browser.test.ts` and every other `mx-fab` row pass unedited.
   - `button-group-disabled.browser.test.ts` now runs its `mx-link-button` rows for both link elements. The names and assertions are unchanged.
   - `traits-baseline.json` gains the two elements and loses no line.

## Findings

### reviewer-1 (B): LF-2's open extended link FAB rows fail in Firefox, because the compared width depends on the element's position

- **Finding:** `link-fab.spec.browser.test.ts`'s rows _"should draw mx-fab's values with { extended: 'open' }"_ at rest, hovered and focused, and with `{ size: 'medium', extended: 'open' }` at rest, fail in Firefox, in CI's run 47537563012 and locally. Each row fails on `width`, for example 133.40000915527344 against `mx-fab`'s 133.39999389648438.
- **Current behavior:** `readDrawing` in `tests/link-form-parity.ts` reads the `.host`'s `getBoundingClientRect().width`. `readBothForms` puts the button form and the link form side by side, so the two forms are at different horizontal positions.
- **Evidence** ([probe](probes/fab-width-by-position.spec.browser.test.ts.txt), [reading](checks/fab-width-by-position.txt)): two open extended FABs in the same fixture, at `left` 56 and 253.4:

  | Pair                         | First width        | Second width       |
  | ---------------------------- | ------------------ | ------------------ |
  | `mx-fab`, `mx-link-fab`      | 133.39999389648438 | 133.40000915527344 |
  | `mx-link-fab`, `mx-fab`      | 133.39999389648438 | 133.40000915527344 |
  | `mx-fab`, `mx-fab`           | 133.39999389648438 | 133.40000915527344 |
  | `mx-link-fab`, `mx-link-fab` | 133.39999389648438 | 133.40000915527344 |

  In each pair, the computed `width` is `101.4px` for both elements and `offsetWidth` is 133. In Chromium and WebKit, the two widths are equal in each pair. So in Firefox, the second position gives the larger value, whichever form is there. The link FAB draws `mx-fab`'s width, and the difference comes from the instrument.

- **Why it is a problem:** the rows fail on a correct implementation, and they keep `verify` red. The LF-2 instrument isn't sound in Firefox for widths that aren't whole pixels.
- **Required property:** LF-2's rows compare the two forms on values that don't depend on the element's position on the page, and pass in each engine when the link form draws its button form's values. They still fail under M1, M3, M4 and M5.

### reviewer-2 (B): the two documentation pages declare `<Meta>` twice, and CI's `docs` job fails

- **Finding:** `packages/material-x/src/button/link-icon-button.mdx` (lines 26 to 30) and `packages/material-x/src/fab/link-fab.mdx` (lines 25 to 29) each contain `<Meta of={Stories} />`, then `# Link Button`, then `<Meta of={Stories} />` again, before their own `# Link Icon Button` or `# Link FAB` heading. `link-button.mdx` has the same opening once.
- **Evidence:** CI's `docs` job on `e4b47b883`: _"Unable to index files: - ./src/button/link-icon-button.mdx: Meta can only be declared once - ./src/fab/link-fab.mdx: Meta can only be declared once"_, then _"Storybook exited with an error"_ and `docs-build` failed. Because `docs` failed, `deploy` was skipped.
- **Why it is a problem:** the documentation site isn't built while the pages are in this state, and `verify` fails. If Storybook indexed them, each page would open with a second H1, _"Link Button"_, which names a different element.
- **Required property:** each page declares its meta once and has one H1 that names its element (the plan's Work, item 2). `docs-build` passes.

### reviewer-3 (C): the implementer's report miscounts the parity rows and doesn't give its head or `verify`'s state

- **Finding:**
  - _Rows_ says _"The link icon button: 93 rows"_. `link-icon-button.spec.browser.test.ts` has 60 rows, and the two parity files have 93 together. The parity files haven't changed since `81f8bdc38`. The witness table's counts don't match them: _55_ for the icon sheet and for the press target, where M1 and M5 fail all 60 parity rows here, and _"all 88 rows then present"_, where M4 fails 93.
  - _The rulings' pass_ gives its verification in Chromium, but not its head or `verify`'s state there. The first pass's _Engines_ says that `verify` hasn't run. Run 47537563012 on `e4b47b883` has failed since then.
- **Why it is a problem:** [handoff.md](../../../.agents/docs/handoff.md#record-the-handoff) requires a unit with a pull request to give its head and `verify`'s state. A reader of the record can't tell that `verify` is red, or which rows the counts refer to.
- **Required property:** the report's counts match the files at its head, and its latest pass gives the head and `verify`'s state there.

## Not read

- Firefox's and WebKit's accessibility trees and screen readers. RD-124's reading ([transcript](../../link-icon-button-1/checks/disabled-anchor.txt)) covers the role on plain anchors in the three engines, and this review didn't repeat it on the elements.
- axe outside Chromium. The repository's axe file runs in Chromium only.
- Forced colors (`RF-133`), touch, Safari and a real download.
- Size: `measurements` passed, and the report's Brotli figures were not measured again.

## Next

The implementer repairs reviewer-1 to reviewer-3 on this branch. A recheck reads them, and the gate waits for a passing `verify` on that head. LF-4 waits for #525.

## Recheck at `ee529b57a`

**Files read at `ee529b57a`**, the head of `material-x/link-icon-button-1`, pulled into slot f with a clean tree. Subject: reviewer-1 to reviewer-3, as the plan's _Rulings on the feature proof, 2026-12-05_ state their required properties, and LF-4 with its witness from the plan's _Tests_. Written by the reviewer on 2026-12-05.

**Result: reviewer-1, reviewer-2 and LF-4 are resolved. reviewer-3 is resolved for the counts and open for the head: the report's latest pass doesn't give `ee529b57a` or `verify`'s state there. I don't accept until it does.**

### `verify`

Run [47562419827](https://github.com/ausginer/material-x/actions/runs/47562419827) on `ee529b57a`: **success**, with `chromium`, `firefox`, `webkit`, `docs`, `static` and `measurements` passing. The run before it, 47549065089 on `3e08e0397`, failed in the three engines. `ee529b57a` regenerates `traits-baseline.json`. Only `mx-link-fab`'s and `mx-link-icon-button`'s entries change, where `main` split `NavigationLike` into `NavigationBarLike` and `NavigationRailLike`.

### Readings

All in [`checks/recheck.txt`](checks/recheck.txt), from [`probes/recheck.sh`](probes/recheck.sh), one engine at a time.

1. **Chromium, unmutated, the affected files:** 22 material-x files, 1177 passed and 2 skipped; core's `linkable`, 13 passed.
2. **The feature proof's mutations, and LF-4's witness, in the three engines.** Unmutated, the parity, press-target and rail spec files give 593 passed and 2 skipped in each engine.

   | Mutation | Chromium | Firefox | WebKit |
   | --- | --: | --: | --: |
   | M1: the icon sheet left out of the link icon button | 60 of 60 | 60 | 60 |
   | M3: the link FAB's `cursor` rule left out | 23 of 33 | 23 | 23 |
   | M4: `text-decoration: underline` on both anchors | 93 of 93 | 93 | 93 |
   | M5: the press target left out | 106 | 106 | 106 |
   | LF-4: the rail's `::slotted(mx-fab)` of #525 | 1: _should rest mx-link-fab at level 0_ | 1 | 1 |

   Under M3, Firefox now fails the same 23 rows as Chromium. The four extra rows that reviewer-1 found there are gone.

3. **The feature proof's position probe, again in the three engines.** In Firefox, both forms are 133.39999389648438 px wide at left 56 and 133.40000915527344 px at left 253.4, whichever form is placed there. Chromium and WebKit give 133.390625 at both positions.

### reviewer-1: resolved

`readBothForms` renders the button form and then the link form, each alone in one fixture with the same attributes, and each row compares them exactly. In Firefox both forms measure the same at one position (reading 3). The two parity files pass in the three engines, and M1, M3, M4 and M5 fail them in each (reading 2).

### reviewer-2: resolved

`link-icon-button.mdx` and `link-fab.mdx` each declare `<Meta>` once and have one H1, _Link Icon Button_ and _Link FAB_. CI's `docs` job passes on `ee529b57a`.

### reviewer-3: resolved for the counts, open for the head

- **Resolved:** _Rows_ and _Witnesses_ give each parity file's own count, 60 rows in `link-icon-button.spec.browser.test.ts` and 33 in `link-fab.spec.browser.test.ts`, which match the files and reading 2.
- **Open:** the required property also says that the report's latest pass gives the report's head and `verify`'s state there. _The feature proof's repairs_ gives `55c1db3e7` and says that `verify` hadn't run, and its _Still open_ lists `verify` and the `docs` job. The head is `ee529b57a`, whose regenerated `traits-baseline.json` the report doesn't name, and `verify` 47562419827 passed there. The run on `3e08e0397` that the regeneration repaired isn't recorded either.
- **Required property:** unchanged: the report's latest pass gives its head and `verify`'s state there.

### LF-4: resolved

The rail's sheet sets the level on `::slotted([slot='fab'])`. With #525's `::slotted(mx-fab)`, _should rest mx-link-fab at level 0_ fails in each engine (reading 2), and the rail's other link FAB rows pass. The placement rows pass with either selector, because the level doesn't move the box, as the report says.

### Scope

**Covered:** the repairs' diff, the parity reader, the two pages' headings, the report's counts and passes, the rail's selector and rows, `traits-baseline.json`'s change, and CI's run on the head.

**Not covered:** Safari, and the rail's visual rows, which CI ran.

## Recheck at `75fd4f123`

**Files read at `75fd4f123`**, the head of `material-x/link-icon-button-1` and of #546, pulled into slot f with a clean tree. Subject: reviewer-3's open part, the report's head and `verify`'s state there. Written by the reviewer on 2026-12-05.

**Result: reviewer-3 is resolved. With reviewer-1, reviewer-2 and LF-4 resolved at `ee529b57a`, no finding is open, and I accept #546 at `75fd4f123`.**

### What changed since `ee529b57a`

`git diff --stat ee529b57a 75fd4f123` lists four files, all under `.plan/`: this review's recheck, its probe and transcript, and the report. No source, test or snapshot changes, so the recheck's readings at `ee529b57a`, in the three engines, hold for this head. No engine was run again.

### reviewer-3: resolved

- _The feature proof's repairs_ gives `55c1db3e7` for the code and rows, `ee529b57a` for the traits baseline's regeneration, and `ee529b57a` as the head, and says that `verify` passed there. Its anchor, `#the-traits-baseline-and-verify`, matches the new subsection's heading.
- _The traits baseline, and `verify`_ gives run 47549065089 on `3e08e0397`, which failed. `gh run view` reads that run as failing `chromium`, `firefox` and `webkit`, each on one row, _should keep the runtime shape of every element_ in `tests/traits-baseline.browser.test.ts`. Its `docs` job passed.
- The subsection says that `ee529b57a` changes only the `mx-link-fab` and `mx-link-icon-button` entries. Compared entry by entry with `3e08e0397`, only those two entries differ, each in `instanceOf`, where `NavigationLike` becomes `NavigationBarLike` and `NavigationRailLike`. No entry still names `NavigationLike`.
- The subsection says that run 47562419827 on `ee529b57a` passed. `gh run view` reads success on `ee529b57a`, with `chromium`, `firefox`, `webkit` and `docs` passing.
- The witnesses' `reviewer-2` row reads success for `docs` in that run, and _Still open_ no longer lists `verify` or `docs`. It lists only `RD-123` property 11 (#557), which isn't this unit's.
- The subsection says that the commits after `ee529b57a` change records only. They do: `557655fa6` and `75fd4f123`.

### `verify` on the head

No `verify` run exists for `75fd4f123`, or for `557655fa6`, when this is written: `gh api` lists no workflow run and no check run for either commit. Both carry `[noci]`, and every change since `ee529b57a`, the last fully verified commit, is a record, so a run on this head is the reduced one, with `records` only. This review's commit follows `75fd4f123` and changes only this record.

### Scope

**Covered:** the diff from `ee529b57a` to `75fd4f123`, the report's changed passages and anchor, CI's runs 47549065089 and 47562419827, and `traits-baseline.json`'s entries at `3e08e0397` and `ee529b57a`.

**Not covered:** the readings of the recheck at `ee529b57a`, which weren't repeated, because no source changed. Safari.

## Merge of `main` at `9544ac54f`

**Files read at `9544ac54f`**, the head of `material-x/link-icon-button-1` and of #546, pulled into slot f with a clean tree. `9544ac54f` merges `origin/main` at `5ba74dbf4` into `5d39090a5`, which follows the acceptance at `75fd4f123` with a record-only commit. Subject: whether the merge changes what was accepted. Written by the reviewer on 2026-12-05.

**Result: the merge adds only the branch's change to `main`, and the two conflicts are resolved with both sides kept. `verify` passed on `9544ac54f`, so my acceptance carries to it. I accept #546 at `9544ac54f`.**

### Readings

1. **The merge adds only the branch's change.** Against the merge base `fbdfb737a`, the branch at `5d39090a5` changes 60 files, 4457 insertions and 119 deletions. Against `main` at `5ba74dbf4`, `9544ac54f` changes the same 60 files by the same counts. For each of those files, the sorted added and removed lines of the two diffs are identical.
2. **Six files changed on both sides.** `git show --remerge-diff` shows conflicts in two of them:
   - `preflight-restore.css`: three blocks. Each resolution keeps `main`'s `mx-link-card` and the branch's `mx-link-fab` and `mx-link-icon-button`, in alphabetical order, with no other line.
   - `tests/__snapshots__/traits-baseline.json`: compared entry by entry with `main`, the merge removes no entry and changes none of `main`'s. It adds `mx-link-fab` and `mx-link-icon-button`, each identical to its entry at `5d39090a5`, and the entries stay in tag order.

   `files.json`, `package.json`, `src/react.ts` and `tests/axe.browser.test.ts` merged without a conflict. Against `main`, each adds only the two link forms' lines.

3. **Chromium, unmutated** ([`checks/merge.txt`](checks/merge.txt)): `traits-baseline`, `preflight-restore` (its browser and node files), `axe`, the link forms' browser and spec files, `link-card`'s browser file, the rail's browser and spec files, and `package-entries` and `manifest-exports`: 13 files, 572 passed. material-x's typecheck is clean.
4. **`verify` run [47567129474](https://github.com/ausginer/material-x/actions/runs/47567129474) on `9544ac54f`:** **success**, with `chromium`, `firefox`, `webkit`, `docs`, `static` and `measurements` passing. Firefox and WebKit, unmutated, are read from it.

No mutation was repeated. The merge changes nothing in the link forms' source, their tests or the rail's sheet, so the recheck's mutations at `ee529b57a` still apply.

### Scope

**Covered:** the merge's diff against `main` and against the branch, its conflict resolutions, the files that both sides changed, and the tests that read them.

**Not covered:** `main`'s own change, which #547 and #539 merged after review. `link-card`'s visual rows, which CI ran. Safari.

## Merge of `main` at `bc4511953`

**Files read at `58cf27fed`**, the head of `material-x/link-icon-button-1` and of #546, pulled into slot g with a clean tree. Written by the reviewer on 2026-12-05, on the coordinator's task. Subject: whether my acceptance at `9544ac54f` carries over three commits:

- `7783a348b`, which merges `main` at `bc4511953` (#557) into `1177ef644`, with a conflict in `core/src/traits/linkable.ts`;
- `39874f570`, which adds rows for `repo:RD-123` property 11 and gives `mx-link-icon-button` #166's and #167's press and focus rows;
- `58cf27fed`, the architect's correction of `RD-124` property 1.

Evidence: [`checks/merge-bc4511953.txt`](checks/merge-bc4511953.txt), with [`probes/merge-bc4511953-mutations.sh`](probes/merge-bc4511953-mutations.sh).

**Result: the merge, its resolution, the new rows and the correction hold in the three engines, and `verify` passes on `58cf27fed`. My acceptance doesn't carry yet, because of one finding:**

- reviewer-4 (B): #240 r5's witness 10 asks this unit for witness 9's forced-colors visual row for `mx-link-icon-button` and `mx-link-fab`. Neither element has one.

### Readings

1. **The merge adds only the branch's change, apart from the conflict** (§1). Against the merge base `5ba74dbf4`, the branch at `1177ef644` changes 61 files. Against `main` at `bc4511953`, `7783a348b` changes the same 61 files. For 59 of them, the sorted added and removed lines of the two diffs are identical. The other two are the resolution:
   - **`core/src/traits/linkable.ts`.** The code is the branch's `useDisableableLinkable`, with one line from `main`: `target.tabIndex = -1` becomes `setAttribute(target, 'tabindex', null)`. So while disabled, the anchor has no `href`, no `tabindex`, `role="link"` and the component's own `aria-disabled`, and a `click` listener that exists only while disabled. Re-enabled, it gets back the host's `tabindex` and `href`. `main`'s always-on `useEvents` listener and its import are gone, which `RD-124` asks for. The remark combines both sides' text. This is what the disabled-press plan's DP-D4 says under _With `repo:RD-124`_.
   - **`link-icon-button.browser.test.ts`.** The row that read `tabIndex` −1 reads no `tabindex`, as `mx-link-button`'s row does on `main`.

   Both sides also changed core's `linkable.browser.test.ts`, `button-group-disabled.browser.test.ts` and `button.browser.test.ts`. Each merged without a conflict, and each keeps both sides' lines. No row in the tree still expects a disabled anchor's `tabindex` of −1.

2. **`58cf27fed`** corrects `RD-124` property 1's list of treatments to _"no `tabindex`"_, citing #166 property 3. It keeps the earlier text in a dated _Corrected_ paragraph. The decision's requirement, the `link` role, doesn't change. `RD-122` property 5 and `link-icon-button.mdx` say that a disabled link icon button _"leaves the tab order"_. That still holds, because an anchor with no `href` and no `tabindex` can't take focus.
3. **`39874f570`'s rows.**
   - `RD-123` property 3: `mx-link-icon-button`, filled and tonal, joins the containers enabled and disabled, and standard joins the elements with no container. `mx-link-fab` joins in each of the ten FAB forms, enabled only, because it has no `disabled` (`RD-122` property 10).
   - Property 4 doesn't apply, because neither element has a selected state. That covers witness 10's rows 2 and 3.
   - `button-disabled-press.browser` adds `mx-link-icon-button` to #167's press rows and #166's focus rows, alone and in each disabled group.
4. **The affected files, unmutated, in Chromium** (§3): 13 files, 1039 passed and 11 skipped, and core's `linkable.browser`, 13 passed. The 13 files are the link forms' browser and spec files, `button-disabled-press`, `fab-disabled-press`, `button.browser`, `list-item.browser`, `button-group-disabled`, `button-group-leave`, `press-target`, `traits-baseline` and the forced-colors spec file. **In Firefox and WebKit, read from `verify`** (§2): every one of these files passes, except where it is skipped by design: `axe` outside Chromium, and the forced-colors spec file in WebKit.

### Mutations

The merge changes the trait, and the new rows add elements to existing mechanisms, so I repeated the mechanisms they read (§3). Core is rebuilt for each core mutation. **Each mutation fails the same rows in each engine that ran it.** E1 and E2 didn't run in WebKit, which doesn't emulate forced colors.

| Mutation | Engines | Rows that fail, in each engine | The link forms' rows among them |
| --- | --- | --: | --: |
| T, #166 property 3: `tabIndex = -1` again | C, F, W | 48, and core 3 | 21 |
| R, `RD-124` property 1: no `role="link"` | C, F, W | 1, and core 1 | 1 |
| K, `RD-124` property 1: no `click` listener | C, F, W | 18, and core 1 | 8 |
| D1, #167: `pointer-events: none` restored | C, F, W | 44 | 6, the new press rows |
| E1, the button sheet's forced-colors edge | C, F | 30 | 4, the link icon button's, besides the link button's |
| E2, the FAB sheet's forced-colors edge | C, F | 21 | 10, the link FAB's |

The implementer's two witnesses (6 and 10 link rows, in Chromium) are within E1 and E2. In a first run of the script, R failed one more row in WebKit. I didn't record which, because the rerun overwrote the transcript, and the rerun failed the same single row as the other engines. I don't count it as a finding.

### reviewer-4 (B): no forced-colors visual row for `mx-link-icon-button` or `mx-link-fab`

- **Current behavior.** In `forced-colors.visual.browser.test.ts`, the buttons fixture draws `mx-link-button` but not `mx-link-icon-button`, and the FABs fixture draws `mx-fab` but not `mx-link-fab`. No other visual file draws either element under forced colors (§4). The implementer's report says: _"The visual rows weren't run: no fixture changes."_
- **Contract.** #240 r5's witness 10: _"Property 11: rows 2, 3 and 9 for `mx-link-icon-button`, `mx-link-fab` and the navigation rail, in the unit that merges later."_ Witness 9 is _"a visual row in forced colors for each family: the buttons in every color, at rest, disabled … the FAB …"_. #546 merges after #557. `RD-123` property 11: _"Whichever of this unit and those units merges later brings them under this decision, with their rows."_
- **Why it is a problem.** The spec rows read the edge's computed outline. The images are what the owner reviews as the forced-colors drawing that mustn't change, for example the link FAB's icon and label on its edge. #557 gave the rail its image under the same witness.
- **Evidence.** §4: the witness text, and `git grep` finding neither element in any visual row.
- **Required property.** A forced-colors visual row draws `mx-link-icon-button` in each of its colors, at rest and disabled, and `mx-link-fab` in its forms, and the unit's baselines proposal holds the images.
- **Route.** The implementer. New images need a `record-baselines` run and its proposal, which the review then inspects.

### `verify`

Run [47582543214](https://github.com/ausginer/material-x/actions/runs/47582543214) on `58cf27fed` (`pull_request`): **success**. `chromium`, `firefox`, `webkit`, `docs`, `static` and `measurements` pass (§2). Run 47582395002 on `39874f570` was cancelled by the push of `58cf27fed`. `58cf27fed` changes only a record, so the run on it is the run on the head.

### Scope

**Covered:** the merge's diff against `main` and against the branch, its conflict resolution, the files that both sides changed, `39874f570`'s rows, `58cf27fed`'s correction, the affected files and six mutations in the three engines, and `verify`.

**Not covered:** `main`'s own change, which #557 and #559 were reviewed for. The visual rows, which are CI's. Safari.

## The forced-colors images at `45e620563`, and the baselines proposal #566

**Files read at `45e620563`**, the head of `material-x/link-icon-button-1` and of #546, in slot g with a clean tree. Written by the reviewer on 2026-12-06, on the coordinator's task. Subject: `45e620563`, which adds the three forced-colors visual rows that reviewer-4 asks for, and the proposal #566 that records their images. `7783a348b`, `39874f570` and `58cf27fed`, which the task also names, are the commits that the section above reviews. Evidence: [`checks/forced-colors-images-45e620563.txt`](checks/forced-colors-images-45e620563.txt).

**Result: the rows meet reviewer-4's required property, and I approve the three images. reviewer-4 is resolved when #566 merges and `verify` passes on the head that results.**

### Readings

1. **The rows.** `forced-colors.visual.browser.test.ts` adds three rows, each with its own image, and changes no existing row:
   - `forced-colors-link-icon-buttons` and `-disabled` draw `mx-link-icon-button` in `ICON_BUTTON_COLORS`, the list that the existing row uses for `mx-icon-button`: filled, tonal, outlined and standard. `link-icon-button.ts` documents `elevated` too, as `icon-button.ts` does, and the existing row leaves it out too.
   - `forced-colors-link-fabs` draws `mx-link-fab` as the existing row draws `mx-fab`: each color, tonal or not, `size="medium"`, `size="large"`, and extended closed and open. It leaves out `disabled`, which `mx-link-fab` doesn't have (`repo:RD-122` property 10).

   reviewer-4 required: _"A forced-colors visual row draws `mx-link-icon-button` in each of its colors, at rest and disabled, and `mx-link-fab` in its forms, and the unit's baselines proposal holds the images."_ The rows draw that, and #566 holds the three images.

2. **The images** (§4). #566, head `34523d46d`, base `material-x/link-icon-button-1`, recorded commit `45e620563` (_record on GitHub's runner at 45e620563_, run 47585116683), adds three images and changes none. So no image was compared with a base version. The `baselines` pass read them, and I opened each and confirmed its account. I read each image against its row, the [implementer's report](../../link-icon-button-1/link-forms-report.md#the-forced-colors-images-2026-12-05), `repo:RD-123` properties 2, 3 and 5, and the sibling image of the element that isn't a link, which #557 recorded. The Material 3 pages `m3-spec/pages/components/icon-buttons.md`, `floating-action-button.md` and `extended-fab.md` say nothing about forced colors. So no image was read against a page: the verdicts rest on the row, the decision and the siblings.

   | Image | What it shows | Verdict |
   | --- | --- | --- |
   | `forced-colors-link-icon-buttons`, 744×64 | Filled, tonal, outlined and standard, each with its check icon in `LinkText`. Filled and tonal draw a 1px `CanvasText` circle, outlined its own outline in `LinkText`, and standard no edge. The geometry is the same as `mx-icon-button`'s in `forced-colors-buttons`, where icons and the outline are black | approve |
   | `forced-colors-link-icon-buttons-disabled`, 744×64 | The same four, with each edge and icon in the emulation's `GrayText`, the color of the disabled siblings in `forced-colors-buttons-disabled` | approve |
   | `forced-colors-link-fabs`, 744×192 | Ten FABs, each with a 1px `CanvasText` edge along its rounded square, and the icon in `LinkText`. The sizes step up as in `forced-colors-fabs`. Extended closed draws the icon alone, and extended open, wrapped to the second line, the icon and the label _Create_ in `LinkText`, not clipped. Layout and corners are the same as in `forced-colors-fabs`, less its disabled FAB | approve |

   The outlined link icon button's outline is `LinkText`, where `mx-icon-button`'s is `CanvasText`. `RD-123` property 3 says _"An outlined variant keeps its outline"_, and property 2: _"Where the package doesn't color a part, the engine's forced color stands, such as `LinkText` on a link."_ The filled and tonal edges, which the package draws, are `CanvasText`, as is `mx-link-button`'s in `forced-colors-buttons` (§5). The pixel values in §5 are a reading of the images, not a contract: colors are the spec rows' subject.

3. **`verify`** (§1–3). Run [47585096904](https://github.com/ausginer/material-x/actions/runs/47585096904) on `45e620563` (`pull_request`): **failure.** The `chromium` job fails these three rows and nothing else, each with _"No existing reference screenshot found"_: 3 failed, 9654 passed. The images are what #566 adds. `firefox` and `webkit` pass, and they don't run the visual project. `static`, `docs` and `measurements` pass.

4. **Local runs.** The commit changes one visual file and a record, and changes no source. Visual rows don't run locally, so I ran nothing in any engine. No mutation is owed: the rows add no mechanism. E1 and E2 in the section above remove the forced-colors edges that these images draw. They were run against the spec rows, in Chromium and Firefox, and the implementer's record has no mutation for `45e620563`. Whether removing an edge fails these rows is CI's question, because visual rows run only there.

### reviewer-4: resolved, when #566 merges

The rows and images meet its required property. The gate still reads a passing `verify` on the head after #566 merges, which the current run can't give.

### Scope

**Covered:** `45e620563`'s diff, the three images of #566 at `34523d46d`, and `verify` on `45e620563`.

**Not covered:** the images in Firefox and WebKit, which have no baselines (`repo:RD-13`). Safari. The existing images of the file, which #557 recorded and its review read.

## Merge of `main` at `e035ef8b7`, and the traits baseline

**Files read at `e21b71821`**, the head of `material-x/link-icon-button-1` and of #546, in slot g with a clean tree. Written by the reviewer on 2026-12-06, on the coordinator's task. Subject: the commits after my review at `9a467f0a4`:

- `b18421af4`, the owner's squash merge of #566;
- `42927d45e`, which merges `origin/main` at `e035ef8b7` (#542, `mx-search-bar` and `mx-search-view`) with no conflict;
- `61e195217`, which regenerates `tests/__snapshots__/traits-baseline.json`;
- `e21b71821`, the implementer's [report](../../link-icon-button-1/link-forms-report.md#main-merged-at-e035ef8b7-2026-12-06).

Evidence: [`checks/merge-e035ef8b7.txt`](checks/merge-e035ef8b7.txt), with [`probes/merge-e035ef8b7.sh`](probes/merge-e035ef8b7.sh).

**Result: the merge adds only `main`'s change, and the regenerated snapshot adds only the two sides' entries and keys. reviewer-4 is resolved.** `verify` passes on the head, so my acceptance carries to `e21b71821`.

### Readings

1. **`b18421af4`** has the single parent `9a467f0a4` and adds the three images and nothing else. Each image's blob is the one I approved at `34523d46d`.
2. **The merge adds only each side's change.** The merge base is `bc4511953`.
   - The branch's change: `bc4511953..b18421af4` and `e035ef8b7..42927d45e` touch the same 71 files, and their sorted added and removed lines are identical.
   - `main`'s change: `bc4511953..e035ef8b7` and `b18421af4..42927d45e` touch the same 77 files, and their sorted lines are identical too.
   - Seven files are changed on both sides, among them `traits-baseline.json`, `axe.browser.test.ts`, `press-target.fixtures.ts` and `package.json`. Git merged them without a conflict.
3. **The traits baseline.** At `61e195217`, against `e035ef8b7`, the file adds 489 lines and removes none: the entries of `mx-link-fab` and `mx-link-icon-button`. Against `b18421af4`, it removes nothing, and what it adds is `mx-search-bar`, `mx-search-view` and the `SearchViewLike` key. `61e195217` itself adds `"SearchViewLike": false` to the two link forms' entries, and nothing else. This matches the implementer's account.
4. **Why `verify` failed on `b18421af4`.** Run [47663288886](https://github.com/ausginer/material-x/actions/runs/47663288886) tests the pull request's merge with `main`. The only failure in each of `chromium`, `firefox` and `webkit` is `traits-baseline.browser.test.ts`, _"should keep the runtime shape of every element"_. `chromium` passes 282 of 283 files, and `forced-colors.visual.browser.test.ts`, with #566's three images, is not among the failures.
5. **The affected files, unmutated, in Chromium:** `traits-baseline.browser`, `axe.browser`, `press-target.browser`, and the link forms' browser and spec files. 7 files: 617 rows pass and 11 are skipped.
6. **Mutation, in the three engines.** M1 removes `"SearchViewLike": false` from `mx-link-fab`'s entry, a key that `61e195217` adds. The traits row fails in Chromium, Firefox and WebKit. The implementer's record has no mutation, and its traits row passes in the three engines.

### reviewer-4: resolved

#566 is merged, and on `b18421af4`, CI's `chromium` job passes the three rows against their images.

### `verify`

Run [47666934008](https://github.com/ausginer/material-x/actions/runs/47666934008) on `e21b71821` (`pull_request`): **success**. `chromium` passes 283 files of 283, visual included. `firefox` passes 200 and skips 1, and `webkit` passes 199 and skips 2. `static`, `docs` and `measurements` pass too. `e21b71821` changes only a record, so this run is the run on the head.

### Scope

**Covered:** the four commits, the merge against both sides, the regenerated snapshot, the affected files in Chromium, M1 in the three engines, and `verify`.

**Not covered:** `main`'s own change, which #542 was reviewed for. Safari.

# #907 (Closes #904), the tests' key presses on macOS: feature proof

**Files read at `1d7c9bb90`**, the head of `repo/safari-triage-2` and of #907, in slot f. The base is `main` at `2174350cd`. Written by the reviewer on 2026-12-21, on the coordinator's task.

**Governing records:** [#904](https://github.com/ausginer/material-x/issues/904) r0, read with `node .scripts/finding.ts 904 r0`, and [`repo:RD-12`](../../decisions/RD-12.md), properties 5 and 10. The implementer's record is [`key-presses-report.md`](../../safari-triage-2/key-presses-report.md).

**Verdict: accepted at `1d7c9bb90`.** No finding.

- The three required properties hold, with the witnesses that #904 names.
- `verify` passed on this head.
- Safari hasn't read the repair. #904 leaves that to the first scheduled run after the merge, and the acceptance doesn't wait for it.

## Scope

- **Read:** the changes to the four files under `packages/material-x/tests`, and the implementer's report and witnesses. No file under `src` changes.
- **Not reviewed:** the decisions in the architect's triage and in `repo:RD-151` property 13, which the same pull request carries. The task excludes them.
- **From CI:** `verify` run [50856950334](https://github.com/ausginer/material-x/actions/runs/50856950334) on `1d7c9bb90` concluded `success`. The three affected files pass in its `firefox` and `webkit` jobs: `entered-value` with 32 rows, `form-state-restore` with 21, and `menu.browser.test.ts` with 91, of which 2 are skipped.
- **Ran locally** ([transcript](checks/mutations.txt)), one engine at a time:
  - the three affected files unmutated in Chromium: 142 rows pass and 2 are skipped, both _"should read Firefox’s misplaced menu (#769)"_;
  - the [mutations](probes/mutate.ts.txt) below in the three engines;
  - a [probe](probes/keys-to-end.browser.test.ts.txt) of `keysToEndOf` in the three engines.
- **The machine was shared** with other slots' runs. Each failure of a mutation is a failed assertion, not a timeout.
- **Baselines:** no proposal exists, and none is owed, because only tests change and none of them is a visual row. Nothing was inspected.
- **Safari:** no run was started.

## What had to hold

| #904's property | Reading |
| --- | --- |
| 1. The 8 rows type _bc_ after _Ada_ from any caret or selection, expect today's values, and press no <kbd>End</kbd> | **Holds.** The expected values are unchanged, and neither file presses <kbd>End</kbd>. Without the keys, the 8 rows fail in WebKit with Safari's values, _bc_ and _bcAda_, and the other 45 pass. The probe puts the caret after _Ada_ in an `<input>` and a `<textarea>`, from the first focus by script and from each caret and selection in both directions: 42 of 42 rows in each engine. WebKit's first focus selects the whole value of the `<input>` there, as in Safari |
| 2. In the menu's group, a listener that stands for an answer to <kbd>Tab</kbd> does nothing at any other key | **Holds.** The group's six `keydown` listeners all go through `onTab`. With Option-Tab in WebKit, the 18 rows pass. When `onTab` answers every key, the 4 rows that #904 names fail |
| 3. Meta+Tab doesn't run in Safari, with a comment that names the missing key, and runs where it ran | **Holds, with the condition read and not run in Safari.** The comment names `Meta`, and WebdriverIO 10.2.0's `Key` has `Command` and no `Meta`. As committed, the row runs in the three engines. With each engine in Safari's place in the condition, that row alone is skipped there |

## Mutations

**Repeated in the three engines:** all of them. The first, third, fourth and last are the implementer's. The other two are the reviewer's.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `no-keys`: `keysToEndOf` gives no key | 9 rows fail: the 8, and the emptied text field | the same 9 | the 8 fail |
| `one-key-short`: one <kbd>→</kbd> fewer | the same 9 fail | the same 9 | the 4 rows of `mx-multiline-text-field` fail |
| `option-tab`: the group's key is Option-Tab | 10 fail | 10 fail | 18 pass |
| `option-tab-every-key`: the same, and `onTab` answers every key | 10 fail | 10 fail | #904's 4 fail |
| `no-answer`: `onTab` answers no key | the 6 rows with a listener that acts fail | the same 6 | the same 6 |
| `skip-<engine>`: the condition names this engine | Meta+Tab alone is skipped, 17 pass | the same | the same |

**Read from the implementer's record only:** none.

**The differences between engines have a cause outside the repair:**

- **`no-keys` and `one-key-short` in WebKit.** The first focus selects the whole value of an `<input>` there. <kbd>Backspace</kbd> then empties the field without the keys, and one <kbd>→</kbd> already goes to the end. The implementer's report says this of the emptied row, which is outside #904's 13.
- **`option-tab` in Chromium and Firefox.** Alt+Tab moves no focus there, as the comment over the group's #871 rows says, so rows that need a move of focus fail with and without the repair. #904 asks for this witness in WebKit alone.

## Findings

None. The pass found no defect in the unit at `1d7c9bb90`.

## Next

The unit is ready to merge once `verify` passes on the head that carries this review. After the merge, the first scheduled Safari run reads the 12 rows, and a failure there brings #904 back.

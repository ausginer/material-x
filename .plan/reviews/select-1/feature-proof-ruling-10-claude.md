# Feature proof of #362 after ruling 10: #365's property 3 rows, their skips and the page's limit

**Verdict: the work list after ruling 10 is done, and it meets #365 r2's properties 3 and 4.** The `End` row is skipped in WebKit with `#365` in its title. The new `ArrowDown` row reads property 3 and is skipped in WebKit. `select.mdx` has property 4's sentence, and the report has its section. Removing the reveal fails both rows in Chromium and Firefox, and a reveal lost after 200 ms fails the `ArrowDown` row there. **Three findings, each tier C and each the implementer's:** `fp-1` is a wrong tally in the witness's reading, `fp-2` is a row that doesn't place its own pointer, and `fp-3` is a stale pull request description. **Nothing goes to the architect:** the skip of the `ArrowDown` row is what property 4 requires, because in the file's run WebKit passes that row on some runs.

**`verify` on the head:** run [46277020206](https://github.com/ausginer/material-x/actions/runs/46277020206) on `b4bef0e06` fails only in `chromium`, on the four rows of `select.visual.browser.test.ts`. Their baselines are on #363, which is open. `firefox` and `webkit` pass. Nothing is accepted until `verify` passes on the head.

- **Reviewed:** `material-x/select-1` at `b4bef0e06`, the head of #362, in slot f, detached.
- **Contract:** #365 r2, with `repo:RD-72` read at `9616ce37e`. The [plan](../../select-1/select-plan.md)'s ruling 10 and its _work list after ruling 10_. The implementer's [report](../../select-1/select-report.md), § _After ruling 10_.
- **Engines:** Chromium runs locally. The unmutated Firefox and WebKit results come from CI. The mutations and the reviewer's probes ran locally in each engine that their question is about, one at a time.

## Scope

**Covered:** the diff `9616ce37e..b4bef0e06`: `select.browser.test.ts`'s `itSkippedInWebKit`, the `End` row and the new `ArrowDown` row, `select.mdx`'s limit, [`checks/keyboard-reveal-20.txt`](../../select-1/checks/keyboard-reveal-20.txt) and the report's new section. Also the pull request's description, for `Refs #365`.

**Not covered:** everything that the earlier work lists did, which this proof doesn't re-read. The rows of #365's properties 1 and 2, apart from their counts in CI's logs. Visual rows, which are CI's. Safari, iOS and touch.

## Verified

- **CI, run 46277020206 on `b4bef0e06`:**
  - In `firefox`, `select.browser.test.ts` has 109 rows with 1 skipped, the RTL row. Both #365 property 3 rows pass, and so does `select-motion.browser.test.ts`.
  - In `webkit`, `select.browser.test.ts` has 109 rows with 3 skipped: the two property 3 rows and the Firefox-only row. The three rows of properties 1 and 2 are expected failures, and `select-motion.browser.test.ts` passes.
  - In `chromium`, `select.browser.test.ts` has 109 rows with 1 skipped. The only failures are the four visual rows.
- **Locally in Chromium, unmutated,** after a rebuild of core: `select.browser.test.ts`, 108 passed and 1 skipped.
- **The `End` row** is `itSkippedInWebKit`, and its title ends `(#365)`. Its body changed only in indentation.
- **The `ArrowDown` row** is in `mx-select popup`, after the other #365 rows. It reads property 3: a shrunk menu with no selection, the opening's animations settled, the keyboard only, the reveal in view, a position above 0, and the same position 500 ms later. Its title ends `(#365)`. For where its pointer is, see `fp-2`.
- **`itSkippedInWebKit`** is `it.skipIf(server.browser === 'webkit')`. Its comment says why, as property 4 does.
- **`select.mdx`** carries property 4's sentence word for word, beside the RTL limit in Firefox, and names no issue.
- **The report's counts agree with CI's:** in WebKit, 105 passed, 3 expected failures and 3 skipped; in Chromium, 110 passed and 1 skipped, over `select.browser.test.ts` and `select-motion.browser.test.ts`.
- **The pull request** says `Refs #365` beside `Closes #334`.

## The `ArrowDown` row in WebKit, and property 4

The report asks whether the `ArrowDown` row could be an expected failure, since it failed all 20 runs of the witness. **It can't, because in the file's run WebKit passes it on some runs** ([reading](checks/webkit-runs.txt)):

| WebKit, skip removed | `ArrowDown` row | `End` row |
| --- | --- | --- |
| The row alone, as the witness runs it: 5 runs | 0 passed | not run |
| The whole file, as CI runs it: 10 runs | 1 passed | 6 passed |
| The whole file, with the pointer moved to (1, 1) first: 10 runs | 2 passed | 6 passed |

The implementer's 0 of 20 is right for the row alone, and I get 0 of 5 the same way. CI runs the whole file, and there an `it.fails` row would fail the `webkit` job on some runs. So property 4's reason for the skip holds where the row actually runs, and the skip is what the contract requires. Property 3's witness clause, _"today's WebKit fails some of the 20"_, holds either way.

## Mutations

[Reading](checks/mutations.txt). Each mutation was applied to `ActiveDescendant.ts`, then core was rebuilt, the two property 3 rows were run, and the source and the build were restored. The slot's tree was clean after each one.

**Repeated in the three engines:** these cover property 3's mechanism, and scrolling and timers, which engines implement differently.

- **M1, `#reveal` returns at once:** both rows fail in Chromium and Firefox.
- **M2, the position is set back to 0 200 ms after a reveal:** the `ArrowDown` row fails in Chromium and Firefox, and the `End` row passes in both. The `End` row reads at once, and the contract names it for that reading only. Property 3's 500 ms clause has its row in the `ArrowDown` row.
- **In WebKit, both rows are skipped** under both mutations, which is what property 4 requires until #365 is repaired.

**Read from the implementer's record** (the report's _Witnesses_, in Chromium): every other mutation. None of them reaches the rows or the page that ruling 10 changed.

## Findings

### `fp-1`, tier C: the `End` row's witness reading has a wrong tally

- **Finding:** [`checks/keyboard-reveal-20.txt:13`](../../select-1/checks/keyboard-reveal-20.txt) and [`select-report.md:154`](../../select-1/select-report.md) say that the `End` row passed 15 times and failed 5, and they list only runs 4, 7, 8 and 19. The file's runs, at lines 17 to 36, are 16 passes and 4 failures, at runs 4, 7, 8 and 19.
- **Why it is a problem:** this is the reading of #365's property 3 witness, which the repair is measured against. The conclusion, that the row doesn't pass all 20 runs, still holds.
- **Required property:** the reading's summary and the report state the outcomes that the reading records.

### `fp-2`, tier C: the `ArrowDown` row doesn't place its pointer, and the report says it does

- **Finding:** [`select.browser.test.ts:1247`](../../../packages/material-x/tests/select/select.browser.test.ts) never moves the pointer. [`select-report.md:152`](../../select-1/select-report.md) says _"The pointer stays in the page's corner."_ That holds only when the row runs alone. In the file's run, the row before it, _should keep a set position while the pointer rests on an option (#365)_, hovers `Item 1` of a menu at the same place (`createShrunkSelect`). That leaves the pointer at (120, 468), which is inside the new row's menu ([reading](checks/pointer.txt)).
- **What it does today:** neither Chromium nor WebKit applies `:hover` to the menu or an option at the row's reads, because the pointer doesn't move. In WebKit, moving the pointer to (1, 1) first changes the outcomes from 1 pass in 10 to 2 in 10, which isn't a difference that 10 runs can show ([reading](checks/webkit-runs.txt)).
- **Why it is a problem:** property 3 is read _"with the pointer away from such an open menu"_. The row's precondition depends on the row before it and on the engine not updating hover for a pointer that doesn't move. Property 2's condition, a pointer resting on the menu, is what the row is meant to exclude.
- **Required property:** in the file's run and alone, the row's pointer is away from the menu, and the report describes where it is.

### `fp-3`, tier C: the pull request's description is stale

- **Finding:** #362's description says _"**#345 isn't on `main`.** … the select writes `tabindex="0"` itself … It moves to `AttributeClaimer` once #345 lands."_ At `b4bef0e06`, `select.ts:35` imports `AttributeClaimer` and `select.ts:312` uses it. Its _Rows run_ counts are from before the merge of `main` and before #365's rows.
- **Why it is a problem:** a pull request's description covers the implementation (`agent-workflow.md`, _One branch and one pull request per unit_), so a reviewer or the owner who merges is told of a write that the code no longer has.
- **Required property:** the description states the select's `tabindex` claim and the rows as they are at the head.

## Not read

- Why WebKit passes the `ArrowDown` row more often in the file's run than alone. #365 r2's _Not read_ already names which change loses a keyboard reveal.
- Firefox for `fp-2`'s hover probe. Its geometry is the same as Chromium's and WebKit's.

— REVIEWER

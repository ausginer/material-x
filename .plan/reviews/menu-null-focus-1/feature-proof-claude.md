# #644, a menu row for focus that moves to no element, and the #429 comment above its row: feature proof

**Files read at `d8f69a8d4`**, the head of `material-x/menu-null-focus-1` and of #644, from `origin`, detached in slot c. Diff reviewed: `origin/main...d8f69a8d4`, all of it. #644 merges cleanly with `main`.

Written by the reviewer on 2026-12-08.

**Governing records:**

- #636 r0, tier C. Its required property names [`repo:RD-147`](../../decisions/RD-147.md) property 3.
- **The prompt pins no commit for `RD-147`.** It was read at `d8f69a8d4`. One commit on `main`, `f90f44940` (#631), wrote that file, and the branch doesn't change it. Property 3's text there includes the clause that #636 quotes: _"focus that moves to no element leaves it open"_.
- The implementer's [report](../../menu-null-focus-1/report.md) and [witness](../../menu-null-focus-1/checks/witness.txt).

**Verdict: accepted at `d8f69a8d4`.** There is no finding.

- **`verify` run [48152306463](https://github.com/ausginer/material-x/actions/runs/48152306463) passed on the head** ([CI](checks/ci.txt)). `menu.browser.test.ts` and `select.browser.test.ts` pass in its `chromium`, `firefox` and `webkit` jobs.
- **No baselines proposal is owed.** The unit changes one test file and records, and #644 carries no `record-baselines` label.

## Scope

- **Read:**
  - The diff to `menu.browser.test.ts`, and the rows and comments around lines 540 to 580.
  - `menu.ts`'s `focusout` and `focusin` handlers.
  - NULLREL as #631's feature proof defined it, in `.plan/reviews/menu-encapsulation-1/probes/mutate.py` on `main`.
  - The implementer's report and witness, and `verify`'s engine jobs.
- **Ran,** in slot c, one engine at a time with nothing else running ([transcript](checks/mutations.txt), [script](probes/mutate.py)):
  - both files unmutated in Chromium: 155 rows pass and 1 is skipped;
  - NULLREL in the three engines.
- **Not read:** a real loss of window focus. Playwright doesn't emulate one, and #636's witness doesn't ask for it.

## Properties

### `RD-147` property 3: focus that moves to no element leaves the menu open

- **Mechanism.** `menu.ts` sets `leaving = relatedTarget !== null` at `focusout`, and closes a task later only when `leaving` is still set. So focus that moves to no element doesn't close the menu.
- **Row.** _"should stay open when focus moves from an item to no element"_, in _"mx-menu focus and keys"_. It opens a menu, focuses its first item, calls the item's `blur()`, and waits for `afterDispatch()`. Then it reads that the menu is open and that focus is on `body`. That is #636's witness. The comment above the row names `RD-147` property 3.
- **Witness.** Under NULLREL, `leaving = true` on every `focusout`, and the new row fails in Chromium, Firefox and WebKit with `expected [ false, …(1) ] to deeply equal [ true, …(1) ]`. No other row of the two files fails. In #631's feature proof, the same mutation passed every row.

### Property 1, each comment sits above the row that it describes

- The comment that names #429 fp-3 is directly above _"should stay open when focus moves between foreign content"_.
- The comment that names `RD-147` property 3 and #553 is the only comment directly above _"should stay open when focus moves from an item to a descendant of foreign content"_.

## Mutations

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| NULLREL: the menu closes on every `focusout` (`RD-147` property 3) | the new row fails | the new row fails | the new row fails |

- **Repeated in the three engines,** because the mutation removes the property's mechanism and focus is a mechanism that engines implement differently.
- **From the implementer's record:** NULLREL in the three engines, with the same result.

## Limits

- `blur()` stands for every way that focus moves to no element. A change that closes the menu only on a window's loss of focus, through another event than `focusout`, isn't read by this row.

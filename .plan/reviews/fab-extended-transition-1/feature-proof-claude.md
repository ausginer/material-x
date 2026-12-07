# #604, an extended FAB transitions only its columns and gap: feature proof

**Files read at `d18b9e790`**, the head of `material-x/fab-extended-transition-1` and of #604, from `origin`, detached in slot f. The branch starts at `42699a18c`, which is `origin/main`.

Written by the reviewer on 2026-12-07.

**Governing records:** #603 r0, decisions at `42699a18c`, with `repo:RD-20`'s engine floor. Also the implementer's [report](../../fab-extended-transition-1/fab-extended-transition-report.md) and [rows](../../fab-extended-transition-1/checks/rows.txt).

**Verdict: one finding.** The repair holds #603's three properties in Chromium, Firefox and WebKit. The rows of property 3 fail in Firefox on the repaired sheet, because they read the transitions before Firefox has applied the change ([`reviewer-1`](#reviewer-1)).

**`verify` failed on `d18b9e790`, on `reviewer-1`'s rows.** Run [47806911278](https://github.com/ausginer/material-x/actions/runs/47806911278): every job passed but `firefox`.

- **`firefox`** has 4 failed and 8,066 passed. The 4 are the open and close rows of `fab-extended-transition.browser.test.ts`, for `mx-fab` and `mx-link-fab`, as in the local run.
- **`chromium` and `webkit`** pass the file, 8 of 8.

The gate stands: nothing is accepted until `verify` passes on the head.

## Findings

### reviewer-1

**Tier C. The two rows of #603 property 3 read the shadow root's animations in the task of the attribute change, and in Firefox the read can miss transitions that the change starts.**

- **Current behavior.** `tests/fab/fab-extended-transition.browser.test.ts`, the rows _"should transition … when it opens"_ and _"… when it closes"_: `element.setAttribute('extended', …)`, then at once `readTransitions(element)`, which calls `shadowRoot.getAnimations()`. Nothing between them reads style. The property 2 row reads `getComputedStyle(anchor)` before its read.
- **Evidence.**
  - Unmutated, in the local container, the file passes 8 of 8 in Chromium and WebKit. In Firefox it fails 4 of 8: the open and close rows of both elements, with _"expected [] to deeply equal [ 'host:column-gap', …(3) ]"_ ([transcript](checks/mutations.txt)).
  - [Probe](probes/open-read.browser.test.ts.txt) ([output](checks/open-read.txt)): read in the same task, Firefox reports no transition for an opening. After `getComputedStyle` on the anchor, after `document.getAnimations()`, or after a frame, Firefox reports the anchor's `column-gap`, `grid-template-columns` and `row-gap` and the label's `opacity`, as Chromium and WebKit do in every case.
  - For a closing, the probe's read in the same task found them. So whether the rows' read finds them depends on whether something has flushed style first.
- **Why it is a problem.** #603 property 3's witness must read the transitions in each engine at `RD-20`'s floor, and CI's `firefox` job failed on them, so `verify` fails. On the repaired sheet, the rows fail there for a reason that isn't the property, and they could pass or fail by order. The sheet is correct in Firefox, and nothing that a consumer runs changes, so the tier is C.
- **Required property.** The rows of property 3 read the transitions after each engine has applied the attribute change, and they pass in Chromium, Firefox and WebKit on the repaired sheet.

## The repair against #603

- **The sheet.** In `src/fab/styles/extended/main.styles.css`, the `.host` rule under `:host(:state(extended))` now declares the `transition` shorthand, then `transition-property: grid-template-columns, gap`, as the `.label` rule does. Nothing else in the FAB's sheets gives the anchor a transition. The default sheet's transition is the host's `--_level`, and the elevation sheet's `transition-property: --_level` is on `:host`. So, on the extended FAB, every other change to the anchor applies as it does on a FAB that isn't extended, as #603's description asks.
- **Property 1.** In each engine, the anchor's computed `transition-property`, `transition-duration` and `transition-timing-function` read `grid-template-columns, gap`, `0.123s` and `linear` with the two custom properties set.
- **Property 2.** In each engine, a change of `color` changes the anchor's `background-color` and starts no transition. At the order of `42699a18c` (F0), it starts `host:background-color` in each engine.
- **Property 3.** The anchor's `column-gap`, `grid-template-columns` and `row-gap` and the label's `opacity` transition on opening and closing, in each engine (probe), with the caveat of `reviewer-1` for the rows.

## Readings

In Chromium, after `aube install` and `aube run build`: `tests/fab`, 5 files, 76 passed. The visual files don't run locally. The report says that no visual row draws the extended FAB with transitions on.

## Mutations

[Script](probes/mutate.py), [transcript](checks/mutations.txt). Transitions are a mechanism that engines implement differently, so every mutation runs in the three engines, over the new file. The numbers are the rows that fail, of 8.

| State of the `.host` rule | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| unmutated | 0 | 4 (`reviewer-1`) | 0 |
| F0: the order of `42699a18c`, the shorthand after `transition-property` | 4: properties 1 and 2 | 8 | 4: properties 1 and 2 |
| F1: `transition-property` without `gap` | 6: properties 1 and 3 | 6 | 6: properties 1 and 3 |
| F2: the shorthand removed | 6: properties 1 and 3 | 6 | 6: properties 1 and 3 |
| F3: `transition-property: opacity` | 6: properties 1 and 3 | 6 | 6: properties 1 and 3 |

F0 removes the repair's mechanism, and properties 1 and 2 catch it in each engine. In Firefox the open and close rows fail in every state, so they discriminate nothing there. That is `reviewer-1`. **Read from the implementer's record:** F0 in Chromium, which the [rows](../../fab-extended-transition-1/checks/rows.txt) give, is repeated above.

## Scope

**Covered:** the delta `42699a18c..d18b9e790`; #603 r0's three properties against the sheet, the rows, four mutations and a probe in the three engines; the FAB's other sheets, for a transition of the anchor; `verify` on the head.

**Not covered:** the extended FAB in the Safari project, which no local engine runs. The visual rows, which are CI's.

## Routing

- **The implementer:** `reviewer-1`.
- **The coordinator:** #604 isn't accepted at `d18b9e790`. A recheck follows the remediation.

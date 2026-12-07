# #604, an extended FAB transitions only its columns and gap: recheck

**Files read at `df144ed8e`**, the head of `material-x/fab-extended-transition-1` and of #604, from `origin`, detached in slot f. The delta from the [feature proof](feature-proof-claude.md) at `d18b9e790`, which `d4b63d6d2` recorded, is `d4b63d6d2..df144ed8e`. It changes the test file, the implementer's [report](../../fab-extended-transition-1/fab-extended-transition-report.md) and their [check](../../fab-extended-transition-1/checks/reviewer-1.txt). No source changes.

Written by the reviewer on 2026-12-07, on #603 r0 with decisions at `42699a18c`.

**Verdict: `reviewer-1` is resolved, and nothing else is broken.** **#604 is accepted at `df144ed8e`.** `verify` run [47810893249](https://github.com/ausginer/material-x/actions/runs/47810893249) passed on `df144ed8e` in every job. The new file passed 8 of 8 in each of `chromium`, `firefox` and `webkit`. The unit changes no visual row, so it has no baselines proposal to inspect.

## `reviewer-1`: resolved

- **The repair.** `applyStyle(element)` reads the anchor's computed `transitionProperty`. The open and close rows call it after the frame and before `setAttribute('extended', …)`. `readTransitions` calls it before `getAnimations()`. The source sheet is unchanged.
- **The rows pass in each engine.** The file passes 8 of 8 in Chromium, Firefox and WebKit ([transcript](checks/recheck.txt)).
- **Each property's rows still discriminate in each engine.** The feature proof's [script](probes/mutate.py) gives these results, unchanged, in Chromium, Firefox and WebKit alike:
  - F0, the order of `42699a18c`, fails properties 1 and 2: 4 of 8.
  - F1, F2 and F3 each fail properties 1 and 3: 6 of 8.
  - In Firefox, before the fix, every state failed property 3's rows.
  - This matches the implementer's check.
- **The cause is the implementer's reading, not the feature proof's.** In Firefox, I ran three runs of each variant of the committed file ([script](probes/recheck-variants.py)):

  | Variant | Firefox, three runs |
  | --- | --- |
  | as committed | 8/8 passed in each run |
  | the style computed before the read only, through `transitionProperty` | 4 failed in each run |
  | the same, through `gridTemplateColumns`, as the feature proof's probe | 4 failed in each run |
  | the style computed before the change only | 8/8 passed in each run |
  - **What Firefox needs.** It needs a computed style before the change, because it starts a transition from one. A row that computes the style only after the frame of its connection has none to start from.
  - **What the feature proof's probe showed.** It read transitions in Firefox after a computation after the change. That depended on the probe's order: each case ran after an earlier element of the same test. So the feature proof's _Evidence_ reads the cause too narrowly.
  - **The finding stands.** Its required property, that the rows read the transitions after each engine has applied the change and pass in each engine, holds at `df144ed8e`. The comment on `applyStyle` states both computations.

## Nothing else

- The delta adds no row and removes none.
- The rows of properties 1 and 2 read as before. `readTransitions`' extra computation comes after the property 2 row's own `getComputedStyle`, and changes nothing there.
- The report's new section matches the check and my runs.

## Scope

- **Covered:**
  - The delta `d4b63d6d2..df144ed8e`.
  - The test file's 8 rows and the 4 states of the feature proof's mutations, in Chromium, Firefox and WebKit.
  - Four variants of the property 3 rows in Firefox, three runs each.
  - `verify` on the head.
- **Not covered:** what the feature proof didn't cover.

## Routing

- **The coordinator:** #604 is accepted at `df144ed8e`. A head that adds only records keeps the acceptance.

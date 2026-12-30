# A canceled key (#1310, #1311, #1312, #1313): feature proof

**Files were read at:** `d6d3c7089` (`material-x/canceled-keys-1`, in slot s, clean), the head of #1317. **Diff reviewed:** `ac92fce62..d6d3c7089`.

**Contract:** [#1310](https://github.com/ausginer/material-x/issues/1310) r1, [#1311](https://github.com/ausginer/material-x/issues/1311) r1, [#1312](https://github.com/ausginer/material-x/issues/1312) r1 and [#1313](https://github.com/ausginer/material-x/issues/1313) r2. The implementer's record is [`implementation.md`](../implementation.md).

**Verdict: the unit has every required property in Chromium, Firefox and WebKit.** I have three findings, and in my reading none blocks the unit. The first needs the architect's answer: `mx-button` isn't drawn pressed in one case in which the browser does press it, and on `main` it is.

**`verify` passes on this head:** run [52818552135](https://github.com/ausginer/material-x/actions/runs/52818552135). It tested in Chromium only, so Firefox and WebKit are read from my local runs.

## Scope

**Covered:** the whole diff, each property and its witnesses, the five pages, the changed JSDoc, the other callers of `usePress`, and a trial merge with `origin/main` at `d579b9368`, which has no conflict.

**Not covered:**

- Safari itself, and a real keyboard. The keys are Playwright's.
- Real keys behind a busy main thread on `mx-button` in Firefox and WebKit. The architect read them there on a copy of the logic. I read `mx-button` itself in Chromium.
- The visual rows locally. They pass in `verify`. The unit has no baselines proposal and owes none, because no image changes.
- `mx-menu`, which #1268 repairs.
- The reasons for the rows that an engine skips.

## Properties

| Property | Reading |
| --- | --- |
| #1310, 1: the select does nothing at a canceled `keydown` | **Holds.** Closed, open, and for the typed text. It also holds for `PageDown`, `PageUp`, `Home`, `Shift+Tab`, `Escape` and the arrows with `Alt`, most of which the contract didn't read. |
| #1310, 2: the select's page | **Holds,** read in `select.mdx`. |
| #1311, 1: a canceled `Space` activates no checkable control | **Holds** for the three elements, at the `keydown` and at the `keyup`. A page that cancels the `keydown` in a capture listener and calls `click()` gets one `click`. |
| #1311, 2: `:state(pressed)` and the switch's handle | **Holds.** The switch's press value stays 0 at a canceled `keydown`. At a canceled `keyup`, the state and the press end. |
| #1311, 3: a canceled `Enter` on the switch | **Holds.** |
| #1311, 4: the three pages | **Holds,** read in `checkbox.mdx`, `radio.mdx` and `switch.mdx`. |
| #1312, 1: the snackbar stays open at a canceled `Escape` | **Holds.** It also holds in a modal `<dialog>` and in `mx-dialog`, and the dialog stays open too. The implementer hadn't checked that. |
| #1312, 2: the snackbar's page | **Holds,** read in `snackbar.mdx`. |
| #1313, 1: no held press at a canceled `Space` | **Holds** for the button and the list item, with the listener in either phase. It also holds for the icon button, the switch button, the split button, the carousel's button item and a button in a group, whose neighbors keep their widths. No sampled frame shows a press. A pointer that holds the button keeps its press. |
| #1313, 2: the press starts in the `keydown` | **Holds.** Its row runs in Chromium alone, as it did before. |
| #1313, 3: a canceled `Space` doesn't end the next one's press | **Holds.** With real queued keys on `mx-button` in Chromium, the second press is held in each run, and in none without the `clearTimeout`. |

**Nothing else changed in the architect's probe.** Its 630 cases on the finished code differ from the readings before the repair only where a key is canceled, and never for a native control.

## Runs and mutations

- **The affected files, unmutated:** 35 files. 1960 rows pass in Chromium, 1894 in Firefox and 1889 in WebKit, and none fails. The 25 new rows pass in each engine.
- **My Firefox and WebKit runs of these files overlapped,** although the task asked for one browser run at a time. It was my mistake. Both passed. WebKit's run of my probe fell in the same time. My other runs didn't overlap.
- **Mutations repeated in the three engines,** in four mutants that each change several sources:
  - no `defaultPrevented` condition in the select, in the checkable controls' `keydown` or in the snackbar;
  - a canceled `keyup` that clicks, and one that doesn't end the hold;
  - the cancellation read for `Space` alone, so that `Enter` acts;
  - in `usePress`: a task that ends nothing, no task, no `clearTimeout`, and a press that starts only in the task.
- **Every mutation is caught, by the same rows in each engine.** The exception is the last one, which only the button group's row catches, in Chromium.
- **Read from the implementer's record:** the 24 new rows that fail on the old source.

The readings are in [`checks/feature-proof.txt`](checks/feature-proof.txt), and my probes in [`probes/feature-proof.browser.test.ts.txt`](probes/feature-proof.browser.test.ts.txt) and [`probes/held-repeats.browser.test.ts.txt`](probes/held-repeats.browser.test.ts.txt).

## The JSDoc

**No condition is lost.** The unit adds sentences to the JSDoc of `Snackbar`, `usePress`, `useCheckableBehavior` and `useSelectKeyboard`, and removes none. I listed the conditions of the old texts first, and each is in the new ones. §5.1 holds.

**§5.4 isn't in this branch's tree.** It reached `main` with #1297 after the unit's base. The unit changes no declaration's signature, so I report nothing against the order of these older texts.

## Findings

### A button whose first `keydown` alone is canceled is pressed by the browser and not drawn pressed (A), `reviewer-1`, for the architect

- **Current behavior:** a page cancels the `keydown` of `Space` that isn't a repeat, and lets the repeats of the held key through. The browser then presses the native button at a repeat, and fires `click` at the release. `mx-button` stays at rest for the whole hold, because `usePress` ends the press of the first `keydown` and ignores repeats.
- **Contract:** the case isn't named. #1313 property 1 is met by its words, because the key's first `keydown` was canceled. But its reason is that nothing is pressed, and here the button is. [`repo:RD-156`](../../decisions/RD-156.md) property 3 starts a press only at a `keydown` that isn't a repeat.
- **Why it is a problem:** the person gets a `click` from a button that showed no press. Before the unit, the press was drawn in this case.
- **How likely it is:** a listener that skips repeats before it cancels, and a key held until it repeats. A native button clicks in this case too, so such a page already has a fault of its own. That is why I don't hold the unit for it.
- **Evidence:** the last section of [`checks/feature-proof.txt`](checks/feature-proof.txt), in the three engines, and with the old `press.ts` in Chromium. `mx-checkbox` and `mx-switch` do what a native checkbox does there.
- **Required property:** the contract says what the press does at a `Space` whose first `keydown` is canceled and whose repeats aren't, either as it is now or as the browser's press.

### A test's comment and #1313 say that a row can't make real keys wait (C), `reviewer-2`, for the implementer and the architect

- **Current text:** the row _should press by a Space that follows a canceled one in the same task_ in `press.browser.test.ts` says: _"Real keys can't be made to arrive before the first one's task."_ #1313 property 3 says that the row dispatches the events itself, _"because a row can't make real keys wait that way"_.
- **What is true:** real keys do arrive before that task, as the evidence of #1313 says. A row can make them in Chromium: my probe sends them with `cdp()` from `vitest/browser` while the main thread is busy, and reaches the case in each run.
- **Why it is a problem:** the comment tells the next reader that a person can't reach the case that the row protects, so the `clearTimeout` looks needless.
- **Required property:** the comment and the contract give a true reason for the dispatched events. The row itself is a sound witness, and it runs in the three engines, which a row with `cdp()` can't.

### `CheckableReports.space` still says that it reports every `Space` (C), `reviewer-3`, for the implementer

- **Current text:** in `CheckableCore.ts`, _"Takes `true` when `Space` goes down on the host"_.
- **What happens now:** at a `Space` whose `keydown` is canceled, it isn't called. Only the JSDoc of `useCheckableBehavior` says so.
- **Why it is a problem:** an editor shows a member's JSDoc without the function's, so the author of a component that uses the report reads a condition that no longer holds. The interface is internal.
- **Required property:** the member's JSDoc is true for a canceled `Space`.

## Recheck, 2026-12-30

**Files were read at:** `55ca30863`, the head of #1317, with #1313 at r3. This recheck is by another reviewer session than the proof.

**Verdict: the three findings are closed, and nothing holds the unit.** `reviewer-4`, on one sentence of the record, is new. `verify` hadn't finished on this head when I read it.

**Scope:** the diff `d6d3c7089..55ca30863`, the architect's answer, #1313 r3, and the architect's readings and probe. After `d6d3c7089`, only two comments change in `packages/`, so I repeated no affected file and no mutation: the proof's runs stand. I ran one probe of my own, in the three engines.

### The outcome of the findings

- **`reviewer-1`: agreed after one round. I agree with property 4 of #1313 r3,** and the finding is closed with no change of the code.
  - **The property can be tested and is true.** The press value stays at rest in each engine, in the proof's readings, in the architect's and in mine. One `click` fires in the proof's and in the architect's, and my probe doesn't count it.
  - **It still does what #1313 asks.** The issue is about a control that is drawn pressed when nothing is pressed. The case given up is the opposite one, and its `click` is right.
  - **The reason that decides it** is the trial's result: with a press that starts at a repeat, WebKit drew the press in 5 of 6 holds whose every `keydown` was canceled. That is the defect that the unit repairs. I read this in the record and didn't repeat it.
  - **What stays worse than on `main`:** the button shows no press in this case, and on `main` it does. The tier stays A, and it decides nothing.
- **`reviewer-2`: repaired.** The comment in `press.browser.test.ts` and property 3 of #1313 give the true reason. Both agree with `checks/queued-keys.txt`, where no reading in WebKit reaches the case.
- **`reviewer-3`: repaired.** I compared the JSDoc of `CheckableReports.space` with each call in `useCheckableBehavior`. A canceled `keydown` starts no hold, a repeat reports nothing again, and a hold ends at a `keyup`, canceled or not, at `blur` and when the control is disabled. No condition of the old text is lost.

**The limit that the architect adds is right.** In WebKit, the press of a canceled `keydown` can show for a few frames. The proof's sentence _"No sampled frame shows a press"_ is true of its own readings only. Property 1 asks that the press end right after the dispatch, so it holds.

### The record says that the pressed colors follow the browser's press of a key (C), `reviewer-4`, for the architect

- **Current text:** in [`implementation.md`](../implementation.md), under `reviewer-1`: _"In Chromium and WebKit the native button also matches `:active`, which the pressed colors follow."_
- **What is true:** the pressed colors are on `:host(:active)`, and the host doesn't match `:active` while `Space` is held, in any engine. [`repo:RD-156`](../../decisions/RD-156.md) says so too. No color that I read changes during the hold, on five colors of `mx-button`, on the icon button, the list item and the carousel's item.
- **Why it is a problem:** the sentence makes the loss look smaller than it is. The change of shape is the only sign of a key's press that I found, so in the case given up the button shows none.
- **Evidence:** [`checks/recheck-pressed-colors.txt`](checks/recheck-pressed-colors.txt) and its [probe](probes/recheck-pressed-colors.browser.test.ts.txt).
- **What it doesn't change:** property 4 says only that the pressed shape isn't drawn, which is true. My agreement doesn't rest on the sentence.
- **Required property:** the record says what the person sees in the case given up.

# `mx-time-picker` — feature proof

**Files were read at:** `d57aad95c` (`material-x/time-pickers-1`, slot `k`, clean, equal to `origin`), the head of [#1403](https://github.com/ausginer/material-x/pull/1403). **Diff reviewed:** `ec2a7c1d3`, the merge base with `main`, to `d57aad95c`. **Images read at:** `04120c029`, the head of [#1405](https://github.com/ausginer/material-x/pull/1405), recorded from `08668f09a`.

**Governing records:** [`repo:RD-219`](../../decisions/RD-219.md), and the [plan](../../time-pickers-1/time-pickers-plan.md), sessions 1 and 2 with their rows for `mx-time-picker`.

**Verdict: not accepted yet.** Two findings block: `reviewer-1`, the place of the colon, and `reviewer-2`, a write of `mode` that doesn't end the user's switch. `reviewer-3` to `reviewer-6` don't block by themselves, and belong in the same remediation.

**The images: hold all six.** Each one has the colon of `reviewer-1`. Nothing else in them is wrong ([_The images_](#the-images)).

## Findings

| Id | Tier | Blocks | Claim |
| --- | --- | --- | --- |
| `reviewer-1` | A | Yes | The colon is 5.5px below the middle of the digits |
| `reviewer-2` | A | Yes | A write of the `mode` that the attribute has doesn't end the user's switch |
| `reviewer-3` | B | No | The row of the disabled picker doesn't see enabled AM and PM in WebKit |
| `reviewer-4` | B | No | No row reads right-to-left text, and the plan has none |
| `reviewer-5` | B | No | Three sentences of the published documentation are wrong |
| `reviewer-6` | C | No | Three internal comments are wrong |

### `reviewer-1` (A) — the colon is 5.5px below the middle of the digits

- **Contract.** Material's figures draw the two dots in the middle of the digits. No sentence of the page or of the plan says it, so this rests on the figures. T13 reads the colon's color, type and width, and not its place.
- **Current behavior.** In 12 and in 24 hours, in both modes and in each state, the lower dot stands at the foot of the digits.
- **Evidence.** The middle of the digits and of the colon, in pixels from the top of each image ([readings](checks/readings.txt), 1):

  | Image | Digits | Colon |
  | --- | --: | --: |
  | `time-picker-input`, 12 hours | 85.0 | 90.5 |
  | `time-picker-input`, 24 hours | 231.0 | 236.5 |
  | Material, _Inline time picker (input & scroll)_, at twice the size | 367.0 | 367.0 |
  | Material, _Scroll time picker color_, at twice the size | 516.0 | 516.0 |

- **Why it is a problem.** It is visible at a glance, in the middle of the component. The six images would fix it as the look that must not change. The modal picker uses the same `.separator`.
- **Required property.** The middle of the two dots is the middle of the digits' height, in both clocks and both modes, and a row fails when it isn't.

### `reviewer-2` (A) — a write of the `mode` that the attribute has doesn't end the user's switch

- **Contract.** `RD-219` property 5: the switch _"holds until the page writes `mode`"_. T6: _"A write of `mode` […] start[s] again from `mode`"_. The class's JSDoc (`time-picker.ts:150`): _"a write of it ends the switch"_. `time-picker.mdx:147` and `useMode.ts:17` say the same.
- **Current behavior.** Only a write that changes the attribute ends it. With `mode="input"` and a user who switched to scrolling, `picker.mode = 'input'` and `setAttribute('mode', 'input')` do nothing. With `mode="scroll"` it is the same the other way.
- **Evidence.** Read in the three engines ([readings](checks/readings.txt), 2). `useMode` listens through `useAttributes`, which runs a callback only when the old and the new value differ. The one row of T6 for it writes `scroll` where there was no attribute, so it passes.
- **Why it is a problem.** A page that wants its mode back, as when it opens its popover again, writes the value that the documentation tells it to write, and nothing happens. It can't tell, because the switch fires no event.
- **Required property.** The behavior and the contract agree, and a row reads a write of the same value. If the contract is to say _a write that changes `mode`_, that is a change of `RD-219` and the architect's. Session 3 uses the same hook.

### `reviewer-3` (B) — the row of the disabled picker doesn't see enabled AM and PM in WebKit

- **Contract.** T14: _"Disabled, no input changes the value"_.
- **Current behavior.** The picker is right in the three engines: a disabled one takes no focus and no key. The row is at fault, _should take no input while it is disabled_ (`time-picker.browser.test.ts:691`).
- **Evidence.** With AM and PM left out of the controls that get disabled, the row fails in Chromium and Firefox and passes in WebKit, in both modes. With that mutation, `focus()` and ArrowDown change 07:30 to 19:30 in WebKit too ([readings](checks/readings.txt), 3).
- **Required property.** The row fails in each engine when AM and PM stay enabled.

### `reviewer-4` (B) — no row reads right-to-left text, and the plan has none

- **Contract.** `RD-219` property 6: _"The hour stands before the minute, left to right, also in right-to-left text. The period selector and the toggle follow the text's direction."_ This is a finding on the plan too: none of its rows names the sentence.
- **Current behavior.** Right in the three engines ([readings](checks/readings.txt), 4).
- **Evidence.** Without `direction: ltr` in `fields.styles.css`, the minute stands before the hour, and all rows of the picker pass in the three engines.
- **Required property.** A row fails when the hour and the minute change places in right-to-left text, and when the periods and the button don't.

### `reviewer-5` (B) — three sentences of the published documentation are wrong

1. **`time-picker.ts:120`:** _"While the time is typed, Enter in the hour or in the minute submits the form"_. In a typing that Enter or Space opened in `scroll`, Enter submits nothing, as property 13 says and T21 proves. `time-picker.mdx` has it right.
2. **`time-picker.ts:162`:** `error` _"Draws and announces the hour and the minute as invalid"_, and `time-picker.mdx:239` says the same. A scrolled field is announced and not drawn so (`RD-225` property 13). The page says it itself a few lines below, and `mx-scroll-field`'s JSDoc says it right.
3. **`time-picker.mdx:262`:** the numbers _"follow the user's text size as far as they fit"_. At this head a scrolled number grows and its foot is cut from 130% on (#1348). After #1348 the numbers keep their size, by `RD-219` property 17. The sentence is true in neither state, and the comment at `fields.styles.css:27` says the opposite: the numbers keep their size.

**Required property.** Each sentence is true of the element at the head that has it, and the page and the comment on enlarged numbers agree.

### `reviewer-6` (C) — three internal comments are wrong

1. **`useMode.ts:19`:** `change` _"isn't called for `initial`"_. It is, when the user switches back and when the page removes the attribute. Only the start has no call.
2. **`styles/tokens.ts:18`:** the named tokens have _"the motion of a period's corners and of its state layer"_. They move the corners alone, and the state layer has no transition.
3. **`createTimeFields.ts:50`:** a write of the same number _"would end the user's typing"_. It doesn't. Without the condition, the half-typed digit stays, and what goes wrong is that Escape no longer takes the typing back. So T1's row for the half-typed digit passes without the condition, in the three engines, and T8's row for Escape is its witness.

## The images

**My reading and the `baselines` pass agree.** The pass read each image against Material's time pickers page, and holds the six for the colon. I viewed all six and Material's figures, and measured the colon.

| Image | Row | Read against | Verdict |
| --- | --- | --- | --- |
| `time-picker-scroll` | Scrolled, 12 and 24 hours | _Inline time picker_, _Time length_, _Color_ | **Hold:** the colon. The rest is right: 140 and 120px high, the button at the bottom in 24 hours |
| `time-picker-input` | Typed, 12 and 24 hours | _Input time picker_, _Time length_ | **Hold:** the colon. The rest is right |
| `time-picker-error` | Typed, with its message | _States_, 6 | **Hold:** the colon. The rest is right |
| `time-picker-focused-hour` | The keyboard focus on the hour | _States_, 3 | **Hold:** the colon. The rest is right |
| `time-picker-disabled` | Disabled, which the plan doesn't list and the report names | _States_, 5 | **Hold:** the colon. The rest is right |
| `time-picker-forced-colors` | Scrolled, typed with an error, and disabled | The page has nothing on forced colors: T15 and visible defects alone | **Hold:** the colon. The rest is right |

**Not a finding: the focus ring touches the colon** by about 1px. Material's own sizes give it: 16px between the fields, dots 8px wide, and a ring that ends 5px outside the field. The pass left it to my judgment.

**#1405 shouldn't merge.** The repair of `reviewer-1` changes each image, so the unit needs a new proposal and an inspection of all its images.

## What holds

- **The rows** T1, T2, T4 to T8, T11, T13 to T15, T17, T20, T21, T23, T26 and T27 exist for `mx-time-picker` and pass, with the limits of `reviewer-1` to `reviewer-4`.
- **Typing** never gives a time that doesn't exist ([readings](checks/readings.txt), 5).
- **`getLanguage`** in place of the scroll field's own copy reads the same `lang`. The scroll field's and the date picker's rows pass.
- **The status sentences** of `RD-219` and `RD-125` name #1403 for this element's part alone.
- **The known limit** of the `capture` listener is as the report says, now measured: the document's capture listener gets the field's `input` with the old time, and then the picker's.
- **The site:** its whole suite passes in Chromium at this head, in `verify`. This closes what the implementer's report leaves open.

## Comments

The `comments` agent read the sources of `src/time-picker/` whole, its tests, `getLanguage.ts`, `useValueRestore.ts` and the sources that the claims depend on. Its growth report: _"No JSDoc of an exported declaration or its member changed."_ It has five findings. I confirmed each in the code: they are `reviewer-2`, points 1 and 3 of `reviewer-5`, and points 1 and 2 of `reviewer-6`.

One JSDoc goes, of the scroll field's private `readLanguage`. Its two facts are that `undefined` is the browser's language and that an empty `lang` names none. Neither is a condition for the caller.

## Engines and mutations

**The affected files,** one engine at a time ([runs](checks/runs.txt)):

| Engine | Files | Result |
| --- | --: | --- |
| Chromium | 65 | Pass. One packaging row timed out on the busy machine and passes alone |
| Firefox | 28 | Pass |
| WebKit | 28 | Pass, but for the third row of #1404, which passes when its file runs alone |

Firefox and WebKit ran fewer files. I left out the node tests, the slider's and the text fields', which only a changed type reaches, the tabs', and those of the scroll field's and the date picker's files that don't read a language.

**`verify` fails on this head,** in [run 53217429385](https://github.com/ausginer/material-x/actions/runs/53217429385), only because the six visual rows have no reference image yet. Nothing is accepted before it passes.

**Mutations that I ran** in the three engines ([output](checks/mutations.txt)):

- **Caught in each engine, 23:** the form value with seconds, rounded seconds, an equal write, the reset, the fields' events, the period's `input`, the kept period, the move to the minute, a switch that writes `mode`, an ignored `lang`, a change of the own `lang`, `focus()`, `error` on the minute, the description, `Temporal` at import, no hook for Enter, the prerendered time, the restored time, the early upgrade, the press target, the space above the support text, the distance between numbers, and the button's place in 24 hours.
- **Caught in Chromium and Firefox, not in WebKit:** AM and PM left enabled (`reviewer-3`).
- **Survived:** the order in right-to-left text (`reviewer-4`).
- **Survived, with the same behavior:** core's hook called for each of the two fields. The hook counts hosts, so the picker still counts once.
- **Survived, without a difference that I found:** `forced-color-adjust: none` on the chosen period. The screenshot that I compared cuts a part of AM, so I don't call it equivalent.
- **Caught in Chromium and Firefox:** the fill of the chosen period in forced colors. The rows of forced colors don't run in WebKit.

**Read from the implementer's Chromium record:** T27's two, a period of a fixed width and a colon that grows, T13's 4px between the periods, and T13's space for a support text that isn't there.

## Not covered

- The whole suite of the package in Firefox and WebKit, which the merge queue runs.
- `main` after the merge base. It has #1354, which changes the scroll field, so the picker's rows run again after the merge.
- The focus of a prerendered picker (#1398), a real phone, Safari and a screen reader.

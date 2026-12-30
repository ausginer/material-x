# A canceled key: the implementation

For #1310 r1, #1311 r1, #1312 r1 and #1313 r1, from `06d594feb`.

## What changed

- **#1310:** the `keydown` listener of `useSelectKeyboard` ignores a canceled key.
- **#1311:** `useCheckableBehavior` ignores a canceled `keydown`. A canceled `keyup` of `Space` ends the hold and activates nothing.
- **#1312:** the snackbar's `Escape` listener ignores a canceled key. The element's JSDoc says so too.
- **#1313:** `usePress` starts the press in the `keydown`, and reads the cancellation in a task after the dispatch.
- The pages of the select, the checkbox, the radio, the switch and the snackbar say how a page keeps a key.

## What the contract doesn't name

A task of `usePress` can run after a second `Space` has gone down, when the page's main thread was busy. With the trial patch, a canceled first key would then end the second key's press. Each `keydown` therefore clears the task of the one before it.

**The architect's ruling, 2026-12-30:** the case is property 3 of #1313 r2, and the code stands as it is at `4e9d68c24`. Real keys reach the case in Chromium and Firefox ([readings](checks/queued-keys.txt), [probe](probes/queued-keys.mjs.txt)).

## The architect's answer to the feature proof, 2026-12-30

The [feature proof](reviews/feature-proof-claude.md) read `d6d3c7089`. Its three findings are answered here, and #1313 is at r3.

- **`reviewer-1`: the press stays as it is, and #1313 property 4 names the case.** A repeat of a held `Space` starts no press, as `repo:RD-156` property 3 says. When the page cancels only the first `keydown`, the browser presses the button at a repeat and fires `click`, and the shape doesn't change.
  - **What is given up** is the change of shape, and with it the only sign of the press: the button looks as it does at rest until the `click` at the release. The pressed colors are on `:host(:active)`, and a key makes the host `:active` in no engine, as `repo:RD-156` says, so no color changes at a held `Space`, canceled or not. The native button's `:active` in Chromium and WebKit changes nothing that is drawn ([readings](reviews/checks/recheck-pressed-colors.txt)). The `click` is the browser's, as on a native button. The same holds when focus reaches the button while `Space` is already held, on `main` too.
  - **Why a repeat doesn't start the press:** its cancellation is known only in a task after its dispatch. A press that starts in the `keydown` of a repeat matches the browser in both cases. But in a hold whose every `keydown` is canceled, WebKit then drew it pressed in 5 of 6 readings, up to its full press. That is the case that #1313 repairs, and the more usual one ([readings](checks/held-repeats-variants.txt), [probe](probes/held-repeats-variants.browser.test.ts.txt)).
  - **Not tried:** a repeat whose press starts in the task. Every end of the press would then have to clear that task, or a late one would leave the button pressed. The case isn't worth that code.
- **`reviewer-2`: accepted.** #1313 property 3 has the true reason for the dispatched events: they reach the case in each engine, and real keys don't. The implementer repairs the row's comment.
- **`reviewer-3`: accepted.** The implementer repairs the JSDoc of `CheckableReports.space`.
- **`reviewer-4` of the recheck: accepted,** and repaired in the first item of `reviewer-1`. The pressed colors don't follow a key, so the case given up shows no sign of the press. Property 4 of #1313 doesn't change, because it says only that the pressed shape isn't drawn.

**A limit that these readings add:** with the unit's code, the press of a canceled `keydown` showed for a few frames in WebKit in 2 of 6 readings, both of a button in a group. The greatest press value was 0.22, and a width changed by 1.1 px. WebKit can draw a frame between the `keydown` and the task, and the machine was busy. The press then ended while the key was held, so property 1 holds. A press that starts in the `keydown`, which property 2 requires, can't exclude it.

## Witnesses, in Chromium

| Source | The new rows |
| --- | --- |
| The unit's rows on the old source | 24 fail, 1 passes |
| The unit | 25 pass |
| The unit without `clearTimeout` in `usePress` | _should press by a Space that follows a canceled one in the same task_ fails |

The one row that passes on the old source is the row of the last line. #1313's property 2 has its existing row in `button-group-press-styles.browser.test.ts`, which passes.

## Checks

- The `browser` and `spec` files of `tests/{select,core,checkbox,radio,switch,snackbar,button,button-group,list,carousel}` in Chromium: 5282 passed, 5 skipped.
- Format, lint and typecheck of material-x, the spelling check, and the size budgets pass. The scan for legacy patterns has no finding.

## Not checked

- Firefox, WebKit and Safari with this code. The architect read the trial in Playwright's Firefox and WebKit.
- The other controls that use `usePress`, such as the icon buttons and the carousel's button item, have no row for a canceled key.
- A snackbar in a modal dialog, at a canceled `Escape`.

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

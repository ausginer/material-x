# #401: WebKit applies a change of reduced motion to elements connected afterwards

The implementer's report for #401 r5, decisions read at `e2d372ee9`. The contract is #401's body: `repo:RD-84` property 4 and #401's properties 1 to 3.

## The repair

`packages/material-x/src/core/utils/useCore.ts` listens to `matchMedia('(prefers-reduced-motion: reduce)')`, once per page. At each change it inserts an empty `:host{}` rule into the host sheet that `useCore` adopts into every element's shadow root, and deletes it again. In WebKit, a change to a sheet that a drawn shadow root adopted makes the shadow roots that adopt it evaluate their `@media` rules again, those of their other sheets included. So every material-x element connected after the change draws by the new setting.

The listener runs in every engine, with no engine detection. It costs one rule insertion and deletion on a rare event, and a style update of the elements that adopt the host sheet.

## Readings

[`checks/r401-probes.txt`](checks/r401-probes.txt), from [`probes/r401-repair.browser.test.ts.txt`](probes/r401-repair.browser.test.ts.txt) and [`probes/r401-foreign.browser.test.ts.txt`](probes/r401-foreign.browser.test.ts.txt), in Playwright's WebKit and Chromium:

- **Not a repair in WebKit:** a `style` attribute in the template, empty or not; an empty `matchMedia` listener; adoptedStyleSheets assigned again on connection; a per-root empty second sheet; a shared second sheet left alone; an inline style on the host; toggling the sheet's `disabled` at the change; a rule inserted and deleted at the change in a sheet that no shadow root adopts, or in a sheet that the document adopts.
- **A repair in WebKit:** an inline style set on an inner element in the constructor, on each instance; and a rule inserted and deleted at the change, or `replaceSync`, in a sheet that an earlier drawn root adopted. A sheet that no drawn root had adopted yet, changed in the same way, isn't one.
- **The stale state reaches beyond one sheet.** In the repair probe, once WebKit has kept a stale result, the first instance of an element defined later, with a sheet of its own, keeps the stale result too, until a repair runs.
- **The page's first material-x element after another library's element:** with the repair, a plain custom element of another sheet drawn and removed, reduced motion turned on, then the page's first `mx-loading-indicator` runs the rotation alone in WebKit and Chromium. The same with an `mx-button` drawn and removed first.

## Witnesses

- `tests/loading-indicator/loading-indicator.browser.test.ts`: the two `#401` rows, `repo:RD-84` property 4 and #401's property 1, are plain rows.
- `tests/progress-indicator/linear-progress-indicator.browser.test.ts` and `circular-progress-indicator.browser.test.ts`: the `#401` rows of #401's property 3 are plain rows.
- `tests/select/select-motion.browser.test.ts`: a new row for #401's property 2, a select drawn and removed, reduced motion turned on, a select connected and opened, reading its menu's animation and transition durations and its `::after` transition duration.
- **Mutation.** With the listener's two calls removed, in WebKit, the loading indicator's two rows and the linear and circular indicators' rows fail, four rows. The select's row passes with and without the repair, so it doesn't discriminate in today's WebKit. That answers #401's _Not read_ question: today's WebKit doesn't fail property 2's row.

The pages' and `accessibility.md`'s Safari sentences are removed, as property 3 asks. #401's body carries their text. The comments in the tests and in `circular-progress-indicator.ts` that described WebKit's stale result no longer say it.

## Verification

- WebKit: the four component test files and `switch-motion.browser.test.ts`, 145 passed and 1 skipped, and 5 passed.
- Chromium: the same five files, 151 passed, and the package's whole browser suite.
- Format, lint and the package's typecheck on each changed file. `useCore.ts` keeps an assertion that oxlint calls unnecessary, under an `oxlint-disable-next-line` comment: the typecheck and oxlint read the `.css.ts` import as a sheet, and ESLint's type program reads it as an unresolved type and reports each call on it.

## Limits

- Playwright's builds and emulation, not Safari on macOS or iOS, and not a real change of the system setting.
- Only `prefers-reduced-motion` is listened to. The package's `@media (forced-colors: active)` rules have the same mechanism, and WebKit has no forced colours.
- `tests/select/select-motion.browser.test.ts` and `tests/navigation/navigation-item-reduced-motion.browser.test.ts` say in their headers that WebKit keeps a stale duration once the select's popover animation or the item's fill transition has run in a document, and run in files of their own for it. Those may be this fault, now repaired. This unit didn't read it.
- WebKit's code wasn't read, and no WebKit bug report is filed.

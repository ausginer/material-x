# `mx-select` — implementation report

**Written by the implementer on 2026-11-29,** on the coordinator's task for #334, on `material-x/select-1` from `6ab33d4d9`, which merges `origin/main` at `b8b21286f`. It implements unit 1 of the [plan](select-plan.md) and [`repo:RD-72`](../decisions/RD-72.md).

## Outcome

- **Core,** `packages/core/src/`: `utils/Typeahead.ts` and `utils/ActiveDescendant.ts`, two public classes, each with an entry in `files.json`, `docs/api.ts`, a row in the README's _Utils_, JSDoc and rows in `tests/utils/`. `useValidatable` takes the host's `ElementInternals` and an anchor, as an overload, with rows in `tests/traits/validatable.browser.test.ts`.
- **The field's shared styles,** `packages/material-x/src/core/styles/field/`: the text field's layout, label, outline, icons and supporting text (`field.styles.css`, `disabled.styles.css`, `outlined.styles.css`) and its token utilities (`utils.ts`), moved from `text-field/styles/`. The native input's own rules stay in `text-field/styles/default/input.styles.css`, which comes before the shared sheet, because `all: unset` must come first. The text field's CSS is the same declarations in that order.
- **The select,** `packages/material-x/src/select/`: `select.ts`, `option.ts`, `select-context.ts`, the templates, the filled and outlined token packages of `md.comp.filled-select` and `md.comp.outlined-select`, the field's and the menu's styles and the option's. `files.json` has `select/option` and `select/select`, `package.json`'s `files` has `select`, and `react.ts` both elements.
- **Docs:** JSDoc on both classes, `select.stories.tsx` and `select.mdx`.
- **Tests:** `tests/select/` (behavior, accessibility, option, spec, visual), rows for both elements in `tests/axe.browser.test.ts`, the contracts `select.*` in `tests/support/visual-contracts.node.ts`, and `SelectLike` in `traits-baseline`, so each element of the snapshot gains one line. The owner records the visual baselines (`RD-13`).

## For the architect

1. **`select/select` reads 6,876 B Brotli,** over the plan's 6 KB. The plan returns that reading to the architect before review ([Size](#size)).
2. **The field's text isn't `aria-hidden` while the menu is open.** `SE-D6` says it is, on the strength of reading 12, where the open listbox gave the combobox its value. Here the listbox gives none: with the field's text hidden, Chromium's value while open is empty. With it shown, the value is `Banana` closed and open, one copy, which is `SE-D6`'s property. The label's and the supporting text's wrappers are `aria-hidden`, as the plan says, and the value row's witness holds: without them it reads the label too. Why this listbox doesn't contribute and the probe's did wasn't found. The probe's options had no shadow root.
3. **The listbox has no name.** Named as the combobox (by the label slot, `aria-label` or a `<label>`), Chromium takes the listbox's name into the combobox's value while open: `Banana Fruit`. So the value property wins, and axe's `aria-input-field-name` on the open menu is a listed violation, owned by `repo:RD-72`, beside `aria-required-children`, which axe reports because it doesn't see a role given by `ElementInternals`.
4. **The shrunk menu.** `SE-D5`: _a shrunk menu that would show fewer than three options goes above, shrunk there, when there is more room above._ The fallbacks are `--shrunk` below, then above, each with a minimum block size of three items and the menu's padding, then `--fit` below with no minimum. So where neither side has room for three items, the menu shrinks below even if there is more room above. A menu with fewer than three options never reaches `--shrunk`, because it fits a side before then.
5. **The menu grows from its top edge,** also where it opens above the field. No CSS tells the menu which fallback was chosen, so `transform-origin` can't follow it. The component page says so.
6. **Chromium resets the scroll position of an anchored menu that a `@position-try` fallback sizes, while an animation runs on it,** an entry transition from `@starting-style` or a keyframe animation alike. It keeps the position without the animation, and with a menu bounded by its own `max-block-size` and no fallback. So the menu's default slot is its scroll container, and the menu box, which is anchored, sized by a fallback and animated, isn't. The entry is a keyframe animation and the exit a transition with `allow-discrete`. The probe is [`probes/scroll-reset.ts`](probes/scroll-reset.ts), and its reading in the three engines is [`checks/scroll-reset.txt`](checks/scroll-reset.txt).
   - **WebKit drops the scroll position too, at the animation's end,** and there the slot as the scroll container doesn't keep it (`fit keyframes slot`). On `mx-select`, a selected option far down the list is scrolled into view as the menu opens and is out of view after the opening animations, in WebKit only. Firefox keeps the position in every case. The select's probe is [`probes/scroll-reset-select.browser.ts`](probes/scroll-reset-select.browser.ts), and its reading [`checks/scroll-reset-select.txt`](checks/scroll-reset-select.txt): in WebKit the slot scrolls to the option and back to 0 before the animations end. Revealing the option again at `animationend`, and a frame after it, didn't keep it: the slot scrolled back to 0 after each reveal while the select's other transitions (the arrow's turn and the label's float, 350 ms) ran. A position set after they end holds. The select's rows don't read it, because they read the menu before its animations end. Found while committing the probe, after the rulings; it isn't ruled.
7. **`setsize` and `posinset`** aren't in the properties that Chromium's CDP tree gives for implicit values, so the plan's row for them isn't written. The tree is the browser's, and the options are its children, so it computes them.
8. **`tabindex`:** `RD-73`'s `AttributeClaimer` is on #345, which isn't on `main`. The select writes `tabindex="0"` when it connects without one, and a consumer's stands. That is the claim rule's case for an element whose own value never changes. It moves to `AttributeClaimer` once #345 is on `main`.

## What the plan doesn't state

- **An option tells its select when it connects,** through `SELECT_CTX`, the select's context: a call that has the select read its options again. An option parsed with its select upgrades after the select connects, and no mutation of the select's tree reports the upgrade. A row reads a parsed select, and fails without the call. The select observes its own tree for the rest: options added, removed or reordered, their `value`, `disabled` and label text, and the host's `aria-label`, `aria-labelledby` and `aria-describedby`.
- **The option's label** is the text of its default slot with the white space collapsed, and its `value` defaults to it. `option.ts` exports `label()` to the select.
- **Typeahead:** a string's match is searched from the item after the one that was active when the string started, so typing more of a label keeps the item. A repeated character searches from the item after the active one.
- **Keys:** with `Ctrl` or `Meta`, the select handles no key. With `Alt`, only `Alt+ArrowDown` closed and `Alt+ArrowUp` open.
- **A press** on the select's own box outside its parts, and a press on the menu outside an option, change nothing.
- **The dropdown arrow** is `:host::after` in the trailing column, Material's `arrow_drop_down` as a `clip-path`, in the trailing icon's color, at `--md-text-field-trailing-icon-size`.
- **The menu's elevation** is computed on the host, where the elevation's layers are, and drawn by the menu.
- **The option's styles** read the select's menu tokens, which it inherits from the select's host.
- **Literal values** with provenance in `select/styles/default/tokens.ts` and `select/styles/utils.ts`: the field's measurements, as the text field's, and the menu's padding, item padding and gap, a disabled item's opacity, the state layers' `md.sys.state` opacities and the motion.
- **`required` and `error`** are on the internals by `useValidatable`'s new form, and the validation message points at the field's container.

## Rows

All in Chromium, Playwright 1.65 headless, on Linux:

| Suite | Rows |
| --- | --- |
| core, every project | 432 passed, in 30 files |
| material-x `browser` | 1,615 passed and 1 skipped (the select's Firefox-only row), in 34 files |
| material-x `spec` | 1,496 passed and 2 expected fails (the text field's `repo:RF-97` rows), in 19 files |
| material-x `node` | 40 passed, in 3 files |

In Firefox, `select.browser.test.ts`'s RTL rows only: the RTL document row and the Firefox defect row pass. The visual rows are CI's.

## Witnesses

Each mutation was applied, the rows run in Chromium, and the source restored.

| Mutation | Fails |
| --- | --- |
| `Typeahead`: no repeated-character rule | the repeated-character row |
| `Typeahead`: a string searched from the active item | the row that keeps the item while more is typed |
| `Typeahead`: no pause | the 500 ms rows |
| `ActiveDescendant`: `scrollIntoView({ block: 'nearest' })` | core's page row |
| `ActiveDescendant`: no scale | core's scaled-container row |
| `ActiveDescendant`: wrap | the four no-wrap and edge rows |
| the select sets its own value | _should change nothing until the consumer sets the value_ |
| `scrollIntoView()` in place of the reveal | the select's page row. With `block: 'nearest'` the select's rows pass, because the menu is fixed in the top layer, and core's row fails |
| no `pointerdown` record | the press-on-open-field row |
| `max-block-size: 100%` on the base place | the bottom-edge row and the three-options row |
| the wrappers not `aria-hidden` | both value rows |
| the combobox in the shadow tree | the one-node, parent and listbox rows |
| no context call from the option | the parsed-select row |
| the select's CSS from the filled text field's set | the hover label and the focused arrow rows, in both variants |
| the text field without the shared sheet | 132 of its spec rows |

## Size

Brotli bytes, from `just size-reading`, at the base `6ab33d4d9` and at the head:

| Row                                             | Base   | Head   | Change |
| ----------------------------------------------- | ------ | ------ | ------ |
| `select/select`                                 | —      | 6,876  |        |
| `select/option`                                 | —      | 1,566  |        |
| `text-field/text-field`                         | 8,588  | 8,567  | −21    |
| `text-field/multiline-text-field`               | 4,512  | 4,511  | −1     |
| `complete`                                      | 26,920 | 29,383 | +2,463 |
| `complete`, with `select/*` out of `files.json` | 26,920 | 26,963 | +43    |

- **`complete` grows by less than `select/select`,** as the plan expects: the field's styles are shared there.
- **What takes `select/select`'s bytes,** by single ablations, which don't add: the default sheet (field styles, filled tokens, menu tokens and the select's own CSS) 1,579 B; the outlined sheet 255 B; the typeahead 147 B; `useValidatable` 147 B; the menu's tokens in the default sheet 26 B. The rest is the select's and the option's code over core's controllers and traits.
- **Core's new entries,** each bundled alone: `utils/Typeahead` 277 B, `utils/ActiveDescendant` 331 B. `traits/validatable` 788 → 810 B, +22, for the internals' branch.
- **The other material-x rows move by −6 to +61 B.** In checkbox, radio, slider and the switch buttons, up to 44 B is `useValidatable`'s branch, read by rebuilding with the base's `validatable.ts`. The rest, in every row, is the build's private-property list: `.scripts/css/collect-props.ts` gives each `--_*` name in the tree its short name in order, so the select's new names rename the others.

## After Q5

**Written by the implementer on 2026-11-29,** on the coordinator's task, from `5dd75bf63`: the plan's [work list after Q5](select-plan.md#rulings-on-the-implementation), for the owner's Q5 (b) and [#365](https://github.com/ausginer/material-x/issues/365) at r1.

- **The merge.** `23149fef4` merges `origin/main` at `3c6073894`, with `RD-73`'s `AttributeClaimer` (#345) and the cut-over (#353).
  - Core's `README.md`, `docs/api.ts`, `files.json` and `package.json` conflicted, each with `utils/ActiveDescendant` beside `utils/AttributeClaimer`. Both entries are kept.
  - `traits-baseline.json` merged with no conflict and didn't match what the row reads. The branch's `SelectLike` wasn't on main's divider, and main's `DividerLike` wasn't on the select and the option. The merge adds those three lines, and the row passes in Chromium and Firefox.
  - The select imports none of `useClickActivation`, `useFormActivation` and `parseMs`, so no import moves.
- **The switch.** `select.ts` creates an `AttributeClaimer` on the host and claims `tabindex="0"` at each connection, in place of its own write. The two `tabindex` rows pass, unchanged.
- **The rows,** in `select.browser.test.ts`'s popup rows, each titled with `#365`, for a 60-option select in the middle of the viewport, whose menu is shrunk:
  - _should keep the selected option in view after a shrunk menu's opening animations_, with `Item 50` selected (property 1);
  - _should keep the position that ArrowDown reveals while the pointer rests on an option_ (property 2);
  - _should keep a set position while the pointer rests on an option_, at 500 (property 2).
  - In `webkit`, they are `it.fails` (`itFailsInWebKit`). Real Safari, outside the gate, runs them as plain rows, because #365 doesn't read it.
  - **Witness:** run as plain rows in WebKit, each fails on its assertion, with the list's position at 0: `[true, false]` for the option's bottom edge, `0` for `1220`, and `0` for `500`. With the expected failure, the file reads 3 expected fails in WebKit.
- **The limit** is on `select.mdx` in #365's property 3's words. It ends the menu's placement section, just above the Firefox RTL limit, which opens the _Right to left_ section, because this limit isn't about direction.

**Rows,** Playwright 1.65 headless, on Linux:

| Engine | Files | Rows |
| --- | --- | --- |
| Chromium | `tests/select/`, `axe`, `traits-baseline`, `browser` and `spec` | 330 passed and 1 skipped |
| Chromium | core, every project | 471 passed, in 33 files |
| Chromium | material-x `node` | 41 passed, in 3 files |
| WebKit | `select.browser.test.ts` | 104 passed, 3 expected fails, 1 skipped, and 2 failed: the reduced-motion rows, which the next section moves |
| WebKit, twice | `select.browser.test.ts` and `select-motion.browser.test.ts`, after the move | 106 passed, 3 expected fails and 1 skipped; then the same, with the End row failed |
| Chromium | the same two files | 109 passed and 1 skipped |
| Firefox | `select.browser.test.ts`'s RTL rows | 2 passed |
| Firefox | `traits-baseline` | 1 passed |

- **WebKit's reduced-motion rows fail before this work too.** CI's `webkit` job failed them at `6e7f1c338`, along with _should scroll the active option into the menu's view after End_, which passes here. Locally, they fail in the whole file with the new rows and without them, and pass when run alone. The next section reads them.
- **The visual rows** have no baselines on the branch. Nothing here changes what they draw.

### The reduced-motion rows and the End row

**Written by the implementer on 2026-11-29,** on the coordinator's task, after `b2115d850`. Readings: [`checks/reduced-motion-after-animation.txt`](checks/reduced-motion-after-animation.txt), probe [`probes/reduced-motion-after-animation.browser.ts`](probes/reduced-motion-after-animation.browser.ts).

- **No one row leaks.** Run with any one of the file's other `describe` blocks, the label block's single row included, the two rows fail. In a minimal file they fail after a row that opens a select's menu, whether it ends open, closed by `Escape` or by blur, and pass after a row that only connects a select with no value. Which of a closed select's own transitions does the same isn't read.
- **What carries over is WebKit's.** Once a popover's keyframe animation has run in a document, a popover that the same sheet styles and that is created after `prefers-reduced-motion` starts to match keeps the animation's duration. The probe shows it with a plain popover and no `mx-select`: `0.15s` in WebKit, `0s` in Chromium. A select that was open before the change reads `0s` when it opens again. It isn't a defect of `select.ts`.
- **The fix: the two rows are in a file of their own,** `tests/select/select-motion.browser.test.ts`, unchanged, and leave `select.browser.test.ts`. Vitest runs each file in its own document. With the animating file first, the reduced-motion row passes in WebKit. **Witness:** with the select's `@media (prefers-reduced-motion: reduce)` made never to match, both rows fail in WebKit and in Chromium.
- **Not read:** whether a real change of the system setting, rather than Playwright's emulation, does the same in Safari. A WebKit bug report: none is filed.
- **The End row isn't fixed. It is #365's loss, and it is flaky in WebKit.** CI read `Item 29`'s bottom at 1238.4 against the menu's 592, so the list was back at the top. The select is at the page's top with 30 options, so its menu is shrunk. With the keyboard only and the pointer in the page's corner, a reveal is lost in WebKit and not every time: 15 `ArrowDown` revealed 144 and were back at 0 600 ms later, while `End` after them kept 816. Settling the opening's animations before `End` doesn't keep it. As written, the row passes in one local WebKit run and fails in the next. #365's body says that with the pointer away from the menu, the reveal of `ArrowDown` holds after the opening. These readings contradict it.

**Size,** Brotli bytes from `just size-reading`, on the merged tree, without and with the switch:

| Row             | Without | With   | Change |
| --------------- | ------- | ------ | ------ |
| `select/select` | 6,875   | 7,044  | +169   |
| `select/option` | 1,566   | 1,566  | 0      |
| `complete`      | 29,713  | 29,650 | −63    |

- **`select/select` takes `AttributeClaimer`,** which it didn't import before.
- **`complete` shrinks,** because the sortable list item already brings `AttributeClaimer` there, and the select's own write goes.
- **No other row moves.**

## After ruling 10

**Written by the implementer on 2026-11-29,** on the coordinator's task, from `9616ce37e`: the plan's [work list after ruling 10](select-plan.md#rulings-on-the-implementation), for [#365](https://github.com/ausginer/material-x/issues/365) at r2.

- **The rows of property 3,** each skipped in WebKit by `itSkippedInWebKit`, with `#365` in its title:
  - _should scroll the active option into the menu's view after End (#365)_, in `mx-select active option in view`. Its body doesn't change.
  - _should keep the position that ArrowDown reveals with the pointer away from the menu (#365)_, new, beside the other #365 rows. A shrunk menu opens with no selection, and its opening's animations settle. Before the menu opens, the row moves the pointer to the page's corner, (1, 1), which the menu doesn't cover, so the pointer is away from the menu whether the row runs alone or after the other #365 rows. In a whole-file run, neither the menu nor an option matches `:hover` at the row's reads, in Chromium or in WebKit. It presses `ArrowDown` once for each option in the list's view, so the last press makes the first option below the view active. The row reads that option in the view, a position above 0, and the same position 500 ms later.
- **Property 3's witness** ([reading](checks/keyboard-reveal-20.txt)): with the skip removed, each row ran 20 times in a row in WebKit, one process per run.
  - The `End` row passed 16 times and failed 4, at runs 4, 7, 8 and 19.
  - The `ArrowDown` row, run alone, failed all 20, with the position back at 0 from a reveal of 20. These runs are before the row moved its pointer, and alone the pointer was at the setup's corner.
  - Neither passes all 20, so each tells today's WebKit from the repair. The [feature proof](../reviews/select-1/feature-proof-ruling-10-claude.md) reads WebKit passing the `ArrowDown` row on some whole-file runs, so it is skipped there and not an expected failure, as property 4 says.
- **The limit** on `select.mdx` is property 4's sentence, with the keyboard clause.
- **Rows:** in WebKit, `select.browser.test.ts` and `select-motion.browser.test.ts` read 105 passed, 3 expected fails and 3 skipped: the two property 3 rows and the Firefox-only row. In Chromium, 110 passed and 1 skipped.
- **The next `verify`** is the run on the push of this section's commit. Its result goes to the coordinator.

## Not done

- **The documentation unit,** unit 2 of the plan, after the merge.
- **Visual baselines,** which the owner records.
- **Firefox and WebKit** beyond the RTL rows: CI's.

# `@ydinjs/core` without `useEvents`, `useSlot` and `useKeyboard` — report

**Unit:** #739, on `core/drop-use-slot-1` (slot `c`), from `54eadb4a4`. **Governing records:** [`repo:RD-176`](../decisions/RD-176.md), which supersedes `repo:RD-174`; the [plan](drop-use-slot-plan.md), with its work list, the rulings of its tables, the order audit and rows W-1 to W-8; the [reading](checks/disconnected.txt) and [probe](probes/disconnected.mjs) of the platform while a control is out. Implemented by the implementer on 2026-12-14.

**Outcome:** `RD-176` properties 1 to 6 and 8, and property 7's README part, hold at the head in Chromium. Each witness mutation fails its rows. One ruling of the plan's table was wrong and was changed on the owner's answer, as described in [_Departure from the plan_](#departure-from-the-plan-the-ripple). `CONTRIBUTING.md` and `architecture.md` change in #749, not here.

## What changed

- **Core** (`packages/core`): `useEvents`, `useSlot` and `useKeyboard` are removed with their `exports` entries, their `files.json` entries, their README rows and their four test files. `useClickActivation` adds its capture `click` listener to the host when it is called. `useRovingTabindex` finds its slot in `host.shadowRoot` when it is called and adds its `slotchange`, `keydown`, `focusin` and `focusout` listeners there. `useFormActivation(host, target)` gives the host's native button a command on itself. It submits or resets in the button's `command` listener, only while the host is in the document. Its `submit` listener on the form lives only while `requestSubmit()` runs, and an `AbortController` removes it. The README says that a component calls its hooks in its constructor.
- **material-x:** each of the 28 `useEvents` calls of the plan's first table is now one `addEventListener` per event on its target, where the call was, with its options. Each of the 10 `useSlot` calls of the second table is now a `slotchange` listener on its slot. The four calls that use the nodes read `assignedNodes()` in the listener. The checks of item 3 are added: `useCheckableBehavior`, `useSwitchBehavior` and `mx-filter-chip` fire `input` and `change` only while the host is in the document; `mx-select` opens its menu from a `click` only then; the tooltip shows from a `click` only then. `mx-button` and `mx-icon-button` call `useClickActivation(this, target)` and `useFormActivation(this, target)` with their `.host` button.
- **The ripple** starts nothing at a `click` while its host is out of the document (below).

## Departure from the plan: the ripple

**What the implementation found.** Once the listeners are permanent, the ripple's `click` listener on the host runs while the host is out of the document. It starts a ripple, which reads `--_ripple-duration` through `useCSSProps`. With no computed style, `useCSSProps` throws `CSSVariableError`. So a `click()` of a disconnected `mx-button`, `mx-icon-button`, `mx-checkbox`, `mx-switch-button` or `mx-filter-chip`, or of an `mx-button` anchor of a removed tooltip, reported an error. `RD-176` property 5.2 forbids that. The plan's first table ruled the ripple _"as in the document"_, and its work item 5 allowed no check beyond item 3's.

**The owner's answer, 2026-12-14:** `RD-176` governs, and its _Rejected_ list already allows a check where property 5.1 or 5.2 needs one, so no amendment is required. The check goes only in the ripple's `click` listener. Its `pointerdown`, `contextmenu`, `pointerup`, `pointerleave` and `pointercancel` listeners stay without one: real input can't reach a disconnected host, and property 5 excludes events that the page creates and dispatches itself. `useCSSProps` and the other core hooks don't change. W-5 gains rows, with a mutation.

**So the plan's table reads, for `core/animations/ripple/ripple.ts`:** ruling _"starts nothing while out (5.2)"_, in place of _"as in the document"_. The plan's _Not read_ item, whether a ripple that a `click()` starts while the host is out shows after a quick append, no longer applies: no ripple starts.

## Rows and witnesses

All rows ran in Chromium. CI's `verify` runs Firefox and WebKit ([rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review)).

| # | Result in Chromium |
| --- | --- |
| W-1 | `RF-131`'s rows in `tests/slotted-content.browser.test.ts` and core's `useRovingTabindex` row _"should choose the tab stop in a host that was built while out"_ pass unchanged. Each of the four mutations fails its rows (below) |
| W-2 | New in `tests/checkbox/checkbox.browser.test.ts`, _mx-checkbox's host listeners_: a capture listener that the page adds before the first connection, after it, or before a move sees one `click` for each `click()` |
| W-3 | Core: the four rows of `useFormActivation` pass, with the host's native button in the fixture. New: a cancellation by a listener added after the connection, for the host's `click` and the button's `click`; one added after a move; the form's next submission after a refused one names the other button. material-x, new in `tests/button/button.browser.test.ts`: a `click` listener that the page adds to an `mx-button` after it connects, and that cancels the click, prevents the submission |
| W-4 | New: `mx-checkbox`, `mx-switch-button` and `mx-filter-chip` out of the document fire one `click` and no `input` or `change` at `click()`. An `mx-button` of type `submit` in a form that is out submits nothing, and the form's `requestSubmit()` once it is in has no submitter. One of type `reset` leaves the form's values |
| W-5 | New: no error at a `click()` of an `mx-select`'s label element, of a persistent rich tooltip's anchor, or of a disconnected `mx-button`, `mx-icon-button`, `mx-checkbox`, `mx-switch-button` or `mx-filter-chip` (the owner's rows for the ripple) |
| W-6 | Core: `Test Files 34 passed (34)`, `Tests 573 passed (573)`. material-x browser project: see [below](#w-6-material-xs-browser-suite) |
| W-7 | `rg -n 'useEvents\|useSlot\|useKeyboard' packages --glob '!**/node_modules/**'` finds only `useSlottedStates` in `button-group/styles`, a different identifier that the pattern matches by prefix, once the build outputs of the removed modules are cleaned. `aube exec just typecheck` passes in `packages/core` and `packages/material-x`, `aube exec just typecheck-declarations` at the root passes, and `aube exec just docs-build` completes |
| W-8 | [Below](#w-8-size) |

### Mutations

Each mutation was run with `@ydinjs/mutator`, in Chromium, from [`witnesses.mutations.ts`](witnesses.mutations.ts). The full run is at `c9abb435b`: [`checks/witnesses-chromium.md`](checks/witnesses-chromium.md), with the [JSON report](checks/witnesses-chromium.json). Unmutated: 571 rows ran, 0 failed, 1 skipped. The `useRovingTabindex` mutation was run again at `b426ea18a`, which changes only the mutation file: [`checks/witness-roving-chromium.md`](checks/witness-roving-chromium.md).

A listener _tied to the connection_ is added at each connection and removed at the disconnection, as the `useEvents` and `useSlot` callers' listeners were.

| Mutation | Rows that fail in Chromium |
| --- | --- |
| W-1: `useRovingTabindex`'s `slotchange` listener tied to the connection | 11: core's two _"built while out"_ rows, the eight _"cloned before the first connect"_ and _"cloned while the host is out"_ rows, and the connected group's _"with the rest after the first button is removed … changes while it is out"_ tab-stop row |
| W-1: `TextFieldCore`'s `slotchange` listeners tied to the connection | 11: the label rows and the support and counter rows |
| W-1: `ListItemCore`'s `lead` listener tied to the connection | 2: the large-image rows |
| W-1: `useHasSlottedPolyfill`'s listeners tied to the connection | 10: the _"should be shown when the content"_ rows |
| W-2: `useCheckableBehavior`'s host listeners tied to the connection | 2: the listener added before the first connection and before a move |
| W-3: `useFormActivation` submits in a `click` listener on the host, tied to the connection | 4: core's three rows of a listener added after the connection or a move, and `mx-button`'s row |
| W-3: the `submit` listener lives for one `submit` event (`once`, as at `e1be99747`) | 1: the refused submission's row |
| W-4: each check of `useCheckableBehavior`, `useSwitchBehavior` and `mx-filter-chip` removed | 1 each: the component's _"fire one click and no input or change"_ row |
| W-4: `useFormActivation`'s check removed | 1: `mx-button`'s reset row |
| W-5: `mx-select`'s check removed | 1 |
| W-5: the tooltip's check removed | 1 |
| W-5: the ripple's check removed | 6: the five components' _"report no error"_ rows and the rich tooltip's row |

**Where the plan's prediction was too broad:**

- **The `useRovingTabindex` mutation fails one of the connected group's four tab-stop rows, not four.** In the other three, the tab stop that the row expects is the group's first button. Tab reaches the first button whether or not the controller read the slot, so those rows can't see the mutation. Core's 10 rows and the fourth group row fail. The first run listed all four group rows and reported them _missed_. The mutation file now names the rows that can see the mutation, and the rerun is _as expected_.
- **`useFormActivation`'s check is seen only by the reset row.** A form that is out of the document isn't submitted by `requestSubmit()` ([reading](checks/disconnected.txt)). So without the check, the two submit rows of W-4 still pass. The reset row fails, because `form.reset()` resets a form that is out.

**Engines.** W-4's mutations depend on whether a button that is out fires its command. By the reading, Chromium and WebKit fire it and Firefox doesn't, so in Firefox W-4's mutations should survive. The implementer ran Chromium only. The feature proof reads the mutations in Firefox and WebKit.

### W-6: material-x's browser suite

Before the ripple's check and its rows, the browser project passed in Chromium except the new rich-tooltip row: `Tests 1 failed | 4297 passed | 16 skipped (4314)`. That failure found the ripple. After the ripple's check, the six changed test files pass: `Tests 357 passed | 1 skipped (358)`. The unmutated run inside each mutator run passed: 571 rows, core's two files and material-x's seven. Two later runs of the whole project at the head were cut short by the machine's load (load average 34 on 12 cores, from other sessions). The browser connection closed, and `locator.hover` and one sortable-list row timed out. Those are timeouts, not assertions. At the head, the project was then run one directory at a time, with the top-level files as one more run. Every directory passed, except for failures that a rerun of their file alone didn't reproduce. Those were a closed browser connection, `locator.hover` timeouts, and one row each of `button-group-disabled`, `ripple`, `select` and `tooltip` during load peaks. On rerun, `tests/core/animations/ripple.browser.test.ts` gave 30 of 30, `button-group-disabled` 68 of 68, `tests/select/` 158 passed and 1 skipped, `tests/tooltip/` 100 passed and 2 skipped, `tests/badge/` 23, `tests/chip/` 133 and `tests/slider/` 293. No row failed an assertion on two runs.

### W-8: size

`aube exec just size` in `packages/core` and `packages/material-x`, at the head and at the merge base with `origin/main` (`e1be99747`, in a scratch worktree with the same builds), in one session. Brotli bytes, from `size-limit-preset-rolldown`.

- **Core:** its one row, `element`, reads 285 at both. That row's graph doesn't reach `controllers/`, so it can't see this change (`CONTRIBUTING.md` §15).
- **material-x:** 44 of 56 rows move, and 12 don't. The rows that don't move are `badge`, `button-group`, `card`, `divider`, `icon`, `loading-indicator`, `navigation-bar`, `linear-progress-indicator`, `circular-progress-indicator`, `list`, `sortable-list` and `tab-panel`. None of their entries reaches a hook that changed.

| Row                                   | `e1be99747` |  head |    Δ |
| ------------------------------------- | ----------: | ----: | ---: |
| `button/button`                       |        7526 |  7522 |   -4 |
| `button/icon-button`                  |        7789 |  7839 |  +50 |
| `button/link-button`                  |        7500 |  7450 |  -50 |
| `button/link-icon-button`             |        7896 |  7842 |  -54 |
| `button/switch-button`                |        8079 |  8015 |  -64 |
| `button/switch-icon-button`           |        8515 |  8401 | -114 |
| `button/split-button`                 |       11180 | 11163 |  -17 |
| `button-group/connected-button-group` |        5855 |  5703 | -152 |
| `card/link-card`                      |        4151 |  4101 |  -50 |
| `card/button-card`                    |        4047 |  4004 |  -43 |
| `checkbox/checkbox`                   |        5452 |  5408 |  -44 |
| `chip/assist-chip`                    |        4590 |  4495 |  -95 |
| `chip/chip-set`                       |        4031 |  3906 | -125 |
| `chip/filter-chip`                    |        5121 |  5025 |  -96 |
| `chip/input-chip`                     |        5504 |  5428 |  -76 |
| `chip/suggestion-chip`                |        4601 |  4508 |  -93 |
| `dialog/dialog`                       |        3863 |  3749 | -114 |
| `fab/fab`                             |        5157 |  5101 |  -56 |
| `fab/link-fab`                        |        5194 |  5151 |  -43 |
| `menu/menu`                           |        4676 |  4545 | -131 |
| `menu/menu-item`                      |        2338 |  2220 | -118 |
| `navigation/navigation-item`          |        4580 |  4528 |  -52 |
| `navigation/navigation-rail`          |        2753 |  2701 |  -52 |
| `list/list-item`                      |        3264 |  3212 |  -52 |
| `list/list-button-item`               |        7431 |  7353 |  -78 |
| `list/list-link-item`                 |        7713 |  7612 | -101 |
| `radio/radio`                         |        4885 |  4831 |  -54 |
| `search/search-bar`                   |        3866 |  3776 |  -90 |
| `search/search-view`                  |        4234 |  4120 | -114 |
| `select/option`                       |        2407 |  2380 |  -27 |
| `select/select`                       |        9430 |  9332 |  -98 |
| `slider/slider`                       |        4565 |  4446 | -119 |
| `snackbar/snackbar`                   |        2716 |  2585 | -131 |
| `switch/switch`                       |        6943 |  6815 | -128 |
| `tabs/tabs`                           |        4048 |  3924 | -124 |
| `tabs/tab`                            |        4983 |  4857 | -126 |
| `tabs/link-tabs`                      |        3638 |  3500 | -138 |
| `tabs/link-tab`                       |        5030 |  4959 |  -71 |
| `text-field/multiline-text-field`     |        5365 |  5252 | -113 |
| `text-field/text-field`               |       11447 | 11399 |  -48 |
| `tooltip/rich-tooltip`                |        3253 |  3137 | -116 |
| `tooltip/tooltip`                     |        2503 |  2415 |  -88 |
| `top-app-bar/top-app-bar`             |        1821 |  1791 |  -30 |
| `complete`                            |       54477 | 54464 |  -13 |

**Why they move.** An entry that bundled `useEvents` loses its map of listeners, its loop and its connection controller. Each of its calls becomes direct `addEventListener` calls. An entry with one or two calls gains little from that, so the saving is largest where `useEvents` was most of the event code: `connected-button-group` −152, `menu` −131 and `snackbar` −131. `mx-icon-button` grows by 50: it gains `useClickActivation` and the command wiring of `useFormActivation`, and before this it had neither. `mx-button` gains the same and loses `useEvents`, so it nets −4. `complete` moves by only −13: it bundled `useEvents` once for every caller, and the direct calls repeat `addEventListener` at each site. The joint figure is the one booked; no ablation was taken.

## The amendment of 2026-12-15

`RD-176` property 8 and the plan's [_The amendment's work_](drop-use-slot-plan.md#the-amendments-work), from `6945e7ae0`, implemented on 2026-12-15 as `7a3193419`. Every local run is Chromium's.

### What changed

- **`useClickActivation`** returns for a `click` aimed at the host that is already cancelled. Nothing else in the hook changes. Its JSDoc states properties 8.1 to 8.3.
- **The `@event click`** of `mx-button`, `mx-icon-button`, `mx-switch-button`, `mx-switch-icon-button` and `mx-filter-chip` says that a disabled element fires none, for the four buttons also when their group disables them, and that a capture listener above the element sees a `click` aimed at it and then its replacement, unless a listener has cancelled it.
- **`reviewer-1`** of the [feature proof](../reviews/drop-use-slot-1/feature-proof-claude.md): `checks/witnesses-chromium.json` and `checks/witness-roving-chromium.json` are formatted with `oxfmt`, with no change to their data. The root's `oxfmt --check`, the step of `fmt-check` that failed, passes.

### Rows and mutations

| # | Result in Chromium |
| --- | --- |
| W-9 | New in `tests/button/button.browser.test.ts`, for `mx-button` and `mx-icon-button`: at a `click()` of the host, a capture listener above it sees two clicks, and the host's listener and a bubbling one above it see one each |
| W-10 | New in core's `useClickActivation.browser.test.ts`: a `click` that a capture listener on the parent cancelled, the first only, gives the target no `click`, and the parent's bubbling listener sees one, cancelled. New in `button.browser.test.ts`: with the same listener on the form, an `mx-button` of type `submit` doesn't submit |
| W-11 | New in `button.browser.test.ts`, for both elements: while only the group disables the button, a `click()` of the host fires no `click` at the host and submits nothing |

[`witnesses.mutations.ts`](witnesses.mutations.ts) gains three mutations, and the whole file was run at `7a3193419` ([summary](checks/witnesses-amendment-chromium.md), [JSON](checks/witnesses-amendment-chromium.json)). Unmutated: 581 rows ran, 0 failed, 1 skipped. The 14 earlier mutations fail as many rows as before. The new ones:

| Mutation | Rows that fail in Chromium |
| --- | --- |
| W-9, W-11: `mx-button` doesn't call `useClickActivation` | 6: its two rows, and four existing rows of its form activation, whose `click()` of the host then reaches no native button |
| W-9, W-11: `mx-icon-button` doesn't call `useClickActivation` | 2: its two rows |
| W-10: `useClickActivation` replaces a cancelled `click` | 2: core's row and `mx-button`'s |

### W-6 again

No existing row changed.

- **Core's whole suite:** `Test Files 34 passed (34)`, `Tests 574 passed (574)`.
- **material-x's browser project:** `Test Files 1 failed | 102 passed (103)`, `Tests 1 failed | 4307 passed | 16 skipped (4324)`. The failing row is `tests/tooltip/tooltip.browser.test.ts`, _"should close the first tooltip, with one close, when a second shows"_, which counted 0 closes in place of 1. It hovers two anchors and dispatches no `click`, so it doesn't reach this change. It reads the count one frame after the tooltip closes. Its file then passed alone, 54 of 54 rows, in three runs.

### W-8 again

The same `size` configuration, before and after the amendment in one session. Before it, each row reads what [W-8](#w-8-size)'s _head_ column says. Core's `element` stays at 285, and 48 of material-x's 56 rows don't move. The other eight each contain the hook. _Minified_ is the same bundle before compression, read with a scratch script that bundles as the preset does, with and without the check in core's built file. It reproduces each Brotli figure below.

| Row | `c9abb435b` | `7a3193419` | Δ Brotli | Δ minified |
| --- | --: | --: | --: | --: |
| `button/button` | 7522 | 7556 | +34 | +20 |
| `button/icon-button` | 7839 | 7789 | -50 | +20 |
| `button/switch-button` | 8015 | 8042 | +27 | +20 |
| `button/switch-icon-button` | 8401 | 8426 | +25 | +20 |
| `button/split-button` | 11163 | 11160 | -3 | +20 |
| `chip/filter-chip` | 5025 | 5041 | +16 | +20 |
| `text-field/text-field` | 11399 | 11442 | +43 | +20 |
| `complete` | 54464 | 54411 | -53 | +20 |

The check is the only change, and it adds 20 minified bytes to each. The rest of each Brotli figure is how Brotli encodes the changed bundle, so the rows that shrink aren't a saving.

## The merge of `origin/main` on 2026-12-15

`c29bbc5ae` merges `origin/main` at `e148763e1` into `0d12dc5b3`. The merge base was `e1be99747`, so the merge brings #735, #750, #752, #756 and #757. Every local run is Chromium's, at the merge.

### The conflict

There was one, in `packages/material-x/tests/checkbox/checkbox.browser.test.ts`. Both sides had added rows at the end of the file: this unit its W-2, W-4 and W-5 rows with their two helpers, and #750 the `#741` rows with theirs. **Both are kept whole,** this unit's first, with no row changed. #750's `afterEach`, which empties the document's body, now also runs after this unit's rows in the file.

Git merged every other file without a conflict. These were read for a clash of behaviour:

- **No new use of a removed hook.** The search of W-7 over the merged `packages` finds no `useEvents`, `useSlot` or `useKeyboard`.
- **`checkbox.ts` (#750)** adds its `animationend` and `animationcancel` listeners to its own icon once, in the constructor, as `RD-176` property 2 asks. Its connection callbacks add no listener.
- **`press.ts` (#757)** adds the document's listeners for one press and releases them by a signal. The document is outside the component's tree, so property 2 doesn't cover them. Its listeners on the target are added once, as before.
- **The progress indicators (#752)** add no listener.

### What was rerun

- **Core's whole suite:** 574 of 574 rows passed.
- **material-x's browser project:** 104 files, 4334 rows passed, 16 skipped, none failed. **Its spec project:** 50 files, 3967 rows passed, 1 skipped.
- **The site's suite,** which reads material-x's build: 332 of 332 rows passed.
- **The mutations,** the whole [`witnesses.mutations.ts`](witnesses.mutations.ts), unchanged ([summary](checks/witnesses-merge-chromium.md), [JSON](checks/witnesses-merge-chromium.json)). Unmutated: 600 rows ran, 0 failed, 1 skipped. Each of the 17 mutations fails as many rows as before the merge.
- **Checks:** `fmt`, `lint-fix`, `fmt` and `lint` on the resolved file, the format check of `core`, `material-x`, `site` and the repository-level files, the typecheck of `core`, `material-x` and `site`, and `typecheck-declarations` pass.

Not rerun: the visual project.

### Size against the new merge base

`aube exec just size` at `c29bbc5ae` and at `e148763e1`, in a scratch worktree with the same builds. Core's `element` reads 285 at both. In material-x, the 44 rows that moved in [W-8](#w-8-size) move, and the other 12 don't. These 13 have a different Δ from the one before the merge, with the amendment. They are also the only ones of the 44 whose base figure changed with `main`:

| Row | `e148763e1` | `c29bbc5ae` | Δ Brotli | Δ before the merge |
| --- | --: | --: | --: | --: |
| `button/button` | 7508 | 7546 | +38 | +30 |
| `button/icon-button` | 7781 | 7789 | +8 | 0 |
| `button/link-button` | 7520 | 7452 | -68 | -50 |
| `button/link-icon-button` | 7900 | 7870 | -30 | -54 |
| `button/switch-button` | 8047 | 8035 | -12 | -37 |
| `button/switch-icon-button` | 8442 | 8467 | +25 | -89 |
| `button/split-button` | 11168 | 11160 | -8 | -20 |
| `checkbox/checkbox` | 5579 | 5539 | -40 | -44 |
| `list/list-button-item` | 7447 | 7340 | -107 | -78 |
| `list/list-link-item` | 7679 | 7597 | -82 | -101 |
| `switch/switch` | 6927 | 6842 | -85 | -128 |
| `text-field/text-field` | 11363 | 11376 | +13 | -5 |
| `complete` | 54717 | 54648 | -69 | -66 |

## The second amendment of 2026-12-15

`RD-176` property 8 as amended the second time, and the plan's [_The second amendment's work_](drop-use-slot-plan.md#the-second-amendments-work), from `65cccf83d`. It answers `reviewer-4` of the [recheck](../reviews/drop-use-slot-1/recheck-claude.md#findings). Only JSDoc changes:

- **`mx-filter-chip`'s `@event click`** names the page's `click()` as a source of a `click` aimed at the element, and no `<label>`. The rest of the entry says what it said.
- **`useClickActivation`'s JSDoc** says that a `<label>`'s activation is a source when the host is form-associated.

The `@event click` of the four buttons doesn't change. No behaviour changes, so no row, mutation or size reading is owed, and no test was run locally. On the two changed files, `fmt`, `lint-fix`, `fmt` and `lint` pass, and so does the typecheck of `core` and, after core was rebuilt, of `material-x`.

## Verification

- `fmt`, `lint-fix`, `fmt` and `lint` on every changed `.ts` file of `packages/core` and `packages/material-x`: no lint error. The mutation file and the README were formatted with `oxfmt`. `oxlint` finds no lintable file under `.plan/`.
- Typecheck: `packages/core` and `packages/material-x` pass, after core was rebuilt. `typecheck-declarations` passes.
- Markdown: this report's links were checked by a scratch script, and `git diff --check` passes.

## Not covered

- Firefox and WebKit, locally: CI's `verify` runs them. The mutations in those engines are the feature proof's.
- Safari and screen readers, as in the plan.

## Next

A recheck of `reviewer-4` at the pull request's head, which reads the two JSDoc changes of the second amendment. The [recheck](../reviews/drop-use-slot-1/recheck-claude.md) at `95cc91e8f` accepted the rest. #749, the documentation unit, merges with this unit or after it.

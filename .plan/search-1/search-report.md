# `mx-search-bar` and `mx-search-view` — implementation report

**Implemented on `material-x/search-1`, on the coordinator's task for #530, unit W3 of `repo:RD-110`, from the [plan](search-plan.md) at `4af9ff1e7` and [`repo:RD-113`](../decisions/RD-113.md), except row S12.** Merged with `origin/main` at `9a0357551`. Written by the implementer on 2026-12-05.

## Outcome

- **The elements:** `packages/material-x/src/search/` — `search-bar.ts`, `search-bar.tpl.html`, `styles/bar/`; `search-view.ts`, `search-view.tpl.html`, `styles/view/`; `search.mdx` and `search.stories.tsx`. Both are entries of `files.json`, exports of `package.json`, typed in `react.ts`, and listed in `preflight-restore.css`.
- **The rows:** `packages/material-x/tests/search/` — S1 to S3 in `search-bar.spec.browser.test.ts`, S4 in `search-bar.browser.test.ts`, S5 to S7 and S11 in `search-view.browser.test.ts`, S8 to S10 in `search-view.spec.browser.test.ts`, V1 to V6 in `search.visual.browser.test.ts`. The suites that list elements take both: `axe.browser.test.ts` (the view open, in both layouts), `traits-baseline.browser.test.ts` and its snapshot, `press-target.browser.test.ts` (the bar, which isn't extended), and the bridge's registry `search-bar` and `search-view` in `tests/support/visual-contracts.node.ts`, with rows in its test. `preflight-restore`, `package-entries` and `manifest-exports` read `files.json`.
- **S12 is pending.** It needs roving focus from #538 (`core/roving-focus-1`, `repo:RD-111`, `repo:RD-116`), which isn't merged. The plan's Work step 4 follows it: merge `origin/main`, then S12's rows and the view's arrow keys. The docs page lists the arrow keys as not built yet.

## Choices the plan left to the implementer

- **The bar's state layer** is the package's ripple on `.host`, as the button family's. The store gives the pressed state before the hovered one, so the hovered rule is `:host(:hover:not(:active))` and doesn't depend on the order. The focus indicator reads the bar set's own `focus.indicator.*`, so the bar doesn't adopt the shared focus sheet.
- **The view's sheet** draws both layouts on one header element, the bar, and one results slot. Full-screen, the header's block margins are half the header height less the bar height, so the bar is centred in a 72px header with no element for the header. Docked, the dialog is `justify-self: anchor-center` under `top: anchor(top)`, with `clamp(360px, anchor-size(width) + 2 × (24px − 12px), 720px)`. The [probe](probes/docked-centre.ts) shows it, and the `left: anchor(center)` alternative, centred and clamped in the three engines ([output](checks/docked-centre.txt)).
- **The icon column** is 24px wide, by `md.comp.search-bar.icon.size`, which the view names by hand: the view set has no icon size. The rows compare it with that token through `resolveMaterialTokens`.
- **The placeholder's line height** is the field's: Chromium ignores `line-height` on `::placeholder`, so the sheet doesn't set it and the view package doesn't select `header.supporting-text.line-height`. The S10 rows read the field's line height from `header.input-text.line-height`, the same 24px.
- **Names.** A second `useARIA` passes only the host's `aria-label` and `aria-labelledby` to the dialog. `placeholder` is the field's and the dialog's own `aria-label`, under the host's.
- **`focus()` on the view** focuses the field, through `FocusForwarding`, as a native container's `focus()` reaches its focus target.
- **Forced colors:** the bar, the docked header and the docked results draw a 1px `CanvasText` outline, as the badge does.

## Verification, in Chromium

On the merged head, with core and material-x rebuilt:

- `just typecheck`: clean. `just fmt`, `lint-fix`, `fmt`, `lint` on every changed file: no error. ESLint's five _File ignored_ warnings are for the CSS and HTML files.
- `just test-behavior tests/search tests/axe.browser.test.ts tests/traits-baseline.browser.test.ts tests/press-target.browser.test.ts tests/preflight-restore.browser.test.ts`: 439 passed, 2 skipped.
- `just test-spec tests/search`: 156 passed.
- `just test --project node` over the bridge's test, `preflight-restore`, `package-entries` and `manifest-exports`: 98 passed.
- The visual rows run only in CI. Six baselines are new and none changes. The fixtures were looked at once in a throwaway screenshot, not kept.
- Firefox and WebKit run in CI. The accessibility tree rows read Chromium's tree, from the document's root: Chromium puts an open modal dialog under the document, beside the inert page, and not under its host.

### Witnesses

Each mutation of the plan's list, applied and run by [`checks/witnesses/mutate.py`](checks/witnesses/mutate.py), fails the rows named, and the source is restored. Outputs are in [`checks/witnesses/`](checks/witnesses/).

| Mutation | Failing rows |
| --- | --- |
| the field as `type="search"` | S6 _should keep the text_, by Escape, in both layouts |
| `autofocus` removed | S5 _should focus the field with a focusable lead_ |
| `closedby` left `closerequest` when docked | S6 by the scrim: closes, returns focus, fires `close` |
| the host's `close` not fired | S6 _should fire close once at the host_, all five closings |
| the trail slot outside the button | S4 _should fire one click on a click on the trail_ |
| the docked width not clamped | S9 _should widen the header_ at 300px and 800px, LTR and RTL |
| the full-screen bar's margins from the bar set's 24px | S8 _should place the bar at the margins_, LTR and RTL |

The trail witness first passed S4's click row: a click on content outside the button still reaches the host's listeners. The row now also requires the button on the click's path, and fails.

## Size

Brotli, by composition ([`checks/size.txt`](checks/size.txt)): `search/search-bar` 3431 B, `search/search-view` 2562 B, `complete` 42454 B, against 41279 B without the two entries, so search adds 1175 B to `complete`. The bar's figure includes the ripple, which `complete` already has. No limit applies before the first release (`repo:RD-24`).

## Open, and for others

- **S12,** after #538 merges (above).
- **`architecture.md`'s categories** name the native containers, and a native container's element as _a `<button>` or an `<a>`_. They don't name `mx-search-bar`, `mx-search-view` or a `<dialog>`, and they don't say that the view's `focus()` reaches its field rather than the dialog. A change to project documentation is a pull request of its own, so this is proposed for the architect.
- **The results' surface.** `mx-list-link-item` paints its own container colour, so the slotted items lie on the list's surface over the results' `container.color` and `contained.background.color`. The view gives the results no style (`RD-113` property 5). The owner sees it in V3 and V4.
- **The field shows focus by its caret only.** No row or token asks for an indicator on it.
- **The plan's Work** says that the pull request opens after step 4. The coordinator's task opens it without S12, and its description says that S12 follows #538.
- **Engines:** the unit asks for a feature proof, which reads the dialog's and the field's names in Firefox's and WebKit's trees.

## Remediation of #542's feature proof

**On the coordinator's task, 2026-12-05,** from the plan's _Work_ items 7 to 16 and `RD-113`'s amendment of 2026-12-05, at `16bb3eae4`. It repairs reviewer-1 to reviewer-10 of the [feature proof](../reviews/search-1/feature-proof-claude.md). reviewer-11 is #550. S12 still waits for #538. Where this section and _Choices_ or _Open_ above differ, this section is the current state.

| Item | Finding | What changed |
| --- | --- | --- |
| 7 | reviewer-1 | The docked dialog's inline position is `left: calc(anchor(center) - var(--_docked-inline-size) / 2)`, a physical inset, with the clamped width in `--_docked-inline-size`. `justify-self: anchor-center` is gone. [Probe](probes/docked-placement.ts), [output](checks/docked-placement.txt): the physical inset centres the view in the three engines and both directions. `anchor-center`, with or without `inset-inline: 0`, puts a right-to-left view at negative x in Firefox |
| 8 | reviewer-2 | [`src/search/aria-references.ts`](../../packages/material-x/src/search/aria-references.ts): the host's `aria-labelledby` and `aria-describedby` aren't copied, and their elements are set as `ariaLabelledByElements` and `ariaDescribedByElements`: the bar's button takes both. The view's field takes both, and its dialog `aria-labelledby`. They resolve on each connect and each change, and again when the bar's button takes focus and when the view opens, as `mx-slider`'s do |
| 9 | reviewer-3 | In forced colors, the docked results' edge is a 1px `CanvasText` border on the dialog's `::after`, placed over the results below the header and the gap. The dialog isn't the results' scroll container, so the edge stays and slotted content doesn't paint over it. The documentation's _Results_ gives the page's rule `--md-list-item-container-color: transparent` on the view's list items, and the story and V3, V4 and V6 set it |
| 10 | reviewer-4 | `tests/core/hidden.browser.test.ts` opens `mx-search-view` before its rows |
| 11 | reviewer-5 | The tree rows are `describe.runIf(server.browser === 'chromium')` |
| 12 | reviewer-6 | V4 captures the full-screen dialog, which fills the window, not the fixture's frame |
| 13 | reviewer-7 | V3 and V6 blur the field before the capture: a field without focus draws no caret, and forced colors force `caret-color` |
| 14 | reviewer-9 | No change to the rows. [Probe](probes/docked-placement.ts), the `-notop` variants: in WebKit, a box with `position-anchor` and auto block insets computes `top` to the anchor's top, 40px, in either inline placement. Firefox puts it at its static position, 96px, and Chromium at 0. So in WebKit no row can fail without `anchor(top)` while the view has a `position-anchor`. The static position isn't the reason, so moving the host doesn't help |
| 15 | reviewer-10 | The `usageSnippet` and the story both declare `aria-keyshortcuts="Meta+K Control+K"`, the two shortcuts that `openSnippet` takes. The _Accessibility_ section says the attribute names each shortcut the handler takes |
| 16 | reviewer-8 | [Probe](probes/dialog-focus.ts), [output](checks/dialog-focus.txt): without `autofocus`, Firefox and WebKit focus the first focusable element of the dialog's own tree and skip slotted content, and Chromium focuses a slotted button before the field. With a focusable element of the dialog's own tree before the field, the three focus it. So `autofocus` is needed in Chromium alone with the view's template, and S5's row fails without it there only |

### New rows

- `search-bar.browser.test.ts`: the button's `ariaLabelledByElements` and `ariaDescribedByElements` from the host's attributes, and, in Chromium's tree, the button named by a heading of the page.
- `search-view.browser.test.ts`: the field's and the dialog's `ariaLabelledByElements`, and the field's `ariaDescribedByElements`.
- `search-view.spec.browser.test.ts`: in forced colors, docked, with an `mx-list` of `mx-list-link-item`s that no page rule styles, the pixels at the dialog's first and last column beside each item are `CanvasText`. It is skipped in WebKit, where Playwright doesn't emulate forced colors, as `divider.spec`'s forced-colors row is.

### Returned to the architect: a host `aria-labelledby` while the view is open

`RD-113` property 4 says that a host `aria-labelledby` names the field and the dialog, in every engine. The elements reach them (item 8), and the bar's tree row passes. But in Chromium's tree, **an open modal dialog's name doesn't come from an element of the page outside it**. The view makes the page inert, and Chromium names neither the dialog nor the field by the heading: [probe](probes/labelledby-inert.browser.test.ts.txt), [output](checks/labelledby-inert.txt), with plain elements of the document and no shadow tree. The same `aria-labelledby` names both after `show()`. The view's tree row for it was written and removed, because it can't pass in Chromium. Firefox's and WebKit's trees weren't read: the feature proof's `engine-trees.ts` found no nodes in this slot's build, and it wasn't debugged. **For the architect:** whether property 4 holds only while the view is closed, or for a heading inside the view, or names something else, such as the `aria-label` that the page copies.

### Item 17: a label in the view

On the architect's [ruling](search-plan.md#the-remediations-return) and `RD-113` property 4 as amended a second time at `051d04e6a`.

- **Row:** `search-view.browser.test.ts`, in Chromium's tree, _"should name the dialog and the searchbox by a heading in the view that the host's aria-labelledby references"_: an `<h2>` slotted into the view, referenced by the host's `aria-labelledby`, names the open dialog and its searchbox _Site search_. Chromium names the open view by a slotted element, so the stopping condition of item 17 didn't arise.
- **Witness**, [`checks/witnesses/item-17.txt`](checks/witnesses/item-17.txt): with the ids copied as at `16bb3eae4`, the row fails, and both read the placeholder, _Search_.
- **Documentation:** `search.mdx`'s _Accessibility_ says that the view's `aria-labelledby` references an element in the view, that the open view makes the page inert and Chrome doesn't name it by an element there, and that `aria-label` names it by text outside the view.
- **Verification:** the view's three tree rows in Chromium, which pass. Nothing else changed, so nothing else ran, and no source changed, so the size doesn't change.

### Witnesses, in Chromium unless named

Transcript: [`checks/witnesses/remediation.txt`](checks/witnesses/remediation.txt).

| Mutation | Failing rows |
| --- | --- |
| item 7: the physical `left` removed | S9's _should cover the top of a … anchor, centred on it_, 300px, 500px and 800px, both directions: 6 |
| item 7: `justify-self: anchor-center` in its place, as at `16bb3eae4`, in Firefox | the same rows right to left: 3 |
| item 8: the ids copied, no element references | the five `aria-labelledby` and `aria-describedby` rows of both files |
| item 9: the edge as an outline on `.results`, as at `d0616c5a5` | the forced-colors edge row |
| item 14: `inset-block-start: anchor(top)` removed | S9's six _cover the top_ rows. In WebKit, none, as item 14 says |

### Verification

- Chromium: `just test-behavior`, 2530 passed and 3 skipped. `just test-spec`, 2618 passed and 1 skipped, after two rows in `list-item-overflow.spec` and `text-field.spec` timed out under a load average of 16. Those two files passed alone, 894 rows. `--project node`, 117 passed.
- Firefox: `search-view.spec.browser.test.ts`, 118 passed, the right-to-left S9 rows and the forced-colors edge row included.
- `just typecheck` clean. `fmt`, `lint-fix`, `fmt` and `lint` on each changed file: no error.
- The visual rows weren't run. CI runs them.

### Size

Brotli, `size-limit`, on the same tree before and after: `search/search-bar` 3431 → 3590 B, `search/search-view` 2562 → 2755 B, `complete` 42454 → 42459 B. The bar and the view each take `useConnected`, `useMutationObserver` and the references module, which `complete` already has.

## S12: the arrow keys

**On the coordinator's task, 2026-12-05,** at `219ae6a5f`, after #538 merged. It implements `RD-113` property 9 with `useRovingTabindex` as `RD-116` extends it, and `RD-125` property 2 names `RD-116` as the exception for search's results. This section supersedes _"S12 is pending"_ above, and the docs page's _"The arrow keys don't move between the results yet"_ is gone.

- **Merge.** `origin/main` at `6be37e8a5` and after, into `9e1a6cdf4`. It brought #538 and the navigation rail (#525). Four files conflicted where both added an entry: `react.ts`'s JSX types, `visual-contracts.node.ts`'s registry, its node test's rows, and `traits-baseline.browser.test.ts`'s trait list, where `main` replaced `NavigationLike` with `NavigationBarLike` and `NavigationRailLike`. Each keeps both sides. `traits-baseline.json` was regenerated, and against `main`'s it only adds `SearchViewLike`. The node test passes, 34 rows.
- **The view** calls `useRovingTabindex` on the `.results` slot with:
  - `nested: true`, and a guard that accepts `mx-list-button-item` and `mx-list-link-item` by name, so the view imports no list module;
  - the `vertical` axis;
  - `stopAtEnds`, with an end function that focuses the field and prevents the key's default at the first item. ArrowDown on the last item moves nothing, which the plan leaves to this unit.
- **ArrowDown in the field** is the view's own listener, because the key doesn't come from an item (the roving-focus plan's _What search takes from it_). It focuses the first item that has no `disabled` attribute and whose `checkVisibility()` is true. That is Baseline 2024, and it reads the flat tree, so a `hidden` item or an item under a `display: none` ancestor is skipped, as the controller skips it. Focus entering the item makes it the tab stop (`RD-111` property 3). The listener ignores a modified key and a key whose default is prevented, as the controller does.
- **S11's Tab row changes.** The results' items are one tab stop, so the row reads two Tabs, to the trail and then to the first item, where it read three, the third to the second item. `RD-113` property 9 says that Tab moves between the field, the header's actions and the results.
- **Docs.** The view's JSDoc and `search.mdx`'s _Keyboard_ line describe the group, its one tab stop and the keys.
- **Rows,** _"mx-search-view arrow keys (S12)"_ in `search-view.browser.test.ts`, with real key presses on two lists of three link items:
  - ArrowDown in the field focuses the first item;
  - ArrowDown moves through the six items across both lists, and stops at the last;
  - ArrowUp moves back through both lists, and from the first returns to the field;
  - ArrowDown in the field skips a disabled first item;
  - the results keep one tab stop, the item that focus was in last.
- **Witnesses,** in Chromium ([transcript](checks/witnesses/s12.txt)):

  | Mutation | Failing rows |
  | --- | --- |
  | W1: no ArrowDown listener on the field | the five S12 rows |
  | W2: `nested: false`, so the items are the slotted lists | the two movement rows and the tab-stop row |
  | W3: the ends wrap | the two movement rows |
  | W4: the end function doesn't focus the field | the ArrowUp row |
  | W5: the field's ArrowDown takes a disabled item | the disabled-item row |
  | W6: no roving focus | the two movement rows and the tab-stop row |

- **Verification.** Following the coordinator's note on load, I ran the narrowest rows, one engine at a time:
  - S12's rows and S11's Tab row: 6 rows pass in each of Chromium, Firefox and WebKit.
  - Chromium: `tests/search`'s browser and spec files, `traits-baseline` and `axe`, 338 rows pass.
  - `just typecheck` is clean. Lint has no error; ESLint warns that it has no configuration for the `.mdx` file.
  - The whole suite wasn't run. CI runs it.
- **Size,** brotli, `aube exec just size-reading`, on one tree, with `search-view.ts` at `9e1a6cdf4` and then at the head: `search/search-view` 2755 → 3937 B, `search/search-bar` 3590 → 3590 B, `complete` 43402 → 43507 B. The view now takes the roving-focus controller, which `complete` already holds through the connected button group.

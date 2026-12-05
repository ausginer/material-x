# A press on a disabled button or link — plan

**Planned 2026-12-02 by the architect, on `material-x/disabled-press-1`,** for #166 (`repo:RF-101`) and #167 (`repo:RF-102`), requested by the coordinator. Read at `origin/main` `6579daf5c`, after #412 and #422. The plan's readings take both findings to revision 1, whose bodies and first amendments are in [`issue-drafts/`](issue-drafts/) as posted. The plan names their properties and restates none, and an implementation prompt pins `#166 r1` and `#167 r1`. The labels `DP-…` are local to this plan.

**Revised 2026-12-05 by the architect,** on the owner's answers of that day, relayed by the coordinator ([below](#the-owners-answers-2026-12-05)): 166-Q1 (a), and the architect posts both revisions. `origin/main` at `863c09c7b` is merged as `ec82621aa`, and the probe read again there agrees with every reading below. DP-D4 is (a), #166's body gains `focus()`'s property, and `mx-link-icon-button` of #546 joins both findings' elements. Before that revision, the plan recommended (b) for DP-D4.

**Amended 2026-12-05 by the architect,** on the implementer's two stops at `6b2270f6c` ([notes](implementation-notes.md#the-stop)), on the coordinator's task. #166 is at revision 2: property 3 also replaces #413's property 1 where it gives the disabled anchor `tabindex="-1"`, so #413's link-button rows read no `tabindex` (DP-D4). `repo:RD-95`'s three disabled hover rows read what is drawn in place of `:hover` (DP-D6), and `RD-95` doesn't change. DP-D2 names the button groups' `:active` rules, which the implementer guarded. The stopping boundary's first bullet lists the rows that change. An implementation prompt pins `#166 r2` and `#167 r1`. **Ready for the implementer to continue from `6b2270f6c`.**

**Corrected 2026-12-05 by the architect,** on the implementer's note on DP-D6's witness at `16054bba2` ([notes](implementation-notes.md#dp-d4-and-dp-d6-after-the-amendment)), on the coordinator's task. DP-D6's witness names DP-D3's sheet, which is what its group rows guard, and DP-D2's hovered path, which stays, has no row at this tree. No source and no row changes.

**Ruled 2026-12-05 by the architect,** on the [feature proof](../reviews/disabled-press-1/feature-proof-claude.md) of #559 at `65466a90b`, on the coordinator's task. **`reviewer-1`:** a row is owed in this unit. DP-D2's connected-group guard keeps #167 property 2 true for a member's inner corners, and a member alone has none, so no row read it. #167 is at revision 2: property 2's witness adds a disabled `mx-connected-button-group` of three `mx-button`s, pressed on its first and its middle member. DP-D2's sentence that no row is owed for the standard group's width stands, and the reading finds that guard changing nothing that a row could read. **`reviewer-2`:** the [notes](implementation-notes.md#size) name both changes that the text field's growth carries: the ripple's `internals` read, and DP-D2's guarded selectors in `mx-icon-button`'s sheets. **The implementer** adds the two rows and corrects the notes, on this branch. An implementation prompt pins `#166 r2` and `#167 r2`.

**Ruled again 2026-12-05 by the architect,** on `recheck-1` of the [recheck](../reviews/disabled-press-1/recheck-claude.md) at `337520e09`, read at `e80c01731`, on the coordinator's task. **A row is owed in this unit.** DP-D2's connected-group guard is two rules, and the one for a consumer's `--md-button-group-inner-corner-size` keeps #167 property 2 true for a documented public property, so its loss must fail a row. #167 is at revision 3: each connected-group row is read with and without the consumer's property. **The implementer** adds the consumer's variant of the first and the middle member's rows, on this branch, with its witness in each engine. An implementation prompt pins `#166 r2` and `#167 r3`.

## The answer in short

- **Both findings still reproduce on `main`.** #167 does for `mx-button`, `mx-link-button`, `mx-icon-button`, `mx-switch-button` and `mx-switch-icon-button` disabled by their own `disabled`, and for `mx-button` and `mx-link-button` in a disabled `mx-button-group`. It doesn't for `mx-fab` or `mx-split-button`. #166 does for `mx-list-link-item`. `mx-link-button` is reached only once #167's rule goes.
- **One unit, on this branch and one pull request.** #167's repair is what lets a press reach a disabled link button, and #166's repair is what keeps that press from focusing it. Apart, one pull request's link-button rows can't fail, or the other's merge makes a press focus a disabled link button.
- **#167's repair is three changes, not one.** Deleting the rule ends the click-through in the three engines, and exposes the pressed shape of every disabled button and the state layer and ripple of a button disabled by its group. The `:active` and `:hover` rules and the ripple read the `disabled` custom state, which #404's one writer sets from both sources.
- **No question is open.** The owner answered #166's Q1 (a): a disabled link isn't focusable by a press, by `focus()` or by <kbd>Tab</kbd>, so its anchor has no `tabindex` while it is disabled. The plan is ready for an implementer.

## Inputs

#166 and #167 at revision 1; #404 r1, whose property 1 gives a disabled link button's anchor `tabindex="-1"`; `repo:RF-71`'s ruling of 2026-11-22, the list items' measure for the same property; [`repo:RD-61`](../decisions/RD-61.md) property 3, which keeps `tabindex="-1"` on a disabled handle and accepts that `focus()` reaches it; the comment on #167 that relays the architect's ruling on #412: the ripple's check has to cover a group's `disabled`. [`repo:RD-124`](https://github.com/ausginer/material-x/blob/material-x/link-icon-button-1/.plan/decisions/RD-124.md), on `material-x/link-icon-button-1` (#546), not yet on `main`, which gives a disabled link element's anchor `role="link"` and its `click` listener only while it is disabled. Sources at `6579daf5c`, and again at `863c09c7b`: `core/src/traits/linkable.ts`, `material-x/src/button/` and its sheets, `src/core/animations/ripple/`, `src/fab/fab.ts`, `src/list/`.

## Readings

The [probe](probes/disabled-press.browser.test.ts.txt) puts each element in a wrapper `<div>` after a focused `<button>`, moves the pointer onto the centre of its `.host`, presses and releases, and then calls the element's `focus()`. It has four modes, each run as its own invocation in Chromium, Firefox and WebKit ([reading](checks/disabled-press.txt), [summary](checks/disabled-press-summary.txt)). The engines agree in every reading but the radius partway through its transition.

1. **`main`.** A disabled `mx-button`, `mx-link-button`, `mx-icon-button`, `mx-switch-button` and `mx-switch-icon-button` hit-test to the wrapper, which receives `pointerdown` and `click` targeted at itself. An `mx-button` and an `mx-link-button` in a disabled `mx-button-group` hit-test to the group, and the wrapper receives `pointerdown` and `click` targeted at the group. `mx-fab` hit-tests to itself and dispatches no `click`: it doesn't adopt the button's disabled sheet, and its native button is disabled. `mx-split-button` hit-tests to itself and dispatches no `click`, from either part: its parts' `.host` take no pointer, so the press lands on its group, and the split button is a disabled form-associated element. A disabled `mx-list-link-item` takes focus from a press, and `focusin` reaches the wrapper. `focus()` focuses a disabled `mx-list-link-item` and a disabled `mx-link-button`, alone and in a disabled group, and doesn't focus a disabled `mx-button`.
2. **`no-pe`: the disabled sheet's `pointer-events: none` removed from the adopted sheet, and nothing else.** Every element hit-tests to itself and no `click` reaches it or the wrapper. A link button's anchor stops its own click, and every other target is a disabled native button. But:
   - the pressed shape shows on every element but `mx-fab`: a small round button's radius goes from 20px to 8px, and the split button's trailing part's from 8px to its full shape;
   - a button disabled by its group alone, and each part of a disabled split button, show the hover state layer (`.ripple::before` at 0.08) and start the ripple (two `::after` animations per part);
   - a press focuses a disabled `mx-link-button`, alone and in a disabled group, which is #166.
3. **`no-pe+mousedown`: also, an anchor without `href` cancels its `mousedown`.** A press focuses no link element, and focus stays on the `<button>` that had it. `focus()` still focuses each of them.
4. **`no-pe+no-tabindex`: instead, an anchor without `href` has no `tabindex`.** A press focuses no link element, and focus goes from the `<button>` to `body`, as a press on a disabled native button moves it. `focus()` leaves focus on the `<button>`.
5. **An elevated button's elevation level stays 0** while disabled, pointed at and pressed, in every mode. An enabled one reads 1, 3 and 1.
6. **The probe's modes run apart.** Run in one page, Firefox kept the style it had computed before the probe edited the shared sheet, and a press still went through in the `no-pe` cases that followed `main`'s. Alone, Firefox reads as the other two.
7. **By the sources,** not run:
   - The pressed shape is `--_container-shape` in `:host(:active)` blocks: `default/main.css.ts` gives 8px, and `size/main.css.ts` gives the medium, large and extra large values under `:host(:state(<size>):active)`. A disabled host matches `:active` when a press reaches it. The disabled sheet sets no shape.
   - `split/main.styles.css` gives `mx-icon-button:active` the full shape and rotates `mx-icon:active` by 180°.
   - The ripple hides its layer on `:host([disabled])` and its script checks `host.hasAttribute('disabled')`. A group's `disabled` reaches a button only as the `disabled` custom state (`useButtonCore`'s `updateDisabled`). `mx-fab` has the attribute and not the state. A list item has both.
8. **Read again at `863c09c7b`,** merged as `ec82621aa`, with core and material-x rebuilt, in the four modes and the three engines ([reading](checks/disabled-press-863c09c7b.txt), [summary](checks/disabled-press-summary-863c09c7b.txt)). Every case reads as at `6579daf5c`, except values read partway through a transition: the FAB's hovered level and a pressed radius. Main's changes since then, among them the press target of #462, the split button of #477 and a typing comment in the ripple, change none of these readings.

## Design

### DP-D1 — The disabled `.host` takes the pointer

The disabled sheet `src/button/styles/default/disabled.styles.css` loses `pointer-events: none`, and no rule takes a disabled element out of hit-testing (#167 property 1). `cursor: default` and `outline: none` stay.

### DP-D2 — No hover or press shape while disabled

While an element is disabled, from either source, the rules that the button family draws for hover and press don't apply: the `:host(:hover)` and `:host(:active)` blocks that `BUTTON_STATE_MAP` renders in each button sheet, the size sheet's `:active` blocks, the split button's two `:active` rules on its parts (#167 property 2), and the button groups' `::slotted(:active)` rules. The connected group's rule changes a pressed member's inner corners, which is #167 property 2's radius. The standard group's widens a pressed member, a press shape that no property of #167 names. Both are guarded, as the implementer did at `6b2270f6c`, and no row is owed for the standard group's width. Each reads the `disabled` custom state, which #404's one writer sets from both sources, and not the attribute or `:disabled`, which a group's `disabled` doesn't set. The form is free: a `:not(:state(disabled))` in the state map's `hovered` and `pressed` conditions is one way. The disabled colours don't change.

### DP-D3 — The ripple reads both sources

The ripple's sheet hides its layer, and its script starts nothing, when the host has the `disabled` attribute or the `disabled` custom state (#167 property 2). The attribute stays for `mx-fab`, which has no state. A list item has both, so its rows don't change.

### DP-D4 — A disabled link takes no focus

By the owner's answer to #166's Q1, (a): while an element is disabled, `useDisableableLinkable` gives its anchor no `tabindex` attribute (#166 property 3). An anchor without `href` and without `tabindex` isn't focusable, so neither a press (#166 property 1), `focus()` (property 2) nor <kbd>Tab</kbd> focuses it. When the element is enabled again, the trait gives the anchor the host's `tabindex` and `href` again, as it does now. It cancels no `mousedown`.

- **#404's rows** that read the disabled anchor's `tabindex="-1"` read no `tabindex`. #404 is closed, and #166's property 3 replaces that part of its property 1.
- **#413's rows** in `tests/button-group/button-group-leave.browser.test.ts`, _"should be disabled exactly when its own disabled is set, after the move, own on and own off"_ for `mx-link-button`, read no `tabindex` on the disabled anchor in the same way. #413 is closed, its property 1 gives that anchor `tabindex="-1"`, and #166's property 3 replaces that part of it from revision 2. Added on 2026-12-05: the plan said #404's rows were the only ones that change, and missed these.
- **The JSDoc** of `mx-list-link-item`'s `disabled`, _"Disables navigation and focus"_, holds as it is, and so does `mx-link-button`'s, _"Disables interaction and removes navigation"_. `useDisableableLinkable`'s remark, _"sets `tabIndex` to `-1`"_, says that it removes `tabindex`.
- **An element disabled while it has focus loses it,** to `body`, as a native button does. No row asserts it, because #166 states no property for it.
- **`repo:RD-61` property 3 doesn't change.** It keeps `tabindex="-1"` on a disabled drag handle, which isn't a link element, and isn't an adopter of the trait.
- **With `repo:RD-124`** (#546): while disabled, the anchor also has `role="link"`, and the trait's `click` listener is the disabled state's. An `<a>` with `role="link"` and no `href` or `tabindex` isn't focusable, so the two compose. `RD-124` property 1 lists #404's treatment with `tabindex="-1"`. When this branch has `RD-124`, the architect corrects that list to name #166's property 3, a citation that mints nothing. If #546 merges first, this unit's rows cover `mx-link-icon-button` as they cover `mx-link-button`.

The rest of the trait doesn't change: its click handler, `aria-disabled`, and the restored `href` and `tabindex`.

### DP-D6 — `RD-95`'s disabled hover rows read what is drawn

Added on 2026-12-05. `repo:RD-95` property 2 says that _"A disabled control takes no press and draws no hover on its target."_ Its rows in `tests/press-target.browser.test.ts`, _"should not match :hover with the pointer 1px inside the target"_, read `:hover` for a disabled `mx-button`, and for an `mx-button` and an `mx-link-button` in a disabled `mx-button-group`. With #167 property 1, a disabled element is hit-tested and matches `:hover`, as a disabled native `<button>` does, so `:hover` no longer shows whether a hover is drawn.

- **The decision doesn't change.** Its property says _draws_, and DP-D2 keeps it true.
- **The three rows read the drawing:** with the pointer 1px inside the target and outside the box, the state layer's hovered rule doesn't apply and the `.host`'s border radius is its rest radius, as #167 property 2's rows read them. Each title says that it draws no hover. The sibling rows that take no press stay as they are.
- **Witness:** with DP-D3's sheet reverted, with or without DP-D2's hovered path, the rows for the two elements in the disabled group fail ([reading](checks/witness-dp-d6.txt)). The row for an `mx-button` disabled by its own `disabled` fails under no mutation of this unit, because `main`'s ripple rule for the `disabled` attribute already hides its layer and the disabled sheet's colours draw no hover there. _(Corrected 2026-12-05: the bullet said that the group rows fail with DP-D2's hovered path reverted.)_
- **DP-D2's hovered path has no discriminating row at this tree,** and stays. On these elements, the hover layer that a row sees is the ripple's own `:host(:hover) .ripple::before`, which DP-D3's sheet hides while disabled. The implementer's reading finds nothing else that the hovered path renders drawn on them while they are disabled, because the disabled block, rendered after it, sets the colours and the elevation again. The guard keeps #167 property 2 true by its own rule for a hover value that the disabled block doesn't set again, such as a hover shape, and #167's hovered-radius rows name it. The ripple's `:hover` rule isn't guarded: it would hide what DP-D3's sheet already hides, and give the hovered path no row either.

### DP-D5 — `mx-fab` and `mx-split-button`

Neither source changes apart from DP-D2's split rules. Both get #167's rows, because DP-D2 and DP-D3 change sheets and a script that they use.

## Tests by layer

The rows name no engine, and CI runs each in Chromium, Firefox and WebKit. A row presses with a real pointer at the centre of the element's `.host`, a split button's part's for a split button, and listens on a wrapper `<div>` in the bubbling phase. The witnesses are the bodies'. The implementer runs each and records it.

- **#167 property 1 and 2, `browser`:** for each element of #167 and each of its sources: `mx-button`, `mx-link-button`, `mx-icon-button`, `mx-switch-button` and `mx-switch-icon-button`, alone and in a disabled `mx-button-group` and `mx-connected-button-group`; `mx-split-button`; `mx-fab`. The press rows go in `tests/button/` and `tests/fab/` as the `test-component` skill places them. A table of elements and sources keeps them to one row each per property.
- **#166 properties 1 and 2, `browser`:** `mx-link-button`, alone and in a disabled `mx-button-group`, with the press rows of #167; `mx-list-link-item` in `tests/list/list-item.browser.test.ts`, beside `repo:RF-71`'s disabled pointer rows. Property 2's rows call `focus()` with focus on a `<button>` outside the element.
- **#166 property 3:** #404's and #413's rows that read `tabindex="-1"` read no `tabindex`, and core's `tests/traits/linkable.browser.test.ts` reads the same of the trait.
- **`repo:RD-95`'s three disabled hover rows** read the drawing (DP-D6).
- **`mx-link-icon-button`,** when #546 is on this branch: the rows of `mx-link-button` for both findings.
- **What stays:** `repo:RF-71`'s disabled list rows and `repo:RD-61`'s handle rows pass unedited, and so do #404's rows other than those that read `tabindex`.

## Size

`just size-reading` before and after on the same tree, recorded with the implementation, as `repo:RF-71`'s was. The rows that change are the button family's, `fab/fab`, the list items and `complete`. No row has a limit that the change could reach by reading.

## Stopping boundary

The implementer stops and returns to the architect if:

- a row that passes on `main` fails other than #404's and #413's `tabindex` rows and `RD-95`'s three `:hover` rows (DP-D6). This bullet named #404's rows alone until 2026-12-05;
- #167's properties hold in an engine only with a rule that takes a disabled element out of hit-testing;
- DP-D3 shows or hides a ripple on `mx-fab` or a list item that `main` doesn't;
- a press on a disabled link button or link item focuses it, or navigates, in an engine, with DP-D4 in place.

## Not read

Touch and pen; Safari; forced colours; a keyboard activation of a disabled element; `mx-icon-button` and the switch buttons in a disabled group, which reach the same writer as `mx-button`; `mx-connected-button-group`; the drawn pixels.

## The owner's answers, 2026-12-05

Relayed by the coordinator, and recorded here and in #166's body.

- **166-Q1 (a):** _a disabled link is not focusable by `focus()` from code either, as native elements: the tab index is removed while the element is disabled._ The architect had recommended (b), and named (a)'s costs: #404's property 1 and its rows change, and an element disabled while focused loses focus to `body`. DP-D4 is (a).
- **166-Q2 (b):** the architect posts the revision 1 bodies of #166 and #167, their `tier:A` labels, their first amendments and their locks, as [`findings.md`](../../.agents/docs/findings.md) says for an open frozen entry.

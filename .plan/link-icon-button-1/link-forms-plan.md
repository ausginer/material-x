# The icon button and the FAB as links: `mx-link-icon-button` and `mx-link-fab` — plan

**Status: decided as [`repo:RD-122`](../decisions/RD-122.md), with no question open. Ready for an implementer.** Written by the architect on 2026-12-05, on the coordinator's task for #534, on `material-x/link-icon-button-1` from `origin/main` at `9a0357551`. It is unit W7 of `RD-110` ([landing design plan](../landing-design-1/landing-design-plan.md#the-components-the-site-needs)). Where `RD-122` and this plan differ, the decision governs. Size: _medium_. The plan and its implementation share this branch.

## Inputs

- **Records:** `RD-110` and the landing design plan's _The components the site needs_, W7's row and what W7 owes the site; `RD-81`; `RD-120` and the [interactive card plan](https://github.com/ausginer/material-x/blob/4fbd20e92/.plan/interactive-card-1/interactive-card-plan.md) on `material-x/interactive-card-1` at `4fbd20e92`, W6's link form of the card; `RD-105` on `material-x/navigation-rail-1` (#525); the frozen entries `RF-83`, `RF-85`, `RF-101`, `RF-102` and `RF-133`.
- **Code at `9a0357551`:** `packages/material-x/src/button/` (`link-button.ts`, `icon-button.ts`, `ButtonCore.ts`, `IconButtonCore.ts`, `styles/default/`), `packages/material-x/src/fab/` (`fab.ts`, `fab-like.ts`, `styles/`), `packages/core/src/traits/linkable.ts`, and the tests that list these elements. The rail's sheet, `navigation/styles/rail/main.styles.css`, at `origin/material-x/navigation-rail-1`.
- **Spec copies:** `m3-spec/pages/components/icon-buttons.md` and `extended-fab.md` at page release 2026-11-19_06-20-01, and `floating-action-button.md` at 2026-12-01_23-50-07.
- **The observation from #525's routing:** in #526's forced-colors baseline, `navigation-rail-forced-colors-chromium-linux.png` on `baselines/material-x/navigation-rail-1`, the FAB's container is missing, and `mx-fab` and `mx-button` have no forced-colors rule.
- **No owner hypotheses** for this unit.

## Readings

### Material's pages

- **Icon buttons,** _Guidelines_: _"Use filled icon buttons for high emphasis actions, such as downloading or deleting"_. _Accessibility_, _Keyboard navigation_: Tab focuses a non-disabled icon button, and Space or Enter activates it. _Labeling elements_: the label describes the action. The sets give each color a `disabled` group.
- **FABs and extended FABs,** _Accessibility_: Tab focuses the FAB, and Space or Enter performs its action. The label describes the action. The pages and the sets give **no disabled state and no disabled token** for either. _Guidelines_: in expanded windows the FAB goes in the navigation rail, and the extended FAB can be at the top of the expanded rail.
- **No page speaks of a link.** Space activates a button and not a link, so a link form keeps the link's keys: Enter follows it and Space scrolls the page, as on `mx-link-button` and `mx-navigation-item` (`RD-99` property 3).

### The code

- **`mx-link-button`** is `useButtonCore` with an `<a class="host" part="impl">` template that holds the press target and both slots, `useLinkable` for `href` and `target`, and `useDisableableLinkable` as its disabled treatment. It isn't form-associated. `mx-link-icon-button` is the same with `mx-icon-button`'s template and sheets and `useIconButtonCore`'s `width`.
- **`mx-icon-button`** adds `IconButtonLike`'s `width`, `Typeable` and form association (`useFormActivation`). A link form takes the first and neither of the others.
- **`mx-fab`** sets up its shadow root, `useARIA`, focus forwarding, the ripple, `useDisableable` and its four attributes in its constructor. Its sheets have no `cursor` on the resting `.host`, and `all: unset` makes it `auto`. On a `<button>` that is the arrow, and on an `<a href>` the hand. So the link FAB needs a `cursor` rule to draw its button form's cursor (`RD-122` property 4). The extended sheet already sets `cursor: default`. The FAB's built sheets have no `disabled` rule, so `mx-fab`'s `disabled` draws as its enabled state.
- **No sheet names `mx-icon-button` or `mx-fab` by tag** on `main`, except the split button's own parts. On #525 the rail's sheet sets `--md-fab-level` through `::slotted(mx-fab)`, so a link FAB in its `fab` slot would rest at the FAB's own level, not at the rail's 0. That rule is the only change W7 makes outside the two new elements and the shared code.

### Forced colors

#526's image shows the rail's FAB as its pencil alone, with no container. `RF-133` (#240) read the same at `eddf39e7b`, for the FAB, the filled, tonal and elevated buttons, the filled icon button, the split button and the filled `mx-link-button`, and requires one approach for the package after a survey. So the observation is registered, and it is `RF-133`'s, not W7's (`RD-122` property 9). Each link form shares its button form's sheets, so `RF-133`'s repair reaches it without work of its own, and its survey adds the two elements.

## The elements

|  | `mx-link-icon-button` | `mx-link-fab` |
| --- | --- | --- |
| Entry | `button/link-icon-button` | `fab/link-fab` |
| Native element | `<a class="host" part="impl">`, holding the press target and the default slot | `<a class="host" part="impl">`, holding the slots `icon` and the default one |
| Attributes, properties | `color`, `size`, `shape`, `width`, `disabled`, `href`, `target`, `download` | `size`, `color`, `extended`, `tonal`, `href`, `target` |
| CSS properties | `mx-icon-button`'s | `mx-fab`'s eight |
| Part | `impl` | `impl` |
| Event | `click`, the native one | `click`, the native one |

- **`download` is a string attribute.** Present and empty, the anchor downloads under the server's name, and with a value, under that name, as the anchor's own attribute does. Absent, the anchor has none. Whether it is a trait, and where its mirroring lives, is the implementer's, provided no other element gets it (`RD-122` property 10).
- **A core for the FAB.** `mx-fab`'s constructor becomes a core that both FABs use, as `useButtonCore` serves `mx-button` and `mx-link-button`. The button FAB adds `useDisableable`, and the link FAB `useLinkable`. How it is split is the implementer's.
- **The link icon button** composes `useButtonCore` with the anchor's disabled treatment, as `mx-link-button` does, and `useIconButtonCore`.

## Required properties

`RD-122`'s properties, as the rows read them. Each holds in each engine at `RD-20`'s floor.

### LF-1 — The link

- `href`, `target` and, on the link icon button, `download` are the anchor's, set and removed with the host's.
- `focus()` on the host focuses the anchor. Tab reaches the element once.
- Enter on the focused element fires one `click` that reaches the host, and follows `href`. Space fires none.
- A pointer click anywhere on the element fires one `click` that reaches the host.
- Without `href`, the element isn't a tab stop and has no link role.
- In Chromium's accessibility tree, each element is a `link`, named by a host's `aria-label`. The open extended link FAB is named by its label when the host has no `aria-label`.
- Neither element is form-associated. Inside a `<form>`, activating it doesn't submit the form.

### LF-2 — The drawing is the button form's

Read at the same position on the same page, one form after the other, with the same attributes and CSS properties, each value of the link form equals its button form's. _(Amended 2026-12-05 by the [rulings on the feature proof](#rulings-on-the-feature-proof-2026-12-05). It said: "Read side by side on the same page".)_

- **The box:** the anchor's border box, its background color, its four corner radii, its padding, its box shadow and its `cursor`; the computed `text-decoration-line`, which is `none`.
- **The content:** the slotted icon's color and font size, and the extended link FAB's label's color, font, line height and letter spacing.
- **The link icon button:** each `color` with each `width`, each `size` and each `shape`; hovered, focused from the keyboard and pressed; disabled. The pressed state is read while the press is held, so the pressed shape and width are compared.
- **The press target:** the 48px press area around the link icon button at the sizes where `mx-icon-button` has one.
- **The link FAB:** each `color`, `tonal`, each `size`, and `extended` absent, `closed` and `open`; hovered and focused from the keyboard; the resting and hovered elevation levels.
- The state layer and the ripple are the shared ones, so a press draws the ripple on both forms.

### LF-3 — Disabled

- A disabled link icon button's anchor has no `href`, is `aria-disabled="true"`, isn't in the tab order, and stops its `click`. Re-enabled, it gets back the host's `href` and `tabindex`.
- In a disabled button group, the link icon button is disabled and doesn't navigate.
- `RF-101` and `RF-102` are not repaired here. Their rows, when they are, name this element beside `mx-link-button`.

### LF-4 — In the rail

- A link FAB in `mx-navigation-rail`'s `fab` slot is where `mx-fab` would be, collapsed and expanded, and its elevation level at rest is 0.
- A page's `--md-fab-level` on the link FAB overrides the rail's.

### LF-5 — The button forms are unchanged

`mx-icon-button`'s, `mx-fab`'s and `mx-link-button`'s rows pass unedited. `button/icon-button`'s and `fab/fab`'s size rows stay within a few bytes of `9a0357551`'s.

## What the site gets

W7 owes the site, by the landing design plan:

> **W7:** `href` and `target` on an icon button and on a FAB, as `mx-link-button` has, and `download` on the icon button.

- **`href` and `target` on an icon button and on a FAB:** met, as two elements (`RD-122` properties 1 to 3), and not as attributes of `mx-icon-button` and `mx-fab`, for the reasons the decision rejects.
- **`download` on the icon button:** met by `mx-link-icon-button`'s `download` (LF-1). The `/spec/` toolbar's download is a link icon button with `href` to the file and `download`.
- **The rail's _Get started_:** a link FAB in the rail's `fab` slot (LF-4). The page sets `extended` with the rail's `expanded`, as on `mx-fab`.
- **Forced colors:** the rail's FAB has no container there until `RF-133` (#240) is repaired. Its icon, its label and its focus indicator are drawn. Whether `RF-133` comes before the site is the owner's order.

## Work

1. **Source.**
   - `packages/material-x/src/button/link-icon-button.ts` and its template; `download` on it alone.
   - `packages/material-x/src/fab/link-fab.ts` and its template; the FAB core that `fab.ts` and `link-fab.ts` share; the `cursor` that makes the link FAB's match `mx-fab`'s.
   - `files.json` gets the two entries, and `react.ts` their types.
   - **After #525 merges** and this branch takes `main`: the rail's sheet sets the level on any element in its `fab` slot, and its `@slot fab` documentation names both FABs.
2. **Documentation of the components:** JSDoc for the manifest; stories and an `.mdx` page for each element, or a section in `icon-button.mdx` and `fab.mdx`, with the accessibility guidance: a label that names the destination, Enter and not Space, and `download` for a file.
3. **Tests,** below, and the runtime-shape snapshot of `traits-baseline`.
4. **Size:** the two new rows, `complete`, and `button/icon-button` and `fab/fab` before and after. No limit applies.

### Tests

The rows name no engine, except where Chromium's accessibility tree alone shows the property.

- **Behavior,** a `.browser` file for each element, or link-form sections beside `mx-link-button`'s in `button.browser.test.ts` and a new `fab.browser.test.ts`: LF-1 and LF-3, with the name rows in Chromium's accessibility tree; `width` on the link icon button, and `extended`, `color`, `size` and `tonal` on the link FAB, reach the custom states that the button form's do.
- **Parity contracts,** a `.spec.browser` file: LF-2, per form, attribute and state, each value read from the rendered link form and the rendered button form. **Witnesses:**
  - the icon button's rows fail with the icon sheet left out of the link icon button, and with its size sheet left out;
  - the cursor row fails without the link FAB's `cursor` rule;
  - the `text-decoration-line` row fails with `text-decoration: underline` on the anchor;
  - the press-target row fails with the press target left out of the link icon button's template.
- **LF-4,** a row in the rail's tests. **Witness:** fails with the rail's `::slotted(mx-fab)` selector of #525.
- **The shared lists** get the new elements: `axe.browser.test.ts` (enabled with `aria-label`, disabled, and the open extended link FAB with its label), `press-target.fixtures.ts`, `core/traits/focus-forwarding.browser.test.ts`, `aria-own-value.browser.test.ts`'s `aria-disabled` rows, and `button-group/button-group-disabled.browser.test.ts`.
- **The button forms' rows** run unedited (LF-5).
- **No visual row.** LF-2 reads each drawn value against the button form, and the button forms' visual coverage is `RF-83`'s and `RF-85`'s. The pull request doesn't need `record-baselines` unless a visual row changes.

### Stopping boundary

The implementer stops and returns to the architect if a property above can't hold in an engine at the floor; if a button form's output or rows must change; if core's `Linkable` or `useDisableableLinkable` must change; or if #525 merges with a rail whose `fab` slot can't take the link FAB by one selector.

## Rulings on the implementation's two stops, 2026-12-05

On the [report](link-forms-report.md) at `81f8bdc38`, by the architect, on the coordinator's task. Both stops are at `useDisableableLinkable`, and **[`repo:RD-124`](../decisions/RD-124.md) decides them.** `RD-122` stands. The stopping boundary's _"if core's `Linkable` or `useDisableableLinkable` must change"_ gives way to `RD-124` for that trait. `Linkable` doesn't change.

**The reading** ([transcript](checks/disabled-anchor.txt), [probe](probes/disabled-anchor.browser.test.ts.txt)), on plain anchors in the light DOM, in Chromium, Firefox and WebKit, each with `aria-label` and a hidden ligature as `mx-icon` hides one:

| Anchor | Chromium's tree | axe |
| --- | --- | --- |
| `href` | `link` | none |
| No `href` | `generic` | `aria-prohibited-attr` |
| No `href`, a `click` listener | `link` | `aria-prohibited-attr` |
| No `href`, `role="link"`, `aria-disabled`, `tabindex="-1"`, with or without a listener | `link` | none |

axe's results are the same in the three engines. So the implementer's cause of stop 1 holds: in Chromium, the listener alone makes the anchor a link. Stop 2 is axe's, in each engine, and `role="link"` ends it.

- **Stop 1, LF-1, ruled a defect of the trait.** `RD-124` property 2: an enabled link element without `href` has no link role. LF-1's row runs as `it`, not `it.fails`, for both elements.
- **Stop 2, LF-3 and axe, ruled by `RD-124` property 1.** While disabled, the anchor has `role="link"`. LF-3 reads it with the rest of the anchor's treatment, and that it goes on re-enable. The axe rows gain the disabled link icon button with `aria-label`, and expect no violation.

### The implementer's list

On `material-x/link-icon-button-1`, from `81f8bdc38`.

1. `packages/core/src/traits/linkable.ts`: `useDisableableLinkable` as `RD-124` says, and its JSDoc. Core is rebuilt before material-x's typecheck.
2. **Rows:**
   - core's `tests/traits/linkable.browser.test.ts`: the anchor's `role` is `link` while disabled and absent after re-enable. **Witness:** fails at `81f8bdc38`;
   - LF-1's _"should not be a link without href"_ as `it`, for both link forms. **Witness:** fails at `81f8bdc38` for the link icon button;
   - the same row, in Chromium's tree, for `mx-link-button` and `mx-list-link-item` without `href`. **Witness:** fails at `81f8bdc38`;
   - in Chromium's tree, a disabled `mx-link-icon-button` is a `link` named by its `aria-label`, and a disabled `mx-link-button` a `link` named by its text;
   - `axe.browser.test.ts`: the disabled link icon button with `aria-label`, with no violation. **Witness:** fails at `81f8bdc38` with `aria-prohibited-attr`;
   - `list-roles.browser.test.ts`'s _"should have no element with a role attribute in its shadow tree"_: for the disabled link item, the only such element is its anchor, with `link`. It is the one existing row that changes, as `RD-124`'s costs say.
3. Every other row of `mx-link-button`, `mx-list-link-item`, #404's and `repo:RF-71`'s passes unedited.
4. The report: a section for this pass, with the witnesses and `RD-124`'s status sentence once the pull request has its number.
5. **Stop** and return to the architect if another existing row has to change, or if `RD-124`'s three properties can't hold together in an engine.

LF-4 still waits for #525.

## Rulings on the feature proof, 2026-12-05

On #546's [feature proof](../reviews/link-icon-button-1/feature-proof-claude.md), read at `e4b47b883` and committed at `b967220a0`, by the architect, on the coordinator's task. All three go to the implementer, on this branch. Each keeps its local id, and none is an issue. The tiers are the review's.

- **`reviewer-1` (B), ruled with LF-2's amendment above.** In Firefox, an element's `getBoundingClientRect()` width that isn't a whole pixel depends on where the element is: the review's [reading](../reviews/link-icon-button-1/checks/fab-width-by-position.txt) gives two `mx-fab` elements side by side widths 1.5e-5 px apart. So LF-2 reads the two forms at the same position, one after the other, and compares each value exactly. A tolerance isn't taken: an equality that holds only within a bound needs the bound argued for each value, and reading both forms in one place needs none. **Required property:** every LF-2 row reads both forms at the same position, and passes in each engine at `RD-20`'s floor. **Witnesses:** the review's probe, run again on the repair's head, shows the two forms' widths equal in Firefox at one position, and the LF-2 rows fail under the mutations M1, M3, M4 and M5 as the review ran them.
- **`reviewer-2` (B) goes to the implementer.** **Required property:** `link-icon-button.mdx` and `link-fab.mdx` each declare `<Meta>` once and have one H1, which names their own element, as the [Work](#work)'s item 2 says. **Witness:** CI's `docs` job passes on the repair's head.
- **`reviewer-3` (C) goes to the implementer.** **Required property:** the report's row counts are those of the files at the report's head, each named with its file, and its latest pass gives that head and `verify`'s state there.

**Next:** the implementer repairs the three on this branch and pushes. A recheck reads the repairs and `verify` on that head. LF-4 waits for #525.

## Not read

Firefox's and WebKit's accessibility trees; Safari; screen readers; a real download; touch; forced colors on the link forms, which `RF-133`'s survey reads. No element or stand-in was built: the plan rests on the code of `mx-link-button`, `mx-icon-button` and `mx-fab`, whose behavior the link forms reuse.

## Owed after the merge

The documentation unit that `RD-53`'s plan owes for `mx-card`, which `RD-120`'s plan extends to the interactive card, adds these two elements as well: `architecture.md`'s list of native containers and the package README's component list. It is project documentation, so it is a unit of its own.

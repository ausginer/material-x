# The icon button and the FAB as links — implementer's report

**Written 2026-12-05 by the implementer, on `material-x/link-icon-button-1` from `2ca3afa27`,** on the coordinator's task for #534. It implements [`repo:RD-122`](../decisions/RD-122.md) as the [plan](link-forms-plan.md) says, except for what [Stopped](#stopped) names. Two properties stopped at the plan's boundary on `useDisableableLinkable`; `repo:RD-124` ruled them, and [the rulings' pass](#the-rulings-pass-2026-12-05) implements it. LF-4 waits for #525.

## What is built

| Element | Entry | Source |
| --- | --- | --- |
| `mx-link-icon-button` | `button/link-icon-button` | `link-icon-button.ts` and `.tpl.html`; `downloadable.ts` for `download` |
| `mx-link-fab` | `fab/link-fab` | `link-fab.ts` and `.tpl.html`; `FABCore.ts`, shared with `fab.ts`; `styles/link/` for the cursor |

- **`mx-link-icon-button`** is `useButtonCore` with an anchor template holding the press target and the icon slot, `mx-icon-button`'s sheets, `useLinkable`, `useDisableableLinkable` and `useIconButtonCore`, as `mx-link-button` is built. Its traits are `ButtonCoreTraits`, `IconButtonLike`, `Linkable`, `Downloadable` and `FocusForwarding`: not `Typeable`, and it isn't form-associated.
- **`download`** is the trait `Downloadable` in `button/downloadable.ts`, a string attribute that `useDownloadable` mirrors to the anchor, present or absent. Only `mx-link-icon-button` composes it (`RD-122` property 10).
- **`FABCore.ts`'s `useFABCore`** is `mx-fab`'s former constructor: the sheets, ARIA, focus forwarding, the ripple and the four custom states. It returns the shadow root, from which `mx-fab` takes its `button` for `useDisableable` and `mx-link-fab` its `a` for `useLinkable`. `FABCSSProperties` moves there, and `fab.ts` re-exports it.
- **The link FAB's cursor:** `styles/link/main.styles.css` sets `cursor: default` on `.host`. `mx-fab`'s `<button>` has the computed `auto` that `all: unset` leaves, which draws the arrow, and an `<a href>`'s `auto` draws the hand.
- `files.json`, the generated `exports` of `package.json`, `react.ts`, and `preflight-restore.css`'s three selector lists name both elements.
- **Documentation:** JSDoc for the manifest, and `link-icon-button.mdx` and `link-fab.mdx` with their stories, carrying the accessibility guidance: a label that names the destination, Enter and not Space, and `download` for a file.

## Rows

Chromium, `packages/material-x`'s whole suite: 97 files, 5296 rows pass, one expected failure (below), 4 skipped. Typecheck and lint are clean.

- **LF-1,** `tests/link-form.ts`'s `describeLinkForm`, run by `tests/button/link-icon-button.browser.test.ts` and `tests/fab/link-fab.browser.test.ts`. It reads `href` and `target` set and removed, `focus()`, one tab stop, Enter's one `click` and its navigation, Space's none, a click on the container and on the icon, no tab stop without `href`, no form association, no submit, and in Chromium's tree a `link` named by `aria-label` and none without `href`. The link FAB's file adds the open extended FAB named by its label. The link icon button's file adds `download` and LF-3's anchor treatment. Both read that `width`, and `extended`, `color`, `size` and `tonal`, reach the custom states that the button form's do.
- **LF-2,** `tests/button/link-icon-button.spec.browser.test.ts` and `tests/fab/link-fab.spec.browser.test.ts`, on `tests/link-form-parity.ts`. Each row renders the button form and then the link form, each alone at the same position, and compares the anchor's and the button's box, border, radii, padding, shadow, drawn cursor, `text-decoration-line`, state layer, press target, icon and label, read after real input. The link icon button: 60 rows in `link-icon-button.spec.browser.test.ts`, each color with each width, each size and shape at rest and pressed, each color hovered, focused and pressed, each size outlined, and each color disabled. The link FAB: 33 rows in `link-fab.spec.browser.test.ts`, each color with and without `tonal` at rest, hovered and focused, each size with `extended` absent, `closed` and `open`, and each `extended` hovered and focused.
  - The **drawn cursor** resolves `auto` as the engines draw it: the hand over a link with `href`, and the arrow otherwise.
  - The FAB's level is a transition on the host. In the open extended FAB, `.host` transitions every property, so the reader finishes the host's animations before the shadow root's.
- **Shared lists:** `axe.browser.test.ts` (both elements enabled, the open extended link FAB), `press-target.fixtures.ts`, `focus-forwarding.browser.test.ts`, `aria-own-value.browser.test.ts`'s `aria-disabled` rows, `button-group-disabled.browser.test.ts`, where `mx-link-button`'s link rows now run for both link elements under unchanged names, and `traits-baseline.json`, whose update adds the two elements and changes no other.
- **LF-5:** no row of `mx-icon-button`, `mx-fab` or `mx-link-button` is edited.
- **Clicking the icon** passes `force` to `userEvent.click`: the press target lies over the icon, and Playwright's checks time out on `mx-icon-button`'s own icon the same way.
- **`target` removed** leaves `target=""` on the anchor, which `Linkable` writes and which names no browsing context. The row reads `anchor.target`, which is `''`.

## Witnesses

Each mutation applied alone, then both parity files run in Chromium. The counts are those of the parity files as they are now, 60 rows in `link-icon-button.spec.browser.test.ts` and 33 in `link-fab.spec.browser.test.ts`, run again on 2026-12-05 for the [feature proof's repairs](#the-feature-proofs-repairs-2026-12-05) ([transcript](checks/lf2-same-position.txt)).

| Mutation | Rows that fail |
| --- | --- |
| The icon sheet left out of the link icon button | all 60 of `link-icon-button.spec.browser.test.ts` |
| The link FAB's `cursor` rule left out | 23 of the 33 of `link-fab.spec.browser.test.ts` |
| `text-decoration: underline` on both anchors | all 93 of the two files |
| The press target left out of the link icon button's template | all 60 of `link-icon-button.spec.browser.test.ts` |
| The size sheet left out of the link icon button | **none** |

**The size sheet's witness can't fail.** Every custom property that `button/styles/size` sets, the icon sheet, which comes after it, sets again, except the label's six, and an icon button has no label. So the size sheet draws nothing in either icon button, and the rows that read outlined at each size pass without it. The instrument isn't blind: no drawing depends on that sheet.

## Stopped

The plan's boundary: _if core's `Linkable` or `useDisableableLinkable` must change_. Two properties need it.

1. **LF-1, _"Without `href`, the element … has no link role"_, fails for `mx-link-icon-button` in Chromium.** `useDisableableLinkable` listens for `click` on the anchor, and Chromium exposes an `<a>` with a `click` listener and no `href` as a `link`, named by its `aria-label`. `mx-link-fab`, which has no disabled treatment, has none. The row runs as `it.fails` for the link icon button, so it reports when the cause is repaired. `mx-link-button` and `mx-list-link-item` share the listener and, by reading, the behaviour.
2. **LF-3 and the axe row _"disabled"_ for `mx-link-icon-button`.** The disabled anchor loses `href`, so it has no role, and axe reports `aria-prohibited-attr`: _"aria-label attribute cannot be used on "a" elements with no valid role attribute"_. An icon button's only name is `aria-label`, so a disabled link icon button has a name that the roles don't allow, outside Chromium, which exposes it as a link through the listener above. `mx-link-button` is named by its text, so its axe row doesn't show it. The axe row is left out, since a listed violation names an owner entry and none exists.

Both are the architect's: a repair is in `useDisableableLinkable`, or a decision that the link icon button's disabled anchor keeps a role, such as `role="link"` with `aria-disabled`.

## LF-4 and the rail

#525 merged, and this branch took `main` at `fbdfb737a` (`c51dd2645`), and the [feature proof's repairs](#the-feature-proofs-repairs-2026-12-05) give LF-4's rows and witness.

## Size

Brotli bytes, `just size-reading`, before at `2ca3afa27` and after on the working tree of this commit.

| Composition | Before | After | Delta | Why |
| --- | --: | --: | --: | --- |
| `button/icon-button` | 5759 | 5759 | 0 | unchanged (LF-5) |
| `fab/fab` | 4580 | 4590 | +10 | `useFABCore`'s function boundary and its returned root |
| `button/link-icon-button` | — | 5855 | new |  |
| `fab/link-fab` | — | 4628 | new |  |
| `complete` | 41255 | 41620 | +365 | the two elements |

No limit applies before the first release (`repo:RD-24`).

## Engines

Chromium only. The rows name no engine except the accessibility tree's, which only Chromium exposes. `verify` hasn't run: the branch isn't pushed, since the unit isn't finalized.

## The rulings' pass, 2026-12-05

**Written by the implementer, on `material-x/link-icon-button-1` from `2af760570`,** on the coordinator's task. It implements [`repo:RD-124`](../decisions/RD-124.md) as the [plan's list](link-forms-plan.md#the-implementers-list) says, and ends both [stops](#stopped).

### What changed

- **`useDisableableLinkable`** in `packages/core/src/traits/linkable.ts` listens for `click` on the anchor only while disabled, through an `AbortController` that re-enabling aborts, so an enabled anchor without `href` has no listener and no link role in Chromium (`RD-124` property 2). While disabled, the anchor has `role="link"` beside #404's treatment, and re-enabling removes it (property 1). Its JSDoc says both.
- **LF-1's _"should not be a link without href"_** runs as `it` for both link forms. `describeLinkForm`'s `isLinkWithoutHref` option is gone.
- **`link-icon-button.mdx`**'s _Disabled_ says that the element stays a link named by `aria-label`, announced as unavailable.

### Rows

| Row | File | Witness at `81f8bdc38`'s trait |
| --- | --- | --- |
| The anchor's `role` is `link` while disabled | core's `tests/traits/linkable.browser.test.ts` | fails |
| The anchor has no `role` after re-enable | the same | passes: the old trait sets none |
| A click goes through once re-enabled | the same | passes |
| _"should not be a link without href"_, `mx-link-icon-button` | `tests/link-form.ts` | fails |
| The same, `mx-link-fab` | the same | passes: it has no disabled treatment |
| The same, `mx-link-button`, in Chromium's tree | `tests/button/button.browser.test.ts` | fails |
| The same, `mx-list-link-item`: its control is `generic` | `tests/list/list-roles.browser.test.ts` | fails |
| A disabled `mx-link-icon-button` is a `link` named by its `aria-label` | `tests/button/link-icon-button.browser.test.ts` | passes: the listener made it one |
| A disabled `mx-link-button` is a `link` named by its text | `tests/button/button.browser.test.ts` | passes, for the same reason |
| The disabled link icon button's anchor has `role="link"`, and none re-enabled | `tests/button/link-icon-button.browser.test.ts` | the first fails |
| axe: the disabled link icon button with `aria-label`, no violation | `tests/axe.browser.test.ts` | fails |
| _"should have no element with a role attribute in its shadow tree"_: for the disabled link item, _"should have the link role on its anchor alone in its shadow tree"_, which reads `[['a', 'link']]` | `tests/list/list-roles.browser.test.ts` | fails |

The witness put back `linkable.ts` at `81f8bdc38`, rebuilt core, and ran core's file and the five material-x files in Chromium: six material-x rows and one core row failed, those the table names. The rows that pass at the old trait read what the listener already gave Chromium, or what the old trait never set, and they hold the new trait to it.

**The existing row that changed** is the list-roles one, for the disabled link item, as `RD-124`'s costs say. Its other four cases keep their name and assertion. No other existing row of `mx-link-button`, `mx-list-link-item`, #404 or `repo:RF-71` changed.

### Verification

Chromium. Core: 34 files, 519 rows pass. `packages/material-x`: 97 files, 5304 rows pass, 4 skipped, and no expected failure is left. Core's and material-x's typechecks and the changed files' lint are clean, with core rebuilt.

### Size

Brotli bytes, `just size-reading`, before with `linkable.ts` at `81f8bdc38` and after on this pass's tree.

| Composition               |     Before |      After | Delta |
| ------------------------- | ---------: | ---------: | ----: |
| `button/link-button`      |       5473 |       5502 |   +29 |
| `button/link-icon-button` |       5855 |       5907 |   +52 |
| `list/list-link-item`     |       5679 |       5711 |   +32 |
| `button/icon-button`      |       5759 |       5759 |     0 |
| `fab/fab`, `fab/link-fab` | 4590, 4628 | 4590, 4628 |     0 |
| `complete`                |      41620 |      41584 |   −36 |

The three elements that use the trait pay for the `AbortController`, the role's two writes and the separate listener function. `button/icon-button` and the FABs are the control rows: they don't reach the trait and don't move. `complete` falls although the three rows grow: compressed deltas don't decompose. The trait no longer imports `useEvents`, which is one candidate; it wasn't ablated. No limit applies (`repo:RD-24`).

### Still open

- **LF-4 and the rail's selector** wait for #525.
- **`accessibility.md`**'s line on `mx-link-button`'s disabled treatment doesn't name the role. It stays true, and the documentation unit that the plan's _Owed after the merge_ names can add it.

## The feature proof's repairs, 2026-12-05

**Written by the implementer, on `material-x/link-icon-button-1` from `e2ce1dbfb`,** on the coordinator's task, as the plan's [rulings on the feature proof](link-forms-plan.md#rulings-on-the-feature-proof-2026-12-05) and LF-4 say. `origin/main` at `fbdfb737a` is merged as `c51dd2645`, for #525's rail. The code and rows of this pass are at `55c1db3e7`, and the traits baseline's regeneration at `ee529b57a`, the head, [below](#the-traits-baseline-and-verify). `verify` passed on `ee529b57a`. Earlier, run 47537563012 on `e4b47b883` failed, which is what the feature proof read.

### What changed

- **`reviewer-1`:** `tests/link-form-parity.ts`'s `readBothForms` renders the button form and then the link form, each alone in the same fixture, so each LF-2 row reads the two at one position and compares each value exactly.
- **`reviewer-2`:** `link-icon-button.mdx` and `link-fab.mdx` each declare `<Meta>` once, and their only H1 names their element. The stray `# Link Button` heading is gone.
- **`reviewer-3`:** _Rows_ and _Witnesses_ above give each parity file's own count, as the files are now.
- **LF-4:** the rail's sheet sets `--md-fab-level` on `::slotted([slot='fab'])`, any element in its `fab` slot, in place of `::slotted(mx-fab)`. `@slot fab` and the rail's page name `mx-link-fab` beside `mx-fab`. The rail's fixture takes a `fabTag`, and `navigation-rail.spec.browser.test.ts` has a `mx-navigation-rail link FAB` section: the link FAB's `.host` box equals `mx-fab`'s, each read alone, collapsed and expanded; it rests at level 0; a page's `--md-fab-level` on it wins.

### Witnesses

| Repair | Reading | Transcript |
| --- | --- | --- |
| `reviewer-1` | The review's `fab-width-by-position` probe, again in Firefox: at one position both forms are 133.39999389648438 px wide. The two LF-2 files pass in Firefox, 93 rows. The review's M1, M3, M4 and M5 fail 60, 23, 93 and 106 rows in Firefox and in Chromium. Under M3, Firefox fails the same 23 as Chromium, without the review's 4 more | [`checks/lf2-same-position.txt`](checks/lf2-same-position.txt) |
| `reviewer-2` | CI's `docs` job on `ee529b57a`, in `verify` run 47562419827: success | the run |
| LF-4 | With #525's `::slotted(mx-fab)`, _"should rest mx-link-fab at level 0"_ fails, reading `['', false]`. With the new selector, the rail's FAB rows pass, 22 | [`checks/lf4-witness.txt`](checks/lf4-witness.txt) |

The placement rows pass with either selector: the level doesn't move the box. They read LF-4's first property, and no mutation of this pass reaches them.

### Verification

Chromium unless named, the narrowest files, under the container's load:

- `link-fab.spec.browser.test.ts` and `link-icon-button.spec.browser.test.ts`: 93 rows in Firefox and in Chromium.
- `tests/navigation/navigation-rail*`: the browser and spec files, 3 files and 159 rows. The rail's visual rows weren't run. The selector changes nothing that `mx-fab` draws.
- material-x's typecheck, and format and lint on each changed file: clean.

### The traits baseline, and `verify`

- **`verify` run 47549065089 on `3e08e0397` failed** one row in Chromium, Firefox and WebKit: `tests/traits-baseline.browser.test.ts`, _"should keep the runtime shape of every element"_. The snapshot entries of `mx-link-fab` and `mx-link-icon-button` named `NavigationLike`, which #525 split into `NavigationBarLike` and `NavigationRailLike`. The run's `DragFault` lines are uncaught errors that the drag rows expect, not the failure.
- **`ee529b57a` regenerates `tests/__snapshots__/traits-baseline.json`** in Chromium. Only those two entries change: `NavigationLike` becomes `NavigationBarLike` and `NavigationRailLike`. The file passes in Chromium.
- **The head is `ee529b57a`.** The commits after it change records only. **`verify` run 47562419827 on `ee529b57a` passed,** its `chromium`, `firefox`, `webkit` and `docs` jobs included.

### Still open

- `RD-123` property 11, forced colors (#557), isn't this unit's.

## `main` merged at `bc4511953`, 2026-12-05

**Written by the implementer,** on the coordinator's task: #546 conflicted after #557 (`repo:RD-123`, `repo:RD-127`) landed, and #559 (#166, #167) before it.

- **`core/src/traits/linkable.ts`, the one conflict.** Both sides' intents compose, as the [disabled-press plan](../disabled-press-1/disabled-press-plan.md)'s DP-D4 says _With `repo:RD-124`_. While disabled, the anchor has no `href` and no `tabindex` (#166 property 3), and has `role="link"` and `aria-disabled="true"`, with a `click` listener only while disabled (`RD-124`). The remark says both. `RD-124` property 1 still lists `tabindex="-1"`. DP-D4 says the architect corrects that list to name #166's property 3, a citation that mints nothing.
- **`mx-link-icon-button`'s row** _"should remove the anchor from the tab order"_ read `tabIndex` −1. It reads no `tabindex` now, as `mx-link-button`'s row does on `main`.
- **#166 and #167, which name `mx-link-icon-button` once it is on `main`.** `tests/button/button-disabled-press.browser.test.ts` adds it to its elements: #167's press rows, alone and in each disabled group, and #166's focus rows.
- **`RD-123` property 11.** The forced-colors spec file adds `mx-link-icon-button`, filled and tonal, enabled and disabled, to property 3's containers, and standard to the elements with no container. It adds `mx-link-fab` in each FAB form, enabled, because `mx-link-fab` has no `disabled` (`repo:RD-122` property 10). Neither element has a selected state (property 4), and property 10 adds no rule. No source or shared sheet changes. Witness in Chromium ([transcript](checks/rd-123-property-11.txt)): with the button sheet's forced-colors edge removed, the 6 link button and link icon button rows fail; with the FAB sheet's, the 10 link FAB rows fail.
- **`traits-baseline.json`** doesn't change: regenerated, it is the same.
- **Checks, Chromium:** core's `tests/traits/linkable.browser.test.ts`, 13 rows pass. In material-x, `tests/forced-colors`, `tests/button`, `tests/button-group`, `tests/fab`, `tests/list`, `axe.browser`, `traits-baseline.browser`, `slotted-content.browser` and `press-target.browser`: 40 files, 2783 rows pass and 11 are skipped. Then, after the press rows were added, the disabled-press, forced-colors spec and link icon button files: 438 rows pass. The visual rows weren't run: no fixture changes.

## The forced-colors images, 2026-12-05

**Written by the implementer,** from `c25921024`, on the coordinator's task for reviewer-4 of the [feature proof of the merge](../reviews/link-icon-button-1/feature-proof-claude.md), under #240 r5's witness 10: witness 9's visual row for `mx-link-icon-button` and `mx-link-fab`.

- **Three rows in `tests/forced-colors/forced-colors.visual.browser.test.ts`,** each with its own image, so no existing image changes:
  - `forced-colors-link-icon-buttons` and `-disabled`: `mx-link-icon-button` in each of the icon button's colors, filled, tonal, outlined and standard, at rest and disabled;
  - `forced-colors-link-fabs`: `mx-link-fab` in each color, tonal or not, in each size, and extended closed and open. Its icon is in `slot="icon"`, and only the extended forms have a label. A link FAB has no `disabled` (`repo:RD-122` property 10).
- **What the images draw,** recorded locally in Chromium and viewed, then removed. The link icon buttons draw the icon button's edges, with the icon in `LinkText`, and the outlined one's own border in `LinkText` too. Disabled, edge and icon are `GrayText`. The link FABs draw the FAB's 1px `CanvasText` edge, with the icon and the label in `LinkText`. `LinkText` is the engine's forced color on a link where the package colors nothing, which `RD-123` property 2 states, and `mx-link-button` in `forced-colors-buttons` draws its label in it too.
- **Baselines.** A `record-baselines` run proposes the three images. The file's existing images differ from this machine's rendering, as the forced-colors feature proof recorded, and weren't overwritten.
- **Checks.** `just typecheck` clean, and format and lint on the changed file: no error.

## `main` merged at `e035ef8b7`, 2026-12-06

**Written by the implementer,** on the coordinator's task: `verify` run 47663288886 on `b18421af4` failed one row in Chromium, Firefox and WebKit, `tests/traits-baseline.browser.test.ts`, _"should keep the runtime shape of every element"_. The run tests the pull request's merge with `main`, which had taken #542 (`mx-search-bar` and `mx-search-view`). Its log shows the mismatch as `SearchViewLike` keys absent from the branch's snapshot.

- **`42927d45e` merges `origin/main` at `e035ef8b7`,** with no conflict. `aube install` follows, for material-x's manifest.
- **`61e195217` regenerates `tests/__snapshots__/traits-baseline.json`** in Chromium. The merge already holds both sides' entries, and the regeneration adds `"SearchViewLike": false` to the two link forms' entries. Against `main`, the file adds `mx-link-fab` and `mx-link-icon-button` and removes nothing. Against `b18421af4`, it adds `mx-search-bar`, `mx-search-view` and every entry's `SearchViewLike` key, and removes nothing.
- **Checks.** The traits row passes in Chromium, Firefox and WebKit, each engine its own run.

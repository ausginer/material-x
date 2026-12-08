# An interactive list item's secondary actions go in an `actions` slot (#628, #279 r3, `repo:RD-146`): feature proof

**Files were read at:** `2d7e313cb`, the head of `material-x/list-item-slot-control-1`, detached in slot `e`, clean, after the packages were built. **Diff reviewed:** `17249c986..2d7e313cb`.

- The implementation commit `c53d9587a`.
- The merge of `main` at `13546a192`.
- The decision's status commit.
- The implementer's [report](../../list-item-slot-control-1/implementation-report.md) and its [mutations](../../list-item-slot-control-1/checks/mutations.txt).

**Governing records:** #279 at r3, `tier:A`, read with `node .scripts/finding.ts 279 r3`. [`repo:RD-146`](../../decisions/RD-146.md), as amended at `a1f00c85b`, is read on the branch. The decisions are at `a1f00c85b`.

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). It checks each of `RD-146`'s properties against its witness, with a mutation of each property's mechanism repeated in Chromium, Firefox and WebKit. Nothing is repaired. The evidence is in [`checks/`](checks/) and [`probes/`](probes/).

**Verdict: not accepted at `2d7e313cb`.**

- **Properties 1, 3 and 8, 5, and 7 are witnessed.** Each mutation of their mechanisms fails its rows in each engine where the rows run.
- **`actions`' half-of-the-item bound (property 6) is witnessed.**
- **`reviewer-1`, tier B:** property 6's `trail` row for `mx-list-item` passes with `trail` measured against the whole item, in all three engines. The witness file leaves `mx-icon` undefined, so its icon buttons are about 90 px of text. `actions` then fills half of the item, and the flex row shrinks `trail` whatever its own rule says.
- **CI and the merge with `main`.** `verify` run 47902760217 passes on the head. The branch merges `main` at `fc3c0fa91` with no conflict, and the five files pass on the merged tree in Chromium.

## Scope

**Covered.**

- **#279 r3's required property, `RD-146` properties 1 to 8,** against the diff and the witnesses.
- **The unit's five witness files in Chromium, Firefox and WebKit,** one engine at a time, at the head and under ten mutations: `list-item-actions.browser`, `axe.browser`, `list-roles.browser`, `sortable-list.browser` and `list-item.spec.browser`, 571 rows ([transcript](checks/runs.txt)).
- **A layout probe** ([`reviewer-layout-probe`](probes/reviewer-layout-probe.browser.test.ts)), in Chromium and Firefox.
- **The merge with `main` at `fc3c0fa91`.**
- `verify` on the head ([CI](checks/ci.txt)).

**Not covered.**

- **The axe rows and Chromium's accessibility tree in Firefox and WebKit.** `axe.browser.test.ts` runs in Chromium only, by its standing rule (_"Chromium only: axe reads the DOM and computed styles, and the engines gave the same results"_). Its 131 rows are skipped in Firefox and WebKit, locally and in CI. The tree row reads Chromium's tree. In Firefox and WebKit, property 1's mutation is caught by the focus, press, ripple, layout and shadow-structure rows instead (m1 below). The implementer's report counts the axe file among the files that pass in Firefox and WebKit, with the skipped rows in its count.
- **Focus after a press in the spaces around `actions`,** which the report names as not read.
- Safari, and a screen reader.
- **No baselines proposal.** The unit changes no visual reference.

## Mutations, repeated in the three engines

Each run covers the five files' 571 rows. In Firefox and WebKit, 149 of them are skipped: the axe file and the Chromium-only rows.

| Mutation | Property | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| m1: the button item's `actions` slot inside its `<button>` | 1, 2, 3, 4, 5 | 11 fail: the 4 axe rows of the button item, Tab and `:focus-within`, the trailing-space press, the state layer, the ripple, the `trail` layout, the shadow structure and the tree row | 6 fail: the same, without the axe and tree rows | the same 6 |
| m2: no `pointer-events: none` on the host with actions | 3 | 2 fail: the trailing-space press, both items | the same 2 | the same 2 |
| m3: the native element keeps its background with actions | 5 | 2 fail: the selected container, both items | the same 2 | the same 2 |
| m4: no `.host:not(:hover) > .ripple::before` rule | 5 | 2 fail: the state layer over the action | 4 fail: those 2 and the two ripple rows | the same 4 |
| m5: `useRipple`'s press area check never holds | 5 | 2 fail: the ripple on a press and on Enter on the action | the same 2 | the same 2 |
| m6: `.actions` without `max-inline-size: 50%` | 6 | 3 fail: _"should keep actions within half of the item"_, each item | the same 3 | the same 3 |
| m7: the static item's `.primary` is `display: contents` | 6 | **the layout rows pass.** 2 sortable rows of `mx-list-item` fail. | **none fail** | **none fail** |
| m8: `handleOf` ignores the item's kind | 7 | 1 fails: the button item with a `[data-handle]` in `lead` | the same 1 | the same 1 |
| m9: an interactive item's handle from `lead` and `trail`, not `actions` | 7 | 28 fail: every handle-in-`actions` row of the interactive items | the same 28 | the same 28 |
| m10: a change of the `actions` slot doesn't update the sortable item | 7 | 14 fail: the handle indicator, handle semantics and disabled rows | the same 14 | the same 14 |

- **m1's axe and tree rows fail only in Chromium,** because those rows run only there.
- **m4 also fails the two ripple rows in Firefox and WebKit.** Those rows count every animation under `.ripple`, and the likely cause, not confirmed, is the state layer's hover transition, which the mutation lets run. In Chromium, m4 is caught by the state-layer rows alone. Every engine catches it.
- **m7 is `reviewer-1`.** Under m7, Chromium fails two sortable rows of `mx-list-item` with a handle. The layout rows pass there too, so those two failures are a side effect in that engine and don't witness property 6.
- **The implementer's mutations** (`useRipple` without the press area, no hover rule, no `pointer-events: none`, `handleOf` without the kind) are m5, m4, m2 and m8 here, and fail the same rows that the report names, in each engine.

## The properties

- **1, 3 and 8.** The templates put `actions` beside the native element, and `mx-list-item` wraps its primary area in `.primary`.
  - Tab reaches the native element and then the action, and the native element doesn't match `:focus-within` (m1).
  - A press and Enter on the action fire its own `click`. A press on `trail`'s text and on the label fire the item's `click`. The trailing space fires none (m2).
  - The `click` JSDoc of both interactive items names the target, the case of `trail`'s element included, as the report notes.
- **2 and 4.** In Chromium, the axe rows have a handle, a disabled item's handle, an icon button and a native button in `actions` of both interactive items, with no violation. `ITEM_NESTED` is gone. The tree row names each item's button or link _Label_, with the actions beside it. Each of these rows fails under m1.
- **5.**
  - The host draws the container while `actions` has elements, and the native element draws none (m3).
  - The state layer follows the native element's hover (m4).
  - `useRipple`'s press area keeps a press and Enter on the action from starting a wave (m5).
  - A disabled item's action stays enabled and takes focus.
  - In CI, `list-item.spec` (137 rows) and `search-view.spec` (118 rows) pass in each engine, and the diff leaves `search-view.spec` unedited. `list-item.spec`'s edits are the handle rows that the report names under property 7.
- **6.** `actions`' bound is witnessed (m6). `trail`'s bound for `mx-list-item` isn't: see `reviewer-1`. For the interactive items, `trail` is inside the native element, so its percentage resolves against the primary area by construction.
- **7.** `handleOf` takes `actions` alone from an interactive item (m9), tells the kinds apart (m8), and the item updates when its `actions` slot changes (m10).

## Findings

### `reviewer-1`: property 6's `trail` row for `mx-list-item` passes with `trail` measured against the whole item (tier B)

- **Finding.** In the static item, `trail`'s 50% resolves against `.primary`, a flex box before `actions`. That is the mechanism by which property 6 measures `trail` _"against the item's primary area"_. Under m7, `.primary` is `display: contents`, so `trail`'s percentage resolves against the host, and the row _"should keep trail within half of the primary area and the actions’ size"_ for `mx-list-item` still passes in Chromium, Firefox and WebKit.
- **Why it passes.** `list-item-actions.browser.test.ts` doesn't import `mx-icon`, so each `mx-icon-button` in the row shows _more_vert_ as text. The probe reads this in Chromium, in a 360 px list:
  - **With `mx-icon` undefined,** as in the row, `actions` is 180 px, which is its 50% cap. The flex row then shrinks `trail` to 70 px under m7 and to 76 px at the head. Both are within the row's bound of 90 px.
  - **With `mx-icon` defined,** `actions` is 80 px. At the head, `trail` is 126 px, half of a primary area of 252 px. Under m7, `trail` is 170 px, past the row's bound of 140 px, and the row would fail. Firefox reads the same widths.
- **Why it is a problem.** The row stands for property 6's rule for `trail`, and in its fixture, `actions`' own cap decides `trail`'s width rather than `trail`'s rule. A change that measured the static item's `trail` against the whole item would pass in each engine. This is the unit's witness for a tier A property, so the instrument is unsound for that part.
  - The row's bound, `(item − actions) / 2`, is also looser than half of the primary area by half of `actions`' margins: 140 px against 126 px at the head. That bound is #279 r3's own wording, so it isn't the implementer's choice, but it leaves 14 px in which a wrong basis would pass.
- **Required property.** In each engine, the `trail` row of each item fails when `trail`'s percentage resolves against anything but the primary area, and m7 fails it. One way is a fixture in which `trail`'s own rule, and not `actions`' cap, decides `trail`'s width.

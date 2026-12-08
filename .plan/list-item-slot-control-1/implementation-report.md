# #279 r3: the `actions` slot, implemented

The implementer's report for #279 r3 and [`repo:RD-146`](../decisions/RD-146.md) as amended at `a1f00c85b`, on `material-x/list-item-slot-control-1`. `origin/main` at `614c22266` is already merged. The [plan](list-item-slot-control-plan.md) governs the mechanism. The [layout reading](layout-reading-report.md) came before the amendment.

## What changed

- **Templates.** In `mx-list-button-item` and `mx-list-link-item`, `<slot class="actions" name="actions">` follows the native element, as its sibling. `mx-list-item`'s template wraps `lead`, the content and `trail` in `<div class="primary">`, followed by the same slot.
- **`ListItemCore.ts`.** `useListItemBehavior` takes the `actions` slot, and a change of it runs the item's sortable update, as `lead` and `trail` do.
- **`useRipple` (`core/animations/ripple/ripple.ts`)** takes an optional `pressArea`. A `pointerdown`, or a keyboard `click`, whose composed path doesn't hold it starts no wave. Ending events are unchanged, so a press that began on the native element still ends wherever it is released. The interactive items pass their native element. The other callers pass nothing and keep their behaviour.
- **`styles/item/`:**
  - `main.styles.css`: `.actions` takes `flex: 0 0 auto`, at most 50% of the item, the between-space before it and the trailing space after it. The handle rules cover `.actions` as well.
  - `interactive-box.styles.css`: while `actions` has elements (`:host:has(.actions:has-slotted)`, which the build rewrites with `:state(has-actions)` beside it), the host is a flex row. It draws the container's colour, its shape, its elevation and the press shape transition. The native element draws no background or shadow, gives up its trailing padding, and shrinks first. The host has `pointer-events: none`, and the native element and `actions`' elements have `auto`. The state layer draws only while the native element is hovered (`.host:not(:hover) > .ripple::before`). Forced colours fill the host when it is selected.
  - `static-box.styles.css`: `.primary` is the flex box of the primary area. With `actions`, the content and `trail` give up their trailing margin.
- **`useSortable.ts`.** `handleOf` takes `[data-handle]` children of `actions` alone from an interactive item, whose control isn't its host. From `mx-list-item`, it takes those of `lead`, `trail` and `actions`.
- **Documentation.** The JSDoc of the three items covers:
  - `@slot actions`;
  - the narrower `lead` and `trail`;
  - `click`'s target;
  - the disabled items' controls.

  `mx-sortable-list`'s _Handles_ bullet is updated. `list.mdx` gains a _Secondary actions_ section, the `actions` slot in the anatomy, `trail`'s narrower content, and the sortable section's handle rule. The stories `MultiAction` and `DraggableButtonsWithHandles` are new.

## Witnesses

Each row is in each engine unless it names Chromium. The readings are in [`checks/engines.txt`](checks/engines.txt): the list, search and axe files pass in Firefox and WebKit, and in Chromium the whole suite, browser and spec, passes 6450 rows with 13 skipped.

- **Properties 1, 3 and 8:** `tests/list/list-item-actions.browser.test.ts`, for each interactive item:
  - Tab reaches the native element, then the icon button, and the native element doesn't match `:focus-within`.
  - A press and Enter on the icon button each fire one `click`, targeted at it.
  - A press on `trail`'s text and on the label fire the item's `click`.
  - A press in the trailing space fires none.
- **Properties 2 and 4:** `tests/axe.browser.test.ts` has rows with a handle, a disabled item's handle, an `mx-icon-button` and a native button in `actions` of both interactive items, with no violation. `ITEM_NESTED` and its three rows are gone. `tests/list/list-roles.browser.test.ts` reads Chromium's tree: each interactive item's button or link is named _Label_, and _More_ and _Edit_ are beside it inside the `listitem`.
- **Property 5:** in `list-item-actions`:
  - a selected item's container is the host's, in the colour of a selected item without actions, and behind the icon button;
  - no state layer while the pointer is over the icon button, and one over the native element;
  - no ripple animation from a press or Enter on the icon button, and one from a press on the native element;
  - in a disabled item, the icon button is enabled and takes focus.

  The existing spec and visual rows of the three items and of `mx-search-view` are unedited and pass, and so are the rows of the other callers of `useRipple`.

- **Property 6:** in `list-item-actions`, for each of the three items, in a list 360 px wide:
  - with a long text in `trail` and two icon buttons in `actions`, `trail` is at most half of the item less `actions`, each icon button keeps its size, and the primary area ends before `actions`;
  - with a native button with a long label, `actions` is at most half of the item.
- **Property 7:** in `tests/list/sortable-list.browser.test.ts`, _"mx-sortable-list handle slot (#279)"_:
  - a button item with a handle in `actions` moves by it, by pointer and by keyboard, and a press on its surface starts no move;
  - a button item with a `[data-handle]` in `lead` moves by its surface, with nothing written on that child;
  - an `mx-list-item` with a handle in `actions` moves by it.

**Mutations** ([`checks/mutations.txt`](checks/mutations.txt)), in Chromium:

| Mutation | Rows that fail |
| --- | --- |
| `packages/material-x/src` at `614c22266` | 65, every new row except those named below |
| `useRipple` without the press area | the two ripple rows |
| no `.host:not(:hover)` rule | the two state layer rows |
| no `pointer-events: none` | the two trailing-space rows |
| `handleOf` without the item's kind | the `lead` handle row |

At `614c22266`, the axe rows, the trailing-space rows and the ripple rows pass, because an element in an `actions` slot that doesn't exist isn't rendered. The mutations above discriminate them.

## Rows changed by the unit

- **`list-roles`:** two rows listed the shadow root's children: `['slot.lead', 'div.content', 'slot.trail']` for `mx-list-item`, and the native element alone for the interactive items. They now list `['div.primary', 'slot.actions']`, and the native element and its sibling slot. Property 1 adds that sibling, so these rows follow the decision. They describe the template, and nothing that an item with an empty `actions` draws or does. That reading was mine to make under the plan's stopping boundary, and is recorded here for the review.
- **Sortable rows that put a handle in `lead` of an interactive item,** in `sortable-list.browser.test.ts` and `list-item.spec.browser.test.ts`, now put it in `actions`: that is the break that property 7 names. `list-item.spec`'s handle indicator rows read `lead`, `trail` and `actions` for `mx-list-item`, and `actions` alone for `mx-list-button-item`.

## For the review

- **A press on an element in `trail` fires a `click` whose target is that element, not the item.** The DOM dispatches a click at the element that was pressed, and an element of the host's light tree isn't retargeted. #279 r3's witness says _"with the item as its target"_. The row reads both cases: the press on `trail`'s `span` gives that `span`, and a press on the label's text node gives the item. The JSDoc of `click` says so. This is unchanged from today, and every slotted element behaves this way.
- **The `actions` slot has a box,** for the flex row and the bound. Chromium's tree shows it as a `generic` node that holds the actions, beside the native element inside the `listitem`. The tree row reads through `generic` nodes, as the list's own `listItemsBelow` does.
- **A press in the item's spaces around `actions`** reaches the element under the item (`pointer-events: none` on the host), so it activates nothing and moves no focus into the item. The plan's _Not read_ named the focus case. No row reads focus there.
- **Pressed colours.** `:host(:state(selected):active)` changes a selected item's icon and label colours while the host is `:active`, which a press on an action makes it. Property 5 names the state layer and the ripple, and this rule is neither. It isn't changed, and no row reads it.

## #607

#607 landed on `main` at `17249c986` while this unit was open, and the branch merged it. The conflict was in `handleOf` and the _Handles_ bullet of `mx-sortable-list`, and the resolution is the one the [layout report](layout-reading-report.md#607) named. The drag configuration asks the item through `handle()`, as #607 made it. `handleOf` is called only in `sortItem`, which takes the item's kind as `control !== host`, so the list reads no shadow root. The bullet keeps #607's sentence on when the item takes its handle, over the three slots. After the merge, the list, search and axe files pass in Chromium (550 rows) and in Firefox and WebKit (395 rows, with 155 skipped).

## Size

These are Brotli bytes from `just size-reading`, on the branch's tree (after), and on the same tree with `packages/material-x/src` from `614c22266` (before). The full table is in [`checks/size-rows.tsv`](checks/size-rows.tsv). The rows have no limits.

| Row                                     | Before | After | Delta      |
| --------------------------------------- | ------ | ----- | ---------- |
| `list/list-item`                        | 2850   | 2944  | +94        |
| `list/list-button-item`                 | 5387   | 5632  | +245       |
| `list/list-link-item`                   | 5627   | 5852  | +225       |
| `list/sortable-list`                    | 10413  | 10435 | +22        |
| `complete`                              | 44433  | 44668 | +235       |
| each other entry that calls `useRipple` |        |       | +19 to +56 |

The press area check costs every caller of `useRipple`, which is the price of keeping it in the shared helper rather than in the list. The plan names it.

## Visual references

No visual row changes. No visual row renders the list's stories, and the existing rows have `actions` empty.

## Not read

- Firefox's and WebKit's accessibility trees, and a screen reader.
- Safari.
- Focus after a press in the spaces around `actions`.

## Review `reviewer-1` (feature proof at `dbc07dae4`)

**Finding.** Property 6's `trail` row for `mx-list-item` passed with `.primary` as `display: contents` (m7), so `trail`'s percentage resolved against the whole item. The witness file didn't define `mx-icon`, so each icon button showed _more_vert_ as text, `actions` reached its 50% cap, and the flex row shrank `trail` whatever `trail`'s own rule says.

**Fix.** `tests/list/list-item-actions.browser.test.ts` imports `src/icon/icon.ts`, so the icon buttons have their real size, `actions` stays under its cap, and `trail`'s own rule decides `trail`'s width. The row and its bound are unchanged. The bound is #279 r3's `(item − actions) / 2`, which the review notes is looser than half of the primary area by half of `actions`' margins. With the real icons, m7 exceeds it.

**Mutations** ([`checks/reviewer-1-mutations.txt`](checks/reviewer-1-mutations.txt)). These come from the review's [`probes/run.sh`](../reviews/list-item-slot-control-1/probes/run.sh), over the same five files and 571 rows, one engine at a time.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| none (the head) | 571 pass | 422 pass, 149 skipped | the same |
| m1 | 11 fail | 6 fail | 6 fail |
| m2 | 2 | 2 | 2 |
| m3 | 2 | 2 | 2 |
| m4 | 2 | 3 | 4 |
| m5 | 2 | 2 | 2 |
| m6 | 3 | 3 | 3 |
| m7 | 3: the `mx-list-item` `trail` row and 2 sortable rows | 1: the `mx-list-item` `trail` row | the same 1 |
| m8 | 1 | 1 | 1 |
| m9 | 28 | 28 | 28 |
| m10 | 14 | 14 | 14 |

- **m7 now fails the `trail` row of `mx-list-item` in each engine.** That row is the one `reviewer-1` asked for.
- **Every other count matches the review's table,** except m4 in Firefox, where 3 rows fail and the review recorded 4. m4's own witnesses are the two state-layer rows, and they fail in each engine. The ripple rows that the review counts as a side effect in Firefox and WebKit fail for the link item alone in this Firefox run.
- **Typecheck and lint** pass for the changed file.

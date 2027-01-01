# A held item keeps its state layer — implementation report

By the implementer, on the coordinator's task for [#1366](https://github.com/ausginer/material-x/issues/1366) r0, from `b45776b88`.

**Status: implemented.** A feature proof follows.

## What changed

- **The lifted item draws its hover layer, by the list's drag state.** The rule of `mx-sortable-list`'s sheet that gives a lifted item its reorder colors also gives it `--_drag-layer-opacity`, which is `md.comp.list.reorder`'s `state-layer.opacity`. The item's sheet reads it where the native element isn't hovered, and it is 0 without the list's rule. The rule leaves out a key move and a disabled item, so the layer does too.
- **The lifted item doesn't draw its press wave.** The wave and the layer would add up to more than the token's opacity. So the layer covers the item from the lift, also when the lift comes before the wave has filled the item.
- **The item ends its wave when the list starts to move it.** `useRipple` returns a function that ends the press in progress, and the two interactive items call it. The reason is the touch below.
- **A lift by a handle has the layer too.** A press on a handle in `actions` starts no wave, and the layer doesn't need one.

## A touch left the wave on the item for good

The finding lists a touch as not read. Read here in Chromium at `b45776b88`, on an `mx-list-button-item` without a handle:

- Drag takes the touch's capture from the item. The item gets `lostpointercapture` and `pointerleave`, and then neither `pointerup` nor `pointercancel`.
- The ripple doesn't react to the `pointerleave` of a touch. So 2.5 s after the finger was lifted, the wave still covered the item at an opacity of 0.1.
- It happened with `touch-action: none` and `pan-x` on the item, where the item moves, and without either, where the page scrolls.

Property 2 excludes that layer, so the repair covers it. Two rows in `sortable-list.browser.test.ts` read it, in Chromium alone, because only its driver has a touch.

**The architect may rule on two things:** that this case belongs to #1366, and that the layer is there from the lift and not only from the moment the wave has filled the item.

## The other elements with the ripple

**Their press doesn't change.** In `ripple.ts`, the condition and the call in the `pointerleave` listener moved into the returned function, and nothing else changed. The ripple's sheet is the same. I read each of the other 13 calls of `useRipple`, and none uses the result: `mx-checkbox`, `mx-radio`, `mx-switch`, the buttons (`ButtonCore`), the FABs (`FABCore`), `mx-fab-menu-item`, the interactive cards, the interactive carousel items, `mx-search-bar`, `mx-input-chip`, `mx-filter-chip`, `mx-navigation-item` and the tabs (`TabCore`).

**Seen, and not repaired: a button that is a handle keeps its own wave after a touch drag.** With an `mx-icon-button` as the handle of an `mx-list-item`, its wave was still drawn 2.5 s after the finger was lifted. The cause is the same, and the repair would be in the shared ripple or in the button. Read once, in Chromium, on this branch. It is proposed as a finding of its own.

## Rows

| Property | Rows |
| --- | --- |
| 1 | The color drawn on the item, from a screenshot, 300 ms and 1 s after the lift, and after 1 s and a further move. Six items each. In forced colors, the ripple isn't displayed |
| 1 | The layer without the wave, six items |
| 2 | The color drawn after the drop is the container's own, six items. The two touch rows |
| 3 | The layer and the wave in the `reorder` handler of a key move, a button and a link item |
| 4 | Property 1's three holds |

- **The rows _by its handle_ now drag by a handle.** They put `data-handle` on an element in `lead`, which isn't a handle on an interactive item, so they dragged by the surface. The fixture now puts it in `actions`.
- **The old row on the wave's opacity is gone,** because the wave isn't drawn on a lifted item.

## Witnesses

[`mutations.mjs`](probes/mutations.mjs) takes each mechanism out alone. The [record](checks/mutations.txt) has every failing row by title. The counts are the same in Chromium, Firefox and WebKit, and the touch rows are Chromium's.

| Source | Rows that fail |
| --- | --- |
| as it is | none |
| `b45776b88` | the 18 rows on the drawn color, the 6 on the layer without the wave, the 2 on touch |
| the lifted look in a key move too | the 2 on a key move |
| the layer stays after the drop | the 6 after the drop, the 2 on a key move |
| the wave is drawn with the layer | the 6 on the layer without the wave |
| the ripple is drawn in forced colors | the 6 in forced colors |
| the drag ends no wave | the 2 on touch |

**The rows for properties 2 and 3 and for forced colors pass on `b45776b88`,** because that source draws no layer there. Their witnesses are the mutations, as the finding words them. With a mouse, property 2's rows pass there too, and the touch rows fail.

## What ran

| Rows | Engine | Result |
| --- | --- | --- |
| `sortable-list.spec.browser.test.ts` | Chromium, Firefox, WebKit | 73 pass in each |
| `tests/list`, `tests/core`, `private-properties`, `reduced-motion`, `press-target`, `custom-states-collected` | Chromium | 3199 pass, 11 skipped |
| material-x without the visual project | Chromium and Node | 13676 pass, 25 skipped, 2 fail |

- **The last run was on `35c4551ed`, before the last change of the source.** One of its two failures was this unit's: the list's sheet read `--_state-layer-opacity`, which the list doesn't declare (#217). `09a1b75e7` repairs it, and the other runs of the table and the witnesses are on that commit.
- **The other failure** is _"should submit 1 times from an mx-text-field beside a field in scroll"_ in `scroll-field.browser.test.ts`, which has no part in this diff. Its nine rows on `Enter` then passed in three runs of their own. I didn't look for its cause.
- **Checks:** format, lint, typecheck and the JSDoc examples pass. The scan for legacy patterns finds nothing. The growth report names three JSDocs, and `useInteractiveListItemBehavior`'s got an example, because its use now takes two calls that need each other.

## Not read

- Safari, and a touch in Firefox and WebKit.
- The sizes, which the gate reads, and the visual rows, which run in CI.

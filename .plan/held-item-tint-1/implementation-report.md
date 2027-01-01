# A held item keeps its state layer — implementation report

By two implementers, on the coordinator's tasks for [#1366](https://github.com/ausginer/material-x/issues/1366), now r1, and [#1372](https://github.com/ausginer/material-x/issues/1372), now r2, from `b45776b88`. The second one repaired #1372 at `3f45adedf` and took out what the first had added for the same fault. The [feature proof](../reviews/held-item-tint-1/feature-proof-claude.md) of that state has three findings on #1372, and `337501395` repairs them as r2 says.

**Status: implemented.** A recheck follows.

## What changed

- **The lifted item draws its hover layer, by the list's drag state.** The rule of `mx-sortable-list`'s sheet that gives a lifted item its reorder colors also gives it `--_drag-layer-opacity`, which is `md.comp.list.reorder`'s `state-layer.opacity`. The item's sheet reads it where the native element isn't hovered, and it is 0 without the list's rule. The rule leaves out a key move and a disabled item, so the layer does too.
- **The lifted item doesn't draw its press wave.** The wave and the layer would add up to more than the token's opacity. So the layer covers the item from the lift, also when the lift comes before the wave has filled the item.
- **The ripple ends the wave of a touch that leaves the host before its release** (#1372). `useRipple` listens for the touch's `pointerleave` on its host, and ends the wave, or the delay before it, of a touch that isn't released yet. The browser sends that event when something else captures the touch, in `pointerdown` or later. No element, list or handle tells the ripple anything.
- **A lift by a handle has the layer too.** A press on a handle in `actions` starts no wave, and the layer doesn't need one.

## A touch that something else takes over

Read in Chromium at `b45776b88`, on an `mx-list-button-item` without a handle and on an `mx-icon-button` that is a handle:

- Drag takes the touch's capture for the list. The element gets `lostpointercapture` and `pointerleave`, and then neither `pointerup` nor `pointercancel`.
- The ripple of `b45776b88` doesn't react to the `pointerleave` of a touch. So 2.5 s after the finger was lifted, the wave was still drawn at an opacity of 0.1.
- On the item, it happened when the item moved and when the page scrolled.

**An ordinary release gives a `pointerleave` too,** after `pointerup` and before the `click`. The wave then waits for the `click`, and the listener leaves it alone.

**`lostpointercapture`, the signal at `3f45adedf`, was wrong in two ways,** which the feature proof found. The browser doesn't send it to the element when the touch is taken in `pointerdown`, so the wave stayed. It sends it when the page moves the capture to the element itself or releases it under the finger, so one touch showed two waves. `pointerleave` comes in the first case and not in the second. The architect's [readings](checks/take-over.txt) have each case on the reviewer's 18 elements.

**The browser moves the capture at the touch's next event, and not when the list asks for it.** Read in Chromium at `3f45adedf`, with the icon button: the first move gave the button `gotpointercapture` and `pointermove` and started the drag. 300 ms later nothing else had come. The second move gave the button `lostpointercapture`, then the list `gotpointercapture` and `pointermove`. By the architect's readings, the button's `pointerleave` comes with that same move. So when a finger starts a drag and then sends no event at all, its wave stays until it moves again or is lifted. In the same way, a touch that started the drag during the delay could still start its wave. The ripple hears nothing before that event.

## The other elements with the ripple

**All of them get the repair. Against `b45776b88`, these touches change.** #1372 r2 names the first two:

- A touch that something else takes ends its wave. When the finger is then lifted within the browser's tolerance for a tap, the `click` starts a wave of its own, which ends.
- A touch whose capture the page releases, and which then leaves the element, ends its wave.
- A touch whose element is disabled during the delay starts no wave. At `b45776b88` one starts, and isn't drawn, because a disabled element hides its ripple. So nothing that a user sees changes.

**A touch that stays with the element shows one wave, as at `b45776b88`.** `mx-input-chip` and the interactive list items show two when the page moves the capture to the element itself, and `mx-input-chip` also when the page releases it. They do the same at `b45776b88`.

`ripple.ts` differs from `b45776b88` by the one listener. The modules of the list items are again those of `b45776b88`.

A mouse or a pen isn't affected: the listener acts only in the two states that a touch alone reaches, the delay and the hold.

## Rows

| Property | Rows |
| --- | --- |
| 1 | The color drawn on the item, from a screenshot, 300 ms and 1 s after the lift, and after 1 s and a further move. Six items each. In forced colors, the ripple isn't displayed |
| 1 | The layer without the wave, six items |
| 2 | The color drawn after the drop is the container's own, six items. The two touch rows, by #1372's repair |
| 3 | The layer and the wave in the `reorder` handler of a key move, a button and a link item |
| 4 | Property 1's three holds |
| #1372, 1 | An `mx-icon-button` as the handle of an `mx-list-item`, whose touch drags the item after the ripple's delay and during it. Each reads the wave with the finger down and after it is lifted |
| #1372, 1 | An `mx-button` whose touch another element captures in `pointerdown`, and which moves after the ripple's delay and during it. Each reads the wave with the finger down |
| #1372, 2 | A tap on the icon button, which starts one wave |
| #1372, 2 | An `mx-button` at the first move of whose touch the page gives the button the capture, or releases it. Each reads that the wave is still drawn before the release, and that one wave started in all |
| #1372, 3 | The witness that takes the listener out |
| #1372, 4 | A second finger taps an `mx-button` that a first finger holds, and the first finger's wave stays |

- **The rows _by its handle_ now drag by a handle.** They put `data-handle` on an element in `lead`, which isn't a handle on an interactive item, so they dragged by the surface. The fixture now puts it in `actions`.
- **#1372's rows on an `mx-button` are in `ripple.browser.test.ts`,** because they are about the ripple alone. The others are in `sortable-list.browser.test.ts`.
- **#1372's rows other than the tap use a fake `setTimeout`,** so that a busy machine doesn't move the press from one side of the delay to the other. The touch is real. They and #1366's touch rows run in Chromium alone, because only its driver has a touch.
- **The old row on the wave's opacity is gone,** because the wave isn't drawn on a lifted item.

## Witnesses

[`mutations.mjs`](probes/mutations.mjs) takes each mechanism out alone. The [record](checks/mutations.txt) has every failing row by title, at `337501395`. The counts are the same in Chromium, Firefox and WebKit, and the touch rows are Chromium's.

| Source | Rows that fail |
| --- | --- |
| as it is | none |
| `b45776b88` | the 18 rows on the drawn color, the 6 on the layer without the wave, #1366's 2 on touch, #1372's 2 on a drag and its 2 on a capture in `pointerdown` |
| `97b0c1266`, before the repair of #1372 | #1372's 2 on a drag and its 2 on a capture in `pointerdown` |
| `1407736ba`, whose signal is `lostpointercapture` | #1372's 2 on a capture in `pointerdown`, and the 2 on a capture that the page moves to the button or releases |
| the lifted look in a key move too | the 2 on a key move |
| the layer stays after the drop | the 6 after the drop, the 2 on a key move |
| the wave is drawn with the layer | the 6 on the layer without the wave |
| the ripple is drawn in forced colors | the 6 in forced colors |
| the ripple ignores the leave of a touch | #1366's 2 on touch, #1372's 2 on a drag and its 2 on a capture in `pointerdown` |
| the leave after a release ends the press too | #1372's tap, and the 2 on a capture that the page moves to the button or releases, each with 2 waves |
| the leave during the delay ends nothing | #1372's drag and its capture in `pointerdown`, each with a move during the delay |
| another pointer's leave ends the press too | #1372's second finger |

**The rows for properties 2 and 3 and for forced colors pass on `b45776b88`,** because that source draws no layer there. Their witnesses are the mutations, as the finding words them. With a mouse, property 2's rows pass there too, and the touch rows fail.

## What ran

| Rows | Engine | Commit | Result |
| --- | --- | --- | --- |
| `sortable-list.spec.browser.test.ts`, the 38 rows on the state layer | Chromium, Firefox, WebKit | `337501395` | pass in each |
| `sortable-list.browser.test.ts`, the 17 touch rows | Chromium | `337501395` | pass |
| `ripple.browser.test.ts`, 35 rows | Chromium | `337501395` | pass |
| `tests/core`, `tests/list`, the folders of every element with the ripple, `menu`, `bottom-sheet`, `private-properties`, `reduced-motion`, `press-target`, `custom-states-collected` | Chromium | `337501395` | 7948 pass, 17 skipped |
| The same | Chromium | `3f45adedf` | 7942 pass, 17 skipped, 1 fails |
| material-x without the visual project | Chromium and Node | `35c4551ed` | 13676 pass, 25 skipped, 2 fail |

- **The failure at `3f45adedf`** is _"should let a page’s --md-fab-level on mx-link-fab win"_ in `navigation-rail.spec.browser.test.ts`. It reads a shadow one frame after a change, and no file of this diff sets a shadow. Its group then passed in three runs of its own. I didn't look for its cause.
- **The whole package ran last on `35c4551ed`, before the last changes of the source.** One of its two failures was this unit's: the list's sheet read `--_state-layer-opacity`, which the list doesn't declare (#217). `09a1b75e7` repairs it.
- **The other failure** is _"should submit 1 times from an mx-text-field beside a field in scroll"_ in `scroll-field.browser.test.ts`, which has no part in this diff. Its nine rows on `Enter` then passed in three runs of their own. I didn't look for its cause.
- **Checks at `337501395`:** format, lint and material-x's typecheck pass. The JSDoc examples passed at `3f45adedf`, and no example or export changed after it. The scan for legacy patterns finds nothing, and the growth report names no JSDoc.

## Not read

- Safari, and a touch in Firefox and WebKit.
- The sizes, which the gate reads, and the visual rows, which run in CI.

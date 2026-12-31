# Helpers take their elements as arguments (#1094), and a row for a wave that is set again (#1123)

Contracts: #1094 r0, with `repo:RD-129` property 5 at `4e6cd36db`, and #1123 r1. Base: `4e6cd36db`.

## The helpers

| Helper | What the component now finds and passes |
| --- | --- |
| `useArcShape` | The two `<animate>` elements, `grow` and `shrink` |
| `useSliderARIA` | The label's slot, beside its container |
| `useChipBehavior` | The `icon` slot |
| `readEdit` | The `.input` control of the declarative root, instead of the host |
| `useTextFieldARIA` | The container of the supporting text and of the counter, each in a pair with its slot |

`readEdit` builds the edit that it returns before it writes the control, because its control is now a parameter and no statement destructures one (`repo:RD-206`).

## The sweep

Every `.ts` file of `packages/material-x/src`, for `querySelector`, `querySelectorAll`, `shadowRoot`, `parentElement`, `parentNode`, the members for children and siblings, `closest`, `getElementById`, `getRootNode`, `activeElement`, `assignedSlot`, `assignedElements`, `assignedNodes`, `composedPath` and `getAnimations`. Outside the constructors, none gets an element of the component's own shadow tree to act on:

- **Its own root:** `useRipple` and `useAriaNotifyPolyfill` adopt a sheet, and `useFocusVisible` reads whether `activeElement` matches `:focus-visible`.
- **The page's elements:** `handleOf` in `useSortable` finds an item's handle among the item's own children. `takesFocus` in `ListInteractiveItemCore` reads the root of an element in the `actions` slot. `giveClickToParent` dispatches at the host's `parentNode`. `Snackbar`'s method for closing reads the `activeElement` of the root that the host is in. `useChildren` compares a child's `assignedSlot` with the slot that it was given.
- **A slot that was given:** `assignedElements` and `assignedNodes` give the page's elements.
- **An event's path:** `composedPath` is compared with elements that the helper was given, or read for the page's elements.
- **Animations:** `getAnimations` is called on the host or on elements that were given.

## The row

`circular-progress-indicator.browser.test.ts` has one more row, with the steps of #1123's property 1. In Chromium:

| Source | Rows |
| --- | --- |
| The head | All 62 pass |
| A change that takes no time leaves `begunAt` as it was | The new row alone fails, 1.60dp from 18.8dp, which is 20.40dp |

## Suites

The 45 behavior, visual-contract and node files of `packages/material-x/tests` that name one of the changed elements or are in `tests/progress-indicator` pass in Chromium: 4269 rows, and 16 that the files skip. No existing row changed. Firefox, WebKit and the screenshots are left to CI, and no image is expected to change.

## Size

Brotli bytes, from `just size`. The 50 other rows don't change.

| Entry                                            | Before | After | Change |
| ------------------------------------------------ | ------ | ----- | ------ |
| `chip/assist-chip`                               | 4915   | 4886  | −29    |
| `chip/filter-chip`                               | 5445   | 5441  | −4     |
| `chip/suggestion-chip`                           | 4916   | 4909  | −7     |
| `progress-indicator/circular-progress-indicator` | 4024   | 4017  | −7     |
| `slider/slider`                                  | 4690   | 4656  | −34    |
| `text-field/multiline-text-field`                | 5832   | 5840  | +8     |
| `text-field/text-field`                          | 12339  | 12290 | −49    |
| `complete`                                       | 57957  | 58081 | +124   |

The Brotli figures move more than the code does. `complete` grows by 139 bytes minified (369041 to 369180) and by 40 bytes with gzip (80869 to 80909), and `text-field/text-field` grows by 47 bytes minified while its Brotli size falls. Two builds of each state gave the same figures.

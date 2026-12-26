# #1094 and #1123, helpers that take their elements, and a row for a wave that is set again: feature proof

**Files were read at:** `dcf0f22c7`, the head of `material-x/helper-elements-1` (#1137). **Change reviewed:** against its base `4e6cd36db`.

**Governing records:** #1094 r0 and #1123 r1, [`repo:RD-129`](../../decisions/RD-129.md) property 5 at `4e6cd36db`, and the unit's [report](../../helper-elements-1/helper-elements-report.md).

**Lens:** feature proof.

**Verdict: accepted, with `verify`'s Chromium, Firefox and WebKit jobs pending.** Both contracts hold. There are no findings in tier A, B or C, and none on the contracts.

## Scope

- **Read:** the whole diff, the templates of the changed components, and the functions of `packages/material-x/src` (below).
- **Ran locally, one engine at a time** ([readings](checks/readings.txt)): the 46 affected files, unmutated, in Chromium, where 4355 rows pass and 16 are skipped; and three mutations in the three engines.
- **From CI:** [run 51859936165](https://github.com/ausginer/material-x/actions/runs/51859936165) is on the reviewed head. `static`, `windows`, `measurements` and `docs` pass. `chromium`, `firefox` and `webkit` were still running when this was written, so the unmutated pass in Firefox and WebKit is **pending**.
- **Baselines:** the unit records no proposal and changes no template and no style, so no inspection is owed. The screenshots are CI's.
- **Not covered:** Safari itself.

## #1094

**Property 5 holds.** I read the functions of the 150 `.ts` files outside `styles/` and `shape/`, without the generated `react.ts` and the stories. In `styles/`, `react.ts` and `shape/`, which build CSS, types and paths, I searched for the members that lead from one node to another, and found none in a function. No function other than a constructor gets an element of its component's own shadow tree, or of its declarative root.

The places outside a constructor that use such a member, or that touch the shadow root:

| Place | What it reaches |
| --- | --- |
| `useRipple`, `useAriaNotifyPolyfill` | `host.shadowRoot`, to adopt a sheet |
| `useFocusVisible` | `root.activeElement`, to learn whether the focus is visible |
| `handleOf` in `useSortable` | A handle among the item's own children, which are the page's |
| `takesFocus` in `ListInteractiveItemCore` | The shadow root of an element that the page put in the `actions` slot |
| `giveClickToParent` in `usePressParts` | The host's `parentNode` |
| `Snackbar.close` | The `activeElement` of the root that the host is in |
| `useChildren` | A child's `assignedSlot`, compared with the slot that it was given, and that slot's elements |
| `useHasSlottedPolyfill`, `useSliderARIA`, `useTextFieldARIA`, `useSlottedReferences`, `useTooltipBehavior`, `useSortable`, `useListItemBehavior`, `useInteractiveListItemBehavior`, `readLabel`, `Dialog.showModal` | The page's nodes in a slot that the function was given, or that the constructor kept in a field |
| `useChipActions`, `useCheckableBehavior`, `useListbox`, `usePressParts`, `useRipple`, `useInteractiveListItemBehavior` | An event's `composedPath()`, compared with the host and with elements that were given, or read for the page's elements |
| `useEndWidthLayout`, `readLoopTimes`, `restoreLoopTimes` | `getAnimations()` of the host or of elements that were given |
| `usePress`, `useDockedPlace` | The host's `ownerDocument`, for listeners |

The report's sweep names the same kinds of place. The two base classes that find a slot, `NavigationCore` and `ToolbarCore`, do it in their constructors.

**Property 1 holds in Chromium.** The unit changes no existing row: its one change to the tests adds 14 lines. Each selector that a constructor now uses matches one element of its template, and it is the element that the helper used to find. `readEdit` still reads the control's four fields before it writes the control, and still runs before the component attaches its own root.

## #1123

**Property 1 has its row, with the steps that the property states.** It passes at the head. When a change that takes no time leaves the begin of the former change in place, the row fails in the three engines, and no other row of its file does. The troughs are then 1.60dp from 18.8dp, which is the 20.40dp of the issue.

## The mutations

All three were repeated in the three engines. The numbers are failed rows. [M1](probes/M1.patch.txt) is the one mutation in the implementer's record, and it agrees with my Chromium reading.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| [M1](probes/M1.patch.txt). A change that takes no time leaves `begunAt` as it was | 1 | 1 | 1 |
| [M2](probes/M2.patch.txt). `useArcShape` gets `grow` and `shrink` swapped | 42 | 42 | 36 |
| M2. `useSliderARIA` gets another slot | 11 | 8 | 8 |
| M2. `readEdit` gets no control | 32 | 32 | 32 |
| M2. `useTextFieldARIA` gets the containers swapped | 6 | 6 | 6 |
| [M3](probes/M3.patch.txt). `useChipBehavior` gets the label's slot | 12 | 12 | 12 |

- **The existing rows catch a wrong element in each of the five helpers,** in each engine, so their pass is evidence for #1094's property 1.
- **The slider's three rows more in Chromium** read Chromium's accessibility tree, and run only there.
- **WebKit's six rows fewer for `useArcShape`** read the change in motion, the rest after it and reduced motion. The other 36 fail there, so the mutation is caught.
- **The chips' rows are in `chip.spec.browser.test.ts`.** The chip's behavior file passes under M3.

## The size

**The change explains the growth, and most of the 124 bytes is Brotli's.** I built the complete bundle from both sources twice, and got the implementer's figures each time: 57957 and 58081.

| The base with                                    | Minified | gzip | Brotli |
| ------------------------------------------------ | -------- | ---- | ------ |
| The whole change                                 | +139     | +40  | +124   |
| `useArcShape` alone                              | +7       | 0    | −35    |
| The chips alone                                  | +42      | +4   | +191   |
| The slider, the text fields and `readEdit` alone | +90      | +36  | +16    |

- **The code grows a little, as the change implies.** A lookup that was once in a helper is now at each call, such as in three chips. The unminified bundles differ only in the lines that the unit changes, so nothing else entered the bundle.
- **Brotli's figure doesn't follow the code at this scale.** The chips add 42 bytes of code and 191 to the Brotli size. In a control, one `;` at a random statement end of the base's bundle changes its Brotli size by −36 to +157 bytes over 60 places, with a median of +71. The same edit changes gzip by −1 to +4.
- **So 124 bytes is inside what one neutral byte can do,** and the opposite signs of the single entries have the same cause.

The report says this in its section on size, and its figures are right.

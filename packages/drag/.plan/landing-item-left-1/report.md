# #200: a landing with no place to land is skipped with no report

The implementer's note for #620, which brings `drag:DRF-55`'s repair to #200 revision 1 and implements `drag:DRD-75` properties 1 and 3, and property 4's first sentence. Read at `c2531a83f`, the architect's record of `DRD-75`, merged with `main` at `356799acc`. The implementation is `7436af2fd`.

## The change

`SortableOperation#landingTarget` in `packages/drag/src/sortable/operation.ts` returns nothing, and `settle` starts no landing, unless the item is connected and its parent is the placeholder's parent. A connected item always has a parent, so the same comparison skips a placeholder that has none, whatever the item. Nothing is stored at the lift. The throw of `sortable/landing-placeholder-lost` is gone, and the code is no longer in the package. Property 3's reports, a throw from `movePlaceholder` or from a `Landing`'s `start`, are unchanged.

`DRI-13`'s sentence in `packages/drag/.plan/contract.md` is `DRD-75` property 4's first sentence, written by the architect at `c2531a83f`. This unit doesn't change it.

## Rows

In `packages/drag/tests/landing.browser.test.ts`:

- _"should skip the landing with no report when the commit moves the item to another container, and let the outcome stand"_ lands with a 1000 ms landing and reads the item's animations one frame after the release, while a landing of the item would still run. It used to read them 150 ms after the release, after the 100 ms landing had ended, so it passed with the parent check removed (`reviewer-2`).
- New, accepted and rejected: the commit moves the item to another container and removes the placeholder (`reviewer-1`). Each reads the outcome, no report and no animation on the item.
- New, accepted and rejected: the commit removes the placeholder and the item stays in its list. Each reads the outcome, no report, the item's parent and no animation on the item. They replace the row that expected `sortable/landing-placeholder-lost`.
- _"should report a landing that cannot run, and let the outcome stand"_ is unchanged and passes (property 3).

## Witnesses

[`witnesses.sh`](witnesses.sh), run in Chromium from the repository's root at `7436af2fd`; the transcript is [`checks/witnesses-chromium.txt`](checks/witnesses-chromium.txt). Each row runs in drag's source and consumer projects, so each failure is listed twice.

| `operation.ts` | Failing rows |
| --- | --- |
| at `7436af2fd` | none: drag 102 passed, material-x's `sortable-list.browser.test.ts` 230 passed |
| as at `614c22266` | the nine #200 rows: the unmounted item, the React unmount, the moved item, the four new rows, the rejection with the item removed and the cancel after the root left |
| as at `f276a8d57` | the four new rows |
| the parent check removed, so only a disconnected item is skipped | the moved item's row and the four new rows |

The property 3 row passes under every mutation.

## Size (`drag:DRI-18`)

`aube exec just size` in `packages/drag`, Brotli bytes. The figures for `main` and `f276a8d57` swap in that commit's `operation.ts` on this branch.

| Row | Ceiling | `main` (`356799acc`) | `f276a8d57` | `7436af2fd` |
| --- | --: | --: | --: | --: |
| draggable alone (control 2189) | 2189 | 2189 | 2189 | 2189 |
| draggable + lift | 4054 | 4054 | 4054 | 4054 |
| example: resize handle | 3265 | 3265 | 3265 | 3265 |
| example: drop zone | 4694 | 4694 | 4694 | 4694 |
| example: canvas group | 3261 | 3261 | 3261 | 3261 |
| freeDrag | 5115 | 5115 | 5115 | 5115 |
| freeDrag + bounds + landing | 5583 | 5583 | 5583 | 5583 |
| sortable + y | 6822 | 6822 | 6796 | 6782 |
| sortable + xy | 6768 | 6768 | 6744 | 6727 |
| complete | 7678 | 7678 | 7657 | 7647 |

Every row is within its ceiling, and the control holds. Against `main`, the three sortable rows shrink by 40, 41 and 31 B, because the diagnostic string and its branch are gone. The ceilings aren't moved. Whether `DRD-68` property 3 re-bases them for this change is the architect's to say.

## Verification

In Chromium: drag's whole suite, 1278 passed in 70 files; material-x's `sortable-list.browser.test.ts`, 230 passed. fmt, lint and typecheck are clean in drag for the two changed files. CI runs Firefox and WebKit.

## Not in this unit

- #632, a home landing whose gap has lost a neighbour (`DRD-75` property 2 and property 4's last sentence).

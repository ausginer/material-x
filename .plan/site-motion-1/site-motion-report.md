# The site's scheme button and the popover's motion: report (#1078)

The implementation of [`repo:RD-244`](../decisions/RD-244.md) and the [plan](site-motion-plan.md), on `repo/site-motion-1`, by the implementer on 2026-12-24.

## What changed

- **The button.** `Page.astro` has an `mx-icon-button` with two icons, and `chrome.styles.css` hides the one that doesn't apply, by the system's scheme or by the root's `data-scheme`. `scheme-switch.ts` writes the button's name and handles its press. The picker's _Dark_ switch keeps its own function there, `bindSchemeSwitch`.
- **The chrome doesn't define `mx-switch-icon-button`.** `components-entry.ts` does, for the pages whose examples use it.
- **The motion.** `picker.styles.css` fades the popover, and scales it from its top edge. The growth is in a `prefers-reduced-motion: no-preference` rule, so under reduced motion the popover has its full height from its first frame to its last.
- **The curves.** `src/picker/motion.ts` renders them from tproc's module, and `astro.config.ts` puts the text into the picker's script with Vite's `define`. A direct import of tproc's module kept all twelve springs in that script, because the bundler doesn't remove an object's unread properties.
- **The icon font.** `just fonts` added `light_mode`. It also removed `feedback`, which no page of the build names any more.

## Rows

SM1 and SM2 are in `scheme.node.test.ts`, and SM3 to SM5 in `picker.node.test.ts`. G7, PK9 and the rows of a restored page read the button. The rows that measure the open popover, PK3's two of its place and #1057's of the tick, wait until its motion has ended.

SM5's row also reads that a press on a closing popover reaches the page below it. Chromium does that with no rule of the site's.

**The run.** The whole site suite in Chromium, with `main` at `7cebbce38` merged: 904 of 905 rows passed. The one that failed is CG2's search for _morph_ in `components.node.test.ts`, which gives the search 1 s to answer, on a machine with a load of about 50. It passed in two later runs of CG2 alone, at loads of 15 and 9.

**After the merge of `main` at `8bbc48fc7`,** which has #1066 and #1009, seven files of rows ran in Chromium, on a machine whose load was about 1 before the run and 32 at its end: `descriptions`, `picker`, `scheme`, `back-forward-cache`, `components`, `chrome` and `fonts`. 433 of 434 rows passed. The one that failed is FN3's for `/` with scripts disabled, which polls for 1 s for the first contentful paint and found none. In three later runs of FN3 alone, which started at loads of 34, 58 and 41, three rows failed in the first run and none in the other two. The cause isn't established: no run was made on an idle machine or on `main` alone.

## Mutations

Each of the plan's mutations, on a build of the mutated site, fails its row in Chromium: [`mutations.txt`](checks/mutations.txt). The last one there isn't the plan's. It removed a `pointer-events: none` from the closing popover and failed no row, so the rule isn't in the unit.

## Sizes

Bytes, and with Brotli. _Before_ is a build at `5e9315760`, and _after_ a build of the branch with `main` at `7cebbce38` merged, so _after_ also has #1067 and #1024.

| What | Before | After |
| --- | --- | --- |
| The picker's script, loaded at its first use | 4,837 (1,806) | 6,441 (2,366) |
| The icon font | 12,752 | 12,800 |
| `/roadmap/`, its HTML | 339,035 (20,306) | 332,828 (20,040) |
| `/roadmap/`, its scripts | 115,366 (29,721) | 104,865 (28,098) |
| `/components/`, its HTML | 1,338,314 (35,432) | 1,332,107 (35,403) |
| `/components/`, its scripts | 326,270 (73,909) | 326,126 (73,619) |
| Home, its HTML | 783,657 (29,780) | 777,450 (29,679) |
| Home, its scripts | 192,474 (50,681) | 187,457 (50,065) |

The pages' HTML is smaller because the build writes the button's shadow root into it, and the switch's was larger.

## The rows of #1106, and the merge of `main` at `3b120e9da`

**Dated 2026-12-25,** on the coordinator's task, which moved #1106 into this unit. The site's sources don't change.

- **The curves** are in SM3's two rows. They compare the easing of each transition with tproc's. The page's engine reports both, so an engine that rounds a curve's numbers, as WebKit does, rounds them on both sides.
- **`aria-expanded`** at the opening has a row of its own in SM3. It reads the attribute at the opening's `toggle` event, while the transitions are held at their start.
- **Each of the three mutations of #1106** fails its row and no other of SM3 to SM5, in Chromium: the end of [`mutations.txt`](checks/mutations.txt).
- **The icon font** is the output of `just fonts` on the merged tree. It holds `main`'s icons and `light_mode`, in 12,800 bytes. The recipe wrote the other font files with the bytes that `main` has.

| Run, at `ccc529271` | Result |
| --- | --- |
| `picker`, `scheme`, `fonts` and `back-forward-cache` in Chromium | 153 of 153 |
| `picker`, `scheme` and `fonts` in Firefox | 144 of 144, with 1 skipped |
| `picker`, `scheme` and `fonts` in WebKit | 129 of 129, with 12 skipped |

The Chromium run was on the same files, just before they were committed.

## Not checked

- Firefox and WebKit, for the other files: CI runs their rows there.
- A released Safari.

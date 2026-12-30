# The chips' Expressive look and the two removed chips (#1299): the report

**Implemented 2026-12-30 by the implementer, on `material-x/chips-expressive-1`,** from `c5ceda535`, on the coordinator's task for #1299: [`repo:RD-287`](../decisions/RD-287.md) by its [plan](chips-expressive-plan.md). The readings are of `9d2ab58eb`.

**Open:** #1286 and #1270 haven't merged, so the branch doesn't have `main` yet, and the site's rows below ran without it. The images aren't recorded.

## What changed

- **Both chips draw `md.comp.chips`,** one package for each: the flat filter chip, what an elevated one draws over it, and the input chip.
- **The corners** are one mix. `--_roundness`, a registered number, goes from 0 at an unselected chip's corner to 1 at the full one, by a transition. The shared press mixes the result with the pressed corner. `border-radius` has no transition.
- **The shadow** is one list of three layers on the chip's box. The shared elevation sheet draws two of them on pseudo-elements, which would start inside a flat chip's outline. The shared sheet is as it was.
- **`ChipCore.ts` is gone.** The filter chip was the only element left that used it, so its code is in `filter-chip.ts`. What a set and its chips share is `chipContext.ts`.
- **The assist chip and the suggestion chip are gone** with everything that the plan's work list names. The search of its point 6 finds nothing.
- **The site's chips page** has a filter chip as its subject, and a press keeps its state.

## The rows

| Rows | Where |
| --- | --- |
| E1, E2 by pointer, E4's numbers, E7, E9 to E12 | `tests/chip/chip.spec.browser.test.ts` |
| E2 by key, off the chip and disabled, E3, E4's frames, E5, E6 | `tests/chip/chip-press.browser.test.ts` |
| E8 | `tests/reduced-motion.browser.test.ts` |
| E13 | `tests/traits-baseline.browser.test.ts`, and the node rows of the entries and exports |
| E14 | `tests/chip/chip-set.browser.test.ts` |
| E15 | CC14 in `packages/site/tests/rows/components.node.test.ts` |

- **E9 needed rows that the plan doesn't name.** The color rows compare a chip with its own package, so an unselected icon in `primary` passed all 163 rows. A table in the spec file now ties each value of each package to its token in `md.comp.chips`.
- **E15's clause on _Variants_ has no row.** The chips page has no such section: `repo:RD-172` property 6 gives one only for an attribute with a choice of values, and the filter chip has only booleans.
- **C19** now allows the corner's transition, beside the ripple's own.

## Runs

All in Chromium, on 2026-12-30:

- **The four chip files, reduced motion, the traits' baseline, the visual contracts and the registered names:** 633 rows pass at `9d2ab58eb`.
- **The other shared suites that list the elements:** they pass at the source of `f9b4f8507`, which is the last one that changed `src` of the package. So do the ten node files of the entries, the exports, the restore sheet and the registered names.
- **The site:** `components.node.test.ts` passed 252 of 253 rows. The one that failed was the _Variants_ row of E15, which is removed. The rows of the chips page, CC7, CC8 and CG4 then passed, and so did `roadmap.node.test.ts`.
- **Format, lint and typecheck** of both packages are clean. The legacy scan names one place, a `dialog.close()` in a test that this unit doesn't change.

[`checks/mutations.txt`](checks/mutations.txt) names each row that fails.

| Mutation                                       | Rows that fail |
| ---------------------------------------------- | -------------- |
| no selected corner (E1)                        | 10             |
| no press (E2)                                  | 30             |
| input host as the press target (E3)            | 4              |
| press on the filter chip's host (E4)           | 10             |
| no transition of the rest corner (E5)          | 5              |
| ripple with a fixed corner (E7)                | 6              |
| primary icons (E9)                             | 2              |
| one shadow layer on a flat filter chip (E10)   | 9              |
| enabled fill on a disabled elevated chip (E11) | 2              |
| 8px gap (E12)                                  | 16             |
| no case in keepState (E15)                     | 1              |

The mutation of E10 keeps one of the three layers, because the chips have no `::before` and `::after` for the shadow. The one of E4 fails in Chromium because the button has no press then. That Firefox skips frames of such an animation wasn't run.

## Size

Brotli bytes ([every entry that changed](checks/sizes.txt)):

| Entry                  | Before | After   |
| ---------------------- | ------ | ------- |
| `chip/chip-set`        | 4291   | 2879    |
| `chip/filter-chip`     | 5494   | 7117    |
| `chip/input-chip`      | 6037   | 7473    |
| `chip/assist-chip`     | 4952   | removed |
| `chip/suggestion-chip` | 4967   | removed |
| `complete`             | 68332  | 68038   |

## What stays open

1. **An input chip with an avatar that is drawn before its element is defined** runs the corner's transition when it upgrades: in a probe in Chromium, its corner was 14.1px in the first frame and 16px two frames later. The page's rule `:not(:defined) { transition: none }` doesn't stop it. A chip that is inserted after the definition has its full corners in its first frame, which E6 shows. Property 5 speaks of a chip's first frame, and doesn't say which of the two it means. A filter chip can't have this, because its box is in the shadow tree.
2. **A press on an input chip's remove button** gives the chip the pressed state layer's opacity, and takes a hovered chip to its level at rest, because `:host(:active)` matches for both buttons. The corners don't move. The state layer did this before the unit, and the level on hover is new.
3. **The site's roadmap names the link chips of #685** as _"Assist and suggestion chips that are links"_. The page hides the entry once #685 is closed as not planned and `just roadmap` has read the board again.

## Not checked

- Firefox and WebKit, and the images.
- The site with #1286's and #1270's merged state, and the site's other rows.
- The whole test suite of the package, and a build of Storybook.
- `verify`: its first run starts with the pull request.

## After the feature proof

**2026-12-30, by the implementer,** on the [answers to the feature proof](feature-proof-answers.md). The readings are of the merge `697e27ab6` with the changes below.

- **The merge of `repo/spec-rows-1` at `18f17c2d5`:** `styles/main.styles.css` stays deleted. The input chip's sheet and the spec file keep this branch's words on the space, and the sheet's paragraph on the 88px minimum is wrapped again. The citations of `guidelines-49` name the copy's release, which repairs `reviewer-3`.
- **`reviewer-1`:** the JSDoc of `mx-input-chip` and _Anatomy_ on its page say that no press moves a remove-only chip's corners.
- **`reviewer-2`:** the three comments are corrected, in `styles/tokens.ts`, `press.runtime.ts` and `chip.spec.browser.test.ts`.
- **The deltas on the input chip's page** have an entry on the remove button's focus ring.

**Runs, in Chromium:** 1220 rows of the chip files and the shared suites that list the chips pass, and so do 320 rows of the site's `components`, `roadmap`, `descriptions` and `api` files. Format, lint, the root typecheck and the check of the spelling are clean. The visual rows weren't run: 8 of them fail until #1320 is merged.

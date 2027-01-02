# The chips' Expressive look and the two removed chips (#1299, #1319, `repo:RD-287`): feature proof

**Files were read at:** `be13d813c` (`material-x/chips-expressive-1`, slot `h`), PR #1319. **Diff reviewed:** `5d4b3e77d...be13d813c`, against `repo/spec-rows-1`. The merge at the head brings only records of the base.

**Governing records:** [`repo:RD-287`](../../decisions/RD-287.md) as clarified in `adf0646c7`, its [plan](../../chips-expressive-1/chips-expressive-plan.md), and what stands of [`repo:RD-154`](../../decisions/RD-154.md).

**Verdict: accepted at `be13d813c`, on the condition that `verify` passes once #1320 is merged.** Properties 1 to 9 of `RD-287` hold in Chromium, Firefox and WebKit. No finding is a fault of what the chips draw or do. One finding is tier B, a false sentence in the published documentation. Three are tier C, one of them on the plan. One question goes to the architect.

## Findings

### A remove-only chip's corners do move (reviewer-1)

- **Tier:** B.
- **Current behavior:** the JSDoc of `mx-input-chip` (`input-chip.ts:85`) and _Anatomy_ on its page (`input-chip.mdx:141`) say that _"a remove-only chip's corners never move"_. When the page puts an element into the `avatar` slot of a remove-only chip, its corners go from 12px to 16px by the transition, and back when it takes the element out.
- **Why it is a problem:** the sentence is published, and a reader who relies on it is wrong. What the chip does is right: property 5 gives a change of the avatar a transition, for each input chip.
- **Evidence:** [`probe.txt`](checks/probe.txt), _remove-only avatar_, in the three engines.
- **Required property:** the documentation says of a remove-only chip only what holds: no press moves its corners.
- **On the plan:** `RD-287` property 5 has the same words, _"so a remove-only chip's corners never move"_. There they follow from a sentence on the press, and are wider than it.

### Three comments say less or more than the code does (reviewer-2)

- **Tier:** C.
- **Current behavior:**
  - `styles/tokens.ts:107`, on the elevated filter chip: _"The set gives it no selected color and nothing disabled, so it takes a flat chip's"_. A disabled unselected elevated chip takes the values of a flat **selected** chip. A flat unselected one has no fill.
  - `press.runtime.ts:2`: `--_roundness` is _"0 at the corner of an unselected chip and 1 at the full one"_. The input chip uses the module too. It has no selection, and an avatar gives it 1.
  - `chip.spec.browser.test.ts:28`: the elevated package _"gives only what the set names under `filter.elevated.`"_ and the disabled values. It also gives `selected.container.color`, which is neither.
- **Why it is a problem:** a maintainer who follows the first sentence would take out the fill that property 7 asks for. E11's rows would fail then.
- **Required property:** each comment is true of both chips and of each state that it names.

### Two comments cite text that the copy of Material's page no longer has (reviewer-3)

- **Tier:** C. The values are right.
- **Current behavior:** `SET_GAP` in `chip.spec.browser.test.ts` (lines 74 to 84) and the head of `styles/set/main.styles.css` cite the figure `guidelines-49`. The first also quotes _"Keep an 8dp minimum space between chips"_ under _Suggestion chips_. The copy's guidelines have 25 figures, and the text is now _"Keep an 8dp gap between chips"_, with `guidelines-22`.
- **Why it is a problem:** a reader who follows the citation finds nothing. This is what is left of `reviewer-2` in the [proof of #1286](../spec-rows-1/feature-proof-claude.md), which left it to #1299. This unit repaired the other places.
- **Required property:** a citation of the copy leads to its text, or names the release that has it.

### E15 asks for a press in a section that the page can't have (reviewer-4)

- **Tier:** C, on the plan.
- **Current behavior:** E15 has the witness _"A press on one in *Variants* changes that instance alone"_. [`repo:RD-172`](../../decisions/RD-172.md) property 6 leaves _Variants_ out when no attribute has a choice of values, and the filter chip has only booleans. The implementer's report says so, and the row isn't there.
- **Why it is a problem:** the plan owes a witness that nobody can write.
- **Required property:** the plan's list of witnesses is one that the unit can meet.

## A question for the architect

**Does the focus ring of the remove button have to stay clear of the label?** The ring reaches 5px past the remove icon: 2px of offset and 3px of thickness. Property 8 makes the space to the label 4px, where it was 8px, so the ring now lies 1px over the label's box in the three engines, left to right and right to left ([`probe.txt`](checks/probe.txt), _ring_). In `chip-set-wrapped-focused` it touches the last letter of _Ping Qiang_.

This isn't reported as a defect. Each value is Material's token, the plan doesn't speak of the ring, and Material's own figure `accessibility-4`, _"A focused remove action within a chip"_, draws the ring over the last letter of _Mohammad_. Figure `specs-7` draws a smaller ring that stays clear. If the architect decides against the overlap, it is a visible change, so tier A, and the image changes with it.

## The images

**The proposal #1320, at `c4a1b9a05`, recorded at `86458dc1c`.** It is current: only records changed after that commit. It changes 8 images. The other 3 of the plan's 11 went with their rows, on this branch.

- **The `baselines` pass approves seven,** against `m3-spec/pages/components/chips.md` and its figures: `chip-filter-set`, `chip-filter-set-elevated`, `chip-input-set`, `chip-input-set-rtl`, `chip-disabled`, `chip-forced-colors` and `chip-remove-only-focused`. It read `chip-forced-colors` against the page for the shape and the spaces only, because no page shows forced colors.
- **The pass holds `chip-set-wrapped-focused`,** for the ring over the label. I looked at the image, at the base's and at Material's two figures. The overlap is there, and I don't confirm it as a defect, for the reasons above. The pass hadn't read `accessibility-4`. The rest of the image is as its row says.
- **Result: no image has a confirmed defect.** The owner decides on the eighth with the question above.

## What was read

- **The affected files, unmutated, in the three engines:** 18 files, with no failure ([`engines.txt`](checks/engines.txt)). The rows that a second engine skips have conditions from before the unit.
- **Mutations repeated in the three engines** ([`mutations.txt`](checks/mutations.txt)), each caught by the same rows in each engine:
  - no round corner (E1), no press, and a press that outlasts `disabled` (E2);
  - the input chip's host as the target (E3), and the press on the filter chip's host (E4);
  - no transition (E5), and a transition at the first frame (E6);
  - a fixed corner of the ripple, and of the input chip's focus indicator (E7);
  - no reduced-motion multiplier (E8);
  - `primary` icons (E9), one layer of the shadow (E10), no disabled values for an elevated chip (E11), and an 8px space (E12).
- **Mutation read from the implementer's Chromium record:** no case in `keepState` (E15).
- **No mutation:** E13 and E14. Their rows were read, and pass in the three engines.
- **The implementer's open question on Firefox (E4):** with the press on the filter chip's host, the same 10 rows fail in Firefox as in Chromium.
- **The reviewer's probe** ([source](probes/chips.ts.txt)), in the three engines. A press on the remove button takes a hovered chip to level 0 and leaves its corners, as the clarification says. `removeonly` set during a press leaves no press behind. Under `zoom: 2`, the corners are right.
- **The comments,** by the `comments` pass and in the code. It read these whole at the head: `chip-set.ts`, `input-chip.ts`, `chip-set.stories.tsx`, `chipContext.ts`, `press.runtime.ts`, `tokens.ts`, `utils.ts`, both `main.styles.css`, four of the chips' hooks, `press.ts`, the two sheets of the elevation, and `chip-press.browser.test.ts`. It read `filter-chip.ts` and the other changed tests in part.
  - It returned six findings. Four are in reviewer-1 and reviewer-2. I don't report the other two, that a reader can do nothing with the sentences on the filter chip's moving corners and on a button in a set. The first says what the element draws, and the second tells a page how the keyboard treats a button there.
  - No condition of a rewritten or removed JSDoc is lost. The conditions of `ChipCore.ts` moved with their code, and `createChipGrouper` keeps what it leaves out and why the focus layer is drawn at the indicator's trigger.
  - The growth report:

    ```
    packages/material-x/src/chip/input-chip.ts | InputChip | 302 -> 326 words (+24) | growths in a row on main before it: 3, from 228 words
    packages/material-x/src/chip/filter-chip.ts | FilterChip | 213 -> 244 words (+31) | growths in a row on main before it: 2, from 162 words
    packages/material-x/src/chip/chip-set.ts | ChipSet | 161 -> 188 words (+27) | growths in a row on main before it: 1, from 154 words
    packages/material-x/src/chip/styles/tokens.ts | inputTokens | 14 -> 12 words (-2) | no growth on main before it
    packages/material-x/src/chip/styles/utils.ts | createChipGrouper | 92 -> 75 words (-17) | no growth on main before it
    ```

- **The removal:** outside the records, `m3-spec/` and the tokens, only `.agents/docs/accessibility.md` and `architecture.md` still name the two elements. The plan leaves both to a documentation unit.
- **`verify`** on `be13d813c` (run 52824438096, Chromium only) fails in the job `chromium` alone: V4 to V11 of `chip.visual.browser.test.ts`, the 8 images of #1320, and 18285 rows pass.

## What wasn't read

- The site's rows in Firefox and WebKit. `verify` ran them in Chromium, where they pass.
- The upgrade of a chip with a serialized shadow root. The clarification's readings in the three engines are the architect's.
- A touch press on a chip. It is the shared press's, and no row of the unit has one.
- The merge with #1270 and with `main`, which the branch doesn't have yet.
- The visual rows, which are CI's.

# The chips' Expressive look, after the repair and the images (#1299, #1319, `repo:RD-287`): recheck

**Files were read at:** `3b610c81f` (`material-x/chips-expressive-1`, slot `h`), PR #1319, on 2026-12-30. **Subject:** `be13d813c..3b610c81f`, after the [feature proof](feature-proof-claude.md) accepted `be13d813c`: the architect's [answers](../../chips-expressive-1/feature-proof-answers.md) (`d90f4f959`), the merge of `repo/spec-rows-1` at `18f17c2d5` (`697e27ab6`), the repair (`149531a0c`), and the merge of the baselines proposal #1320 (`3b610c81f`).

**Verdict: accepted at `3b610c81f`, with no finding.** The proof's condition is met: `verify` passed on this head ([run 52848615552](https://github.com/ausginer/material-x/actions/runs/52848615552)), in Chromium, with the eight visual rows that failed before. Firefox and WebKit were read here.

## The feature proof's findings

- **reviewer-1, tier B, is closed.** The JSDoc of `mx-input-chip`, _Anatomy_ on its page and `RD-287` property 5 say that no press moves a remove-only chip's corners. That is what the proof's probe read. A change of the avatar still moves them, and no text denies it now.
- **reviewer-2, tier C, is closed.** Each of the three comments is true of what it names:
  - `filterElevatedTokens`: the selected color, the fill of a selected disabled chip and the flat chip's level are the values that the package appends.
  - `press.runtime.ts`: 0 and 1 are the values that the two sheets give in the four cases.
  - `ChipCase.contract`: the comment now names the color of a selected chip too.
- **reviewer-3, tier C, is closed.** Both citations name the release `2026-11-19_06-20-01`. The copy from before `9ea1ff4ea` has the quoted sentence and the figure `guidelines-49`.
- **reviewer-4, tier C, is closed.** E15 no longer asks for a press in _Variants_, and gives the reason.

## The question on the focus ring

**The architect kept the tokens' ring, and the texts agree with the image.** Property 8 says that the ring may lie over the last 1px of the label's box. The page says that it can touch the end of the label, and that Material's figure draws it closer to the icon. In `chip-set-wrapped-focused` the ring begins right after the last letter of _Ping Qiang_. Figure `specs-7` draws a smaller ring that is clear of the label.

**The proof was wrong on one point.** It cited figure `accessibility-4` as Material's own ring over a label. That circle is the figure's mark for the place, as the answers say: it is larger and thicker than the ring of `specs-7`, and has another color. The result doesn't depend on it.

## The merges

- **The merge of the base had conflicts in three files,** and the resolution of each is right. `styles/main.styles.css` stays deleted. The input chip's sheet leaves out the 8px space and keeps the sentence on the 88px minimum. `SET_GAP` has the base's release and this branch's reason. Nothing else differs from what Git merges by itself.
- **The base changes one mechanism that the chips use:** `useChildren` no longer runs `update` in the release of a moved child (#1255). The chip files and the shared files on children pass with it in Firefox and WebKit.
- **The merge of #1320 brings the eight images alone.** They are the same files as at `c4a1b9a05`, which the proof inspected, so the `baselines` pass wasn't launched again. I looked at all eight beside the texts, and no text is false for one of them.

## The comments

**The `comments` pass read `697e27ab6..3b610c81f`,** the repair. The comments that the merge brings were read in their own units, and I read the ones in the chips' files myself.

- **It read whole:** `input-chip.ts`, `press.runtime.ts`, `styles/tokens.ts`, `styles/utils.ts`, the filter chip's `main.styles.css` and `hooks/useChipActions.ts`. **In part:** `chip.spec.browser.test.ts`, the input chip's `main.styles.css` and `press.ts`.
- **It found no false claim and no lost condition.** The one published JSDoc that changed is that of `mx-input-chip`. One sentence of it changed, and it held no condition for the caller.
- **It returned one finding, which it calls a close call, and I don't report it.** The comment in `press.runtime.ts` lists four cases where _the corner that isn't full_ and _the full one_ would do. The list is true, and it is the answer to reviewer-2, which asked for a comment that is true of both chips. It tells a maintainer which value each chip gives.
- **The growth report:**

  ```
  packages/material-x/src/chip/input-chip.ts | InputChip | 326 -> 327 words (+1) | growths in a row on main before it: 3, from 228 words
  packages/material-x/src/chip/styles/tokens.ts | filterElevatedTokens | 40 -> 65 words (+25) | no growth on main before it
  ```

## What was read

- **Ten files, unmutated, in Firefox and WebKit:** the four chip files, and six shared files on children, slots and reduced motion. No row failed. The output and the command are in [`recheck.txt`](checks/recheck.txt).
- **Chromium,** from `verify`'s run on this head.
- **No mutation was repeated.** The repair changes comments and documentation alone, so the proof's readings stand.

## What wasn't read

- The proof's other affected files in Firefox and WebKit, after the merge.
- The site's rows in Firefox and WebKit. `verify` ran them in Chromium, where they pass.
- The base's later commits, up to `67e7f983c`, which change records only.
- The merge with `main`, which comes after #1286.

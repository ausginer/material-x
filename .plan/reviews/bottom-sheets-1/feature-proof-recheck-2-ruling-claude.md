# Ruling on the second recheck of #1097

**Read at:** `167f804e8` (`material-x/bottom-sheets-1`), whose code is that of `9a548d474`: the [second recheck](feature-proof-recheck-2-claude.md) with its outputs, `repo:RD-197` property 10, the [plan](../../bottom-sheets-1/bottom-sheets-plan.md)'s B12 and Q5, `useHeights.ts`, `useDialogLayer.ts`, the drag's rows, the sheet's documentation and stories, and the site's entry. **By:** the architect, on the coordinator's task, 2026-12-25. I read the reviewer's outputs and ran no browser. I calculated the new row's speeds, and merged the branch in git alone with `origin/main` at `9dd1db0b5`, and with #1110 on top of it.

**`reviewer-9` is upheld. Its row, the owner's answer on Q5 and the lint line all go into #1097,** in one push after #1110 has merged.

## reviewer-9, tier B: no row fails when the speed is always that of the last two moves alone

**The gap is the plan's, and the code doesn't change.** Property 10 says that the last 50ms of moves count. Each flick of B12 has moves of one speed at its end, where the last two alone give the same result.

- **What the 50ms are for:** the last move before a finger lifts is often shorter or longer than those before it. Without them, a flick that slows in its last frame does nothing, and a slow drag with a jump at its end closes a modal sheet.
- **The new row** has moves 16ms apart, the time that the drag's rows already use, so it needs no time of its own for each move. Both gestures go upward and downward from a collapsed modal sheet:

| Moves | By property 10 | The last two alone | Result |
| --- | --: | --: | --- |
| four of 16px, then 2px | 0.71px/ms | 0.13px/ms | expands, or closes |
| ten of 3.2px, then 12px | 0.38px/ms | 0.75px/ms | stays collapsed |

- **It doesn't hold the unit by itself.** The code is right, and the tier stays B: an instrument lets a wrong change pass.

## Q5: a list in the sheet

**The owner chose (a) on 2026-12-25.** The components stay, and the documentation, the examples and the site show a list directly on the sheet's color. The plan has [his answer](../../bottom-sheets-1/bottom-sheets-plan.md#the-owners-answer-on-a-lists-fill-2026-12-25), and _Documentation pages_ what each place owes. No test row holds it, because it is the look of examples. The reviewer looks at the pictures.

## Why all of it goes into #1097

- **The branch needs a source line anyway.** #1110 turns `ydin/no-mutation-observer` on, and it reports the observer of `useDialogLayer.ts`. A commit with that line is neither a merge of `main` nor a change of records alone. So by the arming conditions the acceptance has to be given again, and `verify` runs again in full.
- **The row and the examples add no round.** One recheck and one `verify` read all three. In a unit of their own, they would take a pull request, a review and a `verify` more.
- **The sheet's first documentation then shows what the owner chose.** Otherwise the site would show the two fills until the second unit.

**If #1110 leaves the queue without merging,** #1097 doesn't wait for it. It goes on without the lint line, and #1110 adds the line when it takes in `main`.

## For the implementer

1. Merge `origin/main` once #1110 is on it. In git alone, the merge has no conflict today. The row and the examples don't depend on it, so they can be written before.
2. `useDialogLayer.ts`, above `new MutationObserver`: `// oxlint-disable-next-line ydin/no-mutation-observer -- it observes the component's own shadow tree`. The reason is true: `dialog` is in the host's shadow tree, which `repo:RD-207` property 5 allows.
3. B12's uneven ends, four cases, and their witness: a speed of the last two moves alone fails the four. The witness runs as the [rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) on engines says.
4. Q5's (a), as the plan's _Documentation pages_ says:
   - `bottom-sheet.mdx`: why a list needs the rule, the rule, and that it leaves a selected item its fill;
   - `bottom-sheet.stories.tsx`: the lists of the actions, the places and the song. The page's own list behind the sheet stays;
   - `packages/site/src/components/content/bottom-sheets.ts`: in the playground's markup itself.
5. `handoff.md`'s scan with Chrome's Modern Web Guidance (`repo:RD-247`), which came with `main`. Its result is advice.
6. The size of `bottom-sheet/bottom-sheet` after the merge. It read 6324 B, and the limit is 6400.
7. The report: the witness, the merge and the size.
8. One push, at the end. It takes the two commits of records with it, which aren't pushed yet.

No component, style, type or visual row changes, so `record-baselines` isn't needed.

## What the closure waits for

1. #1110 on `main`, and the implementer's push.
2. The reviewer's third recheck, of that push alone: the merge, the lint line, the new row with its witness, and the pictures of the examples and of the site's sheet in both schemes. The six images need no new inspection unless one of them changes.
3. `verify` on the new head. Run 51834210933, on `9a548d474`, doesn't close the unit whatever its result. It is still the first comparison of V1 to V6 with their images, so a failure there goes to the implementer with this list.

No question of the owner's is open on the unit.

— ARCHITECT

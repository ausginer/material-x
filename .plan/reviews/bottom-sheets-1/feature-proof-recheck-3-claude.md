# The bottom sheet's uneven ends, the lists' color and the merge of `main`: third recheck

By the reviewer, on the coordinator's task, 2026-12-25.

- **Read at** `48fee18c0`. **Diff reviewed:** `9a548d474..48fee18c0`.
- **Contract:** the [ruling](feature-proof-recheck-2-ruling-claude.md) on the second recheck, `repo:RD-197` property 10, and the [plan](../../bottom-sheets-1/bottom-sheets-plan.md)'s B12, its witnesses, _Documentation pages_ and the owner's answer to Q5.
- **Verdict: no finding. `reviewer-9` is repaired, and the merge, the lint line and the examples are as the ruling asks.** `verify` on `48fee18c0` is pending, and nothing is accepted before it passes.

| Finding | Tier | Now |
| --- | --- | --- |
| `reviewer-9`: no row fails when the speed is always that of the last two moves alone | B | Repaired |

## Scope

**Covered:** B12's four uneven ends and their witness, the lists in the documentation, the stories and the site's playground, the merge `9f34c6b7d`, the lint line, the size, the report's new section, and whether an image needs an inspection.

**Not covered:** what the [feature proof](feature-proof-claude.md) lists as not covered, the site's rows other than `components`, `code-card` and `highlight`, and new pictures of the stories after the merge.

## The runs

**CI:**

- `verify` [51861297140](https://github.com/ausginer/material-x/actions/runs/51861297140), on `48fee18c0`: **pending** when I wrote this. `static`, `docs`, `windows` and `measurements` pass, and `webkit`, `firefox` and `chromium` are running. The unmutated pass of the affected files other than the drag's, in Firefox and WebKit, waits for it.
- `verify` [51834210933](https://github.com/ausginer/material-x/actions/runs/51834210933), on `9a548d474`, which was pending at the second recheck: **passes,** with `chromium`, `firefox` and `webkit`. That was the first comparison of V1 to V6 with their images.

**Local, one engine at a time.** Other sessions' tests ran on the machine at the same time. A time limit stopped my WebKit loop once and left the 31 ms window in `useHeights.ts` for about a minute. The two probes of the list's colors ran then, and they don't read the speed. I restored the file, and the site's rows, the size and the last three WebKit mutations came after that.

| What | Engine | Result |
| --- | --- | --- |
| the sheet's behavior, drag, motion and spec files, the dialog's behavior file, and the rows of `useDialogLayer`, `hidden`, reduced motion and axe | Chromium | 927 pass |
| the drag's file, as the control of the mutations | Chromium | 52 pass |
| the same | Firefox, WebKit | 50 pass, 2 skipped in each |
| the site's `components`, `code-card` and `highlight` rows | Chromium | 297 pass |
| the size |  | `bottom-sheet/bottom-sheet` 6312 B, of 6400; `complete` 59396 B. Both are the report's |

## `reviewer-9`: the uneven ends

**Repaired.** The four cases are those of the ruling's table. A speed of the last two moves alone, whatever their time, fails exactly these four, in the three engines. So the implementer's witness holds, and not only in Chromium.

**Mutations,** each made alone in `useHeights.ts` and restored, **in the three engines, with the same rows failing in each** ([output](checks/recheck-3-mutations.txt), [changes](probes/recheck-3/mutations.txt)):

| Change | Rows that fail |
| --- | --: |
| the last two moves alone, whatever their time | 4, the uneven ends |
| a window of 31 ms in place of 50 | 4, the same |
| a window of 32 ms | 0 |
| a window of 79 ms | 0 |
| a window of 100 ms | 2, the flicks after a slow drag |

**A limit of the rows, and not a finding:** they hold that the speed has moves before the last two, and that it doesn't have old ones. They don't hold the number 50. The moves are 16 ms apart, and each window from 32 to 79 ms gives every row the same result. The ruling asks for no more than the first change. The other mutations of the property are those of the [second recheck](feature-proof-recheck-2-claude.md#mutations), which I ran in the three engines then. `useHeights.ts` hasn't changed since, so I didn't repeat them. None is read from the implementer's record alone.

## A list on the sheet's color

**As the owner's answer and the plan say** ([readings](checks/recheck-3-readings.txt)):

- **The documentation:** the two snippets of _Basic usage_, copied as they are, give items with no fill on the sheet's color. A selected item keeps its fill ([probe](probes/recheck-3/snippet.browser.test.ts.txt)).
- **The stories:** I looked at the implementer's pictures of _Actions_ and _Player_ in both schemes, and of _Long list_ and _Page controls_ in the light one. The lists in the sheet have no band and no lines, and the page's own list keeps its color. The pictures are from before the merge, which doesn't touch the list's styles.
- **The site's playground,** on the build after the merge, at 412px in both schemes and at 1280px in the light one: the list lies on the sheet's color, and the code shows the property.
- **The inline style in the playground isn't a defect.** The plan asks for the color in the markup itself. No item there is selected, and none can become so: a press closes the sheet and leaves the items without `selected`. A reader who adds `selected` to the copied code loses that item's fill, and the documentation's page has the rule for that.

## The merge of `main`

**It changes nothing else of the unit.** I made the merge again in git from its two parents. The commit differs from git's own result only in the two conflicts:

- `tests/reduced-motion.browser.test.ts` keeps `openSheet` and `openSearchView`, each whole;
- `RD-172.md` keeps both paragraphs, whole.

The lines that the unit adds and removes against `main` are the same before and after the merge, apart from the place of one empty line.

## The unit's own commits

**No component's behavior, style or type changes, as the implementer says.** Under `packages/`, the commits after `9a548d474` change four rows of a test, the documentation page, the stories, the playground's markup, and one comment in `useDialogLayer.ts`.

**The lint line is needed, and its reason is true.** Without it, `ydin/no-mutation-observer` reports the observer. With it, oxlint and ESLint report nothing on the four changed `.ts` and `.tsx` files of material-x. The observed `dialog` is in the host's shadow tree, which `repo:RD-207` property 5 allows.

## The baselines

**No image needs an inspection.** No baseline changed after `9a548d474`, and neither did the visual rows of the sheet or the list's styles. The six images are those that the `baselines` pass approved for the [feature proof](feature-proof-claude.md), with the scope that it gives there.

## Open

- `verify` on `48fee18c0` is the last gate.

# #896, second recheck of the feature proof, after #894 (#895 r2)

**Files read at `8746f0394`**, the head of `repo/site-wait-paint-1` and of #896, in slot c. Written by the reviewer on 2026-12-21, on the coordinator's task. It follows the [feature proof](feature-proof-claude.md) and the [first recheck](recheck-claude.md). The repair that those two accepted is gone.

**Governing records:** #895 r2, and the architect's ruling [after #894](../../site-wait-paint-1/site-wait-paint-rulings.md#after-894-the-witnesss-cut-moves-and-the-repair-goes) at `ccb127db0`. The implementer's readings are [witness.txt](../../site-wait-paint-1/checks/witness.txt).

**Scope:** the five steps under the ruling's last _Next_, and `verify` on the head. The recheck read none of the ruling's readings under load again, and no page other than Home.

**Verdict: the unit is accepted at `8746f0394`.** The five steps are done, #895 property 1 is guarded by its row, and `verify` passed on the head merged with `main`. One finding of tier C, on the row's comment, is for the architect. It affects no required property.

## The five steps

1. **The source is `main`'s.** `git diff origin/main -- packages/site/src` is empty, with `origin/main` at `2174350cd`, which the branch contains.
2. **The cut is after `</footer>`.** Home as built has one `</footer>`, and the row keeps the page's link. Its name and comment say what the first part holds, that the link holds the first frame until the footer, and that WebKit's frame depends on the logo's SVGs. The last is the finding below.
3. **Property 2's row is gone,** and the file's header no longer names it.
4. **The row passes in WebKit, and fails there with the logo's two SVGs replaced by text.** I repeated both. The failure is _"expected null not to be null"_, and the probe read no first contentful paint up to 15 s after `DOMContentLoaded` in 5 of 5 runs, as the row's comment says.
5. **#896's title and description** describe the row, what it catches and the removed repair, and match the readings. The description also says that the frame depends on the two SVGs.

## Finding: the row's comment names two SVGs, and the readings show one (`reviewer-5`, tier C)

- **Current behavior.** The comment says _"WebKit's frame after the wait depends on the two SVGs of the logo in the top app bar"_. The ruling asked for that statement, and #896's description repeats it.
- **Evidence, in WebKit.**

  | Logo | The row | The probe, 5 runs |
  | --- | --- | --- |
  | As built | passes, 1 of 1 | 5 paint before the rest |
  | Without the mark's SVG | passes, 2 of 2 | 5 paint before the rest |
  | The name's SVG replaced by text, the mark kept | fails, 2 of 2 | 0 paint before the rest; the paint comes with the rest |
  | Both replaced by text | fails, 2 of 2 | 5 with no first contentful paint |

  So the frame depends on the name's SVG, and the mark's isn't enough without it. Until now the two had been read only together.

- **Why it is a problem.** In the code, the comment is the only place that tells a maintainer which part of the logo WebKit's frame needs. It doesn't say that a change to the name alone brings the fault back. The row still catches that change, so nothing that a visitor sees is at risk.
- **Required property.** What the comment says that WebKit's frame depends on is what the readings show.
- **Not read:** why WebKit counts the name's SVG and not the mark's, and a mark of another size.

## Engines and CI

- **Chromium, locally:** `fonts.node.test.ts` at the head passes, 41 of 41.
- **WebKit, locally:** #895's row at the head, because step 4 asks for that reading.
- **From CI:** `verify`, [run 50859464485](https://github.com/ausginer/material-x/actions/runs/50859464485), passed on the merge of `8746f0394` into `2174350cd`. `fonts.node.test.ts` passes in its `chromium`, `firefox` and `webkit` jobs, 41 tests each. WebKit skips one, #860's, as its `skipIf` says.
- **Load.** Other sessions' work shared the machine. [recheck-2.txt](checks/recheck-2.txt) gives the load average for each run, and the job ids.

## Mutations

| Id  | Mutation                              | Chromium | Firefox | WebKit |
| --- | ------------------------------------- | -------- | ------- | ------ |
| M4  | the logo's two SVGs replaced by text  | passes   | passes  | caught |
| M5  | the row's cut back after `</main>`    | fails    | passes  | fails  |
| M6  | the name's SVG alone replaced by text | not run  | not run | caught |
| M7  | the mark's SVG alone removed          | not run  | not run | passes |

- **M4** removes the mechanism of property 1. Only WebKit had the fault, and the row's comment names WebKit, so its pass in the other two is expected.
- **M5** shows that the row fails when the paint waits for the rest: in Chromium and WebKit, which support the link, the paint came 50 ms and 4 ms after the rest was sent. Firefox doesn't support the link.
- **Read from the implementer's record:** M4 in WebKit, which I repeated. The record has no other mutation.

## Baselines

No baselines proposal exists, and the unit changes nothing that a visual row draws. So I launched no `baselines` pass.

# PR #1091, the site's scheme button and the motion of its color popover: feature proof

**Files were read at:** `d0d1e9253`, the head of `repo/site-motion-1` and of PR #1091. **Change reviewed:** against `main` at `8bbc48fc7`, which the branch has merged.

**Governing records:** #1078, [`repo:RD-244`](../../decisions/RD-244.md), the amendments of [`RD-109`](../../decisions/RD-109.md), [`RD-139`](../../decisions/RD-139.md) and [`RD-170`](../../decisions/RD-170.md) on the branch, and the [plan](../../site-motion-1/site-motion-plan.md).

**Lens:** feature proof.

**Verdict: accepted at `d0d1e9253`, with three findings that don't block.** The four properties of `RD-244` hold in Chromium, Firefox and WebKit. The findings are two clauses of property 4 that no row reads, and screenshots that the plan asks for and the report lacks. **The branch doesn't cause the failure of FN3.**

**`verify`:** run `51796357865` on this head passes in its attempt 2. Attempt 1 failed in one row, `packages/vite-traits-plugin/tests/optimizer.node.test.ts:454`, in a package that the branch doesn't change. Open issue #1023 describes failures of that kind.

## Scope

- **Read:** the whole diff, `mx-menu`'s style sheet, and the implementer's [report](../../site-motion-1/site-motion-report.md).
- **Chromium, locally, unmutated:** `picker`, `scheme`, `back-forward-cache`, `chrome`, `fonts` and `components`, on the run's own build. 417 of 420 rows pass. The three that fail are FN3's, [below](#fn3).
- **Firefox and WebKit, unmutated:** from `verify` run `51796357865`. The same files pass there, apart from `back-forward-cache`, whose eight rows run in Chromium alone. In CI's Chromium all six pass, with FN3.
- **Mutations repeated in the three engines:** the plan's nine, and four of this review. **Read from the implementer's record alone:** the removed `pointer-events: none`, which failed no row and isn't in the unit.
- **Probes of this review:** [behavior](probes/behavior.ts.txt) and [`aria-expanded`](probes/expanded.ts.txt) in the three engines, and the first paint in Chromium, [one page at a time](probes/first-paint.ts.txt) and [16 at once](probes/first-paint-16.ts.txt).
- **Baselines:** no visual row changes and no proposal is recorded. No inspection is owed.
- **Not covered:** a released Safari, a restored page in Firefox and WebKit, and the report's sizes apart from the picker's script and the icon font, whose _after_ values are the same in this review's build.

Other sessions ran builds and tests in the container during the local runs, so none of them had an idle machine. The [mutations](checks/mutations.txt), the [behavior](checks/behavior.txt) and the [first paints](checks/first-paint.txt) are beside this report.

## The properties

| `RD-244` | What was read | Result |
| --- | --- | --- |
| 1, an icon button in the switch's place | A 40 by 40px box, the same before and after the scripts. A click, Enter and Space each choose the other scheme, and the focus stays on the button. No pressed or checked state | holds |
| 2, the icon and the name | A moon and _Switch to dark theme_ in light, a sun and _Switch to light theme_ in dark. Both follow a press, the _Dark_ switch and the system | holds |
| 3, no frame with the wrong icon | With each script file held for 700 ms, every frame has the one right icon, with the system dark and with each opposite choice stored | holds |
| 4, the motion | Opacity from 0 in 138 ms and scale from `1 0.8` in 348 ms, on tproc's two springs. The top edge stays at 64px | holds |
| 4, reduced motion | Only the opacity animates | holds |
| 4, nothing waits | The focus moves and `aria-expanded` changes while the animations still run. A press on the palette icon opens a closing popover again, and seven quick presses leave it open | holds |
| 4, the exit | Chromium keeps the popover drawn. Firefox and WebKit remove it at once | holds |

- **`mx-switch-icon-button`** is in the HTML of one page, _Toolbars_, which defines it.
- **One reading of Chromium** has `aria-expanded="true"` just after Escape. The browser sends the popover's `toggle` event in a task of its own, and the page writes the attribute there, as on `main`. It doesn't wait for the motion.
- **In forced colors,** the open popover has no edge in Chromium and Firefox. Its style there is `main`'s, so this isn't a finding on the unit.

## FN3

**The branch doesn't cause it. The machine's load does.** The row allows 1 s for the first contentful paint, and a busy machine takes longer, on `main` as on the head.

| Chromium, scripts disabled, fonts held | `main` | The head |
| --- | --- | --- |
| One page at a time, 120 loads each: medians of `/`, `/components/`, `/spec/` | 276, 324, 220 ms | 296, 300, 212 ms |
| The same loads: slowest | 708 ms | 704 ms |
| 16 pages at once, 160 loads each: medians | 1,888, 1,852, 1,812 ms | 1,836, 1,844, 1,768 ms |
| The same loads: over 1 s | 160 of 160 | 160 of 160 |
| FN3's 12 rows, run twice at loads of 16 to 22 | 12 and 12 pass | 12 and 12 pass |

In this review's run of the six files, at loads of about 47 to 68, three rows of FN3 failed. They are of other pages than the `/` of the implementer's first failure. CI passes all of them on this head.

## The mutations

The number is the failed rows.

| Mutation                                       | Chromium | Firefox | WebKit |
| ---------------------------------------------- | -------- | ------- | ------ |
| M1, no rule for the system's scheme            | 4        | 4       | 4      |
| M2, no rule for the stored choice              | 4        | 4       | 4      |
| M3, the icon by the script alone               | 2        | 2       | 2      |
| M4, one fixed name                             | 6        | 6       | 6      |
| M5, the switch put back                        | 11       | 11      | 11     |
| M6, no `@starting-style`                       | 3        | 3       | 3      |
| M7, the growth from the center                 | 2        | 2       | 2      |
| M8, the growth without its reduced-motion rule | 1        | 1       | 1      |
| M9, no `overlay` in the transition             | 1        | 0       | 0      |
| X1, no press handler                           | 4        | 4       | 4      |
| X2, both easings `linear`                      | 0        | 0       | 0      |
| X3, no `display` in the transition             | 2        | 0       | 0      |
| X4, `aria-expanded` after the motion           | 1        | 0       | 0      |

- **M9 and X3** concern an exit that only Chromium draws, as the plan's SM5 says.
- **X2** is finding motion-1, and **X4** is finding motion-2.

## Findings

### Finding motion-1: no row reads the curves of the popover's motion

**Tier B, not blocking. On the plan and the rows.**

- **Contract:** `RD-244` property 4 puts the fade on `expressive.fast-effects` and the growth on `expressive.fast-spatial`. The plan's SM3 asks only for _"tproc's times"_, and it has no witness for the curves.
- **Current behavior:** the site is right. The easings that the browser reports are tproc's, to WebKit's rounding.
- **Evidence:** with both easings `linear` and the durations kept, SM3 to SM5 and PK3 pass in the three engines (X2).
- **Why it is a problem:** the springs could be lost, and the popover would no longer move as the menu does, with every row passing.
- **Required property:** a row fails when either transition isn't on its spring.

### Finding motion-2: no row reads that `aria-expanded` changes at the opening without waiting for the motion

**Tier B, not blocking. On the plan and the rows.**

- **Contract:** `RD-244` property 4: _"Focus, `aria-expanded` and what a press does change when the popover opens or closes, and don't wait for the motion."_ The plan's SM5 asks for it only at the closing.
- **Current behavior:** the site is right. `aria-expanded` is `true` 10 to 49 ms after the opening begins, with both animations running, in the three engines.
- **Evidence:** when `aria-expanded` waits for the animations (X4), it changes 265 to 389 ms after the opening begins. No row fails in Firefox and WebKit. In Chromium, SM5 fails for the closing alone.
- **Why it is a problem:** in Firefox and WebKit the closing has no motion, so the opening is the only place where the clause can break, and no row reads it there.
- **Required property:** a row fails, in each engine, when `aria-expanded` waits for the opening's motion.

### Finding motion-3: the report lacks the bar's screenshots that the plan asks for

**Tier C, not blocking.**

- **Contract:** the plan's _Rows_: _"By hand, in the report: a screenshot of the bar in each scheme, at 1280px and 400px."_
- **Current behavior:** the report has none, and its _Not checked_ doesn't say so.
- **Evidence:** this review took the four, and the bar is right in each: [light](checks/bar-light1280.png) and [dark](checks/bar-dark1280.png) at 1280px, [light](checks/bar-light400.png) and [dark](checks/bar-dark400.png) at 400px.
- **Required property:** the record has the four screenshots, or the report says that they weren't taken. The four beside this review can serve.

# #878 (Closes #853), the extended FAB's directions: feature proof

**Files read at `09d02709d`**, the head of `repo/site-fab-directions-1` and of #878, in slot k. The unit's diff is read against `ac951dbd1`. Written by the reviewer on 2026-12-19, on the coordinator's task.

**Governing records:** [#853](https://github.com/ausginer/material-x/issues/853) r0, read with `node .scripts/finding.ts`, and the decision at `ac951dbd1`: [`repo:RD-191`](../../decisions/RD-191.md) properties 2 and 3. The [plan](../../site-owner-findings-1/site-owner-findings-plan.md)'s unit _Directions_, the implementer's [report](../../site-owner-findings-1/directions-report.md) and [transcript](../../site-owner-findings-1/checks/directions-mutations.txt).

**Verdict: not accepted at `09d02709d`.** In Firefox and WebKit, the _Left_ FAB opens to the right and its icon moves (`reviewer-1`). `verify`'s `firefox` and `webkit` jobs on this head fail on #853's three rows for that reason. Everything else that #853 asks for holds in the three engines, and each of the six mutations fails the rows in each engine.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: in Firefox and WebKit, the _Left_ FAB opens to the right and its icon moves | A | the implementer |
| `reviewer-2`: a pen that can't hover opens a FAB only while it touches it | A | the architect, as a case of `RD-191` property 3 |

## Scope

- **Read:** the whole diff of `packages/site` from `ac951dbd1` to `09d02709d`: 7 source files and 1 row file. Also the status line of `RD-191`, the issue, the decision, the plan's unit, the report, the transcript, the probes and the pull request's description.
- **From CI:** `verify` run [50524374941](https://github.com/ausginer/material-x/actions/runs/50524374941) on `09d02709d`:
  - `chromium` passed.
  - `webkit` failed: 3 of 11,521 rows, in 1 of 278 files. They are #853's rows _by a pointer that hovers_, _by the keyboard_ and _by touch_ in `components.node.test.ts`. Each fails on the `left` FAB with `iconDrift: false` and `staysAtItsEdges: false`. The built row and every other row pass.
  - `firefox` failed: 3 of 11,521 rows, in 1 of 278 files. They are the same three rows, which fail in the same way. Every other row passes, or is an expected failure (12).
  - `static`, `docs` and `measurements` passed. `records` and `deploy` were skipped.
- **The affected files:** `tests/rows/components.node.test.ts`, the one row file that the unit changes. It is also the file that tests the component pages, which the changed source draws.
- **Ran locally,** one engine at a time. Sessions in other slots were running their own suites on the machine at the same time.
  - `components.node.test.ts` unmutated in Chromium, through `just test` with a fresh build: 124 of 124 rows passed.
  - #853's rows unmutated in Firefox and WebKit: the built row passes, and the three interaction rows fail as they fail in CI.
  - the implementer's six mutations in the three engines ([transcript](checks/directions-mutations.txt)).
  - four probes in the engines that their questions are about ([readings](checks/directions-probes.txt), [code](probes/directions.ts.txt)).
- **Baselines:** no proposal is owed. The site has no visual rows and no baselines, the pull request has no `record-baselines` label, and the unit changes no file of `material-x`. Nothing was inspected.
- **Not covered:** a real touch screen and a real pen; the size of the components' script, which the implementer didn't read either; Safari; a screen reader.

## The properties

| Property | Reading |
| --- | --- |
| `RD-191` property 2 | **Holds in the build:** the extended FAB's _Variants_ ends with _Directions_, with three closed FABs labelled _Right_, _Left_ and _Down_, in `dir="ltr"`, `dir="rtl"` and `writing-mode: vertical-rl`. The built row passes in the three engines. Mutations 5 and 6 fail it in each. That the second one opens _to the left_ doesn't hold in Firefox and WebKit: `reviewer-1`. |
| Property 3, closed at first, hover and keyboard focus | **Holds** in the three engines: `grows` and `labelDrawn` are true for each FAB in the rows of the pointer and the keyboard. Mutation 2 fails every interaction row in each engine. Mutation 3 fails the keyboard's row in each engine, so the host doesn't match `:focus-visible` in Firefox and WebKit either. |
| Property 3, a press where the pointer can't hover | **Holds for touch** in the three engines: mutation 4 fails the touch row in each. A pen that can't hover: `reviewer-2`. |
| Property 3, the room | **Holds** in the three engines: `othersStill` is true in every row, also in Firefox and WebKit, where the left FAB opens the wrong way. At 360px with touch, each FAB opens and closes, nothing else moves, and the page is 360px wide (_narrow.ts_). Mutation 1 fails the three rows in each engine. |
| Property 3, the icon stays and the label is on the named side | **Holds in Chromium.** **Fails in Firefox and WebKit** for _Left_: `reviewer-1`. |
| Property 3, labels in English in the site's font | **Holds:** the label is _Compose_, the FAB's `font-family` is `Roboto, Arial, Helvetica, sans-serif`, and `document.fonts.check('16px Roboto')` is true in the three engines (_narrow.ts_). |
| #853's witness | **Sound.** The rows point at, focus and press each FAB, and read its box and its icon before opening, at each frame while it opens, open, and after it closes. They fail with no room (mutation 1), with a FAB that lacks its direction (mutations 5 and 6), and with a label that has no width or height (mutations 2 to 4, `labelDrawn`), in each engine. They catch `reviewer-1` in CI. |
| `RD-191`'s status | **Holds.** It says _"**properties 2 and 3** by #878"_. |

**Repeated in the three engines:** all six of the implementer's mutations. They cover each property's mechanism (1: the room, 2: the script, 5 and 6: the direction and the writing mode). They also cover what engines implement differently: focus (3), touch (4), and the layout of the writing mode and the direction (1, 5 and 6). Each fails at least one row in each engine. In Firefox and WebKit, the unmutated interaction rows already fail on the left FAB. A mutation counts as caught there when its fields differ from that reading: `othersStill` (1), `grows` and `labelDrawn` for every FAB (2, 3 and 4), the built row (5 and 6), and `grows` for the down FAB (6).

**Read from the implementer's record:** nothing beyond the six mutations, whose Chromium readings match the implementer's.

## Findings

### In Firefox and WebKit, the Left FAB opens to the right and its icon moves: `reviewer-1`, tier A

- **Current behavior.** On `/components/extended-fab/`, the _Left_ FAB stands at the left edge of its 160px wrapper, in Firefox and WebKit. When it opens, its box grows to the right, and its icon moves 77px to the right. At 1280px the box goes from 600 to 656 when closed, and from 600 to 733 when open. The icon's left goes from 616 to 693. At 360px with touch it is the same, from 32 to 165. In Chromium the FAB stands at the wrapper's right edge (704 to 760), opens to the left (627 to 760), and its icon stays at 720 (_rtl.ts_; images: [Chromium closed](checks/directions-left-closed-chromium.png) and [hovered](checks/directions-left-hovered-chromium.png), [Firefox closed](checks/directions-left-closed-firefox.png) and [hovered](checks/directions-left-hovered-firefox.png)).
- **What differs.** In the three engines, the wrapper and the FAB's button have `direction: rtl`, and the button is `inline-grid`. The computed `text-align` of `.variant-instance`, the wrapper and the button is `start` in Chromium and `left` in Firefox and WebKit (_css.ts_). So the button is placed at the left of the wrapper's line, and the right-to-left button grows away from it.
- **Why it is a problem.** `RD-191` property 3: _"the icon stays where it is, and the label appears on the side that the instance's label names"_. Property 2: _"to the left in right-to-left text"_. #853's witness requires that _"the icon doesn't move"_ in each engine. In two of the three engines the row shows a FAB labelled _Left_ that opens to the right, and `verify` fails on this head.
- **Evidence.** CI's `firefox` and `webkit` jobs on `09d02709d` (above). Locally, #853's three interaction rows fail in Firefox and WebKit with `iconDrift: false` and `staysAtItsEdges: false` for `left` only ([transcript](checks/directions-mutations.txt), _unmutated_). The probes are in [readings](checks/directions-probes.txt).
- **Whose.** The implementer's. The row is right and the page is wrong.
- **Required property.** In Chromium, Firefox and WebKit, the _Left_ FAB stands at the inline start of its room in right-to-left text, opens to the left, and its icon moves by at most 0.5px. #853's three interaction rows pass in each engine.

### A pen that can't hover opens a FAB only while it touches it: `reviewer-2`, tier A

- **Current behavior,** from the code. `unfolding.ts` treats every pointer that isn't `touch` as one that hovers: `pointerenter` sets `isHovered = pointerType !== 'touch'`, and a `click` toggles the FAB only when `pressedBy === 'touch'`. The Pointer Events specification fires `pointerleave` after `pointerup` for a device that doesn't support hover. So a pen that touches the FAB without hovering first opens it when the pen touches it and closes it when the pen lifts. The click after that changes nothing. The implementer's report says the same under _Not read_.
- **Why it is a problem.** `RD-191` property 3: _"where the pointer can't hover, a press opens it and the next press closes it"_. Such a pen is a pointer that can't hover, and it leaves the FAB closed after a press.
- **Evidence.** Reading of `packages/site/src/components/unfolding.ts` at `09d02709d`, lines 25 to 54, and the report. I didn't read it with a device. Playwright has no pen.
- **Whose.** The architect's. The report names the case without routing it, and [findings.md](../../../.agents/docs/findings.md#writers) gives the architect the ruling on whether `RD-191` property 3 covers a pen without hover.
- **Required property,** if the architect rules so: a press by a pointer that can't hover opens the FAB and the next press closes it, whatever its `pointerType`.

## Next

The implementer repairs `reviewer-1`, and the architect rules on `reviewer-2`. A recheck then reads #853's rows in the three engines and `verify` on the new head.

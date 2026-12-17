# #743, the Components page and the component pages (S3): recheck of reviewer-1 to reviewer-9

**Files read at `1f8168dd9`**, the head of `repo/site-components-1` and of #743, in slot g. Written by the reviewer on 2026-12-16, on the coordinator's task. **Change reviewed:** `94b52b6ef..1f8168dd9` under `packages/site`, with the record's changes.

**Governing records:** [`repo:RD-172`](../../decisions/RD-172.md) with its two amendments of 2026-12-16, [`repo:RD-181`](../../decisions/RD-181.md), [`repo:RD-175`](../../decisions/RD-175.md), the plan's [_Rulings on the feature proof_](../../site-components-1/site-components-plan.md#rulings-on-the-feature-proof), the [feature proof](feature-proof-claude.md) at `94b52b6ef`, and the implementer's [report](../../site-components-1/site-components-report.md#the-feature-proofs-findings-repaired).

**Verdict: not accepted at `1f8168dd9`, for two rows.** The pages behave as the rulings ask, in Chromium, Firefox and WebKit: the defects of `reviewer-1` to `reviewer-9` are gone, and the answer to the question is built. `verify` passes on the head. But two of the new rows pass with a repaired defect put back, and a small defect of the labels is new to the record:

| Finding | Tier | Claim | Belongs to |
| --- | --- | --- | --- |
| recheck-1 | B | CC12 passes with the playground's choices cut off again, as `reviewer-8` found them | implementer |
| recheck-2 | B | CP6 doesn't read inside 30 elements of the previews, and passes with the tab _Flights_ cut off again | implementer |
| recheck-3 | A | _In progress_, _Not started_ and _Extra small_ break onto two lines in narrow windows | implementer, or the architect if the repair is material-x's |

A recheck limited to these three can accept the unit.

## The nine findings and the question

| Finding | State | What was read, in the three engines unless it says otherwise |
| --- | --- | --- |
| reviewer-1 | repaired | On all 27 component pages at 1280px and 360px, and on four at 599px and 840px, the selected tab and `aria-current` are those of property 6 after each press, each address, scrolls in both directions and the page's end: 928 readings in each engine, 927 in WebKit, none wrong. Arrow keys, Page Up, the wheel, a reload and Back also leave the tab of the place where the page is |
| reviewer-2 | repaired | CG4 passes. With the network, in Chromium, the split button, the checkboxes and the radio buttons draw their own icons on _/components/_ |
| reviewer-3 | repaired | No tile is wider than its column at ten widths from 360px to 1280px. Each preview is whole at 360px, 599px, 840px and 1280px, with the fonts and without them, also inside the elements that CP6 skips. CP6 itself has `recheck-2` |
| reviewer-4 | repaired | No slider and no linear progress indicator is under 120px wide, at the ten widths |
| reviewer-5 | repaired | The anchor has the tooltip's text as its description, in Chromium's own accessibility tree too, and the code has no `aria-describedby` |
| reviewer-6 | repaired | Dialogs and Snackbar have no _Variants_ and no tab for it |
| reviewer-7 | repaired | By touch, at 360px and 1280px, each button closes the basic and the full-screen dialog and both layouts of the snackbar, and _Show_ opens each again |
| reviewer-8 | repaired | No page scrolls sideways at the ten widths, and a visitor can scroll each choice into view. CC12 has `recheck-1` |
| reviewer-9 | repaired | CC8 fails with a wrong value and with a wrong role, by the implementer's record, and with a wrong resolved value, by my mutation |
| The question | built | Each of the seven pages keeps its instance's state by a press and by the keyboard, and the checkbox, the switch and the radio button by their labels' text too. The code and the controls follow. A disabled checkbox or radio button doesn't change. The Radio button page's _Checked_ control selects the first alone, and turned off it leaves none. Each variant instance changes alone |

## What the report says differs from the plan

- **CC4's second page is Divider.** It is sound. Its last two sections don't reach their place, so the row reads a press that the scroll's position alone would answer wrongly. The mutation that leaves the press out fails on that page only.
- **CG4 presses the controls by a script.** It is sound, because the row reads names and CC12 and CC14 press with a pointer.

## Findings

### CC12 passes with the choices cut off (recheck-1, tier B)

- **Current behavior.** With the playground's rows of choices as they were at `94b52b6ef`, where the playground clips them, CC12 passes in the three engines, 45 of 45 tests. In that build, at 360px, _Tonal_ and _Xlarge_ are wholly outside the playground on Buttons, Button groups and Split buttons, as _Standard_ and _Xlarge_ are on Icon buttons and _Xlarge_ is on Sliders, and nothing that a visitor does scrolls them into view. With `overflow-x: hidden` on every row of choices, the filter's too, CC12 also passes.
- **Why it is a problem.** The plan's CC12 says that _"each choice of the filter and of the playground's controls can be brought into view and pressed"_, and this is the defect that the sentence was added for. Playwright's press scrolls an area that is `overflow: hidden`, which a visitor can't do. The implementer's witness uses `overflow-x: clip`, which no script scrolls either, so it fails.
- **Evidence.** Groups r1, r1b and r5 of the [mutations](checks/recheck-mutations.txt), and the [choices that are cut off](checks/recheck-choices.txt) in the build of r5.
- **Required property.** CC12 fails when a choice can't be reached by a visitor's own scroll, and the playground's rows of choices as they were at `94b52b6ef` fail it.

### CP6 doesn't read inside 30 elements (recheck-2, tier B)

- **Current behavior.** Without the rule that gives `mx-tabs` the area's width, the Tabs tile draws _Flights_ without the end of its last letter, at 360px and 1280px, and CP6 passes in the three engines. CP6 leaves out each element whose `checkVisibility()` is false, with everything in it. That is so for every host with `display: contents`. In the previews, 30 hosts are left out: those of the buttons, the icon buttons, the switch buttons, the FABs, the split button, the navigation items, the filter chips, the search bar and the tabs.
- **Why it is a problem.** CP6 says _"No element of a preview cuts off its own text"_, and the plan's ruling names this tab as one of the previews that were cut off. A later change can cut the label of any of these elements, and the row passes.
- **Evidence.** Group r3 of the [mutations](checks/recheck-mutations.txt), and the [reading of the previews](checks/recheck-previews.txt): in that build the tab's label is 42px wide in a box of 37px, with the fonts that the rows use. **The previews are right today.** The same reading, made inside the 30 hosts too, finds nothing cut in the three engines.
- **Required property.** CP6 reads the inside of every host that a preview draws, and fails when the Tabs tile's rule is removed.

### Labels break onto two lines (recheck-3, tier A)

- **Current behavior.** On _/components/_, the filter's _In progress_ and _Not started_ are drawn on two lines at each width read from 360px to 700px, and on one line at 840px. On _/components/sliders/_ the control's _Extra small_ is on two lines at 360px and 412px. The row of choices scrolls only after its labels have broken. Nothing is cut off, and every choice works.
- **Why it is a problem.** Material 3's Buttons page says: _"Don't truncate or wrap label text. It should always be fully visible on a single line."_ (`m3-spec/pages/components/buttons.md`, _Label text_). No property of `RD-172` is broken.
- **Evidence.** The `wrapped` part of the [reading](checks/recheck-choices.txt), with the fonts, in the three engines. I didn't build `94b52b6ef` again, so I don't know whether the repair of `reviewer-8` caused it.
- **Required property.** Each choice's label stays on one line at every width from 360px up.
- **Routing.** The site can hold this property. Whether material-x's buttons, or its connected group, should hold it for every page is the architect's.

## Mutations

**Repeated in the three engines,** each with its row failing in each: the implementer's three of CC4, four of CC12, one of CC13, ten of CC14, two of CP6 and one of CC16.

**The review's own:**

| Mutation | Row | Result |
| --- | --- | --- |
| the playground's rows of choices as at `94b52b6ef` | CC12 | **survives in the three engines** |
| `overflow-x: hidden` on the rows of choices | CC12 | **survives in the three engines** |
| the rule for the width of `mx-tabs` removed | CP6 | **survives in the three engines** |
| the preview's area 112px high again | CP6 | fails in the three engines |
| the page's end left out of the section bar | CC4 | fails in the three engines |
| a press that decides the tab for good | CC4 | fails in the three engines |
| a navigation item's link followed | CC14 | fails in the three engines |
| a mixed checkbox that stays mixed | CC14 | fails in the three engines |
| every resolved value written as _wrong_ | CC8 | fails, in Chromium only |

**Read from the implementer's Chromium record:** CC7's _Dialogs_, CC8's two, CC15's, CG4's and PL-7's three, and the earlier mutations that the report says ran again.

- **The groups.** Several mutations shared a build, so a failure is attributed by its row. Each engine ran alone.
- **Three runs gave no reading of their row.** Two builds stopped because a page of the snapshot took more than 30s to load, and one of my combined edits wasn't valid code. Each was run again.
- **Two failures in WebKit prove nothing.** Each is a time limit of 30s, not an assertion: CC12 at 412px in group r1, which passes in a second run, and CC12 at 599px in group g5, whose mutation is CP6's.

## Scope

- **From CI:** `verify` run [49785692519](https://github.com/ausginer/material-x/actions/runs/49785692519), whose head is the reviewed head. `components.node.test.ts` passes in `firefox`, `webkit` and `chromium`, 104 tests in each, and the site's other files pass too ([readings](checks/recheck-ci-verify.txt)). PL-7's new rows run in `chromium` alone, where the build runs.
- **Ran in slot g:** the component rows, the snapshot's rows and the gates, unmutated in Chromium, 141 of 141 ([transcript](checks/recheck-unmutated-chromium.txt)); the [mutations](checks/recheck-mutations.txt); and the probes on a fresh build of the head, one engine at a time ([Chromium](checks/recheck-probes-chromium.txt), [Firefox](checks/recheck-probes-firefox.txt), [WebKit](checks/recheck-probes-webkit.txt); scripts in `probes/`, with the prefix `recheck-`). The probes' steps marked _not possible_ pressed a wrong place, and the second run reads the same presses again. Other sessions used the machine during the runs.
- **Read:** the whole diff of `packages/site` since `94b52b6ef`, the two decisions' amendments and status sentences, and the documentation of `mx-snackbar` and `mx-tab`.
- **Viewed, in Chromium with the fonts:** _/components/_ at 360px and 1280px, and the playground and variants of Buttons, Button groups and Split buttons at 360px, and of Icon buttons, Progress indicators and Radio button at 1280px.
- **Baselines:** the branch changes no visual test and no baseline. None is owed, and the `baselines` pass wasn't launched.
- **Not covered:**
  - the drawn glyphs in Firefox and WebKit;
  - Firefox's and WebKit's own accessibility trees;
  - real touch devices;
  - widths under 360px;
  - the measurements of page weight, read as recorded;
  - Home's eight tiles with HM8, which aren't in this unit.

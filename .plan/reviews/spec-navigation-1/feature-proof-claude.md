# The spec pages' navigation and token names (#1322, #1325 r1, #1343): feature proof

**Files were read at:** `3a951cbec` (`repo/spec-navigation-1`, slot `p`), PR #1343. **Diff reviewed:** `67e7f983c..3a951cbec`, against `repo/spec-rows-1` as the branch holds it.

**Governing records:** [`repo:RD-288`](../../decisions/RD-288.md), [`repo:RD-289`](../../decisions/RD-289.md) properties 1 to 4, the [plan](../../spec-navigation-1/spec-navigation-plan.md), and #1325 r1.

**Rechecked twice on 2027-01-01,** at `ec4be609d` ([the first recheck](#recheck-of-the-repair)) and at `67ff80583`. [The second recheck](#second-recheck-reviewer-6-and-the-color) has the verdict that stands now: accepted.

**Verdict: not accepted yet, for one point.** `RD-288` property 6 says that Back returns the reader to where they were. After the button's second press on a page, it doesn't (reviewer-1). The decision itself chose the link that causes it, so the architect rules on it. Everything else that the contract requires holds in Chromium, Firefox and WebKit, and the other four findings are tier C.

## Findings

### After a second press on the button to the top, Back leads to the wrong place (reviewer-1)

- **Tier:** A. For the architect, because it is also a finding on the decision.
- **Current behavior:** at 390×844 on Buttons, a reader scrolls to 3000px and presses the button, then scrolls to 5000px and presses it again. Back puts the page at 3000px, not at 5000px. It is the same in the three engines ([`probes.txt`](checks/probes.txt)). After the first press the address already ends in `#page-start`, so the second press adds no step to the history.
- **Why it is a problem:** property 6 says _"The browser's Back returns the reader to where they were."_ The pages are long, so a second press on one page is ordinary use. The decision's cost is wrong for the same reason: _"Each press on the button and on a tab's link is a step in the browser's history"_.
- **Why no row sees it:** witness 11's row goes Back after each press, so each of its presses is a first one.
- **Required property:** Back returns the reader to where they were at the last press, or the decision says for which presses it does.

### At the page's end the filter field is hidden whole, and the records say in part (reviewer-2, on the plan)

- **Tier:** C. Property 1 holds: the tree moves up by the footer's height and the content's padding, and no more.
- **Current behavior:** at the page's end the field ends at 39px at 1440×900 and at 1280×800, at 23px at 1024×600, and at 7px at 844×390. The top app bar covers the first 64px, so none of the field is in view.
- **Why it is a problem:** `RD-288` _The cost_ says that _"the top of its filter field goes under the top app bar"_. The plan's _What differs from the pictures that the owner saw_ says _"partly"_. The owner is told of a smaller cost than the page has.
- **Required property:** the records say what the reader sees at the page's end.

### Witness 10 and one mutation of witness 17 can't fail as the plan writes them (reviewer-3, on the plan)

- **Tier:** C. The rows as written are sound.
- **Current behavior:** witness 10 names the shortest page. At 1920px, the article of _Color resources_, the shortest by the implementer's reading, ends at 1163px and its side column at 1045px, so the plan's mutation moves nothing there. Witness 17's space between the two parts doesn't fail its search, because Pagefind divides a name into words. The row's other two checks fail.
- **Required property:** the plan's witnesses are the ones that the rows have. The implementer's report already says both.

### A test's comment describes something else (reviewer-4)

- **Tier:** C.
- **Current behavior:** in `spec-page.node.test.ts`, line 1776, the JSDoc of `type Box` is _"The boxes of `selector`'s elements that the page displays."_ The type is one box of four numbers, with no selector and no list.
- **Required property:** the comment is true of the type.

### A comment says that the build writes the button at the page's top (reviewer-5)

- **Tier:** C.
- **Current behavior:** in `[...address].astro`, line 211, _"Hidden at the top of the page, where the build writes it."_ The button is the last child of the page. The reason meant is that a page opens at its top, where the button is hidden.
- **Required property:** the comment gives the reason for `hidden` so that a reader can't take it for the element's place.

## The implementer's choices

| Choice | Does the contract allow it? |
| --- | --- |
| The button leads to an empty element before the tree | Yes, and property 6 needs it. With the link on the tree itself, the next Tab skips _Pages_ in Firefox and WebKit and reaches the breadcrumbs' link _Spec_. Repeated in the three engines |
| A scroll padding of 40px on the list | Yes. Witness 2 needs it in Firefox. 40px is the height of the list's highest item, a group's summary; a page's link is 36px and a section's 32px |
| Witness 10 on an article cut to its first block | Yes. It is a stricter case than the plan's (reviewer-3) |
| A small elevated icon button | Yes. The decision names the element and the icon, and the plan _"a round, light icon button with a shadow"_ |
| The name _Back to top_ | Yes. It says that the button leads to the top |
| The landmark's name _Previous and next page_ | Yes. No other landmark of a page has it |

Two more, from his report: the `<wbr>` in a listed name adds no character, so `RD-289` property 3 holds, and witness 16's second mutation on _FAB menu_ alone fails the row as the plan asks.

## What was read

- **The affected files, unmutated, in the three engines** ([`engines.txt`](checks/engines.txt)): `spec-page`, `spec-rendering`, `output`, `components`, `fonts`, `spec-files`, `snapshot` and `snapshot-rest`. Chromium has 588 of 588. Three rows failed once in Firefox or WebKit on the busy machine and passed when repeated.
- **Mutations repeated in the three engines** ([`mutations.txt`](checks/mutations.txt)): 1a, 1b, 2, 3a, 3b, 5, 6, 7a, 7b, 10, 11a, 11b, 11c, 12a, 12b, 13, 15, 16a, 17 and #1325's. Each is caught in each engine, but for 2, which Firefox alone catches, as the style's comment and the report say.
- **Mutations read from the implementer's Chromium record:** 4a, 4b, 8, 9, 14a, 14b and 16b. They are about the built HTML.
- **The reviewer's own probes** ([`probes.txt`](checks/probes.txt)): each section's link and the page's end on all the pages, in four window sizes in Chromium, 928 presses with no wrong mark; the button at the end of all 79 pages, in both views, at 320, 390, 600 and 839px, 632 readings with nothing covered; the tree at the page's end, the cards in the _Markdown_ view and the quiet part's surface in the three engines.
- **The pages were looked at** at 360, 700 and 1280px, light and dark, in Chromium, and three of them in Firefox and WebKit.
- **The comments:** the agent `comments` read every file of the diff with a changed comment, `markdown.ts`, `copy.ts`, `tree-filter.ts`, `SpecTree.astro`, `ComponentTree.astro`, `[...address].astro`, `spec.styles.css` and `png.ts` whole. Its growth report, `node .scripts/checks/jsdoc-growth.ts 67e7f983c 3a951cbec`: _"No JSDoc of an exported declaration or its member changed."_ It returned three points. Two are reviewer-4 and reviewer-5. The third, on the 40px, isn't a finding: the measured summary has that height. No condition was lost from a rewritten comment.
- **The status sentences** of `RD-288` and `RD-289` name #1343, and `RD-289`'s says properties 1 to 4.
- **`verify`** passed on `3a951cbec`, with Chromium's jobs only.
- **The owner's pages:** slot `p`'s `dist` is byte for byte what a clean build of `3a951cbec` writes. This review built in worktrees of its own and didn't touch it.

## What wasn't read

- The site's other row files in Firefox and WebKit. `verify` ran them in Chromium.
- The merge with the base's later commits, up to `6cbe9c4ec`. A trial merge has no conflict.
- A window higher than 2,200px, which `RD-288` property 4 accepts.
- **Baselines:** no proposal exists and none is owed. The site has no visual rows, so the `baselines` pass wasn't launched.

## Recheck of the repair

**Files were read at:** `ec4be609d` (slot `p`). **Diff reviewed:** `f533cf7d1..ec4be609d`, with the architect's answer, `f533cf7d1`. By a reviewer on 2027-01-01.

**Verdict: not accepted yet, for one point.** The repair does what the architect ruled, and the five findings are answered. But `RD-288` property 6 now promises Back for each press, and in Chromium that is false when the address names a section (reviewer-6). That is how Chromium treats any link inside a page, so the architect rules on it.

### The five findings

| Finding | Answer |
| --- | --- |
| reviewer-1 | Repaired. Two presses by mouse and by Enter, on a page opened with no fragment and at `#page-start`, return to 5000px and then to 3000px in the three engines |
| reviewer-2 | Repaired in `RD-288` and in the plan. The numbers agree with [`second-press.txt`](../../spec-navigation-1/checks/second-press.txt) |
| reviewer-3 | Repaired. Witnesses 10 and 17 are the ones that the rows have |
| reviewer-4 | Repaired. The JSDoc of `type Box` is true of one box |
| reviewer-5 | Repaired. The comment gives the reason for `hidden`, and doesn't speak of the element's place |

### After a section's link, Back from the button leads to the section's start in Chromium (reviewer-6)

- **Tier:** A. For the architect, because it is also a finding on the decision.
- **Current behavior:** at 390×844 on Buttons, a reader opens _Pages_, presses _Specs_, reads on by 1500px to 7234px, and presses the button. Back puts the page at 5734px, the start of _Specs_. Firefox and WebKit return to the place of the press. It is the same on a page opened at `#specs`, and with the wheel, the keys or a script as the scroll ([`recheck-back.txt`](checks/recheck-back.txt)).
- **The cause is Chromium's, and not the repair's.** The link alone does the same, and so does a plain page with no script. With no fragment in the address, Chromium's Back is right. So is the Back after a second press from the section, once the first Back has returned there.
- **Why it is a problem:** property 6 says that Back returns the reader _"to where they were at the press. This holds for each press"_. Under 840px the sections are in the _Pages_ disclosure, so a section's link and then the button is ordinary use, and the reader loses their place by as much as they read.
- **The decision's reading is wider than its evidence:** R8 says _"When the step that the reader leaves has another address than the button's, each Back is right in the three"_. Its probe read only steps with no fragment.
- **Why no row sees it:** witness 11 opens its pages with no fragment and at the button's own address, and never at a section's.
- **Required property:** Back returns the reader to where they were at the press when the address names a section too, or the decision says that it doesn't in Chromium. The comment on the button, _"With the page's script, Back undoes each press"_, is then true of the same cases.

### What the recheck read

- **The affected files, unmutated, in the three engines, one at a time:** `spec-page`, `snapshot` and `snapshot-rest`. Chromium has 221 of 221. Firefox and WebKit have 220 each, and skip the one row that is Chromium's alone ([`recheck-engines.txt`](checks/recheck-engines.txt)). `verify` passed on `ec4be609d` with Chromium's jobs only.
- **Mutations repeated in the three engines:** 11d, the link alone, fails the eight new rows in each. 11e, a step with the same address added first, fails them in Chromium and passes in Firefox and WebKit, as the plan's witness 11 and the implementer's record say.
- **Mutations read from the implementer's record:** none. The repair has no others.
- **The reviewer's own probe** ([`recheck-back.txt`](checks/recheck-back.txt)): three presses with Back and Forward, a press after Back, a query string, the _Markdown_ view, a press straight after the wheel, touch, a return from another page, a reload, and Ctrl+click. Each is right in the three engines.
- **Nothing that the proof accepted is lost.** The code of the site changes in the click listener alone. The older rows check what they checked before, and the press has moved into one function. The rows on the button, on its absence and without scripts pass.
- **The comments:** the agent `comments` read `to-top.ts` and `[...address].astro` whole, and the diff and the parts around it of `spec-page.node.test.ts`. It has no finding. Its growth report, run with another branch's copy of `jsdoc-growth.ts` because this branch doesn't have the script: _"No JSDoc of an exported declaration or its member changed."_ The reviewer's own list of the old texts' conditions finds each one in the new texts.
- **The owner's pages:** slot `p`'s `dist` is a clean build of `ec4be609d`, made after `data-store.json` was deleted.

**What the recheck didn't read:** the affected files of the first proof that the repair doesn't touch, in Firefox and WebKit. `verify` ran them in Chromium. The merge with the base's later commits wasn't tried again. No baselines are owed, as before.

## Second recheck: reviewer-6 and the color

**Files were read at:** `67ff80583` (slot `p`). **Diff reviewed:** `9e0d15438..67ff80583`, and the merge `9e0d15438` by its tree. By a reviewer on 2027-01-01.

**Verdict: accepted, with no findings.** reviewer-6 is repaired, the color is the one that the owner chose, and the amended records say what the pages do.

- **The merge of `main`** has the tree that `git merge-tree --write-tree --merge-base=67e7f983c 16589d141 80de3c542` prints, `23de04302`. The unit adds and removes the same lines against its base before and after it.
- **reviewer-6 is repaired.** After a reader has read on from a section's address, Back returns to the place of the press in the three engines, by mouse and by Enter, at 390×844 and 800×900. The eight rows of two presses still pass.
- **The color** of the set's part is the scheme's `outline` in both schemes of each theme of the picker, in the three engines. Its contrast is 4.2:1 or more, and less than that of the rest of the name. It is under 4.5:1 in the light scheme, which the owner accepts for this part alone, as `RD-289` property 2 says.
- **The amendments of 2027-01-01** in `RD-288`, `RD-289` and the plan agree with the code, the rows and the readings. Each quotes what it replaced. `RD-288` property 6 on a page without scripts was read again, because no row reads its part on Chromium: Back is right with no fragment in the three engines, leads to the section's start in Chromium alone, and leaves a page that was opened at the button's own address.

### What the second recheck read

- **The two changed rows in the three engines, one at a time** ([`recheck-2-engines.txt`](checks/recheck-2-engines.txt)), with the rows on the button and on two presses. 15 of 15 pass in each.
- **Mutations repeated in the three engines:** 11d, 11f, 16c and 16d. 16c and 16d fail the row of the color in each. 11f fails the four new cases in Chromium and passes in Firefox and WebKit, as the plan's witness 11 says. This also answers the implementer's note that 11f wasn't run again in Firefox after the row rounded its position. 11d fails the eight rows of two presses in each, and the four new cases in Chromium.
- **Mutations read from the implementer's record:** none. The change has no others.
- **The build:** slot `p`'s `dist` is byte for byte what a clean build of `67ff80583` writes, made after `data-store.json` was deleted. Pagefind's index wasn't compared. The mutations are changes in copies of that build.
- **`verify`** passed on `67ff80583` ([run 53077694759](https://github.com/ausginer/material-x/actions/runs/53077694759)), with Chromium's jobs only. `site-chromium` has 1,423 of 1,423.
- **FN3 on the page of the navigation rail** passes there: its text is drawn with scripts disabled in a row that took 502 ms in all, and the limit is 1 s. The 1.7 s of the implementer's run was read on a busy machine.
- **The comments:** the agent `comments` read `to-top.ts` whole, lines 1 to 420 of `spec.styles.css`, lines 2330 to 2640 of `spec-page.node.test.ts` and lines 1625 to 1700 of `spec-rendering.node.test.ts`. It has no finding. Its growth report: _"No JSDoc of an exported declaration or its member changed."_

**What the second recheck didn't read:** the other rows of `spec-page` and `spec-rendering` in Firefox and WebKit after the merge. The implementer's record has them passing in both. No baselines are owed, as before.

# The owner's eight findings on the landing site: three decisions, eight issues and five units

**Status: unit 1 is proved and ruled on in [Feature proof's rulings](#feature-proofs-rulings), and its remediation is the implementer's. Unit 2 is ruled on in [Unit 2's ruling](#unit-2s-ruling), and its implementation continues. Unit 3's feature proof is ruled on in [Unit 3's ruling](#unit-3s-ruling), and the contradiction that its remediation stopped on in [Unit 3's second ruling](#unit-3s-second-ruling). Its remediation is the implementer's. The owner has answered the question.** Written by the architect on 2026-12-17, on the coordinator's task, on `repo/site-owner-findings-1` from `origin/main` at `16b3ec282`. The owner read `main` at that commit in a local build, in a desktop browser and the dark scheme. The issues are this plan's contracts, with [`RD-190`](../decisions/RD-190.md), [`RD-191`](../decisions/RD-191.md), [`RD-192`](../decisions/RD-192.md), [`RD-193`](../decisions/RD-193.md), [`RD-200`](../decisions/RD-200.md) and [`RD-201`](../decisions/RD-201.md). This document holds the readings, the design and the order.

## The eight points

| Point | Issue | Cause or ruling | Contract | Size |
| --- | --- | --- | --- | --- |
| 1. A component page's tabs jump to a heading | #852 | As `RD-172` decided it. The tabs now show one section in place | `RD-190` | Medium |
| 2. _Not extended_ draws a label without room | #848 | The site's fault: the page offers a state in which `mx-fab` has no label | `RD-191` property 1 | Small |
| 3. The page shows none of the FAB's directions | #853 | The playground animates, and nothing shows left or down | `RD-191` properties 2 and 3 | Small |
| 4. `/spec/` has an empty area under its title | #849 | The card _For agents_ stretches the title's and the introduction's rows | The issue | Small |
| 5. The logo is missing | #854 | The bar has plain text, and the site's icon is empty | `RD-192` | Small |
| 6. The screen flashes between pages | #855 | Not View Transitions, which the site doesn't use. The first frame of the next page is incomplete. The owner wants a cross-fade | The issue and `RD-193` | Small |
| 7. Some tables scroll sideways | #851 | No cell of a token table may wrap | The issue | Small |
| 8. The copy button shows nothing | #850 | The message is written about 1,600px above the window | The issue | Small |

## Readings

All at `16b3ec282`, in Chromium, Firefox and WebKit, from the build that the owner read. #804's build is slot f's of 2026-12-17, at `81754ef8f` with uncommitted work, so its figures are provisional.

- **R1. Tabs** ([`tabs.txt`](checks/tabs.txt), [`tabs-held.txt`](checks/tabs-held.txt)). With a section alone on the page, Buttons scrolls 624px (_Playground_), 764px (_Variants_), 3,521px (_Tokens_) and 236px (_Accessibility_) at 1280 by 900 in Chromium, and its tabs begin at 663px. So a press on _Accessibility_ from a scrolled page would move the tabs, unless the sections' area keeps a height. CSS with `:target` switches the sections with the script held and with it failing. With the script held, a load of `#tokens` shows _Playground_ in Chromium and WebKit, and _Tokens_ in Firefox.
- **R2. The extended FAB** ([`read.txt`](checks/read.txt)). Without `extended`, the FAB is 127px to 128px wide, has no gap, and its label has the page's text colour. In the playground, _Open_ to _Closed_ and back run transitions, from 133px to 56px. A change to or from _Not extended_ jumps.
- **R3. Directions** ([`directions.txt`](checks/directions.txt)). The three FABs opened to the right, to the left and down, through 12 to 14 sizes, and the icon moved by 0px. A vertical Latin label had its full height in all three engines. A vertical Japanese label had none in this container's Chromium and Firefox, where a plain `<span>` has none either, so that is the container's font and not `mx-fab`.
- **R4. `/spec/`** ([`spec.txt`](checks/spec.txt)). From 840px the card spans the two rows of the title and the introduction, and is about 800px high. It makes the title's box 324px to 391px high instead of 64px, and the groups begin at 900px to 937px. With the groups beside the card, the first one begins at 284px to 381px.
- **R5. The flash** ([`flash.txt`](checks/flash.txt), [`parse.txt`](checks/parse.txt)). No frame between two pages was white or blank, also with style sheets held for up to 1,500ms. Two things do flash:
  - text and icons that are missing from the first frames while their fonts load, which #804 removes for text;
  - in Chromium, a page whose HTML has arrived in part: the bar stands over an empty surface. With the HTML held after the bar, Chromium draws at 44ms to 176ms on `main` and at 40ms to 52ms with #804, long before the rest. #804 doesn't change this.
  - With `<link rel="expect" href="#…" blocking="render">` naming the end of the page, Chromium and WebKit draw only once the page is there (736ms to 812ms and 726ms to 869ms, with the rest held for 700ms). Firefox doesn't support it, and drew partial pages in this test.
- **R6. A cross-fade.** `@view-transition { navigation: auto }` faded between the pages in Chromium and WebKit on presses in the rail. Firefox has none and changes at once. The fade alone leaves the half-empty page, because it fades to the next page's first frame.
- **R7. The tables** ([`tables.txt`](checks/tables.txt)). On all 27 component pages, with 57 tables, breaks after the dots of a token's name and the slashes of an import path, and values that wrap at spaces, leave no table that scrolls from 600px up, in any engine. Before, 28 of the 57 scroll at 1280px. At 360px, 35 to 37 still scroll inside their area, by at most 82px. No page is wider than its window. These breaks also fell after hyphens, which the probe didn't read, and [Unit 2's ruling](#unit-2s-ruling) has the reading of each kind.
- **R8. The copy button** ([`read.txt`](checks/read.txt)). After a press on Buttons, the status says what was copied, 1,612px to 1,614px above the window. The playground's code, _Copy as Markdown_ and the spec pages' token rows use the same status.

## Design notes

These aren't properties, and the implementer may do it another way.

- **Tabs.** Hide the sections that aren't selected with CSS under `@media screen and (scripting: enabled)`, so print and a page without scripts need nothing. The build marks the first section. A few inline lines before the sections mark the addressed one on load, and the entry does the rest. Give the sections' area a minimum height of the window, less the tabs. The bar's indicator and the instances are measured when a hidden section is first shown: `RD-190` property 5 is the one to watch. CC4 in `components.node.test.ts` reads the section in view, and its rows are replaced.
- **`/spec/`.** Put the groups in the first column and let the card span every row. In the same card, _Start from_ needs a space before `llms.txt`, and `.spec-index a` wins over the card's own link colour.
- **The copy notice.** One `mx-snackbar` in the page can be `RD-162` property 3's one status element, because it is a status region. #845 makes `show()` throw in Firefox and Safari on an open snackbar while another popover opens or closes. A copy button opens no popover, so this unit doesn't wait for it.
- **The tables.** `<wbr>` after each dot changes neither the copied name nor what a screen reader says. In the trial, the copy button sometimes stood alone on a line, so keep it with the name's last part.
- **The first frame.** `parse.ts.txt` is the witness's shape: a server that holds the rest of the HTML, and the time of the first contentful paint.

## The units, in the recommended order

Each unit has its branch and its pull request. The first continues on this branch, and the later ones start from `main` once it has merged, so that they have the decisions.

1. **Small repairs:** points 2, 4 and 8 (#848, #849, #850). Nothing holds it. It touches `spec.styles.css` beside #839's lines, and whichever merges second takes the other in.
2. **Tables:** point 7 (#851).
3. **Tabs:** point 1 (#852). It comes after _Tables_, because both change `[name].astro` and `components.styles.css`.
4. **Directions:** point 3 (#853). It follows _Small repairs_, whose entry field it extends.
5. **Logo and first frame:** points 5 and 6 (#854, #855), after #804, whose lines in `Page.astro` and `chrome.styles.css` they change. It also implements the cross-fade, `RD-193`.

## The open work on the site

**None of it should take a point.**

| Item | The same lines | What to do |
| --- | --- | --- |
| #804 with #767 | `Page.astro`'s head and `chrome.styles.css`: points 5 and 6 | They wait for it. It already repairs the part of point 6 that is the fonts' |
| #838 (#839) | `spec.styles.css`, not the same rules: point 4 | It is in review and keeps its scope |
| #847 | The headings of the tables of point 7, through the theme's text styles | Independent, in either order |
| #816, #824 | `components.styles.css`, other rules | Independent |
| #831, #807 | None | Independent |

**Point 7 and #838 property 3,** _"No word in a cell of a table breaks"_. That property is for the pages under `/spec/`, where a table's cells hold prose. It stays as it is, and #839 changes nothing for this. On a component's page, a line of a cell may break only where #851's property 2 allows, between whole words. The spec pages can follow later, if the owner wants the same there.

## The owner's question

It is Q1 of #855: whether the pages should also cross-fade. The recommendation is yes.

**Answered on 2026-12-17 by the owner,** relayed by the coordinator: (a), a short cross-fade of the whole page, with none under reduced motion, in unit 5 with #854 and #855. [`RD-193`](../decisions/RD-193.md) records it. Before this answer, the status said _"ready for an implementer, with one question for the owner that blocks nothing"_, point 6's contract was _"The issue"_, and unit 5 said _"The cross-fade joins it if the owner wants it."_ The list of contracts didn't name `RD-193`.

## Feature proof's rulings

On the [proof](../reviews/site-owner-findings-1/feature-proof-claude.md) of #861 at `c49d1bf58`, by the architect, 2026-12-19, on the coordinator's task. #850 is at revision 1 with them, and #848 and #849 don't change. `reviewer-3` is the implementer's and isn't ruled on here.

- **`reviewer-1`, accepted, and #850 has property 5.** On the Snackbars page, _Show_ and then the code's copy button leave two snackbars open at the same place. `mx-snackbar`'s documentation and Material's snackbar page show one at a time, so the page that documents the element must not show two.
  - **Why property 5 keeps the snackbar that opens last.** Holding the copy's message until the playground's snackbar closes would break property 1, because that snackbar has an action and no `timeout` and stays open until the visitor closes it. Moving the copy's message elsewhere would still show two. Material lets a snackbar with newer information replace an older one at once.
  - **#845's case.** The copy's snackbar can be open while the playground's closes, and the reverse, so `show()` is called on an open snackbar while another popover closes. `main` repairs it with #844, so the branch needs `main` merged before the rows of property 5 can pass in Firefox and WebKit. The plan's design note on the copy notice predates this: on this page a copy now closes a popover.
- **`reviewer-2`, adopted, and #850 has property 6, and property 1 changes.** Material's accessibility section asks that the information of a snackbar that closes itself is also given inline or near the action, or that the snackbar stays until it is acted on. `mx-snackbar`'s `timeout` says the same. The check mark is the sign of a copy that worked. A failure has no sign, so property 6 keeps its message in the window instead.
  - **Why not an inline sign.** A mark on the button would need its own text, and the token rows would keep it on hundreds of buttons. One snackbar that stays open keeps `RD-162` property 3's one status element.
  - **The playground's _Show_ and a failure's message.** Property 5 closes the message when _Show_ opens the playground's snackbar. The visitor chose to open another snackbar, and the message has been seen and announced.

**What the implementer owes:** properties 5 and 6 of #850 r1 and their witnesses, `reviewer-3`, and the merge of `main`, whose conflict in `spec-page.node.test.ts` is #839's. **What the recheck reads:** the three, in the three engines, with a mutation that removes each mechanism.

Before these rulings, the status said _"ready for an implementer"_.

## Unit 2's ruling

On the implementer's [report](tables-report.md) at `c26394526`, by the architect, 2026-12-19, on the coordinator's task. #851 is at revision 1 with it.

- **The contradiction is real.** At revision 0, property 1 asks that no table scrolls from 600px, and property 2 lets a token's name break only after a dot, an import path only after a slash, and other text only at its spaces. A column is never narrower than its widest part, and at 840px a table's area is 376px wide, at 600px 408px. `md.comp.list` needs 741px. The fault is the contract's: the trial of R7 also broke lines after hyphens, which its probe didn't read.
- **The ruling is the report's option 1.** A line of a cell also breaks after a hyphen, in a token's name, a value, an import path and an element's tag. Properties 1 and 3 don't change, and property 4 now names the part of a name that keeps the copy button.
- **Why a hyphen.** Revision 0's property 2 kept a break out of a word, against `overflow-wrap: anywhere`. A break after a hyphen also keeps each part whole words. The owner's point is that tables scroll, and he set no place where a name breaks.
- **Why not the others.** Option 2, from 1280px, leaves 13 tables that scroll at 1024px in Chromium, a usual width of a desktop browser's window, and the owner read the site on a desktop. Option 3 changes the page's design for widths at which option 1 needs no change of it.
- **The reading** ([`tables-tags.txt`](checks/tables-tags.txt), with the [probe](probes/tables-built.ts.txt) in its `tags` mode, of the branch's build at `c26394526`). With breaks after hyphens, the elements' tags included, no table scrolls at 600px, 840px, 1024px, 1280px or 1920px, in Chromium, Firefox and WebKit. At 412px 9 to 22 tables still scroll inside their area, by at most 30px. With the tags whole, Chromium has 4 header tables that scroll at 600px and 5 at 840px. Progress indicators' scrolls by 89px and 121px, held by `mx-circular-progress-indicator`. So the witness reads that page, and 840px, the narrowest area from 600px up.
- **What the branch owes.** It keeps a part with a hyphen, and the header's tags, on one line, which revision 1 no longer asks. It then owes the witness of revision 1, with its mutations, and the site's suite.
- **What this ruling replaced.** The status said _"unit 1 is proved and ruled on in Feature proof's rulings, and its remediation is the implementer's. The owner has answered the question."_ The paragraph on point 7 and #838 said _"On a component's page, a token's name may break, but only after a dot, so each part is whole."_ R7 didn't say that its breaks fell after hyphens.

## Unit 3's ruling

On `reviewer-1` of the [proof](../reviews/site-owner-findings-1/tabs-feature-proof-claude.md) of #884 at `0fd5ca6d1`, which the implementer [stopped for the architect](tabs-report.md#remediation-of-the-feature-proof) at `21dcde649`, by the architect, 2026-12-20, on the coordinator's task. #852 is at revision 1 with it. `reviewer-2` and `reviewer-3` are repaired at `21dcde649` and aren't ruled on here.

- **The finding stands, and the ruling is the report's option (a).** [`RD-200`](../decisions/RD-200.md) records it: the tab drawn as selected is the tab of the section shown, before the tabs upgrade too, and the section bar's script is a second exception to `RD-182` property 2. Its _Why_ and _Rejected_ hold the reasons, and options (b) and (c) are among the rejected.
- **Two cases that the candidate didn't read.** `RD-200`'s _Read beside it_ names them, from the source: an address that names an element inside a section leaves the selection on _Playground_ until the end of parsing, and a break in the HTML between the tabs and the script draws the tabs before it runs.

**What the implementer owes:** `RD-200`'s two properties, and #852 r1's witness of them, with a mutation that removes the marker's write. **What the recheck reads:** `reviewer-1` in the three engines, with that row and its mutation.

**What this ruling replaced.** The status said _"Unit 2 is ruled on in Unit 2's ruling, and its implementation continues. The owner has answered the question."_, and the list of contracts didn't name `RD-200`.

## Unit 3's second ruling

On the contradiction in `RD-200` that the implementer [stopped on](tabs-report.md#rd-200-stopped-on-its-expression) at `d7047a8ba`, by the architect, 2026-12-20, on the coordinator's task. #852 is at revision 2 with it.

- **The ruling is the report's option (a).** [`RD-201`](../decisions/RD-201.md) records it and supersedes `RD-200` property 2's last sentence. Its _Why_ and _Rejected_ hold the reasons, and options (b) and (c) are among the rejected. A list of each section's ids, which the build would give the script, is neither asked for nor excluded.
- **The implementer's note on the mechanism** stands as the implementer's: a repair that displays a section and marks its tab in one write while the page parses doesn't depend on when an observer's callback runs.

**What the implementer owes:** `RD-200` property 1, `RD-200` property 2 as `RD-201` amends it, and #852 r2's witness of them, with a mutation that removes the marker's write and one that leaves every tab unselected at an id in no section once the page is parsed. **What the recheck reads:** `reviewer-1` in the three engines, with those rows and mutations.

**What this ruling replaced.** The status said _"Unit 3's feature proof is ruled on in Unit 3's ruling, and its remediation is the implementer's."_, and the list of contracts didn't name `RD-201`.

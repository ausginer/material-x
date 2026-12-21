# The owner's eight findings on the landing site: three decisions, eight issues and five units

**Status: unit 4, _Directions_, is rechecked a second time and ruled on in [The directions' second recheck](#the-directions-second-recheck), and its remediation is the implementer's. Unit 1 is implemented by #861. Unit 2 is ruled on in [Unit 2's ruling](#unit-2s-ruling), and its implementation continues. Unit 3's feature proof is ruled on in [Unit 3's ruling](#unit-3s-ruling), the contradiction that its remediation stopped on in [Unit 3's second ruling](#unit-3s-second-ruling), the case that the repair of its recheck left open in [Unit 3's third ruling](#unit-3s-third-ruling), and its second recheck in [Unit 3's fourth ruling](#unit-3s-fourth-ruling). Its remediation is the implementer's. Unit 5 is ruled on in [Unit 5's ruling](#unit-5s-ruling) and in [Unit 5's feature proof](#unit-5s-feature-proof), and its remediation is the implementer's. The owner has answered the question.** Written by the architect on 2026-12-17, on the coordinator's task, on `repo/site-owner-findings-1` from `origin/main` at `16b3ec282`. The owner read `main` at that commit in a local build, in a desktop browser and the dark scheme. The issues are this plan's contracts, with [`RD-190`](../decisions/RD-190.md), [`RD-191`](../decisions/RD-191.md), [`RD-192`](../decisions/RD-192.md), [`RD-193`](../decisions/RD-193.md), [`RD-200`](../decisions/RD-200.md), [`RD-201`](../decisions/RD-201.md) and [`RD-202`](../decisions/RD-202.md). This document holds the readings, the design and the order.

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

## The directions' proof

On the [proof](../reviews/site-owner-findings-1/directions-feature-proof-claude.md) of #878 at `09d02709d`, by the architect, 2026-12-19, on the coordinator's task. #853 is at revision 1 with it, and `RD-191` doesn't change. `reviewer-1` is the implementer's and isn't ruled on here: the proof's required property for it stands.

- **`reviewer-2`, accepted: `RD-191` property 3 covers a pen that can't hover, and #853's witness adds a row of two pens.** The property names a pointer by what it can do, _"where the pointer can't hover"_, and not by its type. `unfolding.ts` reads only a touch as such a pointer. A pen that can't hover, such as the first Apple Pencil on an iPad, which Safari reports as `pen`, then opens the FAB while it touches it and closes it when it lifts, because the Pointer Events specification fires `pointerleave` after `pointerup` for such a device. A pen that hovers can hover, so it opens the FAB while it is over it, and reading every pen as one that can't hover would break the property's first case.
  - **Why the decision doesn't change.** Its text already says it, and a list of pointer types in it would write down the reading that failed.
  - **How a press tells the two apart is the implementer's.** In the [readings](checks/pen.txt) of the [probe](probes/pen.mjs.txt), a pen that touches without a hover first, and a touch in the three engines, send `pointerenter` with `buttons` 1 just before `pointerdown`, and a pen that hovers sends it with `buttons` 0. A touch's `pointerleave` comes before its `click`, and in WebKit that `click`'s `pointerType` is `mouse`.
  - **Why Chromium alone runs the pens.** Playwright has a pen only through Chromium's `Input.dispatchMouseEvent`, as `material-x`'s slider rows use it, so the row is the exception that [the engines' rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) allows. That pen doesn't fire the leave that follows a lift, so the row moves it away after each lift, as a pen that can't hover leaves.

**What the implementer owes:** `reviewer-1`, as the proof's required property states it, and property 3 for a pen that can't hover, with #853 r1's row of the pens. Two mutations show that row's discrimination in Chromium: reading only a touch as a pointer that can't hover, as `1c7e351c6` does, fails it for the pen that can't hover, and reading every pen as such a pointer fails it for the pen that hovers. **What the recheck reads:** #853's rows, the pens' in Chromium and the others in the three engines, `verify` on the new head, the two mutations in Chromium, a mutation that removes `reviewer-1`'s repair in Firefox and WebKit, and mutation 4, the touch's, in the three engines, because the code that tells a touch apart changes.

Before this ruling, the status said _"unit 1 is proved and ruled on in [Feature proof's rulings](#feature-proofs-rulings), and its remediation is the implementer's. The owner has answered the question."_

## The directions' recheck

On the [recheck](../reviews/site-owner-findings-1/directions-feature-proof-recheck-claude.md) of #878 at `9d7a707c3`, by the architect, 2026-12-20, on the coordinator's task. #853 is at revision 2 with it, and `RD-191` doesn't change.

- **`recheck-1`, accepted, tier A and the implementer's: #853's witness adds a row of a mouse that enters a FAB with its button held.** In the recheck's [readings](../reviews/site-owner-findings-1/checks/directions-recheck-mutations.txt) at `9d7a707c3`, in the three engines, a mouse presses beside a FAB, moves onto it with its button held and releases it there. The FAB stays closed while the mouse is over it, a click then opens it, and it stays open after the mouse leaves and after a later hover, click and leave. A mouse is a pointer that can hover, so `RD-191` property 3's first case applies to it once it is over the FAB with no button held: the FAB is then open, and it is closed after the mouse leaves, unless it has the keyboard's focus. The second case, a press that opens the FAB and the next press that closes it, is for a pointer that can't hover, and a mouse can.
  - **Why a row.** The defect passes every row of revision 1, because each of their pointers comes onto the FAB with no button held, or touches it. The remediation of the pens introduced it, so the reading that tells a pointer that hovers from one that can't needs a row on each side: the touch and the pen that can't hover on one, and the mouse whose button is held on the other.
  - **What the row reads, and what it leaves.** It reads the FAB from the release on. Before the release, the button holds a press that began outside the FAB, and this ruling requires neither form there: by the events that Pointer Events fires, a pointer whose button is held as it enters can't be told from one that can't hover until it releases without leaving. A FAB that opens on the release doesn't contradict the second case, because the Pointer Events specification fires `pointerleave` after `pointerup` for a pointer that can't hover, as the [directions' proof](#the-directions-proof) read.
  - **Why the three engines.** The automation of each engine has a mouse, and the defect was read in each.
  - **How the code tells the two apart is the implementer's.**

**What the implementer owes:** `recheck-1`, as `RD-191` property 3 states it for a mouse, with #853 r2's row of a mouse whose button is held. **What the recheck reads:** #853's rows, the pens' in Chromium and the others in the three engines, and `verify` on the new head. Mutations: `unfolding.ts` as at `9d7a707c3`, in the three engines, which fails the new row. P1 and P2 in Chromium, and mutation 4, the touch's, in the three engines, because the code that tells the pointers apart changes again.

Before this ruling, the status said _"unit 4, *Directions*, is proved and ruled on in [The directions' proof](#the-directions-proof), and its remediation is the implementer's."_

## The directions' second recheck

On the [second recheck](../reviews/site-owner-findings-1/directions-feature-proof-recheck-2-claude.md) of #878 at `6852e3ae5`, by the architect, 2026-12-20, on the coordinator's task, at `1735015eb`. #853 is at revision 3 with it, and `RD-191` doesn't change.

- **`recheck-1`, still open, tier A and the implementer's: the mechanism changes, and #853's witness of a mouse reads three ways to a release over the FAB.**
  - **The readings.** In the second recheck's [readings](../reviews/site-owner-findings-1/checks/directions-recheck-2-mutations.txt) at `6852e3ae5`, in the three engines, a mouse over a FAB presses, moves off it with its button held, comes back and releases. The FAB is closed while the mouse is over it, and a click then holds it open after the mouse leaves. In the architect's [readings](checks/directions-stale-press.txt) of the slot's build of `6852e3ae5`'s site, with their [probe](probes/directions-stale-press.ts.txt), in the three engines and for the three FABs, a mouse over a FAB presses, moves off it and releases outside it, and the FAB has no `pointerup`. The witness's own sequence then follows: a press beside the FAB, a move onto it with the button held and a release there. The FAB is closed while the mouse is over it, and a click holds it open after the mouse leaves. #853 r2's row passes because no press comes before its sequence.
  - **Why the mechanism changes, and not only the rows.** The repair reads whether a pointer hovers from the history of a press: the pointer that pressed the FAB, kept from its `pointerdown` to a `pointerup` on the FAB. The history is right only for a press that ends where it began. A press that leaves the FAB and comes back ends there by the pointer that pressed, which is then read as not hovering, though it is over the FAB with no button held. A press released elsewhere sends the FAB no `pointerup`, so its pointer is still kept at the next release over the FAB. Each further sequence of presses is another state of that history, and a row for each wouldn't end. Property 3's first case names a state, a pointer that can hover being over the FAB, and the reading follows that state.
  - **The reading of property 3.** Whether a pointer over the FAB hovers depends only on that pointer's state there: a pointer over the FAB with no button held hovers, from its entry with no button held or from its release over the FAB, until it leaves. This holds whichever pointer pressed, wherever its press began, and wherever an earlier press was released. Whether a press opens or closes the FAB is read at that press: it does when its pointer doesn't hover over the FAB as it presses. A pointer that can't hover is still told apart. It enters as it touches, with a button held, so its press opens or closes the FAB. It leaves as it lifts, because the Pointer Events specification fires `pointerleave` after `pointerup` for it, as [the directions' proof](#the-directions-proof) read.
  - **What the second recheck read of it.** S1, the reviewer's mutation, reads every `pointerup` over the FAB as a pointer that hovers. With it, every row of #853 r2 passes, the pens' included, and the reviewer's sequence opens the FAB on the release and closes it when the mouse leaves, in the three engines. The repair's reason for a `pointerId`, that Chromium's mouse enters the FAB as its pen lifts and ended a press that a flag held, needs no press to be held under this reading. How the code holds the reading stays the implementer's.
  - **Why three ways in one row.** The first way, a press beside the FAB, tells `9d7a707c3`'s form, which read every pointer that entered with a button held as one that can't hover. The second, a press on the FAB that slips off and back, and the third, a press on the FAB released outside it just before the first way, tell `6852e3ae5`'s form, each by another fault of a press's history. The ways follow one another for each FAB, and the third has no other `pointerup` on the FAB between its release outside and its release over the FAB.
  - **Why the three engines.** The automation of each engine has a mouse, and the two sequences were read in each.

**What the implementer owes:** `recheck-1`, with property 3 read as above, with #853 r3's row of a mouse released over a button, and the merge of `main`, whose conflicts in this plan and in `components.node.test.ts` come from #879. **What the recheck reads:** #853's rows, the pens' in Chromium and the others in the three engines, and `verify` on the new head. Mutations: `unfolding.ts` as at `6852e3ae5`, in the three engines, which fails the second way and, in a run of the row with the second way removed, the third. `unfolding.ts` as at `9d7a707c3`, in the three engines, which fails the first way. P1 and P2 in Chromium, and mutation 4, the touch's, in the three engines, because the code that tells the pointers apart changes again.

Before this ruling, the status said _"unit 4, *Directions*, is rechecked and ruled on in [The directions' recheck](#the-directions-recheck), and its remediation is the implementer's."_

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

## Unit 3's third ruling

On the case that the implementer [left open](tabs-report.md#what-isnt-closed-a-stall-inside-the-scripts-own-text) at `cf0c8e0a3`, after repairing the recheck's `recheck-1` and `recheck-2`, by the architect, 2026-12-20, on the coordinator's task. #852 is at revision 3 with it.

- **The case breaks `RD-200` property 1.** While the HTML stalls inside the section bar's script, the tabs are drawn as built, and at an address of another section they mark _Playground_ over no section. WebKit drew it once on a whole load, so a row that reads each frame can fail on it in CI. Accepting it as a cost is among the rejected.
- **The ruling closes it, and [`RD-202`](../decisions/RD-202.md) records it.** The tabs are held invisible in their box until the section bar's script has run, and the script ends the hold. This supersedes `RD-200` property 2's _"It writes no style and no box."_: the script still writes no style into a tab. `RD-202`'s _Why_ and _Rejected_ hold the reasons.
- **The implementer's candidate isn't taken as written.** Rewriting the section's `<style>` without the hold would change, at the address without a fragment, the text that the build wrote, and the snapshot's check of the light DOM fails such a page (`RD-202` property 2). The mechanism that meets property 2 is the implementer's.
- **Not read:** Home's recolour bar has a display rule of the shape that `recheck-1` found late in Chromium and WebKit. `RD-202` names it, and nothing here asks for it.

**What the implementer owes:** `RD-202`'s two properties, and the three items of #852 r3's witness that name them, with a mutation that draws the tabs once the parser has added the section bar's script, which is the rule at `cf0c8e0a3` alone, and one that holds the tabs without scripts and in print. The witness and the mutations of revision 2 stay owed. **What the recheck reads:** `recheck-1` and `recheck-2` as repaired, and `RD-202`, in the three engines, with those rows and mutations.

**What this ruling replaced.** The status said _"Unit 3's feature proof is ruled on in Unit 3's ruling, and the contradiction that its remediation stopped on in Unit 3's second ruling. Its remediation is the implementer's."_, and the list of contracts didn't name `RD-202`.

## Unit 3's fourth ruling

On the [second recheck](../reviews/site-owner-findings-1/tabs-feature-proof-recheck-2-claude.md) of #884 at `da408b93a`, by the architect, 2026-12-21, on the coordinator's task. #852 is at revision 4 with it. No decision changes or is minted.

### `recheck-3`: a row is owed

- **The ruling.** #852's witness owes a row that reads the tabs after Back, after Forward and after an address change on the page: they are drawn, and the one drawn as selected is the tab of the section shown. #852 r4 has the text.
- **Why.** `RD-202` property 2 says that no later run of the script restores the hold, and the [rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) wants a row that fails when a required property's mechanism is removed. The reviewer's MI restores the hold on those three steps, and every row passes in each engine. The omission was #852 r3's, not the implementer's.
- **What a regression would do.** After Back, a visitor would see no tabs at all, over a section that still switches. It would last until the next load.
- **Why only those steps.** The script also runs again on a press and at the end of parsing. The drawn-tab rows read each frame after both, and a hidden bar fails them, because they need the shown section's tab drawn. So Back, Forward and an address change are the runs that no row reads.
- **The size.** Two rows already make these steps, and `readView` reads the page after each. What is missing is the reading of the drawn tab.
- **Rejected: the witness is complete as #852 r3 words it.** The head is right, but the clause would then have no row.

### `recheck-4`: as the reviewer says

The comment above the drawn-tab rows says that ME is caught in WebKit alone and why, and names the pauses that the loads in parts make. The reason is an inference from the readings, and the comment says so. It needs no text in #852, because the rule accepts the reason in the row.

### HM1's row in WebKit: #895's fault, and no finding of its own

- **The cause.** When the wait for the fonts ends after WebKit has read the first part of the page and before its first frame, WebKit draws no frame until all the HTML has arrived. HM1's row sends the next part only after a frame, so it waits until its limit of 30 s ([readings](checks/hm1-wait.txt), [probe](probes/hm1-wait.ts.txt)).
- **The evidence.** With the CSS of both failed runs, and a browser of its own for each run, 8 of 12 runs stalled, and none of 12 with #896's CSS. With the fonts 100 ms late, every run stalled with the first CSS and none with the second. In CI, 2 of the 27 `webkit` jobs with the font wait and without #896's repair failed, and none of the 3 with it.
- **No finding.** #895 property 1 is the property that fails, and #896 is its repair. #895 isn't amended: its text stays true, and a new revision would stop the unit that is working on revision 1.
- **HM1's row doesn't change.** It fails on a real fault of the site.
- **The unhandled `ERR_HTTP_HEADERS_SENT`** of both runs is a consequence of the timeout, and a small defect of the rows' server. It is registered as #901, tier C, and #884 doesn't owe its repair.

### `main` on #884

- **#884 conflicts with `main`** at `2174350cd`, in this plan's status and its last sections alone. GitHub makes no merge commit for a pull request with a conflict, so `verify` can't run on it until `main` is merged.
- **`main` now has #855's `<link rel="expect">`** (#894), with which Chromium draws no frame before the footer is parsed, and WebKit none for about 5 s. The ruling on #894's `reviewer-3`, in `main`'s copy of this plan, applies to this unit too: each row whose subject is what a page draws while it arrives in parts serves the page with `isWithoutExpect`. In CC4 these are the rows on `serveInParts` and `serveInScript`, and _should draw no other section while the page of … arrives in parts_. The rows of whole loads keep the link, as the site has it. This is read from the source, and nobody has run CC4 with the link.
- **`RD-202` stands with the link.** A stall inside the script's text is still drawn in an engine without the link, and in WebKit once the stall passes its limit.

**What the implementer owes on #884,** in this order:

1. **Merge `main`,** preferably once #896 is in it. Before that, HM1's and PK12's rows can still fail in `verify`'s `webkit` job for #895's fault. In the plan, keep both sides.
2. **The rows in parts** serve the page with `isWithoutExpect`, and their comments say why.
3. **`recheck-3`:** the row of #852 r4, with MI as its mutation.
4. **`recheck-4`:** the comment, written from readings on the merged build. The link changes which frames a whole load draws, so ME runs again in the three engines, and so do MA and M8, whose counts depend on those frames.
5. **The report** has a section on this remediation, and #884's description names `RD-200`, `RD-201` and `RD-202` and the rows and runs that the head has.
6. **`verify`** passes on the new head.

**What the recheck reads:** the merge, the two findings, the rows in parts with M1, MC and MF, which those rows catch, and `verify`. The source of the tabs doesn't change, so nothing else is read again.

**What this ruling replaced.** The status said _"the contradiction that its remediation stopped on in Unit 3's second ruling, and the case that the repair of its recheck left open in Unit 3's third ruling. Its remediation is the implementer's."_

## Unit 5's ruling

On the implementer's [report](logo-frame-report.md) at `566b44862`, _The icon and #807's row_, by the architect, 2026-12-20, on the coordinator's task. The texts are #854 r0 and #807 r3, with `repo:RD-192` and `repo:RD-170` read at `340be3173`. No finding is amended, and no decision changes or is minted.

- **The conflict.** In Chromium, a page restored from the back/forward cache is followed by the browser's request for the tab's icon, the `href` of the page's `link[rel="icon"]`, as resource type `other` ([readings](checks/icon-restore.txt), [probe](probes/icon-restore.ts.txt)). Four rows of `back-forward-cache.node.test.ts` count every request of the context from the step back on, and fail. With `max-age=600`, as GitHub Pages answers, the server gets no request, and the context still reports one.
- **The ruling is the report's option (a).** The rows leave out the browser's request for the icon that the restored page names, and count every other request. `RD-192` property 6 and #854's witness, which loads the icon's file, stay as they are.
- **Why #807 isn't amended.** Property 3 says that _"a restored page requests nothing"_, so that `RD-170` property 4 holds: a visitor who doesn't use the picker downloads none of it. A request that the browser makes for its tab strip is not the page's, loads nothing of the picker, and the page's code can't prevent it. The witness _"reads the requests"_, and _"each request of the context counts"_ is the row's own comment, not the body's text. So the body stays true, and #807's acceptance stands.
- **Why not option (b), the icon as a `data:` URL in each page.** It changes a decision's implementation and #854's witness to suit a row of another finding. It also puts the icon, about 1kB before compression, in the HTML of every page, which the browser can't cache apart from the page, while the file is fetched once and then cached.
- **What the rows leave out, exactly.** A request whose URL is the absolute URL of the restored page's `link[rel="icon"]`, read from that page and not written into the test, and no other. The resource type isn't the criterion, because `other` is Chromium's label and covers more than the icon. A second request for the same URL from the page's own code is also left out. That doesn't weaken property 3, because the icon is no part of the picker.

**What the implementer owes on #894:**

1. **The four rows** read the requests with the exclusion above: _should request nothing with the theme and the scheme unchanged_ at `/` and at `/roadmap/`, and the two rows without storage at `/`. Each row's comment, and the file's header where it describes the requests, says that the browser's request for the page's icon is left out and why. Nothing else in those rows changes, and the other rows of the file don't change.
2. **One reading that the rows still discriminate,** in Chromium, with a fresh build: with a mutation in which a restored page requests a module of the picker on `pageshow`, the rows fail. That reading shows that the exclusion doesn't drop every request. It goes into the unit's [mutations](checks/logo-frame-mutations.txt) transcript.
3. **The site's suite in Chromium** with 733 of 733 rows passing, and `verify` on the new head.
4. **The report** says, under _The icon and #807's row_, that this ruling chose option (a), and its first paragraph no longer says that the choice is the architect's.

**What this ruling replaced.** The status said _"Unit 2 is ruled on in Unit 2's ruling, and its implementation continues. The owner has answered the question."_ without unit 5.

## Unit 5's feature proof

On `reviewer-2` and `reviewer-3` of [#894's feature proof](../reviews/site-owner-findings-1/logo-frame-feature-proof-claude.md) at `d9e599492`, by the architect, 2026-12-20, on the coordinator's task. The texts are #854 r0 and #855 r1, with `repo:RD-192` and `repo:RD-193` read at `340be3173`. #855's Amendment 2 changes its property 1 and its witness. No decision changes or is minted.

**The readings** ([readings](checks/expect-limit.txt), [probe](probes/expect-limit.ts.txt)), on slot f's build of `d9e599492`:

- **WebKit ends the block after about 5 s,** and then draws the part of the page that has arrived. With Home held just before `<main>` for 8 s, its first frame is at 5,014ms. With Home held inside `<main>` for 3 s, it runs no animation frame and draws nothing before the rest arrives.
- **Chromium still holds the block after 8 s** when the HTML is held before `<main>`'s start tag. Inside `<main>` it draws from 56ms, which is `reviewer-1`.
- **HM1's two rows on a page that arrives in parts pass in WebKit only because of WebKit's limit.** Their first frame is at 5,011ms to 5,027ms, with only the first part of `<main>`. Each part follows a frame that has drawn the one before it, so with no limit they would have no frame to wait for.
- **The HTML standard ends the block once the named element has been parsed whole,** as WebKit does. Chromium ends it at that element's start tag.

### `reviewer-1`: the implementer's, with the property as it is

#855 property 1 stands: it names the end of `<main>`, and the review reads it so. How the page holds in both engines is the implementer's. For example, the link can name an element whose start tag comes after `</main>`, because each engine ends the block at that element's start tag or after it. That isn't a property.

### `reviewer-2`: #855's witness pauses just before `</main>`

- **The ruling.** Amendment 2 moves the pause of #855's witness from after the top bar to just before `<main>`'s end tag. The body has the text.
- **Why there.** Everything before that place has arrived during the pause, so a block that ends anywhere before `</main>`, at the top bar, at `<main>`'s start tag or in its content, lets a frame be drawn during the pause. One pause there finds what pauses at the other places find.
- **Why property 1 now names the engine's limit.** WebKit draws after about 5 s whatever has arrived, and no page can hold it longer. Without that clause, property 1 would be false in WebKit for every stall past the limit, and the site couldn't repair it. The witness's pause is far under the limit.

### `reviewer-3`: the rows that read a page while it arrives in parts serve it without the link

- **The ruling.** Each row whose subject is what a page draws while it arrives in parts serves that page with no `<link rel="expect">`. The rest of the page and of each row stays as it is. These rows are:
  - PK12's _should show them in each frame that draws a control, with no transition, while the page arrives in parts_, in `picker.node.test.ts`;
  - HM1's two rows _should keep each section of the first screen in its place from its first frame at …px, while the page arrives in parts_, in `home.node.test.ts`;
  - PL-3's _should run no transition on a host or in a root of / while it arrives in parts, scripts off_, in `snapshot.node.test.ts`. Its counterpart in `snapshot-fixture.node.test.ts` reads the fixture's build, which has no link, and doesn't change.

  #855's own row keeps the link, because the link is its subject.

- **Why.** These rows read the bar's controls, the first screen's grid and material-x's serialized hosts in the frames that an engine draws before the whole page has arrived. Those frames still happen on the site: always in an engine without the link, and in WebKit once a stall passes its limit. With the link, an engine that supports it draws none of them while the rows' parts arrive. PK12's row then fails its first assertion, HM1's rows wait for WebKit's limit, and PL-3's row reads only the frames after `</main>`. Without the link, each row reads its own mechanism in the three engines, and #855's row reads the link's.
- **No text of PK12, HM1 or PL-3 changes.** Each states what a frame drawn while the page arrives in parts shows. With the link, an engine that supports it draws fewer such frames, and the statement still holds.
- **Rejected: in an engine that supports the link, the rows require that no such frame is drawn.** That repeats #855's row. It also leaves the bar's and the grid's mechanisms unread in WebKit, where a stall past the limit draws those frames. PK12's witness _"the bar's controls displayed before the parser has passed that script"_ would survive in WebKit, and in Chromium once `reviewer-1` is repaired.
- **Rejected: the rows drop the requirement that the engine drew frames while the page arrived.** Each would then pass with no frame read.

### What the implementer owes on #894

1. **`reviewer-1`:** #855 property 1 in Chromium and WebKit.
2. **#855's row** reads as #855's witness says, and each comment that describes it names the new place. One reading in Chromium on a fresh build: the row fails with the link naming `<main>`, as at `d9e599492`, and with the link removed. It goes into the unit's [mutations](checks/logo-frame-mutations.txt) transcript.
3. **`reviewer-3`:** the four rows above serve the page with no `<link rel="expect">`, and each row's comment says why. One reading in Chromium on a fresh build: each still fails with its own witness, PK12's with the bar's controls displayed before the parser has passed that script, HM1's with the old form of the grid under 600px, and PL-3's with each root's `<style>`s placed after its nodes. It goes into the same transcript.
4. **The site's suite in Chromium** with every row passing, and `verify` on the new head.
5. **`reviewer-4`:** the pull request's description says what the head does, with this ruling and _Unit 5's ruling_, the mutations that the report has, and `verify`'s state.
6. **The report** has a section on this remediation, with the readings above that it uses.

**What this ruling replaced.** The status said _"Unit 5 is ruled on in Unit 5's ruling, and its implementation continues."_

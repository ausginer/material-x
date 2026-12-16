# #743, the Components page and the component pages (S3): feature proof

**Files read at `94b52b6ef`**, the head of `repo/site-components-1` and of #743, in slot g. Written by the reviewer on 2026-12-16, on the coordinator's task for #736.

**Governing records:** [`repo:RD-172`](../../decisions/RD-172.md), [`repo:RD-175`](../../decisions/RD-175.md), [`repo:RD-143`](../../decisions/RD-143.md), the [plan](../../site-components-1/site-components-plan.md) with its [ruling on the text fields' notch](../../site-components-1/notched-outline-ruling.md), and the implementer's [report](../../site-components-1/site-components-report.md) with its `checks/`.

**Verdict: not accepted at `94b52b6ef`.** The rows and `verify` pass, and the pages have defects that no row reads. Each was observed in Chromium, Firefox and WebKit, except where a finding says otherwise.

| Finding | Tier | Claim | Belongs to |
| --- | --- | --- | --- |
| reviewer-1 | A | The section bar selects the wrong tab after a scroll back, and at the page's end | implementer |
| reviewer-2 | A | Four icons that material-x's elements draw are missing from the icon font's request, so other glyphs are drawn | implementer |
| reviewer-3 | A | At 1280px six tiles are wider than their column and cover their neighbours | implementer |
| reviewer-4 | A | The slider and the linear progress indicator are drawn 0px wide | implementer |
| reviewer-5 | A | The Tooltips playground's anchor has no description, and the code that a visitor copies removes it | implementer |
| reviewer-6 | A | _Variants_ of Dialogs and of Snackbar draws labels and no subject | architect, then implementer |
| reviewer-7 | A | An opened dialog or snackbar has no working button, and touch doesn't dismiss it | architect, then implementer |
| reviewer-8 | A | On narrow windows pages scroll sideways, and some controls are cut off | implementer |
| reviewer-9 | B | CC8 passes with a wrong value and a wrong colour role in every token table | implementer |

One [question for the architect](#question-for-the-architect) is not a finding.

## Scope

- **Read:** the diff from `origin/main` under `packages/site`, with all 27 content entries, the pages, styles, scripts, rows and test support, and the record changes. Also material-x's documentation comments for most of the elements that the entries describe.
- **Ran in slot g:**
  - **unmutated, in Chromium,** the site's suite from the repository's root: 15 files, 461 tests passed. After the mutations, the five files that they touch or that read the snapshot: 213 passed ([transcript](checks/unmutated-chromium.txt));
  - **mutations** in the three engines ([readings](checks/mutations.txt), [script](probes/run-mutations.ts.txt));
  - **probes** in each engine, one at a time, on the unmutated build ([Chromium](checks/probes-chromium.txt), [Firefox](checks/probes-firefox.txt), [WebKit](checks/probes-webkit.txt); scripts in `probes/`).
- **From CI:** `verify` run [49568765342](https://github.com/ausginer/material-x/actions/runs/49568765342), whose head is the reviewed head. Every file of the site's rows passes in `firefox` and `webkit` ([readings](checks/ci-verify.txt)).
- **How the mutations ran, against the rule.** Each command ran the three engines' projects together, where [the rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) asks for one engine at a time. Several mutations also shared a build, so a failure is attributed by its row. Except where noted, the failures are failed assertions and not timeouts.
- **Baselines:** the branch changes no visual test and no baseline, and I found no proposal. None is owed, and the `baselines` pass wasn't launched.
- **Not covered:**
  - Firefox's and WebKit's own accessibility trees;
  - real touch devices: touch is Playwright's emulation at 412px;
  - the drawn glyphs in Firefox and WebKit. There the probe reads the icon names that the request leaves out, and I viewed the wrong glyphs in Chromium only;
  - every accessibility note against its element: I compared most, not all;
  - the appearance of every component page: I viewed _/components/_ and the playgrounds and variants of nine component pages, in Chromium;
  - the measurements of page weight and build time, read as recorded;
  - Home's eight tiles and HM8, which the task leaves out.

## The points that the task names

- **PK2 still reads its property.** Its witness, the picker imported by the chrome's entry, fails two of its rows in the three engines. The undefined-elements row moved to _/roadmap/_, because _/components/_ defines those elements for itself. The picker imported by `components-entry.ts` instead still fails the request row of _/components/_ in the three engines.
- **The rows run from the repository's root.** My runs started there, as CI's do.
- **CP3's two rows together read the plan's row.** A preview without `inert` fails the tab-stop row, and a preview without `aria-hidden` fails the name row, each in the three engines. The name row reads Chromium's own accessibility tree. In Firefox and WebKit it reads the names that Playwright computes, so those engines' own names of a tile are unread. The report says so too.
- **The witnesses in another form:**
  - **CC1** adds a page for Carousel. It is equivalent: the build refuses a page without an entry before a route could be counted.
  - **CG3** reverts #741's repair. It fails on _/components/_ and _/components/checkbox/_ alone, through the checkbox's reveal, in both script states and the three engines, as the plan requires.
  - **CC5** changes `declarations.ts`. The plan's form, controls listed in the entry, survives in the three engines while the list equals the manifest. That isn't a hole: CC5's first row compares the built controls with the real manifest, so a list that differs from it fails.
- **PL-4, PL-7 and CR3 on _/components/_, with #777 on the branch:**
  - **PL-4** passes in Chromium locally, and in Firefox and WebKit in CI. CI's log names the file, `rows/snapshot.node.test.ts` with 63 tests passed, and not its rows.
  - **PL-7 and CR3** pass in Chromium. They have no Firefox or WebKit run by design, because the snapshot is taken in Chromium where the build runs. The plan's sentence that asks for them _"in the three engines"_ can't be met as written.

## Mutations

Every mutation of the implementer's `witnesses.ts` was repeated in the three engines, so none is read from the implementer's record alone. Each fails its rows in each engine, with these notes:

- **CR1,** the exemption removed, fails the site's build, which names _/components/_ and _/components/loading-indicator/_, as the plan expects.
- **CR4,** #744's repair reverted, fails the two progress indicators' rows and not the loading indicator's. A forced style read in core's `useShadowDOM` fails the loading indicator's row in the three engines, so that row can fail too.
- **One failure proves nothing:** CG3 with scripts off failed in WebKit in the group without CG3's witness, because a page took more than 30s to load. With the witness, the row fails on its assertion.

The review's own mutations:

| Mutation | Row | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| the preview's `aria-hidden` removed | CP3 | fails | fails | fails |
| the picker imported by `components-entry.ts` | PK2 | fails | fails | fails |
| the rest check exempts a script's infinite animation | CR2 | fails | fails | fails |
| the rest check reads `document.getAnimations()` alone | CR2 | fails | fails | fails |
| the rest check waits for no animation | CR2 | fails | fails | fails |
| a forced style read in `useShadowDOM` | CR4 | fails | fails | fails |
| controls listed in the entry | CC5 | survives | survives | survives |
| every token's value written as _wrong_ | CC8 | survives | survives | survives |
| every colour's role written as `md.sys.color.error` | CC8 | survives | survives | survives |

## Findings

### The section bar selects the wrong tab (reviewer-1, tier A)

- **Current behavior.** On _/components/buttons/_ at 1280 × 900:
  - after _Tokens_ is selected, scrolling back until its heading is 450px from the top leaves _Tokens_ selected, with only _Variants_ in the band that the script observes;
  - pressing _Accessibility_, or loading _#accessibility_, scrolls to the page's end with _Tokens_ selected;
  - in Chromium only, pressing _Variants_ selects _Playground_.

  `aria-current` follows the wrong tab.

- **Why it is a problem.** `RD-172` property 6: _"The page selects the tab of the section in view."_ A visitor who presses a tab sees another one selected.
- **Evidence.** The _section bar_ part of each engine's probe readings. CC4 passes because it reads one scroll, down to _Tokens_.
- **Required property.** In the three engines, the selected tab is that of the section in view after a scroll in either direction, a press on any tab, a load with a hash, and at the page's end.

### Elements draw the wrong icons (reviewer-2, tier A)

- **Current behavior.** The page's request for Material Symbols names the icons in the entries' markup, and not those that elements draw in their own roots. It leaves out `keyboard_arrow_down`, `check_small`, `check_indeterminate_small` and `radio_button_unchecked`. With the network available, in Chromium, the split button's menu half draws a keyboard, the mixed checkbox a tick, and an unselected radio button a glyph like an _R_.
- **Why it is a problem.** The pages show material-x's components, and these three are drawn as material-x doesn't draw them. It affects _/components/_ and the Checkbox, Radio button and Split button pages.
- **Evidence.** The _icons and tiles_ part of each engine's probe readings lists the names left out. No row can see this: the rows refuse other origins, so they never draw the icon font.
- **Required property.** Every icon that a page draws, inside an element's root too, is in the page's font request.

### Tiles cover their neighbours (reviewer-3, tier A)

- **Current behavior.** On _/components/_ at 1280px the columns are 218px wide, and six tiles are wider: Progress indicators by 83px, Segmented buttons by 60px, Loading indicator by 21px, Button groups by 14px, and Navigation drawer and Navigation rail by 6px. Part of the Segmented buttons tile's preview and tag is covered. At 599px two tiles are too wide.
- **Why it is a problem.** `RD-172` property 14: the tiles fill the content's width _"in as many columns as it holds at a minimum width of a tile"_. A tile wider than its column hides part of another component's tile.
- **Evidence.** The _icons and tiles_ part of each engine's probe readings. CC12 counts columns and doesn't read a tile's width.
- **Required property.** At every width, a tile stays inside its column.

### The slider and the linear progress indicator collapse (reviewer-4, tier A)

- **Current behavior.** On _/components/_, `mx-slider` and `mx-linear-progress-indicator` are 0px wide: the tiles show a bare handle and two dots. On the Progress indicators page the playground's linear indicator is 0px wide too. On the Sliders page the slider is 57px wide, the width of its label.
- **Why it is a problem.** `RD-172` properties 5 and 7 make the preview and the playground show the component. These don't show it, and the approved board draws both in full.
- **Evidence.** The _variants and collapsed previews_ part of each engine's probe readings.
- **Required property.** Each preview and each playground draws its component at a width at which it can be recognised and used.

### The Tooltips playground's anchor has no description (reviewer-5, tier A)

- **Current behavior.** The entry's markup is `<mx-icon-button aria-label="Settings" aria-describedby="">`. `mx-tooltip` leaves alone an anchor that has `aria-describedby`, so this one gets no description. The same markup without the attribute gets _Settings tip_ in the probe's control.
- **Why it is a problem.** The page's own note says that the tooltip describes its anchor. The playground shows the opposite, and its copy button gives a visitor code that turns the description off.
- **Evidence.** The _tooltip_ lines of each engine's probe readings; Chromium's own accessibility tree also has no description. The attribute came with `fd4a0e18e`, and the report doesn't mention it.
- **Required property.** The playground's anchor has the tooltip's text as its description, and the code shown is code that gives it.

### Variants of Dialogs and Snackbar draw nothing (reviewer-6, tier A)

- **Current behavior.** The variant rows of _/components/dialogs/_ and _/components/snackbar/_ show _Basic_, _Full-screen_, _Default_ and _Stretch_, with nothing above the labels. Every instance is closed and 0 × 0px.
- **Why it is a problem.** `RD-172` property 8 asks for _"a row that draws the subject once for each choice"_.
- **Evidence.** The _variants and collapsed previews_ part of each engine's probe readings. CC7 reads Buttons only.
- **Required property.** A variant row shows its subject for each choice, or the page has no such row.
- **Routing.** Property 8 doesn't say what it means for a subject that only a script opens. That is the architect's.

### An opened dialog or snackbar has no working button (reviewer-7, tier A)

- **Current behavior.** At 412px with touch, after _Show_, the dialog stays open after _Cancel_, after _Discard_ and after a press outside it. Only Escape closed it. The snackbar stays open after _Undo_ and six seconds later.
- **Why it is a problem.** The dialog is modal, so a visitor without a keyboard can't use the page again through anything that the page draws. A system gesture that closes dialogs may exist on a device, and I didn't test one.
- **Evidence.** The _dialog_ and _snackbar_ lines of each engine's probe readings. material-x leaves the buttons to the page: its own example closes the dialog from its actions' `click`.
- **Required property.** A visitor can dismiss what _Show_ opens with the controls that it draws, by touch as well.
- **Routing.** `RD-172` property 7 doesn't mention opening or closing, so the property is the architect's to state.

### Narrow windows scroll sideways and cut controls off (reviewer-8, tier A)

- **Current behavior.** The page is wider than the window by:

  | Page                         | 360px | 412px | 599px |
  | ---------------------------- | ----- | ----- | ----- |
  | _/components/_               | 179px | 127px | 7px   |
  | _/components/button-groups/_ | 281px | 229px | 42px  |
  | _/components/split-button/_  | 58px  | 6px   | 0     |

  On _/components/_ the status filter doesn't fit, and _Planned_ and _Not started_ are outside the window. At 360px the playground also cuts off the last choices of _Color_ and _Size_ on Buttons, Icon buttons, Button groups and Split buttons, and of _Size_ on Sliders. On Buttons, Icon buttons and Sliders the page doesn't scroll sideways, so those choices can't be seen or pressed.

- **Why it is a problem.** `RD-172` property 14 gives these widths one column, and property 7 gives the visitor every control.
- **Evidence.** The _at 360_ to _at 1280_ lines of each engine's probe readings.
- **Required property.** At every width that the site supports, the page doesn't scroll sideways and every control can be seen and pressed.

### CC8 doesn't read the tokens' values or roles (reviewer-9, tier B)

- **Current behavior.** With every value in the token tables replaced by _wrong_, and every colour's role by `md.sys.color.error`, CC8 passes in the three engines. Its first row compares the names with the store and asks only that the other cells aren't empty. Its swatch row takes the expected colour from the role that the page shows.
- **Why it is a problem.** The plan's CC8 says that each table holds the tokens _"as tproc's store gives them, each with its full name, its value and its resolved value"_. The row can't catch a wrong one.
- **Evidence.** [`mutations.txt`](checks/mutations.txt), group g2. A separate build confirmed that both edits reach the page. **The data is right today:** all 1,150 rows on the component pages agree with the store on their colour role, where they have one, and on the token that they refer to, except 21 composite typography tokens that the script can't compare ([reading](checks/token-values.txt), [script](probes/token-values.ts.txt)).
- **Required property.** CC8 fails when a table's value, resolved value or colour role differs from the store's.

## Question for the architect

**Should a playground's controlled elements respond to the visitor?** material-x's checkbox, switch, radio button, select, tabs and navigation items fire `change` and leave their state to the page. The playground ignores those events, so pressing the live checkbox, switch, radio button, second tab or second navigation item changes nothing, and choosing another option leaves the select at _Apple_. This is so in the three engines. `RD-172` property 7 calls the instance _"live material-x elements"_ and doesn't say whether the page keeps their state, so I don't report it as a defect.

# The site serves its own fonts, and a page waits for them

**Status: decided as [`repo:RD-183`](../decisions/RD-183.md), on the owner's answer of 2026-12-16 to Q1 of #804, and amended that day on his answer to `RD-183`'s own Q1: the wait shows `mx-loading-indicator`. Ready for an implementer once #794 has merged.** **Amended 2026-12-19 by the architect** on `reviewer-5` of the feature proof: steps 1 and 2 and FN6 change, as [the ruling](#the-ruling-on-the-feature-proof) says. **Amended again that day** on the gap that the remediation reported: step 2 and FN6 change, as [the ruling on the check's reading](#the-ruling-on-what-the-check-reads) says. **Amended a third time that day** on `recheck-2` of the recheck: step 2 and FN6 change, as [the ruling on the recheck](#the-ruling-on-the-recheck) says, which also rules on `recheck-3`. Written by the architect on 2026-12-16, on `repo/site-fonts-1` from `6e0c49660`. The unit repairs #804 and, if its check passes, #767.

## The answer in short

- **What a visitor gets:** a page that never moves under him because of a font, and never waits for Google. On a first visit on a slow connection he sees material-x's loading indicator, [one small shape](screenshots/indicator-in-the-wait.png) that turns and changes its form, for about half a second. If the font files don't come, he sees the page in Arial after 3 s.
- **What changes in the code:** the font files and the recipe that writes them, the head of `Page.astro`, the indicator and its place, one addition to the snapshot (`RD-185`), and the tests that read a page's first frames.
- **Nothing in material-x changes.**

## Inputs

- **The contract:** `RD-183`, [`repo:RD-185`](../decisions/RD-185.md), and #804 at the revision that the prompt pins. #767 at its revision for step 7.
- **The readings:** [how the forms compare](site-fonts-reading.md), and [four throwaway builds](checks/wait-prototype.txt) of the chosen one, with [what they changed](probes/wait-prototype-page.txt), and [the indicator during the wait](checks/indicator-wait.txt): its upgrade, reduced motion, colours and cost. The builds aren't a model for the code.
- **Records:** `repo:RD-139` properties 4, 7, 8 and 11, `repo:RD-143` properties 2 and 3, `repo:RD-182`, `repo:RD-170` property 5 for the head's script. `repo:RD-184` arrives with #794.

## What the readings ask of the code

Each of these failed in a throwaway build, or would have failed unseen.

1. **WebKit draws no frame until the page has something that it counts as content.** A hidden page with `mx-loading-indicator` has nothing that counts. WebKit then drew neither the indicator nor the page at the 3 s limit, and waited for the fonts for 5 s. An empty, undrawn `<svg>` in the page counts, when it is larger than 32px square: 33px and 48px worked, and 1px and 32px didn't. Inside the element it isn't rendered, and doesn't count. So such an `<svg>` stands beside the element, displayed with it and hidden from assistive technology, and a comment says why.
2. **`visibility: hidden` on the page doesn't hide all of it.** The bar of a selected tab has `visibility: visible` in its own root, and so has a populated field's prefix and suffix. The page also needs a property that a descendant can't undo, such as `opacity: 0`. Keep `visibility: hidden` too, because it takes the hidden page out of the Tab order and the accessibility tree.
3. **A wait for all the fonts to succeed ends at the first that fails,** and the others then move the page. Wait until each has loaded or failed.
4. **After the limit, the text fonts' rules have to stop applying.** The builds disabled the rules' own style sheet, which the icon font's rule wasn't in, so the icons still came. It leaves no trace in the page's HTML, which `RD-183` property 9 asks for. A class on the root would have to repeat each font variable.
5. **The script needs the fonts' rules when it runs.** They come before it in the head, and no style sheet from a file comes before it, because a script waits for those.
6. **Before its script has run, the element has no role and ignores reduced motion.** The role `progressbar` is in the HTML, beside `aria-label`. The reduced motion is `RD-185`'s: the sheet that material-x adopts into the document isn't in the page until a script runs.
7. **The attribute that marks the wait is removed, and not emptied.** The snapshot compares each attribute of the page with the HTML that the build wrote, and `class=""` is a change that fails the build.
8. **In WebKit, a closed element can hold back the page's first frame until every font and image has loaded.** It does when its styles have `anchor()`, `anchor-size()` or `position-try-fallbacks`, as material-x's closed menus, selects, tooltips and docked search views do ([readings](checks/webkit-first-paint.txt)). With scripts disabled and the fonts held, `/components/`, `/roadmap/` and `/spec/` then draw nothing. The repair is material-x's, and the site works around nothing. This is another cause than item 1's: text and an `<svg>` on the page don't help.

## What the unit builds

1. **The files** (`RD-183` properties 1 to 3). A recipe of the site's `Justfile`, beside `roadmap`, asks Google for the two style sheets that `Page.astro` names today and writes the font files, their rules and the list of the icons. It asks for the icons that the check of step 2 reads, read by the same code from a build of the current sources, and for the icons that material-x's elements draw in their own roots _(amended 2026-12-19)_. The output is marked `linguist-generated` in `.gitattributes`. The licence texts, SIL OFL 1.1 for the three text families and Apache 2.0 for Material Symbols, are beside the files and reach the built site.
   - Google's 22 files are 556 kB together. The repository gains that once, and again for each file that a later run changes.
   - A browser keeps a file by its address, so a changed file needs a new one. The site's bundler already gives its assets a name with a hash.
2. **The check of the icons** _(amended three times on 2026-12-19)_. The build reads what it writes, whatever source a page's text came from: the HTML of each page, the `<style>` elements in it, the style sheets that the build emits, and each style sheet that the build writes into a script. It takes each name that they give the icon font, in the three ways that the site has: the text of each `mx-icon`; each `data-icon` value, which the site's styles draw in the icon font with `content: attr(data-icon)`; and each string that is the `content` of a rule in the icon font. It fails as `RD-183` property 3 says when the committed font lacks one. An icon that the font holds and no page names doesn't fail it.
   - **A rule in the icon font** is a rule whose own declarations name the icon font's family, in `font-family` or in the `font` shorthand.
   - **A style sheet in a script** is a style sheet that the site's own code imports as text, as the picker imports its sheets with `?inline`. The check reads it as the bundler writes it into the script, and reads its rules as it reads those of an emitted sheet. The styles that a dependency's published scripts hold, such as those of material-x's elements, aren't such a sheet: the list kept by hand has the icons that those elements draw in their own roots.
   - **A rule in the icon font whose `content` is neither a string nor `attr(data-icon)` also fails the build,** and the message names that content and the code that reads the names. The check can't tell which icon such a content draws, so it doesn't count it as one that the font holds. A new way to name an icon in a style sheet then fails the build until the change that adds it teaches the check to read it.
   - The recipe takes the names with the same code, so the two can't disagree: a build that fails the check passes once the recipe has run and its diff is committed. So the recipe can read a build that fails the check.
   - No list kept by hand names an icon that a page names. The one list kept by hand is of the icons that material-x's elements draw in their own roots, in states that a built page may not have, such as a checked checkbox's. A comment at it says so, and the check reads it with the pages' names.
   - A new way for a page's HTML to give the icon font a name, a rule that doesn't name the icon font's family in its own declarations, such as one that takes the family from a custom property or from an ancestor, and a sheet whose text a script writes itself instead of importing a style sheet, are read by the check in the change that adds them. Nothing in what the build writes says, without a browser, which text such an element or rule draws in the icon font. A comment at the code that reads the names says so.
3. **The head.** The preloads of the four files, the rules, and the wait's script as a TypeScript module that joins the one inline script, as `applyStoredScheme` and `applyStoredTheme` do. The links to Google go.
4. **The indicator and its place** (property 7), first in the page's body. The chrome's script imports the element's module, so that each page defines it and the snapshot writes its root. The site's styles place it, show it during the wait after 200 ms, and draw nothing of it themselves.
5. **The document's sheets in the snapshot** (`RD-185`), for every page. The snapshot already records the text that each sheet is given.
6. **The rows,** below, and the changes of the existing ones.
7. **#767's check.** Run the witness of its property 1 on the finished unit. The spec pages' images still come from Google's storage, all with `loading="lazy"`. If a row fails on them, `openPage` refuses requests to other origins, as `refuseOtherOrigins` does. Its property 2 asks for a record: the rows that read a layout read it in Roboto and Roboto Flex from now on, where some read it in Arial. The report names each row whose number or width changes, and shows that it still fails for its fault.

## What the unit doesn't build

- **Anything for an icon font that never comes.** The icons are then clipped words after about 3 s, [as they are today](screenshots/after-the-limit.png).
- **Storybook's and the API reference's fonts.** They stay Google's.
- **The images of the spec pages.** They stay on Google's storage.

## The rows

FN1 to FN10 are the witnesses of #804, which states what each reads. They run in the three engines' jobs, in a new file of `tests/rows`. This table adds only how each stays cheap and what makes it fail.

| Row | Reads | Pages | Fails with |
| --- | --- | --- | --- |
| FN1 | Every page of the build, and the requests of a load | all in the HTML, `/` in a browser | a link to Google's fonts put back |
| FN2 | Places from the first drawn frame, with the text fonts after 1 s and after 5 s | `/` at 440px, `/get-started/` at 375px, `/roadmap/` and `/spec/` at 1280px, the navigation rail's page at 700px | the wait removed; the rules left on after the limit |
| FN3 | The text with the fonts never answered, scripts on and off | the six pages | the limit removed |
| FN4 | Images during the wait, with the scripts held too. Then the scripts arrive during the wait: the animations' times in each frame around the upgrade. Then the frames of a second page | `/` and `/get-started/`, which has a selected tab | the `<svg>` removed; `opacity` removed; the 200 ms removed; a forced style read in core's `useShadowDOM`, which restarts the animations |
| FN5 | Places, with one text font missing and another late | `/` at 412px | a wait for all to succeed |
| FN6 | The output of a build whose page names four icons that the font lacks, and has a rule in the icon font whose content the check can't read | a fixture page that names one as an `mx-icon`'s text, one as a `data-icon` value and one as the string `content` of a rule in its own style; whose script imports a style sheet with `?inline` that names the fourth as the string `content` of a rule in the icon font; and that has another rule in the icon font, which names the family in `font`, with `content: var(--icon)` | the check removed; the check reading a list in place of the pages; each of the three ways not read; a style sheet in a script not read; a rule that names the family in `font` not read; the content that the check can't read not reported |
| FN7 | The loaded faces and the width of a line | `/` | a wrong file for a family |
| FN8 | The indicator with scripts disabled | `/` | the indicator displayed by its own rule |
| FN9 | The indicator's animations under `prefers-reduced-motion: reduce`, from its first frame until after its upgrade | `/` | the document's sheets left out of the snapshot |
| FN10 | The head of a page that adopts two sheets into its document, and the output of a build whose page changes a rule of such a sheet | the snapshot's fixture, its passing and its failing pages | the second sheet left out; the comparison with the given text removed |

- **FN2's widths** are those at which each page moved most in [the readings](../site-home-1/checks/font-replacement.txt), except the navigation rail's page. It moved most at 440px, because its title wrapped in one of the two fonts only. #838 makes that title smaller, and nothing then moves there by more than 8px. At 700px the page moves by 20px to 43px in each engine, with and without #838. `/components/` didn't move while it was a stub. The review repeats the probe once at all 23 widths.
- **FN4 in WebKit alone** fails without the `<svg>`, because only that engine holds its frames back. A screenshot waits for the fonts by default, so the row turns that off.
- **FN3 with scripts disabled leaves WebKit out** until material-x's repair of item 8 has merged, as #804 says. It reads the first contentful paint, because a screenshot has the text of a page that has drawn no frame.
- **FN4 and FN9 hold the four Latin files and not every font.** The tests' server speaks HTTP/1.1, over which a browser opens six connections to a host. `/spec/components/navigation-rail/` asks for six font files in WebKit, and with all six held no script came until the fonts did. A row that expects the upgrade during the wait first checks that it was there.
- **FN9 is the row for a page that draws such an element at rest too.** If #743 has merged, it also reads `/components/loading-indicator/` with scripts disabled.
- **FN6** builds a fixture page whose own markup, style and script name four icons that the font lacks, one in each way that step 2 reads and the fourth as the string `content` of a rule in the icon font in a style sheet that the page's script imports with `?inline`, and no other file of the site names them. Its style also has a rule in the icon font, which names the family in `font`, whose content is `var(--icon)`. The message names the four icons and that content. The existing fixtures name icons that the font holds _(amended three times on 2026-12-19)_.

**Rows that change.** _A frame of the wait isn't a frame that draws the page._ The rows that record frames count such a frame today, so they need one shared way to leave it out:

- **HM1's row for a page that arrives in parts** reads the places in every frame. In a hidden frame the text can still be in Arial, so the row would fail without a fault. It starts when the wait has ended.
- **PK12's rows of frames** use `checkVisibility()`, which by default answers for a hidden control as for a drawn one. They would count frames that show nothing, and could pass without a drawn one. Its row for a seed pressed before the upgrade (`RD-184`) presses after the wait has ended, because nothing can be pressed during it.
- **PK7** reads the first frame's surface, which is now often the wait's. It still holds, and the report says what it reads.
- **`settle`, `waitForFonts` and `openState`** of the tests' support wait for the fonts. They also wait for the end of the wait.
- **G2** lists the page's scripts. The count doesn't change, because the wait's script joins the first.
- **#838's row** in `spec-page.node.test.ts` loads Google's fonts in a way of its own. If #839 merges before this unit, this unit changes the row, as property 3 of #767 says.
- **No row fails because of the element itself.** In the throwaway builds, the site's 456 rows in Chromium passed with the ring and with `mx-loading-indicator`. Firefox and WebKit weren't run. The changes above are still needed, because a row that passes can still count a frame of the wait.

## What it shares with #794 and #743

| File | #794, `repo/site-home-1` | #743, `repo/site-components-1` |
| --- | --- | --- |
| `src/layouts/Page.astro` | adds icons to the list | adds icons from the components' pages to the list |
| `src/styles/chrome.styles.css` | — | changes it |
| `src/snapshot/page.ts` | — | changes the rest check for endless animations (`repo:RD-175`). This unit adds `RD-185`'s sheets to the serialization in the same file |
| `tests/support/snapshot.ts` | changes it with PK12's new row | changes `settle` and the comparison of images |
| `tests/support/build-site.node.ts` | adds fixtures' builds | adds one |
| `tests/rows/home.node.test.ts`, `picker.node.test.ts` | adds HM1 and PK12 | changes `picker` |
| `tests/rows/output.node.test.ts` | changes it | changes G2's list of scripts |

- **The unit stacks on #794** and starts when it has merged, with `origin/main` merged into this branch. PK12's rows for `repo:RD-184` arrive with it.
- **With #743, the second to merge has the work.** #743 names about 40 more icons. If it merges first, this unit's recipe takes them. If this unit merges first, #743's build fails with the icons' names until its branch moves its list into the shared module, runs the recipe and commits the new font. Neither branch waits for the other.
- **A conflict in the icon font's file** is resolved by running the recipe again, and never by choosing a side.
- **The indicator doesn't depend on `RD-175`.** It isn't displayed at rest, so no animation of it runs when the build serializes a page. #743's row CR4 reads property 3 of `RD-175` on the components' pages, and FN4 reads the same during the wait.
- **#743's pages gain from `RD-185`.** They draw the loading indicator and the progress indicators live, and before the upgrade, or with scripts disabled, these run their full motion under reduced motion. If #743 merges first, `main` has that until this unit merges.

## The ruling on the feature proof

**`reviewer-5` of the [feature proof](../reviews/site-fonts-1/feature-proof-claude.md),** which read `415609e70`: the build's check of the icons read a list kept by hand, and an icon that the font lacks, named in Home's markup, passed the build. Ruled by the architect on 2026-12-19, on the coordinator's task, at `0dc22cf42`.

- **The implementation doesn't meet `RD-183` property 3, and the fault is this plan's.** The property says that a build fails when _the pages_ name an icon that the font lacks. The pages are what the build writes. A list beside them is a second record of them that nothing keeps true, and steps 1 and 2 told the implementer to build the check on it. They are amended above, and FN6 with them, whose fixture named its icon in roadmap data that the list read, so the row passed with the list.
- **The decision doesn't change.** Its text already asks for the pages, and its message already names the recipe as the remedy, which works only when the recipe reads what the check reads. #804's witness of property 3 now asks for a page that names the icons in its own markup.
- **Rejected: a list for the recipe and the pages for the check,** with a message that names both. Property 3 would hold, but each new icon would still be written twice, in the page and in the list, and the check would only make the missing second entry loud instead of silent. One reading for both costs the recipe a build of the site, and the recipe runs only when an icon changes.
- **Rejected: the pages' sources, read as text.** A name in a template's expression, in `set:html` or in data such as the roadmap's is only in the rendered page.
- **What the plan said before:**
  - step 1: _"It takes the icons from the same list as the pages do, so that list moves out of `Page.astro` into a module that both read."_
  - step 2: _"**The check of the icons.** The build compares the pages' list with the committed one, and fails as `RD-183` property 3 says. An icon that the font holds and no page names doesn't fail it."_
  - FN6's row: _"The output of a build that names an icon that the font lacks | a fixture | the check removed"_;
  - FN6's line: _"**FN6** can use the fixture roadmaps, whose cards name icons. The existing ones have to name icons that the font holds."_

**What else the unit owes,** beside the review's other findings:

- **#860,** whose body is the contract. The owner chose on 2026-12-19 that this unit repairs it.
- **#767 property 3,** because #839 merged first: the row of #838 that _Rows that change_ names opens its pages as the other rows of its file do.

## The ruling on what the check reads

**The gap that the remediation reported,** in [its report](site-fonts-report.md#a-gap-in-plan-step-2-and-fn6-for-the-architect) at `9cf1b7c10`: step 2 didn't say what the check does with a rule in the icon font whose content is neither a string nor `attr(data-icon)`, and FN6 named no icon through a string in a style sheet. The owner had chosen, on 2026-12-19, a check that reads the three ways and fails on such a content. Ruled by the architect on 2026-12-19, on the coordinator's task, at `9cf1b7c10`.

- **The first ruling missed a way.** It had the check read the names that the HTML gives the icon font, in two ways. `spec.styles.css` names `content_copy` as the string `content` of a rule in the icon font, already at `0dc22cf42`, where that ruling was made. A page that draws it names it through its style sheet, so `RD-183` property 3 covers it. Step 2 reads three ways now, and FN6 names an icon in each.
- **The owner's choice is step 2's: a content that the check can't read fails the build.** Property 3 asks the build to fail when the pages name an icon that the font lacks. A content such as `var(--icon)` can name one, and the check can't tell which, so a check that let it pass would have `reviewer-5`'s hole in another place. The cost is a build that fails for a rule in the icon font that names no icon, such as one with `content: none`. The site has no such rule, and the change that adds one teaches the check to read it. The decision doesn't change.
- **A rule in the icon font names the family in its own declarations, in `font-family` or `font`.** The check at `9cf1b7c10` reads `font-family` alone, so a rule that named the family in `font` would escape both the reading and the failure. Beyond that line, the build's output doesn't say which text a rule or an element draws in the icon font: a new way in the HTML, and a rule that takes the family from a custom property or from an ancestor, are read when the change that adds them teaches the check, as before.
- **Rejected: a content that the check can't read is left out,** as step 2 left it. A new way to name an icon in a style sheet would then pass the build silently, which the owner's choice rules out.
- **Rejected: the check reads, in a browser, the font of each element that each built page draws,** which would see every way. It costs a browser and a load of each of the 112 pages in every build, for a hole that the comment at the reader and the review cover.
- **#804's witness of property 3** asks for the three ways and the content that the check can't read, at revision 8.
- **What the plan said before:**
  - step 2's first paragraph: _"**The check of the icons** (amended 2026-12-19). The build reads the HTML of each page that it writes, whatever source the page's text came from, and takes each name that the HTML gives the icon font: the text of each `mx-icon`, and each `data-icon` value, which the site's styles draw in the icon font with `content: attr(data-icon)`. It fails as `RD-183` property 3 says when the committed font lacks one. An icon that the font holds and no page names doesn't fail it."_ It had no item on a rule in the icon font;
  - step 2's last item: _"A new way for a page to give the icon font a name is read by the check in the change that adds it. A comment at the code that reads the names says so."_;
  - FN6's row: _"The output of a build whose page names two icons that the font lacks | a fixture page that names one as an `mx-icon`'s text and one as a `data-icon` value, in its own markup | the check removed; the check reading a list in place of the pages"_;
  - FN6's line: _"**FN6** builds a fixture page whose own markup names two icons that the font lacks, one as an `mx-icon`'s text and one as a `data-icon` value, and no other file of the site names them. The message names both. The existing fixtures name icons that the font holds."_

## The ruling on the recheck

**`recheck-2` and `recheck-3` of the [recheck](../reviews/site-fonts-1/feature-proof-recheck-claude.md)** of the feature proof, which read `d2c33ac38`. Ruled by the architect on 2026-12-19, on the coordinator's task, at `ae9a82095`.

**`recheck-2`: the check reads a style sheet that the build writes into a script.** The picker's script imports `picker.styles.css` and `controls.styles.css` with `?inline`, and a rule in the icon font added to either passed the build.

- **Step 2 missed a place, as the first ruling missed a way.** The picker adopts those sheets into the page, so a page that draws the picker names what their rules name, and `RD-183` property 3 covers it. The owner's choice, that a new way to name an icon in a style sheet fails the build instead of passing silently, is about every style sheet of the site. Step 2 listed the places where the build writes one, and left out a script. The comment at the reader, _"a new way in a style sheet fails the check until this reads it"_, is then false for such a sheet. Step 2 and FN6 are amended above. The decision doesn't change.
- **It is read as the bundler writes it into the script.** That text is in the build that the recipe reads, with `MX_SNAPSHOT=off`, so the recipe and the check still read the same names.
- **A dependency's published scripts are out.** material-x's elements hold their styles in their own scripts, which the site doesn't import as a style sheet, and the list kept by hand already has the icons that those elements draw.
- **Rejected: the check reads the pages after the snapshot,** which writes a root's adopted sheets into the page. The recipe's build has no snapshot, so the recipe and the check would read different names.- **Rejected: the check reads the text of the emitted scripts.** A script holds the sheet as an escaped string among its code, and the check would have to guess which string is a sheet.
- **Rejected: such a sheet is named as an exception,** beside a rule that takes the family from a custom property or from an ancestor. Those need a browser to tell what they draw in the icon font. A sheet in a script doesn't: its rule names the family and the icon in its own text, which the build has. As an exception, a rule in the icon font in the picker's sheets would pass the build silently, which the owner's choice rules out.
- **#804's witness of property 3** asks for the fourth icon at revision 9.
- **What the plan said before:**
  - step 2's first sentence after its title: _"The build reads what it writes, whatever source a page's text came from: the HTML of each page, the `<style>` elements in it, and the style sheets that the build emits."_ Its title said _"amended twice"_, and it had no item on a style sheet in a script;
  - the first sentence of step 2's last item: _"A new way for a page's HTML to give the icon font a name, and a rule that doesn't name the icon font's family in its own declarations, such as one that takes the family from a custom property or from an ancestor, are read by the check in the change that adds them."_;
  - FN6's row: _"The output of a build whose page names three icons that the font lacks, and has a rule in the icon font whose content the check can't read | a fixture page that names one as an `mx-icon`'s text, one as a `data-icon` value and one as the string `content` of a rule in its own style, and has another rule in the icon font, which names the family in `font`, with `content: var(--icon)` | the check removed; the check reading a list in place of the pages; each of the three ways not read; a rule that names the family in `font` not read; the content that the check can't read not reported"_;
  - FN6's line: _"**FN6** builds a fixture page whose own markup and style name three icons that the font lacks, one in each way that step 2 reads, and no other file of the site names them. Its style also has a rule in the icon font, which names the family in `font`, whose content is `var(--icon)`. The message names the three icons and that content. The existing fixtures name icons that the font holds (amended twice on 2026-12-19)."_

**`recheck-3`: #860's second sentence covers a place that the browser restores.** In Firefox, the end of the wait scrolled back to the fragment's target after a reload or a return, where the browser had restored the visitor's earlier place.

- **#860 r0 already requires the restored place to stay.** Its second sentence says that a scroll that the visitor makes before the first frame that draws the page's text isn't undone. A place that the browser restores is the visitor's scroll on the page's earlier load, made before that frame, and the end of the wait undoes it. So the repair at `ae9a82095` doesn't meet #860 r0, and `recheck-3` is the implementer's, at tier A, as the recheck has it. The decision isn't involved: #860's property is its body's own.
- **#860 r1 says it in the property, and its witness reads a reload.** No row read it, and the reviewer had to ask, so the text now names the restored place and the row reads it in each engine that restores one. WebKit scrolls to the target on such a reload with the wait's scroll and without it, so it restores no place there, and the reading leaves it out. The first sentence still applies to WebKit's reload.
- **The plan names no mechanism.** A reload or a return whose text fonts come late isn't read, and #860 says so.

**Stop and ask** when no change holds both sentences of #860's property in an engine, such as a reload in WebKit with the text fonts late.

## The ruling on the remediation of the recheck

**Two questions of [the remediation of the recheck](site-fonts-report.md#the-remediation-of-the-recheck),** on #804 r9, #767 r4 and #860 r1. Ruled by the architect on 2026-12-20, on the coordinator's task, at `5c64f8214`. Neither changes `RD-183`, `RD-185` or a finding's body.

**`/roadmap/` in WebKit with scripts disabled: `RD-183` property 8 doesn't hold there, and this unit repairs it.** With every font held, WebKit drew no frame of `/roadmap/` in 1.5 s, in 3 of 3 runs, and drew the other five pages within 205 ms ([readings](checks/recheck-remediation.txt)).

- **The property asks for the text at once,** in the fallback fonts. A page that draws nothing until its fonts come is the blank page that #804 removes.
- **The cause is the site's, and the site already meets it during the wait.** WebKit holds a page's first frame until the page has content that it counts, and it doesn't count text in a web font that is still loading. Each text of `/roadmap/` is in a text font, and the removal of any one of the rules that put it there draws the page. That is the report's inference from its [probe](probes/roadmap-first-paint.ts.txt). The wait meets the same cause with the empty `svg.page-loader`, and its comment in `Page.astro` says that WebKit counts it.
- **#804 r9 already asks for the reading.** #866 merged before this unit, so this unit's row reads the six pages in WebKit with scripts disabled. The owner's choice of 2026-12-19, to leave `/roadmap/` out, was the row's form until this ruling.
- **The repair holds four properties:**
  1. With scripts disabled and every font and every request to another origin held, each of the six pages draws a frame within 1 s, in each engine. FN3 reads `/roadmap/` in WebKit, and the comment that leaves it out is removed. Fault: with the repair removed, FN3 fails on `/roadmap/` in WebKit.
  2. It is in the layout that every page shares, and not on `/roadmap/` alone, because any page whose every text is in the text fonts has the same cause.
  3. With scripts disabled, it draws nothing that a visitor sees, adds nothing to the accessibility tree and takes no pointer event. Each page that draws without it has the same image with it, in each engine. The unit commits that reading on the final form, and the review reads `/roadmap/` in WebKit once.
  4. With scripts enabled, nothing changes: the rows of property 7 pass unchanged.
- **Recommendation: the report's candidate,** in which the empty `svg.page-loader` stays displayed with scripts disabled, as during the wait. Its [probe](probes/candidate-svg.ts.txt) read it on the six pages in the three engines, in two forms, `@media (scripting: none)` and a `<noscript><style>` in the head. Each form meets the ruling, and the implementer chooses. The comment at the element names both uses.
- **Rejected: `/roadmap/` left out, with #804 amended and a finding of its own.** Property 8 would be false on a page of the site, for a cause in the site, while the repair is one rule that a probe has read in each engine.
- **Rejected: a text in a system font on every page, or no text font with scripts disabled.** Each changes the typefaces that `RD-139` property 7 and `RD-183` property 8 give a visitor.

**#860: the scroll at the end of the wait is removed, once a probe confirms what it repaired.** On the merged head, #860's first reading passes in each engine without that scroll, and the report's readings keep the restored place without it in Chromium and Firefox.

- **By inference, the fault that the scroll repaired came from #858.** WebKit failed the first reading without the scroll at `d2c33ac38` and passes it on the head. Between the two, Playwright stayed at 1.65.0, the site's sources changed only in the icon check and in the scroll's own condition, and #866 changed the styles of material-x's closed menu, select, tooltip and search view, which held WebKit's first frame (#858). The report found that WebKit now scrolls to the target again at the `load` event.
- **A scroll that no reading needs is machinery** ([`CONTRIBUTING.md` §16](../../CONTRIBUTING.md#16-prefer-deleting-machinery-over-rebasing-syntax)). It is about half of the wait's script, with its five listeners and its state, in the head of every page, and its first form was the fault of `recheck-3`.
- **The report's reason to keep it doesn't hold:** the `load` event doesn't come before the text fonts, because the head preloads them and a preload delays the event. A font that comes after the 3 s limit changes nothing on the page (`RD-183` property 5).
- **#860's row stays as it is.** Both readings read the property, and the first fails in WebKit when a page brings back #858's hold of the first frame. The body names the commit at which each reading failed, and stays true.
- **The probe that confirms it,** committed in the unit's record: on the head with the scroll removed, and with material-x's style files that #866 changed at their text before #866, WebKit's first reading of #860 puts the heading about 98px too low. With those files as on the head, it puts the heading at its place.
- **Stop and ask** when the probe doesn't confirm it, and the scroll stays meanwhile, or when a reading of #860 fails in an engine without the scroll.

_The probe didn't confirm it. [The ruling on the end scroll](#the-ruling-on-the-end-scroll) replaces this ruling on #860._

## The ruling on the end scroll

**The scroll at the end of the wait is removed,** although [the probe](probes/scroll-cause.sh.txt) didn't confirm #858 as its cause ([report](site-fonts-report.md#860-the-end-scroll-stays-because-the-probe-doesnt-confirm-858)). On #804 r9, #767 r4 and #860 r1. Ruled by the architect on 2026-12-20, on the coordinator's task, at `7c67ab13a`. It doesn't change `RD-183`, `RD-185` or a finding's body.

- **No reading on this head needs the scroll, in any engine.** Without it, #860's first reading passes in Chromium and Firefox, as the report read on the merged head, and in WebKit in 3 of 3 repeats, with material-x's style files as on the head and also with #866's six files at their text before #866 ([output](checks/scroll-cause.txt)). The reading of a reload doesn't need it either, because the scroll is what undid the restored place in `recheck-3`.
- **WebKit keeps the heading at its place by itself now, and not because `load` comes right after the fonts.** The architect's [probe](probes/load-gap.ts.txt) held the icon font, which delays `load` and isn't in the wait, until 4 s. Without the scroll, the heading was at 64 or 65 against 64 in the first frame after the wait, and at 64 500 ms later, before `load`, in 3 of 3 repeats ([output](checks/load-gap.txt)). The scroll changed none of those numbers. So an icon font that comes after the text fonts, as on a slow connection, leaves no gap that only the scroll covers. A script after them wasn't read.
- **A scroll that no reading needs is machinery** ([`CONTRIBUTING.md` §16](../../CONTRIBUTING.md#16-prefer-deleting-machinery-over-rebasing-syntax)), as the previous ruling said. It is about half of the wait's script, in the head of every page. Its first form was the fault of `recheck-3`, and its condition is tuned to Chromium's restore at `load`. A row that passes without it can't show that it still works, so a later change could break it unseen.
- **#860's row stays as it is, and it guards the property.** It reads WebKit in each CI run of the rows, so a change that brings back the fault of `415609e70` and `d2c33ac38` fails its own run, and that change repairs it with its cause in hand. The first reading has no fault on this head: removing code fails it only when WebKit keeps a scroll made in the fallback fonts again. The report says so, and doesn't make one up.
- **The cause of the earlier failures isn't known.** The previous ruling was wrong that only the icon check and the scroll's condition had changed in the site's sources since `d2c33ac38`. The merges of `origin/main` at `9b7c00b69` and `5c64f8214` changed 24 files in `packages/site/src`, among them `/spec/`'s own sources and the theme's scripts in the head. It was also wrong that WebKit's place comes from its scroll to the target at `load`: the probe reads it before `load`. Left: one of those changes, a change of material-x beyond #866's six style files, or a reading that no longer reproduces at `d2c33ac38` itself.
- **Rejected: keep the scroll as insurance.** It covers a fault that no reading on this head shows, and nothing would keep it true.
- **Rejected: bisect the merges before ruling.** It costs a build of material-x and the site for each step, and the ruling doesn't depend on it. The row finds the cause if the fault comes back.

**What the repair holds:**

1. The wait's script has no scroll at its end, and nothing that only the scroll used: the listeners of the visitor's input and of `scroll`, and their state. Its comment no longer names #860.
2. #860's row is unchanged, and both of its readings pass in Chromium. The report also gives `fonts.node.test.ts` in Firefox and WebKit on the final form.
3. No fault of the row is owed for item 1. The report says that #860's rows pass with the scroll as at `7c67ab13a` and without it.

**Stop and ask** when a reading of #860 fails in an engine without the scroll.

## Measures for the report

The report gives, gzipped, the HTML of Home and `/spec/` before and after. The throwaway build added about 6.4 kB to each page: 1.8 kB for the fonts' rules and the wait, and 4.6 kB for the indicator. Home grew from 33.4 kB to 39.9 kB, and `/spec/` from 17.3 kB to 23.7 kB. It also gives the scripts, which grew by about 4.5 kB, the icon font's size, and the time of the new rows in each engine's job.

## The proof

A **feature proof**, because the pages of the whole site change and the rows read frames, which the engines draw differently. The reviewer reads `RD-183` property 2, the loaded fonts and the pages' images against `4f53bc042`.

## Documentation

None for users. The recipe has its comment in the `Justfile`. A notice beside the files says where they come from, which licence each has, and that the recipe writes them.

## Stop and ask

Stop and return to the architect when:

- a page needs more than one inline script in its head, or a wait longer than 3 s;
- a row of another unit can pass only by reading less than it does now;
- Google no longer sends the same axes or character sets as `RD-183` property 2 asks for;
- the icon font holds more than 20 kB, because every page downloads it before its text.

## Not read

- Safari, a real phone, and a system whose fallback font isn't Arial.
- The indicator in forced colours on a system that has them. In the engines' emulation it is drawn in the system's text colour.
- A change of the reduced-motion setting during the wait.
- The time that 22 files add to a build.
- Whether an address with a fragment, such as a heading of `/spec/`, is still at its place when the wait ends. The report reads it once on a slow load.

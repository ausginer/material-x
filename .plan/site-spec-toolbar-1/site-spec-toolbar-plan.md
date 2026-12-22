# `/spec/`'s toolbar is a material-x toolbar

**Status: decided as [`repo:RD-212`](../decisions/RD-212.md) and [`repo:RD-213`](../decisions/RD-213.md). Implemented by #915. The owner answered [Q1](../decisions/RD-212.md#q1-answered), the buttons' colours, with (b), and no question is open. TB2 owes [two more readings](#ruling-on-the-feature-proof-2026-12-22) before #915 merges.** Written by the architect on 2026-12-21, on the coordinator's task for #891, on `repo/site-spec-toolbar-1` from `main` at `7183c64d7`. Where the decisions and this plan differ, the decisions govern. Size: medium.

## What a visitor sees change

On each page of the spec copy, and not on `/spec/` itself:

- **The three actions move to the right end of the toolbar** when it is one row, as the board draws them. Today they follow the view choice.
- **The toolbar is 64px tall in place of 56px,** with 16px at its ends in place of 8px, so the page below it starts 8px lower.
- **In a narrow article the controls still wrap,** onto the same rows as today at each width that was read.
- **Tab stops at two places in the toolbar, not four:** at the view choice, and at the actions, where the arrow keys move between _Copy as Markdown_, the download and _Original_.
- **With scripts off,** Tab still reaches the download and _Original_. On the component pages it now reaches every link of the section bar, where it reached one.
- **The colours** are Material's toolbar colours: the chosen view is pale green, _Copy as Markdown_ is dark green, and the download and _Original_ are grey.

[Today](checks/today-1280.png) and [with the unit](checks/unit-1280.png), at 1280px. Q1's other option was [(a)](checks/colours-a-1280.png).

## Readings

All are in [`toolbar-probe.txt`](checks/toolbar-probe.txt), from a prototype on the site's build at `7183c64d7`, which was then removed. The prototype is [`prototype.diff.txt`](probes/prototype.diff.txt), with (b)'s colours, and the scripts are beside it.

- **The widths.** The view choice is 251.6px, _Copy as Markdown_ 180.6px, the download 40px in a 48px target and _Original_ 111.8px. With the docked set's 4px between them and 16px at each end, one row takes 636px.
- **The article** is narrower than that in windows under about 780px and from 840px to about 1050px.
- **The prototype** draws `RD-212` property 3 at 320, 360, 412, 599, 600, 840, 1000, 1280 and 1600px, and the document is never wider than the window. At 320px the view choice is 11.6px wider than the space between the toolbar's ends, and ends 4px inside the toolbar's edge.
- **The page's rules win over the toolbar's own,** because a page's rule for a host outranks a `:host` rule. `RD-198` leaves the host to the page's styles.
- **The site's rows.** With the prototype and `RD-213`'s rule, the files `spec-page`, `snapshot` and `components` passed, 366 rows in Chromium. So no row that exists reads the toolbar's layout or the tab order without scripts, and the rows below are owed.

## The work

1. **The page,** `packages/site/src/pages/spec/[...address].astro`: the `<div>` becomes `mx-docked-toolbar`, in the same `lead` slot and with the class that the scripts and the rows read. The names of `RD-212` property 1, and the colours of Q1.
2. **The sheet,** `packages/site/src/styles/spec.styles.css`: the container's own box and colour go, and `RD-212` property 3 takes their place. The rule on _Copy as Markdown_'s margin goes, because it never applied.
3. **The entry,** `packages/site/src/spec/spec-entry.ts`: it imports the toolbar.
4. **The serializer,** `packages/site/src/snapshot/page.ts`: `RD-213`.
5. **The rows below.**

**Not in this unit:** any change of material-x, hiding the toolbar on scroll (#892), the component pages' own markup and styles (#884), and `/spec/` itself, which has no toolbar.

## Rows

In the site's suites, against its build (`repo:RD-139` property 11). TB1 to TB3 and TB5 are in `spec-page.node.test.ts`. TB4 is with the snapshot's rows, and not in `components.node.test.ts`, which #884 changes.

| Row | Property |
| --- | --- |
| TB1 | **The element** (`RD-212` property 1). On each page of the copy, one `mx-docked-toolbar` holds, as its children and in this order, the choice, _Copy as Markdown_, the download and _Original_. On `components/navigation-rail`, the accessibility tree has a toolbar named _Page tools_ with a group named _View_ in it |
| TB2 | **The layout** (`RD-212` property 3), on `components/navigation-rail`. At 1280px: the toolbar is 64px tall, the choice starts 16px from its inline start, _Original_ ends 16px from its inline end, the three actions are 4px apart, counting the download's 48px target, and each corner of the toolbar has a radius of 32px. At 360, 600 and 840px: each control is whole inside the toolbar's box, 16px or more from its inline edges, the rows are 8px apart and each starts at the inline start, the controls of each row after the first are 4px apart, counting the download's 48px target, and the document is no wider than the window. At 320px: each control is whole inside the toolbar's box |
| TB3 | **The keys** (`RD-212` property 4), on `components/navigation-rail`. From the last breadcrumb, Tab goes to _Rendered_, then to _Copy as Markdown_, then to the article. From _Copy as Markdown_, ArrowRight goes to the download, then to _Original_ |
| TB4 | **Links without scripts** (`RD-213`). In the build, no `<a>` with an `href` in a serialized root of any page has `tabindex="-1"`. On `components/navigation-rail` with scripts off, Tab goes from _Copy as Markdown_ to the download, then to _Original_. On `components/buttons` with scripts off, Tab reaches each link of the section bar. With the page's scripts held, the download is focused and then the elements are defined: the download still has the focus, and one of the three actions is the toolbar's tab stop |
| TB5 | **No jump and no flash.** SP16's filter names the toolbar too, so its rows compare the toolbar's box and drawing before and after the upgrade |

The rows of SP8, SP9, SP13, #838 and #850 pass unedited.

**The colours** have no row. They are the attributes that Q1 names, and material-x's own rows read what each one draws.

**Witnesses,** each a mutation that fails the row it names:

- **Alone:** the toolbar without wrapping, the choice without the space after it, the page's `border-radius` removed (at 1280px), and the page's `justify-content` removed (at 360, 600 and 840px) (TB2); the serializer's rule removed (TB4); a rule of the page that gives the undefined toolbar another padding, `mx-docked-toolbar:not(:defined)` (TB5).
- **With other rows:** the `<div>` in place of the toolbar (TB1), and each action in an element of its own (TB3).
- **The build in place of a row:** with the toolbar's import removed from the entry, the snapshot refuses the build, because the toolbar is still undefined.

The [ruling](#ruling-on-the-witnesses-2026-12-21) says why, and what the feature proof adds.

**Tab and links.** An engine may skip links on Tab by its own setting. TB4 then uses the key that reaches links there. The WebKit build that the site's rows use reached them with Tab in the probe.

## Measurement

The report gives, and sets no ceiling (`documentation.md` §7): the HTML of `components/navigation-rail`'s page, raw and gzipped, before and after.

## Order

1. The work's items 1 to 3, with TB1 to TB3 and TB5.
2. Item 4, with TB4.
3. The report, the status sentences of both decisions, and `verify` on the head.

**With #884:** the two branches share no source file. Both change `spec-page.node.test.ts`, in different rows. Whichever merges second merges `main` and runs TB4 on the component pages again, because #884 changes what the section bar's links show.

**A feature proof** reads the unit, because the tab order without scripts and the wrapping are the engines'.

## Stop for the architect if

- a rule of the page can't give the toolbar `RD-212` property 3 without reaching into its shadow tree;
- `RD-213`'s rule makes a row of the snapshot fail that passes without it;
- a link of a serialized root needs `tabindex="-1"` for another reason than a container's one tab stop.

## Ruling on the witnesses, 2026-12-21

By the architect, on the two differences that the [report](site-spec-toolbar-report.md#witnesses) names, read at `73416c1f0`. **The plan's statement was wrong and is changed above. The unit owes nothing.** The statement said that each mutation _"fails its row alone"_, and that _"The toolbar's import removed from the entry fails TB1"_.

- **A witness shows that a row fails when its property is broken.** TB1 and TB3 do. That no other row fails with it isn't required, and here it can't be expected:
  - The `<div>` removes the element whose layout, keys and upgrade TB2, TB3 and TB4 read.
  - The page's own part in TB3's property is that the actions are the toolbar's own children, which TB1 reads too. The rest of the property is material-x's, and its rows are there.
- **The import has a stronger guard than TB1.** The snapshot fails the build and names the element and each page, so the defect can't reach a row or a deploy. A row for it would repeat that check.

**The feature proof adds one mutation:** the toolbar's `aria-label` removed. No mutation read the names of `RD-212` property 1 by themselves. By its source, TB1's accessibility row compares both names exactly, so it should fail, and the other rows should pass. If it passes, that is a finding.

## Ruling on the feature proof, 2026-12-22

By the architect, on the two findings of the [feature proof](../reviews/site-spec-toolbar-1/feature-proof-claude.md), read at `c96850411`.

**`reviewer-1` is accepted: TB2 owes both readings, and this unit adds them before #915 merges.** The table and the witnesses above now have them. The omission was the plan's, and the implementer delivered what it asked.

- **The corners.** `RD-212` property 3 states 32px, and the page's rule is the only thing that gives it, because material-x's docked toolbar is square. The colours have no row because material-x's rows read what their attributes draw. No row of material-x reads this radius, so that reason doesn't apply here.
- **The later rows.** _"Each row from the inline start"_ requires the row's controls together there, and not only its first control. That is what the prototype drew, what the page drew before the unit, and what `justify-content: start` is for. `RD-212` property 3 now says so.
- **In this unit,** because the property is this unit's, the source doesn't change, and the readings extend rows that the unit adds. A later unit would cost more than the readings.
- **The first row of a wrapped toolbar needs no reading of its own.** Its free space comes from the same rule on the choice that TB2 reads at 1280px, and that rule's mutation fails there.

**`reviewer-2` is accepted, and the unit owes nothing for it.** `RD-213`'s _What it costs_ is corrected. TB4 stays as it is: which item becomes the tab stop is core's property (`repo:RD-111` property 3), and TB4 reads that the focus stays and that one stop is left.

**What is left before the merge:**

1. **An implementer** adds the two readings to TB2, and reads both witnesses in Chromium. Each fails TB2 alone, at the widths that the witnesses above name. The report gets the readings and the witnesses, and this plan's status loses its sentence on TB2. No file under `src/` changes.
2. **A recheck,** limited to the change of the rows and to those two mutations in the three engines, because both survived the proof.
3. **`main` in the branch,** which the coordinator brings in, with `verify` passing on that head. #884 merged first, so TB4 is owed again on the component pages, and that `verify` run reads it. The merge has no conflict with `main` at `a016182f9`. Brought in before step 1, it needs one full run in place of two.

## Found on the way

**The docked toolbar's documentation has an example that does nothing.** `packages/material-x/src/toolbar/docked-toolbar.mdx`, _Arrangement_, puts a key action in the middle with `mx-docked-toolbar > .key { margin-inline: auto }`. On an icon button or a button the rule has no effect, because the host is `display: contents`: four icon buttons, the second with the class, stay where they were without the rule. It is material-x's, and not this unit's.

## Not read

- The toolbar in forced colors, in the dark theme and in right-to-left text on the site. material-x's own rows read them for the element.
- A screen reader's announcement of the toolbar and of the view choice in it.

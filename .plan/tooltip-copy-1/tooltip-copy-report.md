# A button that the page copies with its tooltip, and a tooltip that repeats the label — report

**Implemented 2026-12-25 on `material-x/tooltip-copy-1`,** from `a33cc48d2`, for #1025 r3 and #1028 r1, by [`repo:RD-155`](../decisions/RD-155.md) properties 7, 12 and 14, and after the architect's rulings for #1028 r2 and [`repo:RD-249`](../decisions/RD-249.md).

## What changes

- **The tooltip marks its anchor with `data-mx-described`** exactly while the anchor's list is the tooltip's. An anchor that comes with the mark, an empty `aria-describedby` and no element in its list is a copy, and the tooltip around it describes it. A value or an element there is the page's, and the mark goes.
- **The two tooltip pages** say what the mark is, that a copy is described by the tooltip around it, and how a page turns the description off: in the markup, on a described anchor, and on a copy.
- **An icon button whose tooltip repeats its label has an empty `aria-describedby`** in the first example of `tooltip.mdx`, in the stories of `mx-tooltip` and in the markup of the site's playground. The tooltip's behavior doesn't change for it.
- **The site's Tooltips page** says in its note on the description when an anchor has the empty attribute and when it goes without it.
- **The site's snapshot** passes `data-mx-described` on an element whose `ariaDescribedByElements` holds an element.
- **`accessibility.md`** says that a copy is described and what a page does about a text that repeats the name, and its path of the hook is corrected.

## Rows

Ten rows are new, in `tests/tooltip/tooltip-copy.browser.test.ts`: the six witnesses of #1025, and four that no witness reads. Four fail with the hook of `a33cc48d2`. Each of the 8 [mutations](checks/mutations.txt) fails at least one row.

In each of Chromium, Firefox and WebKit, the behavior and the visual-contract rows of `tests/tooltip` pass. In Chromium, so do the axe rows. The site's rows of the component pages and of the snapshot pass in the three engines ([readings](checks/snapshot-rows.txt)).

Two rows of the site changed, those of CC15, and [the next section](#for-the-architect) says why. Two are new, those of PL-7 for `RD-249`, and each fails with its witness.

## For the architect

1. **The tooltip also observes `data-mx-described`,** and `RD-155` property 14 says only that it observes `aria-describedby`. A page removes the button of a second tooltip, puts the button of a first one in its place, and removes the first tooltip, in one task. The second tooltip's slot changes first, and the button looks like a copy to it, because the first tooltip's text has left the document. It describes the button. The first tooltip then takes that list for the page's and removes the mark, so the button is described without the mark, against property 7, and a copy of it has no description. The row _"should stay on a button that replaces the button of a second tooltip…"_ fails without the observation, also with the form of #1025's evidence. The second tooltip now sets the mark again.
2. **CC15 of the [site's plan](../site-components-1/site-components-plan.md) says the opposite of #1028 property 3.** It has the playground's anchor described by the tooltip, with no `aria-describedby` in the HTML and in the code. `RD-181`'s _Why_ argues for the same, while its property 3 forbids an empty ARIA attribute only as a way to pass the snapshot's comparison. The unit follows #1028, and the two rows of CC15 now read the empty attribute and no description. The plan's row and that _Why_ aren't changed. The page's text on accessibility still says that the tooltip describes its anchor, which its own playground now doesn't show.
3. **The site's snapshot will refuse a page with a described anchor.** `findChanges` passes the empty ARIA attribute that a reference leaves (`RD-181` property 1), and not `data-mx-described`. By its source, a page of the site with such a tooltip fails the build. No page has one now, because the playground was the only tooltip.
4. **A button copied alone, and an empty list in the same task:** a page that inserts the copy in a tooltip and sets the empty list at once still gets the text, because the tooltip reads its slot just after the task's code. Property 12 names the write before the insertion alone. The pages say that the page sets the list in a later task. A copy of the whole tooltip keeps the list in both cases (read in Chromium).

**Ruled 2026-12-25 by the architect:** 1 and 4 by the seventeenth amendment of [`repo:RD-155`](../decisions/RD-155.md), with the code and the pages as they are; 2 by CC15's amendment and a dated note in [`repo:RD-181`](../decisions/RD-181.md), and #1028 has a new property for the page's text on accessibility; 3 by [`repo:RD-249`](../decisions/RD-249.md), which this unit implements.

## Size

`mx-tooltip` grows by 64 B of Brotli and `mx-rich-tooltip` by 51 B. `complete` goes from 57,434 B to 57,608 B ([readings](checks/size.txt)).

## Limits

- Not read: a screen reader, Turbo Drive itself, and Safari itself.
- By the source, and not read: a text field or a select that is copied before its element is defined, and inserted in a tooltip after, keeps the mark and the empty attribute, and has no description.

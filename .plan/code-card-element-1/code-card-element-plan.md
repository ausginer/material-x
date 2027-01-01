# The code card is the site's first custom element

**Status: planned 2027-01-01 by the architect, for #1391, on `repo/code-card-element-1`.** The decision is [`repo:RD-285`](../decisions/RD-285.md), and this plan is for its properties 4 to 6, which its second amendment completes. It answers the [eight questions](../site-own-elements-1/swatch-plan.md#what-the-code-cards-plan-waits-for) of the swatch's plan. No question is open for the owner.

## What the unit delivers

- **`site-code-card`,** made with core, with a template and a style sheet of its own, on Home and on Get started. A visitor sees and hears no change.
- **`CodeCard.astro` stays** and writes the element with its children from the page's snippets.
- **No script of the site finds a part of the card by a class,** and no sheet of the page styles one.

## What has to be on `main` first

- **#1349, before the implementation starts.** Its new file `enlarged-text.node.test.ts` names the card as `.code-card`, in a list of selectors. If it merged after this unit, that part of the list would find nothing and its row would still pass. Its rows also prove the card with enlarged text.
- **#1380 and #1358 may merge before or after.** #1380 changes `highlight.ts` and its rows, and the card doesn't know what highlights the code. #1358 changes the spec pages, which have no card.

## The approach

**The page writes each tab, each panel with its snippet, the label of a card without tabs, the label _Preview_ and the example, as the card's children.** The card's root has an `mx-tabs`, the copy button, the status and the preview's frame, and shows the children through slots. `mx-tabs` already takes tabs and panels that a slot passes on.

**Why this one:** the labels and the code stay in the page's HTML, the card needs no count, and every part that the card styles is in its root or in one of its slots.

**Two other ways are closed:**

- **The card makes a tab for each snippet.** The labels would then be in its root. Pagefind doesn't read a root, and WebKit's find doesn't either ([reading](checks/label-in-root.txt)). The card would also have to write on the page's children to place them, and the snapshot refuses a page that a script changed.
- **The page writes the whole `mx-tabs` as one child.** No engine matches `::slotted(mx-tabs)::part(bar)`, so a sheet of the page would have to style the bar.

The [probe](probes/read-card.ts) built the chosen form with the six cards of the two pages, serialized it with the site's own snapshot, and compared it with the card as it is, in [Chromium](checks/card-chromium.txt), [Firefox](checks/card-firefox.txt) and [WebKit](checks/card-webkit.txt). The pictures, before and after the upgrade at 360 and 1280px, the names, the roles and the copied texts are the same.

## The eight answers

1. **Tabs and panels.** The page writes them and the card connects them, as above.
2. **The text to copy** is the text content of the shown `<pre>`. A snippet is one `<pre>`, and that is all that the card knows of it, so elements inside it change nothing.
3. **The labels** are the text of the page's `mx-tab` children. The name of the tabs is an attribute of the card, which the card gives its `mx-tabs`. It isn't an ARIA attribute on the card, because the card has no role that takes a name. The serialized root has the name, so it is there before the scripts run.
4. **The search and the browser's find.** The index has the same words as before. The find sees the labels and the shown snippet, and not a hidden one, as today. A text in the card's root is found by neither Pagefind nor WebKit's find, so the label _Preview_ is a child too.
5. **The first frame.** With scripts off, the first snippet shows and only that one. No box moves at the upgrade, in either order of the definitions ([reading](checks/upgrade-boxes.txt)), and nothing animates while the page arrives in parts. Two things need care, and [the next section](#what-the-upgrade-can-lose) has them.
6. **The template and the sheet** come in as text, by Vite's own `?raw` and `?inline`. The picker already imports sheets so, and the build needs no plugin. The card's sheet takes the dotted grid with an `@import` of `dot-grid.styles.css`, so the grid stays in one place (`RD-250` property 4).
7. **The code block's look is the page's, whole:** its surface, room, text size, wrapping and focus ring. The card gives it the corners of its last part, as an inherited custom property. `border-radius: inherit` doesn't work there, because the value would come from the slot.
8. **The tests' harness** needs no exception, because no script of a page uses the card. `readBoxes` in `tests/support/snapshot.ts` needs an addition. It reads only the hosts of the page's own tree, so the tab bar and the copy button would leave the rows that compare boxes. It has to read the hosts in the root of a `site-` element too.

## What the upgrade can lose

At its upgrade, the card replaces the tree that the HTML gave its root. Two things that a visitor did there are at risk. Today's card keeps the first in the three engines, and the second in Chromium and Firefox:

| What | When it is lost in the probe |
| --- | --- |
| The focus on the copy button | One script defines `mx-icon-button` and then the card |
| How far the tab bar is scrolled, which Get started's first card allows at 360px | `mx-tabs` is defined before the card, or the card doesn't carry the position over |

**So the card's definition comes before those of the elements in its root,** in the script that brings them, **and the card carries the position of the bar over.** With both, the probe keeps both in the three engines. The position is read and set on the bar's part, `bar`, because `mx-tabs` has no member for it.

**Today's card loses the position in WebKit** ([reading](checks/scrolled-bar.txt), [probe](probes/scrolled-bar.ts)). That is material-x's, and looks like #1173 again. This unit repairs it for the site's cards and not for `mx-tabs`.

## What the implementer has to settle

- **How the card knows that it has no tabs or no preview.** An empty tab list must not be in the accessibility tree. `:host(:has(> …))` doesn't match in Chromium.
- **Where the definition order is kept,** with a comment that says why, so that a later sorting of the imports doesn't undo it.
- **Where the page's rules for the code block live,** and the names of the slots, the attribute and the custom property.
- **The script of Get started answers the `change` of the example's switch.** Home's example has no such control.

**The check of the icons changes.** It reads the pages before the snapshot, and the sheets that a script holds, so it doesn't see `content_copy` in the card's template. The font holds that icon today only because other pages name it. The check has to read a template that a script imports too, as the comment of `readIconNames` asks of the change that adds such a way.

## The rows

They run on the built site. **The existing rows keep their expected values:** CC1 to CC5, those of #1131 and of the well, SH1 and SH3, SR3, Home's rows and those of #1349. Their selectors follow the card's new form.

| Row | Property | Witness: the row fails with |
| --- | --- | --- |
| CE-1 | `RD-285` property 4: a sheet of the page that names each class and each element of the card's root, with `!important`, changes no computed style and no box in it | the copy button written as a child of the card |
| CE-2, with CC1's rows with scripts off | property 6: with scripts off, each card's tab list has its name, its tabs have theirs, and a card with one snippet has no tab list | the name given to the tabs only on a change after the upgrade; an `mx-tabs` that shows without tabs |
| CE-3 | property 4, for the search: the index of Home and of Get started has each tab's label, each snippet and the label _Preview_ of each card | the label _Preview_ in the card's template |
| CE-4 | property 4: the focus that the keyboard gave the copy button before the page's scripts ran is on it after the upgrade, on both pages | a root made without `useShadowDOM` |
| CE-5 | property 4: the tab bar of Get started's first card, scrolled at 360px before the page's scripts run, is where it was after the upgrade | `mx-tabs` defined before the card |
| CE-6, beside PL-3 and PL-4 | `RD-143` properties 3 and 4, on `/material-x/get-started/` too, with the boxes of the hosts in the card's root | a copy button that the card moves after its upgrade |
| CE-7, in FN6 | `RD-183` property 3: an icon that only an imported template names fails the build, which names it | the check as it is on `main` |

**CE-4 and CE-5 hold the page's scripts on the server,** with `hold` of `serveSite`. The state `held` releases the definitions in an order of its own, which isn't the page's.

**CE-5 fails in WebKit on `main`** and passes with the unit.

**Two readings that aren't rows,** in the unit's report:

- **The look:** both pages on `main` and with the unit, at 360, 700 and 1280px, light and dark, and the cards with each tab chosen and with the focus on a snippet. The pictures are equal. The owner looks at the same pages before the merge.
- **The cost:** the HTML and the scripts of the two pages, before and after. In the probe's page of six cards the HTML grew from 346,840 to 374,402 bytes, and from 12,110 to 12,275 in Brotli.

## The order of work

1. Merge `main`, once it has #1349.
2. The rows that pass on `main`'s card: CE-2, CE-3, CE-4, and CE-5 in Chromium and Firefox.
3. The element, `CodeCard.astro`, the two entries, the page's sheets, the check of the icons and `readBoxes`. `@ydinjs/core` goes into the site's dependencies.
4. The other rows, the witnesses and the two readings.
5. A report beside this plan, `RD-285`'s status for properties 4 to 6, and the pull request, which closes #1391.

**Size:** medium.

## Not read

- The card in the site's own pages: the probe's page has the six cards alone, with its own element.
- A screen reader, and Safari itself.
- Why WebKit loses the position of today's tab bar.

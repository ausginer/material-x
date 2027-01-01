# One swatch is an Astro component

**Status: planned 2027-01-01 by the architect, on the owner's decision of that day, for #1265 and #1279, on `repo/site-own-elements-1`.** **Implemented** by #1342, as the [report](swatch-report.md) says. The decision is [`repo:RD-285`](../decisions/RD-285.md), and this plan is for its properties 1 to 3 and 7. It replaces the [plan of `site-seeds`](site-own-elements-plan.md). No question is open for the owner.

## What the unit delivers

- **`Swatch.astro`,** with its styles in a file beside it, in both places of the picker. A visitor sees and hears no change.
- **No trace of `site-seeds`.** The branch has an implementation of it since `4c298a8fb`, which never reached `main`.
- **The row of #1279,** which the branch has since `5f87811cd`.

**The unit is #1342, repurposed.** The branch has the row of #1279, the merge of `main` and the readings that the decision cites. Its acceptance was for `site-seeds`, so a new feature proof follows.

## The approach

**First, the site's sources go back to `main`'s,** and the swatch is taken out of those. `main`'s code already has what the decision asks outside the swatch:

| Part | Where it is on `main`, and stays |
| --- | --- |
| The group, its role and its name | `ThemeControls.astro`, with the class `seeds` |
| The chosen seed, the texts and the recoloring | `controls.ts`, `home-entry.ts` and `palette.ts` |
| The note of an arrow key, for WebKit's focus ring | `controls.ts`, as the class `keyed` on the group |
| The stored seed in Home's first frame | `show-page-selection.ts` |

**Then `ThemeControls.astro` writes each swatch through `Swatch.astro`,** and `controls.styles.css` gives the swatch's rules to the swatch's own sheet. The rules of the group, the variants, the switch and the texts stay there.

**Why this one:** no script changes, and every selector and expected value of `main`'s rows stays. So `main`'s rows, unchanged, prove that the picker is as it was.

## What the implementer has to settle

- **How the seed's color and source for the texts reach `controls.ts`.** They are `data-` attributes of the radios on `main`. They may stay there, as attributes that the page gives the native radio. The swatch gives them no meaning.
- **Where `autocomplete="off"` is written,** with its comment (`RD-184` property 3): in the swatch or in the list.
- **The order of the two sheets** in Home's page and in the picker's module. No rule may win that loses today.

**One way is closed:** `Swatch.astro` doesn't have or import its styles, as `CodeCard.astro` does. Every page has the popover's template, so pages that draw no swatch, such as `/api/`, would get them too ([reading](checks/held-press.txt)). Home and `picker.ts` import them, as they import `controls.styles.css`. A comment in `Swatch.astro` says so.

## The rows

They run on the built site. **Each row of `main` stays as it is, its selectors too:** PK1 to PK12, HM9, SM3 to SM5, B-1 to B-7, and those of #807, #1042, #1057, #1261 and #1278. `tests/support/snapshot.ts` is `main`'s again, because no element of the site's own is left.

| Row | Property | Witness: the row fails with |
| --- | --- | --- |
| SW-1, for #1279 | the issue's property 1 | the witness is the issue's |
| SW-2, new, beside PK2 | `RD-285` property 3: a page that isn't Home has no rule of the swatch in its HTML or its style sheets before the first press of the palette icon | `Swatch.astro` importing its sheet |
| SW-3, new, beside PK12's row on an early press | `RD-285` property 3: a press on a swatch of the bar that begins before the scripts run and ends after the elements are defined picks that seed, in the bar, its text and the page's colors | the bar's radios replaced by copies when the scripts run, with the chosen one carried over |

**SW-3 passes today** in Chromium, Firefox and WebKit ([reading](checks/held-press.txt), [probe](probes/held-press.ts)). PK12's row on an early press doesn't see its mutation, because the press is over by then.

**Of the three ideas that the stopped repair left,** SW-3 is the first. The other two aren't rows of this unit:

- **A stored seed on Home built without the snapshot.** It had a witness only while the radio could be in a root that such a page doesn't have. The radio is in the page now, so the row would cost a second build of the site and prove what PK12 proves.
- **A rule of the page that changes nothing in an element's root.** It is a row of the code card.

**Two readings that aren't rows,** in the unit's report:

- **The look:** the pictures of [`probes/look.ts`](probes/look.ts), of `main` and of the unit. They are equal, byte for byte, in Chromium, and the feature proof repeats them in the three engines.
- **The HTML:** [`probes/html.ts`](probes/html.ts), of `main` with this branch's `project-page.astro` and of the unit. Only the hashes of file names differ. The report names any other difference.

## The order of work

1. Merge `main`.
2. Take `main`'s form of each file that `site-seeds` changed, and delete its two files. These are the sources in `packages/site/src`, `tests/support/snapshot.ts`, the selectors in the rows, and `@ydinjs/core` in `package.json` and the lockfile. What stays of the branch's changes in `packages/site` is `project-page.astro` and the row of #1279, whose selector names the group by `main`'s class.
3. SW-2 and SW-3, on that code. Both pass there.
4. `Swatch.astro` and its sheet.
5. The two readings, a report beside this plan, `RD-285`'s status for properties 1 to 3 and 7, and the title and the description of #1342.

**#1349** adds rules to `controls.styles.css`, one of them for the class `seeds`. The class stays, so whichever of the two merges second has nothing to rename.

**Size:** small to medium.

## What the code card's plan waits for

**Dated 2027-01-01:** the [plan of the code card](../code-card-element-1/code-card-element-plan.md) answers these questions.

**The merge of #1342,** which brings `RD-285` to `main`. The plan needs no answer of the owner. It has its own branch, its own issue and its own pull request.

`RD-285` properties 4 to 6 settle what the card is, that the code is its children, and that the preview's controls are the page's. These questions need a probe, and the plan answers them:

1. **How the tabs and the panels are divided.** The number of the snippets is the page's, and a template has a fixed number of parts. Either the card makes a tab and a panel for each snippet that it is given, or the page writes them and the card only connects them.
2. **How the card finds the text to copy,** exactly as the snippet was written, without knowing what highlights it.
3. **How the labels get in,** so that the tabs are named before the scripts run and the search reads each label once.
4. **What the search and the browser's find see** when the snippets are slotted into the panels of `mx-tabs` in the card's root, in a panel that is hidden too.
5. **The first frame:** the card with its serialized root, and with scripts off, shows the first snippet and only that (`RD-173` property 4), and nothing moves at the upgrade.
6. **How the site's build reads a template's file and a sheet for a root.** material-x's build has its own plugins for that, and the site's has none.
7. **Whose the code block's look is.** The highlighted code is the page's, and the card's frame is the card's.
8. **The tests' harness** that holds the definitions back, `tests/support/snapshot.ts`. It needed an exception for `site-seeds`, because a script of the page used the element right after its import. The card needs one only if a script of the page does that.

Its rows include that a rule of the page that names the card's parts changes nothing in its root.

## Not read

A build with `Swatch.astro` in it, a screen reader, and Safari itself.

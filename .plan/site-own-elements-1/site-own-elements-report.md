# The group of seeds is the site's own element: what was built and read

**Status: history.** The owner didn't accept `site-seeds`, and it doesn't reach `main`. The [plan of the swatch](swatch-plan.md) replaces it, and that unit has a report of its own.

The implementation of the [plan](site-own-elements-plan.md) and [`repo:RD-285`](../decisions/RD-285.md), for #1265 and #1279, on `repo/site-own-elements-1` with `main` at `e12dc14bc`, which has #1302 and #1314.

## What was built

- **`site-seeds`,** in `packages/site/src/picker/site-seeds.ts`, in the popover and in Home's bar. It extends core's `ControlledElement` and has no shadow root. `ThemeControls.astro` writes its content as before.
- **The row of #1279,** on the page of each project. That page had the four shapes for its own parts. It now writes each outline into the part, and has none of the library's rules.
- **The stale address** in the report of `ydinjs-colors` is `/projects/drag/`.

## What the plan left open

- **The popover's closing: the element doesn't need to know of it.** `palette.ts` gives the group the focus each time the popover opens, and the element's `focus()` removes the note of an earlier arrow key before it focuses the radio. A key that comes after that focus and before the opening's `toggle` is noted anew, so it keeps its ring. The note is the custom state `keyed`, in place of a class.
- **The texts under the controls:** `controls.ts` reads the element's `color` and `source`. The element reads them from the chosen radio's `data-` attributes, which stay as they were.
- **The group's styles stay in `controls.styles.css`.** `picker.ts` brings that file to the popover and Home imports it, so both places have them with no new import.
- **#1314's rule for the bar's lines** came to `main` while this unit was open, and named the class `seeds`. It and its row name the element now. With the class, #1278's row on the count of the lines fails.
- **The element writes no attribute,** and the snapshot accepts every page.

## The two readings

- **The look** ([output](checks/look.txt), [probe](probes/look.ts)): 28 pictures, in both schemes: the bar at 360, 700 and 1280px, and the open popover on Home and on the four projects' pages, at rest and after an arrow key. All are equal, byte for byte, in Chromium. Chromium sometimes draws one line of text with other edges, in the build before the unit too: 35 pixels, in one of 14 openings. So the probe takes each picture three times and compares the form that a build draws most.
- **The HTML** ([output](checks/html.txt), [probe](probes/html.ts)): in every page the group's tag differs, with the class `seeds` that it no longer has. Otherwise only the hashes in file names differ: the chrome's script on every page, and on Home also its own script and its style sheet, whose selectors name the element.

## The rows

They pass in Chromium, Firefox and WebKit ([counts](checks/rows.txt)). Each mutation fails the row of its property ([output](checks/mutations.txt)):

| Row | Mutation | What fails |
| --- | --- | --- |
| SE-1 | each project's shape taken out of what the picker loads | that project's row alone, before the element and with it |
| SE-2 | the element defined by the chrome's entry | PK2 |
| SE-3 | content built anew at the upgrade | PK12's early press, and five more |
| SE-4 | one name for the radios of both groups | three rows of PK12 |
| #1278's | the bar's rule with the class `seeds` | the row on the count of the lines |
| SE-5 | no note; the note kept at a reopening; removed after the focus; kept at a press | one or two rows of PK10 each. The missing ring after an arrow key shows in WebKit alone |

**One file of the tests' support changed beside the selectors.** The snapshot's rows hold every element's definition while the page's scripts run. Home's entry then read the value of a group that wasn't upgraded, took it for a pick and loaded the picker, and PL-6 failed. On a real page the import that defines the element runs before that code. So `tests/support/snapshot.ts` no longer holds the definitions of the site's own elements. PL-6's expectation is as it was, and the row still fails when a script writes a state on `site-seeds`.

## For the architect: `apply-stored-theme.ts`

Nothing of it changed. Its comment, and `repo:RD-170`, give the shared origin `ausginer.github.io` as the reason for checking the stored entry. The site is at `ydinjs.ausginer.com` now, so no other site can write its storage.

- **The check of the version stays needed:** a returning visitor can have an entry of an earlier build.
- **The checks of the projects' names, the roles' names and each color can go in principle.** The version is a hash of the roles and of every project's schemes, so an entry of this version that the site wrote has them all. Two things need a decision first. The version doesn't cover the entry's own form, so a build that changes the form alone would have to change the version too. And `RD-170`, `RD-277` and the rows PK8 and B-5 ask for these checks.

## Not checked

- The look in Firefox and WebKit, which the feature proof reads.
- A screen reader, and Safari itself.
- The site's whole suite after `main`'s merge. CI runs it.

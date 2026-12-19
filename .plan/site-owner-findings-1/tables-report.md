# Unit 2, tables: #851

**Implemented on 2026-12-19 by the implementer, on `repo/site-tables-1`,** from `origin/main` at `ac951dbd1`, on the coordinator's tasks: first `#851 r0` with decisions at `ac951dbd1`, which stopped on a contradiction, then `#851 r1` with decisions at `a8df1c0ad`, after the architect's ruling in the [plan](site-owner-findings-plan.md)'s _Unit 2's ruling_. The plan sets the unit's boundary. No decision states #851's properties.

## What changed

- **Breaks.** `cutAtBreaks` in `packages/site/src/components/breaks.ts` cuts a cell's text after each dot of a token's name, a run that starts with `md.`, and after each slash of an import line. A dot between letters and a slash aren't places where a browser breaks a line, so `BreakableCode.astro` writes a `<wbr>` at each cut. A `<wbr>` is no character, so neither the copied text nor a screen reader's text changes.
- **The cells** of the header's table and of the token tables no longer have `white-space: nowrap`, so a line also breaks at a space and after a hyphen, as the browser breaks it. The element's tag breaks after its hyphens. The size's cell keeps `white-space: nowrap`.
- **The copy button** is in a `<span class="unbroken">` with `white-space: nowrap`, with the text after the name's last dot or hyphen. Outside such a span, Chromium put the button alone on the next line, also with `white-space: nowrap` on the cell ([probe](probes/wrap-break.ts.txt)).
- **A space at a break.** After `font-names:`, Chromium draws the space with no width at the start of the next line, and the next letter at the line's start, so no line is indented. The probe and the row read lines from the letters that have a width.

## Rows

In `packages/site/tests/rows/components.node.test.ts`, `#851`'s describe opens Buttons, Lists and Progress indicators at 600px, 840px and 1280px, with each page read once at each width. Four rows at each width read:

- **Property 1:** each table's area doesn't scroll, and each table is no wider than its area. Under 600px, CC12 already reads that no component page is wider than its window, at 360px, 412px and 599px.
- **Property 2:** each line of each cell's `<code>` starts after a space, a hyphen, a dot of a token's name or a slash of an import line, and some cells break at each width.
- **Property 3:** a selection of each `<code>` copies the button's full name for a token's name, an `import '…';` line with no space in the path for an import, and the text with no space after a name's dot for another cell. A press on the copy button of the first name that breaks on Buttons copies its full name.
- **Property 4:** each copy button's middle is within the line of the name's last letter, after that letter, and some names break at each width.

**Discrimination** in Chromium ([transcript](checks/tables-r1.txt)):

| Mutation | Fails |
| --- | --- |
| `components.styles.css` as at `16b3ec282` | property 1, at 600px, 840px and 1280px |
| `overflow-wrap: anywhere` on the cells | property 2, at 600px and 840px. At 1280px no cell needs a break that the rule allows |
| A space in place of each `<wbr>` | property 3, at the three widths |
| The elements' tags kept on one line | property 1, at 600px and 840px, on Progress indicators |

## The probe

[`tables-built.ts.txt`](probes/tables-built.ts.txt) reads the 27 component pages and their 57 tables at seven widths. Its check of breaks is now r1's property 2, which also allows a break after a hyphen. In Chromium, of this branch's build ([transcript](checks/tables-r1.txt)):

- From 600px to 1920px no table scrolls, no line breaks at another place, no copied text has an added character, and each copy button is on the line of its name's last part.
- At 412px 20 tables scroll inside their area, by at most 36px, and at 360px 51, by at most 88px. No page is wider than its window.

## The stop on r0

At revision 0, property 2 let a token's name break only after a dot, and other text only at its spaces. With a hyphenated part kept on one line, 32 tables scrolled at 600px, 39 at 840px and 13 at 1024px ([transcript](checks/tables-built.txt)): at 600px a table's area is 408px to 456px wide, and `md.comp.list`'s widest parts need 741px. The architect ruled for option 1, breaks after a hyphen too, which revision 1 states.

## Verification

- The site's whole suite in Chromium: 18 files, 657 of 657 rows.
- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on the changed `.ts` and `.css` files. ESLint ignores the `.css` and `.astro` files. `just lint` reported two `prefer-destructuring` errors in the new row, which have no autofix, and the row now destructures. `just typecheck` in `packages/site`: 0 errors.

## Not read

- Firefox and WebKit, which CI runs. The architect's [reading](checks/tables-tags.txt) of the branch at `c26394526` with its `tags` mode, the same breaks as this build, had no table that scrolls from 600px in the three engines.
- A screen reader's text.

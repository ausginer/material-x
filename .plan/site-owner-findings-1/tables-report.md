# Unit 2, tables: #851, stopped on a contradiction between properties 1 and 2

**Implemented in part on 2026-12-19 by the implementer, on `repo/site-tables-1`,** from `origin/main` at `ac951dbd1`, on the coordinator's task: `#851 r0`, with decisions at `ac951dbd1`. The [plan](site-owner-findings-plan.md) sets the unit's boundary. The work stops before the witness, because #851's properties 1 and 2 can't both hold on the component pages as they are laid out. The architect rules on it.

## What the branch does

- **Breaks.** `cutAtBreaks` in `packages/site/src/components/breaks.ts` cuts a cell's text after each dot of a token's name (a run that starts with `md.`) and, for an import line, after each slash. `BreakableCode.astro` writes `<wbr>` at each cut. The table's cells no longer have `white-space: nowrap`, so other text breaks at its spaces.
- **Hyphens.** A line also breaks after a hyphen in Chromium and in CSS: `word-break: keep-all` doesn't prevent it ([probe](probes/wrap-break.ts.txt)). So a segment that holds a hyphen, such as `on-surface-variant` or `material-x/`, is a `<span class="unbroken">` with `white-space: nowrap`.
- **The copy button** is in the span of the name's last segment. Outside it, Chromium put the button alone on the next line, also with `white-space: nowrap` on the cell.
- **The element's tag** in the header's table keeps `white-space: nowrap`.

## Readings

In Chromium, of the 27 component pages and their 57 tables, with this branch built ([transcript](checks/tables-built.txt), [probe](probes/tables-built.ts.txt)):

| Width  | Tables that scroll, as built | With a break after each hyphen too |
| ------ | ---------------------------- | ---------------------------------- |
| 600px  | 32, by up to 267px           | 4, by up to 89px                   |
| 840px  | 39, by up to 299px           | 5, by up to 121px                  |
| 1024px | 13, by up to 115px           | 0                                  |
| 1280px | 0                            | 0                                  |
| 1920px | 0                            | 0                                  |

- **As built,** no break is at a place that property 2 doesn't allow, no copied text has an added character, and each copy button is on the line of its name's last segment, at every width. No page is wider than its window.
- **Why tables still scroll from 600px.** At 600px a table's area is 408px to 456px wide. A column is never narrower than its widest segment, and those add up to more than the area: `md.comp.list` needs 741px, with `trailing-supporting-text.` in the first two columns and `on-secondary-container` with its swatch in the third. `md.comp.button.filled` needs 572px.
- **The trial of #851's evidence** set `white-space: normal` on the cells with no such spans. A line then also breaks after a hyphen, which its probe didn't read. That is the second column. With it, the tables that still scroll at 600px and 840px are header tables, each held by an element's tag, such as `mx-circular-progress-indicator`, which property 2 lets break at no place.

## The question for the architect

Property 1 asks that no table scrolls from 600px. Property 2 allows a token's name to break only after a dot, an import path only after a slash, and other text only at its spaces. Together they can't hold. The options:

1. **A name and an import path may also break after a hyphen,** and so may an element's tag. Then no table scrolls from 600px, if the header's tables fit once their tags break (not read). Each part between breaks is still a whole word. The copy button stays with the text after the name's last hyphen.
2. **Property 2 stands, and property 1 holds from 1280px.** That is the branch as it is. Under 1280px, a table scrolls inside its own area.
3. **Property 2 stands, and a table's layout changes under some width,** for example each row as a block with the token's name above its value and resolved value. That is a change of the page's design.

## Not done

- The witness of #851 in `components.node.test.ts`, and its mutations. Its readings depend on the ruling.
- The site's suite. Firefox and WebKit.

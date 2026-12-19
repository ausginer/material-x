# #839 (Closes #838 r1): feature proof

**Files read at `a8e91a93e`**, the head of `repo/spec-page-width-1` and of #839, in slot g. The base on `main` is `16b3ec282`.

Written by the reviewer on 2026-12-17, on the coordinator's task.

**Governing record:** [#838](https://github.com/ausginer/material-x/issues/838) revision 1, read with `node .scripts/finding.ts 838 r1`. It names no decision that states a property.

**Verdict: #839 is not accepted at `a8e91a93e`.** One finding, `reviewer-1` (tier A): `/spec/` itself is still wider than a narrow phone's window once a reader opens its notice, in Chromium and WebKit. Everything else holds: the other 79 pages, the titles, the tables, and the witness with each partial repair.

## Scope

- **Read:** the whole diff against `16b3ec282`, the architect's and the implementer's readings with their probes, and the pull request's description.
- **From CI:** `verify` run [50083457273](https://github.com/ausginer/material-x/actions/runs/50083457273) on this head. It passed. `spec-page.node.test.ts` passes with 45 of 45 rows in each of the `chromium`, `firefox` and `webkit` jobs.
- **Ran locally:**
  - that file whole in Chromium, 45 of 45 rows;
  - the finding's partial repairs in the three engines, one engine at a time ([transcript](checks/rows.txt));
  - the 80 pages at 16 widths from 320px to 1600px in the three engines ([transcript](checks/pages.txt), [probe](probes/pages.ts.txt));
  - the 80 pages with every disclosure open, at 320px, 600px and 840px in the three engines ([transcript](checks/range.txt), [probe](probes/details.ts.txt)).
- **Looked at:** 16 screenshots in Chromium, at 320px, 600px, 840px and 1280px, among them `/spec/` at all four.
- **Not read:** a real phone, Safari, the _Markdown_ view, and the rest of the site's suite, which is CI's.
- **No baselines proposal is owed:** the unit changes no visual row.

## Finding

### Tier A, `reviewer-1`: `/spec/` is wider than a 320px window when its notice is open

- **Current behavior.** A reader opens _The copy's notice_ on `/spec/`. Its address `https://creativecommons.org/licenses/by/4.0/` doesn't break. In Chromium and WebKit the page is then wider than the window from 320px to 335px, by 16px to 1px, and it scrolls sideways. From 320px to 359px the address ends past the text column. Firefox breaks the address after a slash and shows no fault.
- **Why it is a problem.** Property 1 of #838 says that no page is wider than the window from 320px up, that an address longer than the line breaks, and that the properties hold for `/spec/` itself. The end of the address is outside the window, as in the fault that the finding describes.
- **Evidence.** The [range](checks/range.txt), read after a click on the summary ([probe](probes/range.ts.txt)), and an [image at 320px](checks/notice-open-320-chromium.png). The fault is older than the unit. The recorded probes don't show it, because they leave the notice closed, and a closed disclosure adds no width to the page. The row doesn't open `/spec/`, and the contract doesn't ask it to.
- **Required property.** Property 1 of #838 on `/spec/` with its notice open, in the three engines.

With every disclosure open, none of the other 79 pages has such a fault at 320px, 600px or 840px.

## The properties

| Property | Reading |
| --- | --- |
| 1. No page is wider than the window, and each word outside a table ends in the column | **Holds on 79 pages**, and on `/spec/` while its notice is closed. It fails there with the notice open: `reviewer-1` |
| 2. Each word of the title is whole, at the size, line height and tracking of its role | **Holds on the 80 pages.** 32px/40px up to 599px, 45px/52px from 600px to 1199px, and 57px/64px with -0.25px of tracking from 1200px |
| 3. No word in a table's cell breaks, and the tables keep their widths | **Holds.** No table has another width than with the styles of `c71a1d9f7`. Each table wider than its area scrolls in that area |

In the reading of the 80 pages the site's own fonts had loaded on each page. Outside the tables, a word without `/`, `_`, `.` or `-` breaks only at a dash.

## The witness

The mutations repeated in the three engines are all that the finding names. Each fails in each engine, and for the property that the finding gives it:

| Partial repair | Rows that fail, of 6, in each engine |
| --- | --- |
| The styles of `c71a1d9f7` | 6 |
| The titles alone | 6, by the text |
| The breaks alone | 6, by the title |
| The title's words broken, at their size | 6, by the title |
| `anywhere` in place of `break-word` | 3, the Buttons page, by the cells |
| `overflow-x: hidden` on `main` | 6, by the text and the title |
| The theme without `headline-large` | 2, at 320px, by the title's size |

No mutation is taken from the implementer's record alone. The counts agree with it.

**A limit of the row:** it reads the title's size, as the contract asks, and not its line height or tracking, which property 2 also names. My reading of the 80 pages covers both at this head.

## The pull request's description

It is true, with one exception: _"Every page of the site's spec section now fits the window from 320px up"_ is false for `/spec/` with its notice open, by `reviewer-1`. The fallback fonts are narrower for the titles and the token names, as it says. The addresses are equally wide in both, within 1%.

## Observations for the architect

Both are on `main` too, and no open issue names them. They don't hold the unit.

- **On `/spec/` from 840px, a gap of more than 300px lies between the title and the introduction.** The _For agents_ card beside them spans both rows, and its height is divided between them.
- **In the _For agents_ card, _"Start from"_ and the link _llms.txt_ have no space between them,** on every page of the section.

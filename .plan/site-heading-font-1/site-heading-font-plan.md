# The site's display text has the letters of the logo

**Planned 2026-12-24 by the architect, on `repo/site-heading-font-1`,** from `main` at `46743f502`, for #1073. The decision is [`repo:RD-139`](../decisions/RD-139.md) property 7, as amended that day. An implementer takes it on this branch.

## What changes

The headings, the large figures and the step numbers are lighter and narrower: Roboto Flex at weight 680, width 112 and optical size 72, with a tracking of −0.02em, as _ydin_ in the logo. The owner chose it from two comparisons, the lower right in each: [Home](screenshots/owner-choice-home.png) and [the link preview](screenshots/owner-choice-preview.png). Built pages with the new file and styles: [Home](screenshots/home-1280.png) and [Get started](screenshots/get-started-1280.png), at 1280px.

## Readings

Read on 2026-12-24 with Playwright's three engines on Linux. The pages are the site's build of 2026-12-23.

- **Google doesn't pin the file.** With the optical size and the width in the request, the Latin file is always 195,612 bytes and has three axes ([files](checks/google-files.txt)).
- **`subset-font` 2.10.0 pins it** ([sizes and characters](checks/pin.txt), [probe](probes/pin.mjs.txt)). It can keep every glyph, so the recipe needs no list of characters. Two runs give the same bytes, and no character is lost.

  | File                          | Today   | Pinned |
  | ----------------------------- | ------- | ------ |
  | Latin, which every page loads | 84,764  | 15,776 |
  | All six                       | 262,840 | 44,988 |

- **The pinned files draw what the variable ones do** ([readings](checks/engines.txt), [probe](probes/engines.ts.txt)): in each engine, a line in each character set at 100px, 57px and 32px is as wide in both, to 0.1px. One reading differs, a line at 100px in Firefox, and the file isn't the cause: a repeat gave 348px for the first line of a new page and 352.28px for the later ones, in either file.
- **Titles take the same number of lines or fewer** ([readings](checks/pages.txt), [probe](probes/pages.ts.txt)), on all 112 pages at 11 widths in Chromium and on seven pages in the other two engines. Home's heading has two lines from 440px, where in Chromium it had three or four up to 700px. At 320px, the page titles that were wider than their column now fit, to 1px.
- **Some letters touch,** such as _r_ and _t_ in _Get started_. That is the tracking and not the file: the variable font does the same.

## Work

1. **The `fonts` recipe writes Roboto Flex pinned** to the instance, in each character set. The request names the instance, so Google's rules already say weight 680 and width 112%, and the recipe pins the axes of the files. It fails when an axis can't be pinned. `subset-font` 2.10.0 is a development dependency of `packages/site` alone, and no build uses it. The other fonts' files stay as Google sends them. Today, Google's text fonts are the committed bytes, so apart from the icon font, which wasn't compared, the recipe's diff should be Roboto Flex's files and rules alone.
2. **The display text has the letters in one definition,** beside `--site-display-font`, so that the four places can't differ: `main h1`, Home's figures, the coverage figures and the step numbers. No rule gives an `<h1>` another tracking. `spec.styles.css` has two that do, for narrower windows.
3. **`NOTICE` says that the recipe changes Roboto Flex's files,** and how.
4. **The loader needs no change.** It takes the weight from `fonts.json`.
5. **The picture of the link preview has the same letters,** the tracking included. #1066 merged first, so this unit makes the change, in `src/preview/integration.ts`, after it merges `main`. The font that the code names has weight 680. Without the change, the picture would only lack the tracking, because the one face answers for weight 1000 too. SD4 reports that. The comment beside the definition of step 2 names the picture as the place that can't read the definition. The report shows the picture that the build draws, and #1084's description no longer says that the picture is left out.

## Rows

FN2, FN7 and FN11 are in `fonts.node.test.ts`, and SD4 is in `descriptions.node.test.ts`. The implementer runs the faults.

| Row | Changes | Fault that it reports |
| --- | --- | --- |
| FN2 | `/` is read at 1000px and `/get-started/` at 700px, where they were read at 440px and 375px. The control of the loaded font expects a line at least 10px narrower than the fallback's | the wait removed, on each of the five pages |
| FN7 | The face is _Roboto Flex 680_, and its line is 1649.6px wide in every engine. The exception for WebKit goes | Google's file, not pinned |
| FN11, new | Each of the four places has _Roboto Flex_ as the first family of its font, weight 680 and a tracking of −0.02em of its font size, at 360px and at 1280px, a page under `/spec/` included | a tracking of `spec.styles.css` left in place; one place at weight 1000; the font's family removed, in each of the four places in turn; the definition with _Roboto_ first |
| SD4, one more reading | In the link preview's picture, the heading's lines in `primary` are 493px wide, to 3px | the picture's heading without the tracking |

- **FN2's widths.** With the new letters and the text fonts late, the text of `/` moves by at most 1px at the old width, in each engine, which is under the row's limit of 8px. That of `/get-started/` does too, in Chromium. The row still fails there without the wait, because it also reads when the first frame is drawn and whether a late font is still used. At the new widths, the text moves 28px and at least 24px in each engine, so the row also fails on the movement, which is what it is for. The other three pages and FN5 keep their widths ([readings](checks/moves.txt), [probe](probes/moves.ts.txt)).
- **FN11's family** is compared with the name itself and not with the definition, so that a wrong definition fails too. The engines write the name with and without quotes. FN7 shows that the name draws the pinned file.
- **SD4's width** is 510px without the tracking ([readings](checks/picture.txt), [probe](probes/picture.ts.txt)). Another heading needs another number. The row doesn't read the weight that the code names, because every weight draws the same picture.
- **FN2's control.** The site's line was wider than Arial's. It is now 17px narrower ([readings](checks/rows.txt), [probe](probes/rows.ts.txt)).
- **FN7.** The file that isn't pinned gives 1643px, 1644.7px and 1686.8px, so the row's limit of 1px reports it in each engine.
- **Home's row of two heading lines,** at 840px and 1280px, stays as it is.
- **#1056 changes FN7 too.** Whichever merges second takes the other's change.

## Costs

- A development dependency, `subset-font`, with `harfbuzzjs` and `wawoff2` as WebAssembly. Its licences are BSD-3-Clause and MIT, and it has no install script.
- Another weight, width or optical size needs a run of the recipe, and not only a change of a style.

## Questions for the owner

None.

## Rulings on the feature proof, 2026-12-25

By the architect, on the coordinator's task, for the two findings of the [feature proof](../reviews/site-heading-font-1/feature-proof-claude.md) at `d836adf3f`. Both are right, with their tiers. No property of `RD-139` changes. The sections above are amended.

| Finding | Ruling | Who repairs it |
| --- | --- | --- |
| `reviewer-1`, B | Accepted. FN11 also reads the font's family | the implementer, before the merge |
| `reviewer-2`, C | Accepted. The reason for FN2's widths is corrected here | the architect, done; the implementer corrects a comment |

- **`reviewer-1`.** Property 7 names the font first, and this plan's row left it out. The row already opens each page and reads each place's style, so the repair costs one more value.
- **`reviewer-2`.** The plan said: _"With the new letters, a late font moves nothing at the two old widths in Chromium, so the row would pass there without the wait."_ The [probe](probes/moves.ts.txt) reads the movement of a page without scripts, and the row reads more than the movement. In the reviewer's run, elements of `/get-started/` also move by 12px. The new widths stay.
- **The comment above FN2's widths is wrong too.** It says that the letters of the display font _alone_ move the two pages. When Roboto Flex alone is late, nothing moves at these widths. The movement needs the text fonts late together ([readings](checks/moves-one-font.txt), [probe](probes/moves-one-font.ts.txt)). The comment says so after the repair.
- **The link preview's picture gets a row,** for the reason of `reviewer-1`: property 7 covers the picture, and this plan accepted that nothing fails when its letters are wrong. The plan of #1066 leaves the look of the words to a reading by hand, and that reading stays.

**Next, for the implementer, in this order:** merge `main`; the picture; FN11, SD4 and the comment, each fault run; the report; `RD-139`'s status sentence of 2026-12-24, which still leaves the picture out; #1084's description. The reviewer then rechecks `reviewer-1`, and reads the picture, which the feature proof didn't cover.

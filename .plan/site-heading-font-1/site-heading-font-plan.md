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
5. **The picture of the link preview has the same letters,** the tracking included. Its code is in #1066, and whichever of #1066 and this unit merges second makes the change. **Nothing fails when it is forgotten:** the one face answers for weight 1000 too, so the picture would only lack the tracking. The pull request that merges second shows the picture that its build draws.

## Rows

In `fonts.node.test.ts`. The implementer runs the faults.

| Row | Changes | Fault that it reports |
| --- | --- | --- |
| FN2 | `/` is read at 1000px and `/get-started/` at 700px, where they were read at 440px and 375px. The control of the loaded font expects a line at least 10px narrower than the fallback's | the wait removed, on each of the five pages |
| FN7 | The face is _Roboto Flex 680_, and its line is 1649.6px wide in every engine. The exception for WebKit goes | Google's file, not pinned |
| FN11, new | Each of the four places has weight 680 and a tracking of −0.02em of its font size, at 360px and at 1280px, a page under `/spec/` included | a tracking of `spec.styles.css` left in place; one place at weight 1000 |

- **FN2's widths.** With the new letters, a late font moves nothing at the two old widths in Chromium, so the row would pass there without the wait. At the new ones it moves 28px and at least 24px in each engine. The other three pages and FN5 keep their widths ([readings](checks/moves.txt), [probe](probes/moves.ts.txt)).
- **FN2's control.** The site's line was wider than Arial's. It is now 17px narrower ([readings](checks/rows.txt), [probe](probes/rows.ts.txt)).
- **FN7.** The file that isn't pinned gives 1643px, 1644.7px and 1686.8px, so the row's limit of 1px reports it in each engine.
- **Home's row of two heading lines,** at 840px and 1280px, stays as it is.
- **#1056 changes FN7 too.** Whichever merges second takes the other's change.

## Costs

- A development dependency, `subset-font`, with `harfbuzzjs` and `wawoff2` as WebAssembly. Its licences are BSD-3-Clause and MIT, and it has no install script.
- Another weight, width or optical size needs a run of the recipe, and not only a change of a style.

## Questions for the owner

None.

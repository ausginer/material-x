# #896, recheck of the feature proof after the architect's rulings (#895 r1)

**Files read at `443f90762`**, the head of `repo/site-wait-paint-1` and of #896, in slot c. Written by the reviewer on 2026-12-20, on the coordinator's task. It follows the [feature proof](feature-proof-claude.md) at `7f9677b8f`.

**Governing records:** #895 r1, read with `node .scripts/finding.ts 895 r1`. Amendment 1 makes the committed row the witness of property 1 and adds property 2. The architect's [rulings](../../site-wait-paint-1/site-wait-paint-rulings.md) and the implementer's [readings](../../site-wait-paint-1/checks/pointer.txt).

**Scope: the two items that the rulings owe,** and nothing else. They are property 2's row (`reviewer-3`) and the comments (`reviewer-4`). The architect closed `reviewer-1` by amending #895, and `reviewer-2` with no finding. The recheck doesn't read those again.

**Verdict: both items hold, and no finding remains at `443f90762`.** `verify` passed on the head.

## Property 2's row: `reviewer-3`, closed

- **The row.** _"should leave the centre of the window to the page's own elements once the wait on / has ended"_ in `fonts.node.test.ts`. It opens Home at 1280×900, waits until `__isWaiting()` is false, and reads `document.elementFromPoint` at the window's centre. It requires that the element's `class` attribute doesn't contain `page-loader`. This is the witness that #895 r1 names.
- **At the head, unmutated:**
  - Chromium, locally: the whole file passes, 42 of 42.
  - CI's `firefox` job: `fonts.node.test.ts` passes, 42 tests.
  - CI's `webkit` job: `fonts.node.test.ts` passes, 42 tests with 1 skipped. The skipped row is #860's, as its `skipIf` says.
- **M2, `visibility: hidden` removed from `svg.page-loader`,** fresh build in each engine, one engine at a time:
  - The row fails in Chromium, Firefox and WebKit, each with _"expected 'svg.page-loader' not to match /\bpage-loader\b/u"_.
  - Property 1's row passes in each.
  - This repeats the implementer's reading in [pointer.txt](../../site-wait-paint-1/checks/pointer.txt).
- **Reading the class attribute.** The row reads the attribute and not `className`, which for an SVG element is an `SVGAnimatedString`. pointer.txt records that a draft which read `className` passed the mutation.
- **Evidence.** [recheck.txt](checks/recheck.txt).

## The comments: `reviewer-4`, closed

- **`chrome.styles.css`.**
  - _Observed:_ without the SVG, WebKit drew nothing of a page with scripts disabled while its fonts loaded. It also drew nothing of a page that it read during a wait which ended before its first frame, until all the page's HTML had arrived. With the hidden SVG it drew the page as it arrived, and with a 24px SVG it didn't.
  - _Inferred:_ the counting of content, introduced with _"The inference is that"_.
  - _Pointer:_ _"Hidden, the SVG takes no pointer event"_ is now read by property 2's row.
- **`Page.astro`.**
  - _Observed:_ a page read during the wait drew no frame until it had the SVG to draw, and a 24px SVG didn't do it.
  - _Inferred:_ the reason about text, given as one that _"fits those readings, and nobody read it in WebKit"_.
- Both match the ruling's split between what was observed and what was inferred, and #895's _Not read_. The first sentence of the `Page.astro` comment is from #857 and didn't change, so the recheck didn't read it.

## Engines and CI

- **Chromium, locally:** `fonts.node.test.ts` at the head, and M2.
- **Firefox and WebKit, locally:** M2 only.
- **From CI:** `verify`, [run 50664964991](https://github.com/ausginer/material-x/actions/runs/50664964991) (pull_request) on `443f9076267aa6021fcd0ab2a7a0eac0bc8f3fd9`, passed.
  - `webkit`, job 156336205956: 277 files passed and 4 skipped.
  - `firefox`, job 156336206057: 278 files passed and 3 skipped.
  - `chromium` passed.
- **Load.** Other sessions' work shared the machine, with a load average of 4.3 to 11.3. [recheck.txt](checks/recheck.txt) gives it for each run.

## Mutations

| Id | Mutation | Property | Result |
| --- | --- | --- | --- |
| M2 | `visibility: hidden` removed from `svg.page-loader` | #895 2 | caught in Chromium, Firefox and WebKit |

**Read from the implementer's record:** M2 in the three engines, which I repeated above. No other mutation is recorded for the remediation.

## Baselines

No baselines proposal exists. The remediation adds a row and changes comments, and nothing that a visual row draws. So I launched no `baselines` pass.

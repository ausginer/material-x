# #894 (Closes #854, #855), the logo and the first frame: feature proof

**Files read at `d9e599492`**, the head of `repo/site-logo-frame-1` and of #894, in slot f. Written by the reviewer on 2026-12-20, on the coordinator's task.

**Governing records:** [#854](https://github.com/ausginer/material-x/issues/854) r0 and [#855](https://github.com/ausginer/material-x/issues/855) r1, read with `node .scripts/finding.ts`, with decisions at `340be3173`: [`RD-192`](../../decisions/RD-192.md) and [`RD-193`](../../decisions/RD-193.md). Between `340be3173` and the head, each decision changes only its status sentence. The [plan](../../site-owner-findings-1/site-owner-findings-plan.md)'s unit 5 and _Unit 5's ruling_. The implementer's [report](../../site-owner-findings-1/logo-frame-report.md) and its [transcript](../../site-owner-findings-1/checks/logo-frame-mutations.txt). The owner's `logo.min.svg` and `brandbook.html` in the main checkout's `.coordinator/`, read and not copied.

**Verdict: not accepted at `d9e599492`.**

- **`reviewer-1`, tier A:** #855 property 1 fails in Chromium. Chromium draws a page whose HTML pauses anywhere inside `<main>` before `<main>` has been parsed, with the bar and the rail over an empty page. WebKit waits.
- **`reviewer-2`, tier B, for the architect:** #855's witness, as the body defines it, can't see `reviewer-1`.
- **`reviewer-3`, tier B, for the architect:** `verify` fails on the head. In WebKit, a row of PK12 requires a frame drawn while `<main>` arrives, and #855 property 1 forbids that frame.
- **`reviewer-4`, tier C:** the pull request's description is from before the ruling.
- `RD-192`, `RD-193` and _Unit 5's ruling_ hold in the engines that can show them. Each mutation of their mechanisms fails its rows in the three engines, or in the engines that run the row.

## Scope

- **Read:** the diff `340be3173..d9e599492`: `Page.astro`, `logo.ts`, `icon.svg.ts`, `chrome.styles.css` and `serve.ts` in `packages/site`, the rows `logo.node.test.ts` and `page-change.node.test.ts`, and the ruling's change to `back-forward-cache.node.test.ts`. Also the report, its transcript, the plan's readings R5 and R6, PK12's row in `picker.node.test.ts`, and the pull request's description.
- **The affected files** are the three row files above, and the site's rows, because each page uses `Page.astro` and `chrome.styles.css`.
- **From CI:** `verify` run [50642276513](https://github.com/ausginer/material-x/actions/runs/50642276513) on `d9e599492` **failed**. Its `chromium` and `firefox` jobs passed, and its `webkit` job failed on one row, PK12's (`reviewer-3`). In the `firefox` and `webkit` jobs, `logo.node.test.ts` and `page-change.node.test.ts` pass, and `back-forward-cache.node.test.ts` is skipped, as it runs in Chromium only ([readings](checks/logo-frame-probes.txt)).
- **Ran locally** ([transcript](checks/logo-frame-mutations.txt), [code](probes/logo-frame-mutations.js.txt)), one engine at a time:
  - **Chromium, unmutated:** the site's whole suite, 733 of 733 rows.
  - **Fourteen mutations,** each on a fresh build: the implementer's M1 to M7, and seven of my own, M7b to M13. The rows that each one names, in the engines that run them.
  - **PK12's file in WebKit,** unmutated and with M3, to reproduce CI's failure.
  - **One probe of my own,** [`logo-frame-expect.ts.txt`](probes/logo-frame-expect.ts.txt), in Chromium and WebKit, the engines that support the link ([readings](checks/logo-frame-probes.txt), [screenshot](checks/logo-frame-main-start-chromium.png)).
- **The machine was shared** with another slot's `vitest` run during the Chromium suite. No row of this unit timed out, and each failure of a mutation is an assertion of the row's reading.
- **Baselines:** no proposal is owed. The site has no baselines, the pull request has no `record-baselines` label, and the unit changes no file of `material-x`. Nothing was inspected.
- **Not covered:** the icon in a real browser's tab strip, Safari included; a real slow network; a step forward; and a restore from a real back/forward cache, which Playwright turns off in Chromium and doesn't have in Firefox and WebKit.

## What had to hold

| What | Reading |
| --- | --- |
| `RD-192` 1: the mark 32px high, then the name as at 28px, 8px apart | **Holds.** LG2 in the three engines in CI and locally. The mark's five squares and its dot are the owner's `logo.min.svg`, value for value, and the name's two paths are `name-outlines.json`'s. M9 (a gap of 12px) and M12 (46px and 40px) fail LG2 in the three engines. |
| `RD-192` 2 and 3: the circle `primary`, the lines and _ydin_ `on-surface`, _js_ `on-surface-variant`, following the scheme and the seed | **Holds.** LG1 reads them in both schemes and after a pick of Violet. M1 fails LG1's three rows that can show it in the three engines. |
| `RD-192` 4: the name from outlines, with no font | **Holds.** LG2's row with every font refused. M2 fails LG1 and LG2 in the three engines. |
| `RD-192` 5: one link to Home named _ydinjs_ | **Holds.** M8 (no `aria-label`) fails LG2's row in the three engines: no link has that name. |
| `RD-192` 6: the icon, light, and dark where the browser's scheme is dark, in the default theme's colours | **Holds.** LG4 loads `icon.svg` in both schemes. The plate's colours are `material-theme.json`'s light `surfaceContainerLowest`, `#FFFFFF`, and dark `surfaceContainerLow`, `#1A1C16`, and the brand book's plate is 160px with corners of 44px, as 100 units with 27.5. M6 fails the dark row in the three engines. |
| `RD-192` 7: at 360px, one row and no sideways scroll | **Holds.** LG3 in the three engines. M13 (the logo at least 240px wide) fails LG3 in the three engines. M12 doesn't: at 46px and 40px the logo still fits. |
| #855 1: in an engine that supports the link, nothing of the new page is drawn until its whole `<main>` has been parsed | **Holds in WebKit, fails in Chromium** (`reviewer-1`). PC1 passes in both, and M3 fails PC1 in both. Firefox skips PC1, as #855 says. |
| `RD-193` 1 to 3: a cross-fade of the whole page as one image, at most 250ms, on a press and a step back | **Holds** in Chromium and WebKit: PC2. M4 (no fade) and M11 (`<main>` with its own `view-transition-name`) fail PC2's two rows in both. Firefox has no cross-document view transitions and skips them. |
| `RD-193` 4: none under reduced motion | **Holds** in the three engines: PC2's last row. M5 fails it in Chromium and WebKit. Firefox can't show M5. |
| `RD-193` 6: no script | **Holds:** PC2's row with every `.js` request failing, in Chromium and WebKit. The fade is `@view-transition` in `chrome.styles.css`, and no script names it. |
| _Unit 5's ruling_: the four rows leave out the restored page's icon request, and no other request | **Holds.** `readPageRequests` removes only the URLs equal to the restored page's `link[rel="icon"]` `href`, which it reads from that page. The rows' comments and the file's header say so, and the other four rows don't change. M7b (the implementer's M7) fails the four rows in Chromium, each with the picker's chunk as its one request. M7, a `loadPicker()` on a restore, fails the two rows with storage, with 2 and 6 requests. The two rows without storage pass with M7, because their page already loaded the picker before the step away, so the import requests nothing. |

**Repeated in the three engines:** M1, M2, M6, M8, M9, M12 and M13, because each one removes the mechanism of a property of `RD-192` and the rows read layout, the accessibility tree and computed colours. M3 to M5 in the three engines, which Firefox can't show, and M11 in Chromium and WebKit, because the view transition and `rel="expect"` are features that the engines implement differently. **Chromium only:** M7 and M7b, because `back-forward-cache.node.test.ts` runs in Chromium only. M10, the logo without `inline-size: fit-content`, fails only LG2's row with the fonts refused, in the three engines, by 2.4px. That row compares the logo's box with and without fonts, and without `fit-content` the link spans the bar's free width, 727px at 1280px. No decision states the link's width, so this isn't a finding.

**Read from the implementer's record:** M1 to M7 in the three engines, or in Chromium for M7, at a commit before the head's change to the mark's insets. My runs at the head agree, row for row. Two readings differ, and neither changes a result: M2's name is 86.1px wide here and 81px to 83px there, because the text is set differently, and M3's paints are 16ms to 44ms here and 22ms to 44ms there.

## Findings

### `reviewer-1`: in Chromium, a page whose HTML pauses inside `<main>` is drawn before `<main>` has been parsed

**Tier A.**

- **Current behaviour.** `Page.astro` puts `<link rel="expect" href="#site-main" blocking="render">` in the head and `id="site-main"` on `<main>`. The [probe](probes/logo-frame-expect.ts.txt) holds the rest of the HTML for 700ms at four places, and reads the first contentful paint of `/spec/`, `/roadmap/` and `/components/` ([readings](checks/logo-frame-probes.txt)):

  | The pause | Chromium | WebKit |
  | --- | --- | --- |
  | just after `<main …>`'s start tag | 44, 44, 40ms | 728, 714, 788ms |
  | at the middle of `<main>`'s content | 40, 56, 60ms | 710, 707, 771ms |
  | just before `</main>` | 60, 44, 120ms; 52, 52, 76ms | 708, 706, 707ms; 703, 703, 704ms |
  | just after `</main>` | 56, 44, 76ms; 52, 44, 84ms | 54, 40, 157ms; 51, 31, 131ms |

  So Chromium lifts the block once `<main>`'s start tag has been parsed, and WebKit lifts it once `</main>` has been parsed. The [screenshot](checks/logo-frame-main-start-chromium.png) is `/spec/` in Chromium 400ms after the response began, with the pause after `<main>`'s start tag: the top bar and the rail over an empty page.

- **The requirement.** #855 property 1: _"an engine that supports `<link rel="expect" blocking="render">` draws nothing of the new page until its whole `<main>` has been parsed."_ Chromium supports the link, and draws the page before its `<main>` has been parsed.
- **Why it is a problem.** In Chromium, the engine where #855 observed the flash, the first frame can still be the bar over an empty page, or over part of it, whenever the HTML pauses inside `<main>`. `<main>` holds most of each page's HTML. A cross-fade of `RD-193` then ends on that frame, which is what `RD-193`'s _Why_ says #855's property prevents. PC1 passes, because its pause is before `<main>` (`reviewer-2`).
- **The plan.** Reading R5's trial named _"the end of the page"_ with the link, and the implementation names `<main>`'s start tag.
- **Required property:** #855 property 1, in Chromium and WebKit, with the HTML paused anywhere before `</main>`.

### `reviewer-2`: #855's witness can't tell a block that ends at `<main>`'s start tag from one that ends at `</main>`

**Tier B, for the architect.** #855's body defines the witness: _"a row that serves a page whose HTML pauses after the top bar, and reads the time of the first contentful paint. The paint is after the pause."_ PC1 is that row, and it passes with `reviewer-1`'s fault, because nothing of `<main>` arrives before its pause. So the instrument doesn't discriminate the property that it witnesses. The witness is the body's text, so this is the architect's change to make. My probe's pauses inside `<main>` show the fault in Chromium (`reviewer-1`).

### `reviewer-3`: `verify` fails on the head, because a row of PK12 needs a frame that #855 property 1 forbids

**Tier B, for the architect.** It blocks the gate.

- **Current behaviour.** In `verify` run 50642276513, the `webkit` job fails one row: `picker.node.test.ts` › _PK12: Home's bar_ › _should show them in each frame that draws a control, with no transition, while the page arrives in parts_, at line 1278, `expected 0 to be greater than 0`. Locally in WebKit the file reads 57 of 58 with the same failure. With M3, the link removed, the row passes in WebKit ([transcript](checks/logo-frame-mutations.txt), at the end).
- **Why.** The row sends Home in parts inside its recolour section, which is inside `<main>`, with 40ms between them. It first requires that _"the engine drew frames while it had only a part of the controls"_ (`window.__undisplayed > 0`), and then reads those frames. With #855 property 1, WebKit draws no frame until `</main>`, so the row's first assertion can't hold. The row passes in Chromium only because of `reviewer-1`. With `reviewer-1` repaired, it would fail in Chromium too.
- **Why it needs a ruling.** The row is a witness of the site's Home unit (`.plan/site-home-1/site-home-report.md`, _The row: PK12 has a row more…_). Its precondition and #855 property 1 can't both hold in an engine that supports the link. How it is resolved is a call about another unit's witness, as _Unit 5's ruling_ was for #807's rows. The implementer's report reads Chromium only, so it doesn't mention it.
- **Required property:** `verify` passes on the head, with #855 property 1 and the witness of PK12's property each holding in the engines that can show them.

### `reviewer-4`: the pull request's description is from before the ruling

**Tier C.** #894's description still says that four rows of #807 fail, that the way to solve it is _"Open for the architect"_, and that `verify` fails on those rows until the ruling. It also names six mutations. At the head, _Unit 5's ruling_ has chosen option (a), the four rows pass, and the report has seven mutations. The description is the first thing that a reader of the pull request sees.

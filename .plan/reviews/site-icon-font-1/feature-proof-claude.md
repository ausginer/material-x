# Feature proof of the icon font with every roadmap entry's icon (#1061, #1133)

**Status: no finding. The three required properties hold in Chromium. The verdict for Firefox and WebKit waits for `verify`'s run 51849676076, which had not ended.**

- **Read at** `cfa9da99e`, on `repo/site-icon-font-1`, 2026-12-25.
- **Against** #1061 r1, with `repo:RD-183` and `repo:RD-236` at `70e3b9bab`. Both files are the same at the head.
- **Evidence:** the [readings](checks/readings.txt) and the [probes](probes/). The implementer's [readings](../../site-icon-font-1/checks/readings.txt) were read as a claim, and each one that I repeated gives the same result.

## The required properties

1. **A reading that the recipe accepts doesn't fail the build: holds.**
   - The site builds with #659 reopened and _In progress_, and with #521 reopened and _Not urgent_. Both builds exit with 1 without the repair.
   - It also builds with every entry in _Now_, in _Next_, in _Later_ or closed as not planned, and with the six entries that closed first as the last ones shipped. With every entry in _Now_, it also builds with the snapshot on, as the `docs` job does. Without the repair, that reading fails and names three icons.
   - In the source, the only icon that a page takes from the reading is an entry's own, and the check now reads all of those from `roadmap.json`.
2. **The font holds the icon of every entry, and the build fails when one is missing: holds.**
   - The new row's build fails and names `paragliding`. Without the repair, a build with such an entry passes.
   - The new check with the old font fails the committed reading, and names `feedback`, `view_sidebar` and `web_asset`.
   - `just fonts`, run from the old font, writes exactly the committed files.
3. **The comments say so: holds,** in `Justfile` and `icons.ts`, and also in `icon-check.ts` and `write-fonts.ts`.

## The coordinator's three questions

- **The third entry, #669, belongs in the change.** `feedback` was missing from the font on `main` too, and #669 reopened fails the build without the repair. Property 2 covers every entry. The issue's _Evidence_ names only two entries, so that text is incomplete. The architect decides whether to amend it. The required properties don't change.
- **No page's drawing changes: confirmed.** The site built before and after has the same 342 files, and the only difference in the pages, styles and scripts is the icon font's file name. The 86 icons that the font already had draw the same image at 96px, at FILL 0 and at FILL 1. Each of the three new names draws as one glyph.
- **An existing build could carry the new row.** It is the build of the icon page, `iconFailOutput`.
  - **Read:** with `SITE_ROADMAP` at the new fixture, that build names `kayaking, paragliding, rowing, sailing, surfing`. Without the repair, it names the same list without `paragliding`. The row would still fail when the repair is removed.
  - **What it would save:** one Astro build of 7 to 12 s here for each run of the site's rows. CI has one such run in each of its three engine jobs.
  - **What it would change:** the first FN6 row expects the exact list, so its text changes too. That build also fails without the repair, for the page's own icons. #1061's witness says _"It passes before the repair"_, so the architect would have to change the witness.
  - The other build from a roadmap that fails, `roadmapFailOutput`, can't carry it. It stops before the check of the icons.
  - The separate build is what the contract's witness describes, so it isn't a finding.

## Mutations

**Repeated in the three engines,** on `fonts.node.test.ts`, FN6: the entries' icons taken out of `readIconNames`. The new row fails in each engine, and the other two FN6 rows pass. The row reads a build's output and opens no page, so no engine can change its result.

**Read from the implementer's record alone:** none.

## Rows

- **Chromium, unmutated:** `fonts` and `roadmap` pass, 90 of 90 rows. A second run, of six files with `components` among them, passes 368 of 368 rows. `components` has the row that reads each page's icons in the icon font.
- **CI:** `docs`, `static` and `windows` pass on the head. `chromium`, `firefox` and `webkit` had not ended.
- **Baselines:** the unit changes no visual baseline and has no proposal.

## Not checked

- Firefox's and WebKit's unmutated pass, as the status says.
- Each state that the board can have. Property 1 rests on the builds above and on the reading of the source.
- The icons' drawing in Firefox and WebKit, and at sizes other than 96px.
- `docs-smoke` locally. CI's `docs` job ran it on the head, with the board as it was then.
- A merge with `main` after `1d591da3a`. `main` has one later commit, which changes nothing in `packages/site`.
- Whether the text of the plan's PB1 and PB7 witnesses, which `70e3b9bab` changes on this branch, is right. It isn't part of #1061.

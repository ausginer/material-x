# #612's feature proof: the architect's ruling on `reviewer-2`, and how `reviewer-1` is met

**Ruled 2026-12-07 by the architect,** on the coordinator's task, on the [feature proof](../reviews/prerender-links-1/feature-proof-claude.md) committed at `c29a72e34`, which read the code at `a0cea2de3`. The governing text is `repo:RD-143` as amended a third time, with the decisions at `cfdd5065f`. `RD-143` doesn't change. This ruling refines the plan's PL-4 row and registers [#622](https://github.com/ausginer/material-x/issues/622). `reviewer-3` and `reviewer-4` aren't ruled here: they stand as the proof states them, and they are the implementer's.

## `reviewer-2`: the behavior is real, and it isn't the serialization's

**What the architect read** ([probe](probes/navigation-item-focus.browser.test.ts.txt), [reading](checks/navigation-item-focus.txt)). The source is this branch's at `c29a72e34`, and this branch doesn't change the material-x source. The reads are in Playwright's Firefox, Chromium and WebKit.

- **A script-built `mx-navigation-item`, with no serialized root, doesn't take `focus()` in Firefox.** In a rail and in a bar, `host.focus()` with nothing focused leaves `document.activeElement` on `body`. Chromium and WebKit focus the anchor. So the serialized item reproduces what the script builds, and `RD-143` property 4 holds in Firefox.
- **The cause is `repo:RF-33`'s.** On a plain host with an anchor, Firefox delegates `focus()` only when the root delegates focus and the host isn't `display: contents`. The navigation item's host is `display: contents`, and the item has no `FocusForwarding`, which is how `RF-33`'s repair covers that case for every other such element. The item is the only material-x element whose root delegates focus from a `display: contents` host without the trait.
- **D1's pass in Firefox is the row's, not a remedy.** In Firefox, `blur()` on a host whose root doesn't delegate focus leaves the anchor focused. With D1, the row's `document.activeElement.blur()` therefore blurs nothing, and its second read finds the anchor focused without `focus()` having reached it. Chromium and WebKit blur the anchor, and D1 fails the row there, as the plan's witness intends.

**The ruling.**

- **`RD-143` property 2 stands,** `shadowrootdelegatesfocus` included. Without the attribute, the upgraded root doesn't delegate focus in any engine (the decision's DOM reading), and D1 shows that in Chromium and WebKit.
- **Firefox's failure is a material-x finding,** registered as [#622](https://github.com/ausginer/material-x/issues/622), tier A, small, pre-existing. Its unit adds the forward to the navigation item, outside #570. #612 changes no material-x source for it.
- **#612 doesn't wait for #622.** The site's Tab order is unaffected (PL-1's Tab rows pass in Firefox), and the serialization neither causes nor worsens the defect.

**What the implementer owes on #612:**

1. **PL-4's focus row clears the focus by focusing an element outside the host,** instead of calling `blur()` on the active element. Before the host's `focus()`, it reads that neither the host nor the anchor is focused. Then the row reads the same in each engine, and D1 fails it in Chromium, Firefox and WebKit.
2. **The row for `mx-navigation-item` is expected to fail in Firefox,** and passes in Chromium and WebKit. Its title names `#622`, as #622's property 2 states. The rows for the other link elements stay plain. _(Superseded 2026-12-08 by the architect: #626 repaired #622, so the row for `mx-navigation-item` is plain in every engine and its title doesn't name `#622`, at `bece63536` ([report](prerender-links-report.md#after-626-the-navigation-items-focus-row-is-plain)). The plan's PL-4 says so.)_
3. **The report** gives the row's change, D1 read again in the three engines with the new row, and the expected failure.

## `reviewer-1`: how it is met

The proof's required property stands: `verify`'s `firefox` and `webkit` jobs build the site with its snapshot and run the site's rows in their own engine, as `chromium` does.

- **Each of those jobs installs Chromium, through `.github/actions/browser` with `engine: chromium`,** besides its own engine, and before the site's global setup runs. `repo:RD-21` property 2 already has every job that launches a browser install it through that action, and the site's build now launches Chromium in every job that runs the site's rows.
- **The install provides the Chromium build that the serialization launches.** If that build isn't what the action installs, the serialization launches the same build as the site's rows, `channel: 'chromium'`. This is the implementer's choice, and the report says which applies.
- **No other form is adopted.** Building the site once in the `chromium` job and handing the built pages to the other two jobs would also need a change under `.github/`, and it would add a dependency between jobs.
- **The change is under `.github/`,** so the owner merges the pull request. Its description says so.

## Not read

Safari. Why Firefox's `blur()` keeps the focus on a host that doesn't delegate. Which Chromium builds `playwright install chromium` installs.

# The second ruling: `reviewer-3`

**Ruled 2026-12-07 by the architect,** on the coordinator's task, on the implementer's remediation at `f8bbafcca`, which left `reviewer-3` for a ruling ([report](prerender-links-report.md#reviewer-3-not-repaired-for-a-ruling)). The governing text was `repo:RD-143` as amended a third time and `repo:RD-139` property 4 as amended, with the decisions at `d93d4b8b1`. This ruling amends `RD-143` a fourth time, and changes the plan's design, PL-2, PL-3, PL-7 and its witnesses.

## `reviewer-3`: the styles go first

**What the implementer read** ([probe](probes/load-transitions.node.test.ts.txt), [reading](checks/remediation-load-transitions.txt)). On the fixture's `/contexts/`, about 1 MB, with five pages loading at once and scripts off, link buttons' and link icon buttons' anchors run from the filled default, `rgb(76, 102, 43)` with white text, a 20px radius and 16px padding, to their outlined, text or tonal values, in Chromium and Firefox. The roots' `<style>`s are at their end, so the anchor is parsed, styled and drawn before its variant's sheet, and reaches it through its own 348 ms transitions. The proof's drifting boxes are those transitions part way through.

**What the architect read** ([probe](probes/style-placement.mjs.txt), [reading](checks/style-placement.txt)). The pages are slot h's last builds of the fixture's `/contexts/` and the site's Home, which the implementer's D1 run left: their roots lack `shadowrootdelegatesfocus`, and nothing here depends on it. Each page was served three ways: as built, with the `<style>`s at the end; with each root's `<style>`s moved to its start; and moved, with `<style>:not(:defined){transition:none}</style>` in `<head>`. It was delivered whole to five pages at once, as the implementer's probe did, or to one page in parts of 8 KB, 15 ms apart. Scripts were off, at 1280×900, three rounds each, and the animations of the document and of every root were read every 25 ms until the page had loaded and was still.

| Page, delivery | `<style>`s | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| `/contexts/`, five at once | end | link icon button | link button, link icon button | none |
| `/contexts/`, five at once | start | none | none | none |
| `/contexts/`, five at once | start, with the rule | none | none | none |
| `/contexts/`, in parts | end | link button, link icon button, link FAB, list link item | the same | link button, link icon button, link FAB |
| `/contexts/`, in parts | start | the FAB's host `--mx-sm`, its anchor's `box-shadow` | none | the FAB's host and anchor `--mx-sm`, its anchor's `box-shadow` |
| `/contexts/`, in parts | start, with the rule | none | none | none |
| Home, in parts | end | link FAB | link button, link FAB | link FAB |
| Home, in parts | start | none | none | none |
| Home, in parts | start, with the rule | none | none | none |

With the `<style>`s at the end, the anchors' transitions are the variant's properties: `background-color`, `color`, the radii and the padding, and on the FAB its type and `box-shadow`.

- **Every engine draws a root's parsed nodes before the rest of the page arrives,** WebKit included, once the page arrives in parts. Five loads at once are one way to reach it, and a reader's slow network is another. The site's own Home shows the variants' transitions in parts.
- **With the `<style>`s first, no variant transitions.** The parser has put every style of a root into it before any of its nodes.
- **What remains is the hosts'.** A host's start tag precedes its `<template>`, so the engine styles the host before its root exists. When the root's styles arrive, a transition that its `:host` rules declare runs: the extended `mx-link-fab`'s registered `--mx-sm`, its elevation, rose from 0 over 348 ms in Chromium and WebKit, and its anchor's `box-shadow` followed. With the transitions taken out of the roots' `:host` rules, or with the page's rule, none ran. The elevation sheet, the FAB, the list item, the rail and the top app bar declare transitions in `:host` rules. The implementer's _"astro / scripts on"_ line is the same case at a script's upgrade, on a page without the snapshot: the top app bar's background runs from transparent.

**The ruling.**

- **It breaks `RD-143` property 3 and `repo:RD-139` property 4 as they read.** Property 3 asks that before the upgrade each element have the drawing that it has after. `RD-139` property 4 asks that before the upgrade no frame draw an element otherwise than as it is once defined, unless it is held invisible, and that a box change only after the upgrade. A frame of the filled default where the element is an outlined button is a flash, whatever transition follows, and its padding is a box that changes before any upgrade. The owner's _"short expanding or sliding animations"_ are, in property 4's words, how a box changes after the upgrade when a script sets a state that the HTML doesn't have. This change comes before any upgrade, with scripts off, and it changes the variant. The reading is the text's, and the remedy changes nothing that the owner chose, so it isn't put to him.
- **The remedy is in the serialization: the given texts at the start of each root, and a rule in the page's `<head>` that holds every undefined element's transitions off** (`RD-143`'s fourth amendment). The end was the architect's, from Mx Architect Explainer's proposal, for the cascade order of a `<style>` that no template holds. The P2 that the owner evaluated had the styles at the start.
- **The rows don't wait the transitions out.** A wait for every root's animations before the off and held pages are read makes the rows pass and hides the drawing (`RD-143`, rejected (o)). The rows read the document's and every root's animations, and one that runs before the upgrade fails the row.
- **The proof's required property stands:** PL-3's and PL-4's rows pass on every run in each engine on correct code, and read a page that has settled. With the remedy, a page that hasn't upgraded runs no transition to settle.
- **The report's WebKit antialiasing isn't ruled.** It shows between two upgraded pages alike, so it isn't the serialization's, and PL-3's second pair of pages stands as committed.

**What the implementer owes on #612:**

1. **The serialization writes each root's given texts as its first children,** in adoption order, before the root's own nodes. A row that reads a root's first element skips them.
2. **The serialization writes, in each serialized page's `<head>`, a rule that sets `transition: none` on every element that isn't defined,** beside the `@property` rules. `RD-143` property 6 and PL-6's row on `chrome.styles.css` don't cover it: it gives no box, and it isn't in the site's styles.
3. **The rows, as the plan now states them:** PL-2's third row on the first children; PL-3's read of the document's and every root's animations before a page that hasn't upgraded is compared, which PL-4's read before the definitions shares; PL-3's page that arrives in parts; and PL-7's row on the rule.
4. **The witnesses:** the `<style>`s placed at the end fails PL-2's third row and the page that arrives in parts; the rule left out fails the page that arrives in parts. The report names the engines in which each was read.
5. **The runs:** the two snapshot row files, six runs each in Chromium and in Firefox, where the proof saw the failures, with no wait for the roots' animations. WebKit's are CI's.
6. **The report** gives the change, the runs and the witnesses, and `RD-143`'s fourth amendment's status sentence gets _"**Implemented** by #612"_.
7. **Stop and return** if, with the remedy, a page that hasn't upgraded differs from the upgraded page while no transition runs, or if a transition runs before the upgrade that the styles' place and the rule don't explain. Both are the plan's third stopping condition.

**Not read:** Safari; a reader's network; the site's pages other than Home in parts; a page whose element is defined while its container's state changes, where the rule holds an undefined item's transition off; the top app bar's background at a script's upgrade, on a page without the snapshot, which is material-x's and outside #570.

# The third ruling: PL-3's text variant

**Ruled 2026-12-07 by the architect,** on the coordinator's task, on the implementer's remediation of `reviewer-3` at `2d65e0f82` ([report](prerender-links-report.md#the-remediation-of-reviewer-3)). The governing text is `RD-143` as amended a fourth time, with the decisions at `2d65e0f82`. `RD-143` doesn't change. This ruling changes the plan's PL-3.

## The variant comes from the remote fonts

**What the implementer read** ([probe](probes/upgraded-text-variant.ts.txt), [reading](checks/remediation-style-placement.txt)). In six runs each, PL-3's image rows failed once in Firefox (`/` at 412px, off). In later runs they failed twice in Chromium (`/components/` at 800px, held). Each time, only images differed, in the text of the top app bar and of the navigation bar or rail. No animation ran and no box differed. A page drew its text in one of two rasterizations, for its whole life, and the same one before the upgrade as after it. The row failed when its two pages drew different ones. So no page drew differently because it hadn't upgraded.

**What the architect read** ([probe](probes/text-variant-fonts.ts.txt), [reading](checks/text-variant-fonts.txt)), at `2d65e0f82`. PL-3's pair was compared once per round, with four probes at once. The site's pages load Roboto, Roboto Flex, Roboto Mono and Material Symbols from `fonts.googleapis.com` and `fonts.gstatic.com`, and the rows let those requests reach the network.

| Engine, page | Fonts through | Fonts refused |
| --- | --- | --- |
| Chromium, `/components/` at 800px, held | 11 of 120 rounds differ | 0 of 120 |
| Firefox, `/` at 412px, off | 5 of 60, run 3's five boxes | 0 of 60 |
| WebKit, `/components/` at 1280px, held | 1 of 60 | 0 of 60 |

- **The variant is the remote fonts'.** With the font requests aborted, no round differed in any engine. With them let through, every engine drew the variant, in the boxes where the failures were. Which part of the font loading chooses it wasn't read. A page that keeps one rasterization for its life fits a choice made once, when the font arrives.
- **WebKit's antialiasing variant,** which the second ruling left unruled, appears in the same boxes and vanishes the same way.

**The ruling.**

- **It is not a breach of `RD-143` and not a finding of the serialization.** Both pages draw the same text, and the variant depends on Google's servers and the load, not on the upgrade.
- **PL-3's comparison stays exact, and its pages stop reading the network.** Every page that the snapshot's rows open refuses each request that leaves the served build, as the serialization does (`RD-143` property 2). That includes PL-3's pairs, PL-4's pages and the pages that arrive in parts. Both pages of a pair then draw with the same fallback fonts.
  - This hides no difference that the upgrade could cause. The fonts are the page's, and they are the same in both states.
  - A root's rule that sets a font family, missing before the upgrade, still shows wherever that family falls back to another font than the page's. A family whose fallback is the page's own is the limit of the refusal.
  - A tolerance for antialiasing, or a third pair of pages, would also make the row pass, but it would accept a small real difference or retry until the row passes (rejected below).
- **The proof's required property is then met on its own terms:** PL-3's rows pass on every run on correct code, and the comparison is unchanged. No CI job is run more than once for it, as the owner's answer to 591-Q1 (c) keeps.

**Rejected:**

- **A tolerance, or a comparator that skips antialiased pixels.** The variant's pixels differ by up to 77 in a channel, so a tolerance wide enough for them would accept a real change of a text colour or weight at the edges of glyphs.
- **More pairs of pages, a difference counting only when every pair repeats it.** That retries until the row passes, and the variant comes in bursts under load: in each failure, both pairs drew it.
- **Serving copies of the fonts in the rows.** The drawing would keep the site's fonts, but the repository would gain the font files and Google's stylesheets to keep current, for rows that compare a page with itself.

**What the implementer owes on #612:**

1. **The snapshot's rows refuse every request that leaves the served build,** on every page that they open: PL-1's to PL-4's and the pages that arrive in parts. The build's own files are answered as before.
2. **The witness is the reading, not a CI run.** The report gives the probe's rounds with four probes at once, with and without the refusal, in Chromium and Firefox. It also re-reads one PL-3 witness with the refusal in place: the markers left out still fail PL-3.
3. **The runs:** the two snapshot row files, six runs each in Chromium and in Firefox, with the refusal and no animation wait.
4. **The report** gives the change, the reading and the runs.
5. **Stop and return** if, with the refusal, a PL-3 image row still fails on a difference that no box and no animation shows.

**Not read:** what in the font loading chooses the rasterization; Safari; whether the site's other rows, which compare no pair of pages, are affected by the network. They aren't part of #612.

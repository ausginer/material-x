# The /spec/ pages' toolbar as an mx toolbar — feature proof

**Files were read at:** `a8f0039d2` (`repo/site-spec-toolbar-1`, slot `k`, clean, equal to `origin`), the head of #915. **Diff reviewed:** `7183c64d7`, the merge base with `main`, to `a8f0039d2`. The last commit that changed more than records is `ebdad94da`. **Requested by** the coordinator, for #891.

**Governing records:**

- [`repo:RD-212`](../../decisions/RD-212.md), with property 5 as amended by the owner's answer to Q1 (b), and [`repo:RD-213`](../../decisions/RD-213.md), with the amendments that they add to `RD-110`, `RD-143` and `RD-162`.
- The [plan](../../site-spec-toolbar-1/site-spec-toolbar-plan.md), with its _Ruling on the witnesses, 2026-12-21_.
- The implementer's [report](../../site-spec-toolbar-1/site-spec-toolbar-report.md) and [`checks/witnesses.txt`](../../site-spec-toolbar-1/checks/witnesses.txt).

**Lens:** feature proof. Each claim below comes from my own run or reading, or from the CI run that I name. The commands, mutations and readings are in [`checks/feature-proof-checks.txt`](checks/feature-proof-checks.txt), and the scripts are in [`probes/`](probes/). I changed nothing in the tree that I committed. Each mutation was restored, and so was the scratch merge of `main`, and `git status` was clean after each one.

**Verdict: accepted at `a8f0039d2`, unless the architect rules that the unit owes the rows of `reviewer-1`.** CI's `verify` run `50882802578` passes on the head. Each required property of `RD-212` and `RD-213` holds in Chromium, Firefox and WebKit, by the rows and by my probes. The architect's added mutation behaves as he predicted: without the toolbar's `aria-label`, only TB1's accessibility row fails. Two findings go to the architect:

- `reviewer-1`, tier B: two of `RD-212` property 3's declarations have no row. Removing the 32px corners, or removing `justify-content: start`, changes the drawing, and no row fails in any engine.
- `reviewer-2`, tier C: `RD-213`'s _What it costs_ describes a tab stop after the upgrade that none of the three engines shows.

**#884 merged to `main` during this proof** (`2e39e163a`, 19:51). #915 therefore merges second. On a scratch merge of `origin/main` at `a6abdd5d5` into the head, the TB rows pass in the three engines. The whole `spec-page`, `snapshot` and `components` row files pass in Chromium (section 5 of the checks). The branch itself still has to merge `main`, and `verify` has to pass on that head.

## Scope

**Covered.**

- The source diff: the page, the sheet, the entry and the serializer, against `RD-212` properties 1 to 5 and `RD-213` properties 1 to 4.
- The rows TB1 to TB5, and the edits to SP16's filter.
- The affected files, unmutated, locally in Chromium: `rows/spec-page`, `rows/snapshot`, `tests/snapshot`, `rows/snapshot-fixture`, `rows/snapshot-rest` and `rows/components`. 380 rows passed.
- Firefox and WebKit, unmutated, from CI (below).
- 12 mutations in the three engines, one engine at a time, and one of them again against the whole files (below).
- My probes in the three engines: the layout at every 7px from 320 to 1699px, the keys, the tab stop after the upgrade in the toolbar and in the section bar, and every page's tab order after the upgrade against a build without `RD-213`'s rule.
- The colours of Q1's answer, read from the computed styles and from images.
- The size reading: `components/navigation-rail`'s page in the unit's build is 457,006 B, as the report says.

**Not covered.**

- Format, lint and typecheck: CI's `static` job passes on the head.
- What the plan lists under _Not read_: forced colours, the dark theme and right-to-left text on the site, which material-x's rows read for the element, and a screen reader. I looked at one image of each of the last two, and neither showed a defect.
- The toolbar's and the choice's names in Firefox's and WebKit's own accessibility trees. TB1's row reads Chromium alone. The names are `aria-label` attributes on hosts whose roles material-x's own rows read in each engine.
- **Baselines:** no proposal exists or is owed. The site's rows aren't visual rows, no material-x visual row changes, and #915 doesn't have the `record-baselines` label.

**A limit.** Other sessions ran browsers on the machine during the local runs, so the runs weren't alone as the [rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) asks. No reading here changed between engines or between runs.

## Engines

**From CI** (`verify` `50882802578`, head `a8f0039d2`, success). Every job passes. The affected files pass in `firefox` and `webkit`: `spec-page` (72 rows, 1 skipped), `snapshot` (68), `snapshot-fixture` (54, 2 skipped), `snapshot-rest` (10), `components` (144, 2 skipped) and `page-change`. `spec-page`'s skipped row is TB1's accessibility row, which the file runs in Chromium only.

**Locally, unmutated, Chromium:** the six affected files, 380 rows passed.

## Mutations

Each mutation was built and then read by the TB rows (`-t TB` on `spec-page` and `snapshot.node`) in Chromium, Firefox and WebKit, one engine at a time. TB1's accessibility row exists only in Chromium, so a mutation that only it catches passes in the other two by design.

**Repeated in the three engines**, for each required property's mechanism and for focus, Tab, the accessibility tree and the timing of the upgrade:

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The toolbar's `aria-label` removed (the architect's) | TB1's accessibility row alone | pass (row is Chromium's) | pass (row is Chromium's) |
| The choice's `aria-label` removed (mine) | TB1's accessibility row alone | pass (row is Chromium's) | pass (row is Chromium's) |
| The `<div>` in place of the toolbar | 10 rows: TB1, TB2 at 1280, 360, 600, 840px, TB3, TB4's two upgrade rows | the same 9 rows, without the accessibility row | the same 9 |
| The toolbar without wrapping | TB2 at 320, 360, 600, 840px | the same | the same |
| The choice without the space after it | TB2 at 1280px | the same | the same |
| Each action in an element of its own | 7 rows: TB1, TB2 at 1280px, TB3 (2), TB4 (3) | the same | the same |
| The serializer's rule removed | TB4, its five rows | the same | the same |
| Another padding on the undefined toolbar | TB5, its four rows on the page of the copy | the same | the same |
| `justify-content: start` removed (mine) | **none** | **none** | **none** |
| `border-radius: 32px` removed (mine) | **none** | **none** | **none** |
| The serializer's selector widened to every `[tabindex="-1"]` (mine) | none of TB; PL-1's four Tab rows on `/` and `/components/` | the same PL-1 rows | the same PL-1 rows |

Each row of the first eight matches the implementer's Chromium record in [`witnesses.txt`](../../site-spec-toolbar-1/checks/witnesses.txt).

**Read from the implementer's Chromium record:** the toolbar's import removed from the entry. The snapshot refuses the build, and names the toolbar and each page. That is the build's guard, as the plan's ruling says.

The widened selector strips `tabindex="-1"` from buttons too, which `RD-213` property 4 forbids. PL-1, a row that already existed, catches it in each engine, so `RD-213` property 4 has a witness.

## Probes

- **Layout,** `RD-212` property 3, on `components/navigation-rail` at every 7px from 320 to 1699px, in each engine. The toolbar's height is 24px plus 40px per row plus 8px between rows. Each row's first control is 16px from the inline start, and one row's _Original_ ends 16px from the inline end. Every control is inside the toolbar and the document doesn't overflow. These held at every width, in five arrangements from 1+2+1 to one row. The engines agree on each arrangement's range of widths. In right-to-left text at 600px, the rows mirror.
- **Keys,** `RD-212` property 4, in each engine. Tab reaches _Rendered_ and then _Copy as Markdown_. ArrowRight goes to the download, then _Original_, and then wraps to _Copy as Markdown_. ArrowLeft wraps back, and `Home` and `End` go to the ends. Tab leaves the toolbar, and Shift+Tab comes back to _Original_, the item that had focus last.
- **After the upgrade,** `RD-213` property 3. On each of the 112 pages, upgraded, the `tabindex` of every element and of every link in every root is the same as in a build without the rule, in each engine. 227 links have `-1` after the upgrade.
- **Colours,** `RD-212` property 5. The toolbar is `surface-container` (`#eeefe3`), and the chosen view is the pale secondary container. _Copy as Markdown_ is filled, dark green with white text. The unchosen view, the download and _Original_ have the toolbar's colours. Images: [1280px](checks/unit-1280.png), [360px](checks/unit-360.png).

## Findings

### reviewer-1

**Two of `RD-212` property 3's declarations have no row: the 32px corners, and `justify-content: start`.**

- **Tier:** B. The unit draws the property today. The rows are the instrument for it, and they pass the property broken in each engine.
- **Current behaviour:** TB2 reads the toolbar's height, each row's start, the gaps between rows, the space at the ends of one row, and whether each control is whole. It reads no corner. In a wrapped row it reads only the first control.
  - With `border-radius: 32px` removed, the toolbar has square corners ([image](checks/radius-removed-1280.png)). material-x's docked toolbar has no radius of its own, so the page's rule is the only one.
  - With `justify-content: start` removed, the docked toolbar's own spacing applies. At 360px, the download moves from beside _Copy as Markdown_ to the second row's far end ([image](checks/justify-removed-360.png), against [the unit](checks/unit-360.png)). Each row still starts 16px from the inline start.
  - In both cases, TB1 to TB5 pass in Chromium, Firefox and WebKit.
- **Why it is a problem:** property 3 says _"The corners are 32px, so one row has round ends"_ and _"they wrap in their order, each row from the inline start"_. The plan's _What a visitor sees change_ says that the controls wrap _"onto the same rows as today"_, and the prototype's readings put the download beside _Copy as Markdown_. A change to either declaration would reach the site with every row passing. The plan's TB2 doesn't list these readings, so the implementer delivered what the plan asks.
- **Evidence:** checks, section 3, mutations `radius` and `justify`, and section 7.
- **Required property:** a row fails when the toolbar's corners aren't 32px, and when the controls of a wrapped row aren't packed from the inline start. Alternatively, the plan says why neither is read. Whether _"each row from the inline start"_ requires the packing is part of the same call.
- **Routed to** the architect, to say whether TB2 reads both and whether this unit owes them before it merges.

### reviewer-2

**`RD-213`'s _What it costs_ describes a tab stop after the upgrade that the engines don't show.**

- **Tier:** C. The record only. The behaviour is the better one for a reader.
- **Current behaviour:** the decision says: _"When a link has the focus as the page upgrades, the container's tab stop is still its first item until the focus next moves. Shift+Tab then goes to that item before it leaves the container."_ In the three engines, with the scripts held, the download focused and then the elements defined, the download becomes the toolbar's tab stop. _Copy as Markdown_ and _Original_ get `-1`, and Shift+Tab goes from the download straight to _Rendered_. On `components/buttons`, the section bar's focused second link becomes its tab stop in the same way. The architect's own transcript, `toolbar-probe.txt` §5, already shows the download as the stop.
- **Why it is a problem:** the decision states a cost that doesn't exist. A later reader would weigh it, or write a row for it.
- **Evidence:** checks, section 6, `stop` and `section bar upgrade`.
- **Required property:** the decision's _What it costs_ describes the tab stop that the upgrade leaves.
- **Routed to** the architect.

## Not a finding

- **The witnesses that fail with other rows** (the `<div>`, the wrapped actions). The plan's ruling settles them, and my readings match the implementer's in each engine.
- **The scratch setup's failures.** My mutation runs used a global setup without the 13 builds, so PL-7's _a build that fails_ and CC11 fail in every run under it, mutated or not. With the package's own configuration, the unmutated files pass (section 1).

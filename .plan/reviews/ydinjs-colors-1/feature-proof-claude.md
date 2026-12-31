# PR #1258, the projects' colors: feature proof

**Files were read at:** `6931c489c`, the head of `repo/ydinjs-colors-1` and of PR #1258. Builds, runs and mutations were made in a copy of that commit outside slot f, because the rows rebuild the pages that the owner may be serving from the slot.

**Governing records:** [`repo:RD-277`](../../decisions/RD-277.md), and [unit B](../../ydinjs-site-1/ydinjs-site-plan.md#b-the-colors-1248) of the plan with rows B-1 to B-7. The [report](../../ydinjs-site-1/ydinjs-colors-report.md) was read as a claim.

**Verdict: the behavior of `6931c489c` is accepted.** All five properties of `RD-277` hold in Chromium, Firefox and WebKit, and nothing changes for a visitor of today's site. The review has four findings, and none is a defect that a visitor can see: two on the rows, for the implementer, and two on the plan, for the architect. `verify` passed on this head, with Chromium alone, in run 52590141466.

| Property of `RD-277` | Result |
| --- | --- |
| 1. A project's seed and schemes come from the turned hue | Holds. No row checks the schemes: colors-1 |
| 2. A page and a part have their project's colors | Holds in the three engines |
| 3. One pick is for the whole site | Holds in the three engines |
| 4. The right colors are in the first frame, and an entry is checked whole | Holds in the three engines |
| 5. The picker shows the project's colors | Holds in the three engines. No row checks a swatch's paint or shape: colors-2 |

## The coordinator's questions

### Do Material X's pages and the pages without a project stay as they were?

**Yes.** The base, `3d324fb60`, was built and compared with this head ([readings](checks/readings.txt), parts 1 and 2).

- **The HTML of all 118 pages** differs only in the head's script, the empty style element for the picked theme, and three custom properties and `data-color` on the picker's controls.
- **Eight pages** were compared, light and dark, at rest and with a pick: 96 reads each in Chromium and Firefox, and 32 in WebKit. The colors, the accessibility tree and the picker's names are equal in every read. The pixels are equal too, except in the picker and in Home's recolor bar.
- **There, a few pixels** differ by at most 2 of 255, which nobody can see. In Chromium they were located, at the swatches' edges.
- **Material X's twelve schemes** and its 97 default declarations are the ones of the base.

### Are the default colors and a stored pick right in the first frame?

**Yes, in the three engines.** Each project's page was sent in parts, so that the engine draws it before it has all of it. Every animation frame of the load was read, for the page's background and for the background of each part. In all 16 combinations of project, scheme and pick, only the right colors were drawn.

### What happens to a stored entry that is old, damaged or incomplete?

**It is removed whole, and the page has the default colors, without an error.** 20 such entries were read in each engine, among them the published site's format, text that isn't JSON or is cut off, a missing, extra or misplaced project, a missing role, and a value or a name that is CSS.

- **A visitor's present pick is lost once,** because the published format lacks the other projects. `RD-277` property 4 asks for that. The move to the new domain loses it too.
- **An entry with good colors and a wrong seed is applied,** and the picker then shows Green and resets the page when it opens. The site did the same before, and `RD-170` property 5 doesn't name the seed among the checks. It isn't a finding.

### Are the larger `theme.css` and `schemes.json` what the decision needs?

**Yes.** The report's figures are right.

| File | Before | After | Why |
| --- | --- | --- | --- |
| `theme.css`, on every page | 5,513 (803 in Brotli) | 14,096 (1,635) | A part of any page can stand for any project (property 2) and is right in the first frame (property 4), so each page needs the four default schemes |
| `schemes.json`, when the picker opens | 14,113 (2,766) | 54,001 (9,180) | 48 schemes. The decision expects 9.0 kB |

- **Little could be left out.** 6 of the 49 roles are the same in all 48 schemes: the four error roles, `shadow` and `scrim`. Leaving them out of the three packages' rules saves 9 bytes in Brotli.
- **A page still loads neither the picker nor the schemes** until the picker is opened (B-7, in the three engines).
- **Until unit C merges, every page pays the 0.8 kB for nothing,** because no page has a part of another project yet.

## Findings

### Wrong schemes for the packages pass every row (colors-1)

**Tier B, for the implementer.**

- **Contract:** `RD-277` property 1: a project's schemes are generated from the color in the table. The rows B-2 and B-3 say that a page and a part are drawn "in its colors".
- **Current behavior:** the schemes are right. A separate generation from the decision's angles gives the same 2,352 pairs of colors. The rows can't tell, because each takes the color that it expects from the same `schemes.json` that the page is built from. B-1 checks the seeds' names in the HTML, and the schemes of Material X alone.
- **Evidence:** with `generateScheme(seed.hex, …)` in place of `generateScheme(projectSeed(…), …)`, all four projects have Material X's colors. All 38 tests pass in the three engines ([mutations](checks/mutations.txt)). No other row of the site compares a package's scheme.
- **Why it is a problem:** the unit's main result can be lost without a failure, and units C, G and H build on it.
- **Required property:** a row fails when a package's schemes aren't those of its color in the decision's table.

### No row sees a swatch's paint or its shape (colors-2)

**Tier C, for the implementer.**

- **Contract:** `RD-277` property 5: each swatch has the color that the project gets from that seed, and the project's shape.
- **Current behavior:** both are right for the four projects in the three engines. B-1 reads the color from `data-color` and B-6 from the name. Neither reads what is drawn.
- **Evidence:** two mutations pass all rows in the three engines: the swatches of a package painted with the picked seed's own color, and all swatches with Material X's shape. The first is what `RD-277` rejects: "the visitor would press blue and get olive".
- **Required property:** a row fails when a package's swatch is drawn in another color than its name says, or in another project's shape.

The plan's row B-6 asks only for the overlap and the names, so the plan has this gap too.

### The plan doesn't say that a part sets its own text color (colors-3)

**Tier C, on the plan, for the architect.**

- **Current behavior:** `color` is inherited as a computed value, so a part without a `color` of its own has the page's text color. Read in Chromium: core's part on drag's page then has drag's `on-surface`.
- **Why it is a problem:** only the implementer's report says so, and that units C, G and H owe it. An implementer of those units reads the plan. The two colors are close, so a person who looks at the page won't notice.
- **Required property:** the units that draw a part have this in their contract, and G-2 and H-1 read a part's text too.

### The decision's cost leaves out `theme.css` (colors-4)

**Tier C, on the plan, for the architect.**

- **Current text:** `RD-277`, _The cost_, says that only a visitor who opens the picker loads the schemes. It doesn't name the default colors of the three other projects.
- **Why it is a problem:** every visitor loads those on every page, 0.8 kB more in Brotli. The report and the pull request say it, and the decision doesn't.
- **Required property:** the decision's cost names what every page pays.

## What else holds

The [readings](checks/readings.txt), part 6, are the same in the three engines unless an engine is named.

- **A pick on core's page** is on drag's page after a step back, from the back/forward cache in Chromium, and on box-quad's page in a second tab. Going back to the starting selection removes the entry and empties the style element.
- **Without storage** a pick recolors the page and its parts for the visit, without an error.
- **At 320 and 360px** the longest line, `box-quad #0095F0 · Expressive`, fits.
- **In forced colors** a package's swatches keep their colors.
- **The white check** has at least 3.19:1 with each of the 16 seeds, by calculation.
- **The four pickers were looked at** in pictures from one engine each. The shapes are the projects', with a gap between them.

## Scope

**The affected files, unmutated:** `project-colors`, `picker`, `back-forward-cache`, `logo`, `highlight`, `home`, `scheme`, `chrome`, `page-change`, `output` and `theme`.

| Engine   | Passed | Skipped | Failed |
| -------- | -----: | ------: | -----: |
| Chromium |    426 |       0 |      0 |
| Firefox  |    409 |      12 |      4 |
| WebKit   |    397 |      21 |      3 |

- **Three failures in Firefox and in WebKit are the review's own.** HM4, HM7 and HM8 in `home` read the output of builds that have to fail, and the review ran those builds once, for Chromium. The rows use no browser, and they pass there.
- **The fourth in Firefox,** SH4's search in `highlight`, ran out of time on a loaded machine, and passes when it runs alone. The unit doesn't touch the search.
- **`theme.node.test.ts`** runs in the Chromium project alone, by the configuration.

**Mutations repeated in the three engines:** the angle, the script's colors, the root's name, the rules for a part, the key of the entry, the check of the projects' names, the check of core's colors, drag's swatch at 44px, the swatch's name, and the early load of the picker. Each fails its rows in each engine. The review added four: `theme.css` without its layer, which fails 10 tests in each engine, and the three of colors-1 and colors-2. **Read from the implementer's record:** drag's swatch at 52px.

**Some WebKit rows of B-6 took longer than their limit of 30s** in mutated runs on the loaded machine. They were run again with a longer limit, and the second reading counts. CI's Chromium needs 3.4s for such a row, against 10s here, so this isn't a finding.

**`RD-277`'s status** names #1258, as it has to.

**Not checked:**

- Firefox and WebKit for the site's other files. The merge queue runs them.
- Safari itself, a real phone, and a screen reader.
- The back/forward cache in Firefox and WebKit. Playwright's builds load the page again.
- The `projects` recipe itself. The pages were built as the rows build them.

**Baselines:** the unit has no proposal, and `verify` passes without one.

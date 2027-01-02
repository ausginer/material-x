# The quiet set names on the component pages, and the code colors without a time limit (#1324, #1367 r0, #1380): feature proof

**Files were read at:** `88ff3abef` (`repo/quiet-token-names-1`, slot `p`), PR #1380. **Diff reviewed:** `10490b1bb..88ff3abef`.

**Governing records:** [`repo:RD-289`](../../decisions/RD-289.md) property 5, with properties 2 and 3 that it names, #1367 r0, and the [plan](../../quiet-token-names-1/quiet-token-names-plan.md).

**Verdict: accepted.** Both changes do what their contracts ask, in Chromium, Firefox and WebKit. Two findings remain, and neither holds the merge: a comment that is true only in part (reviewer-1, tier C), and the same time limit in the API reference, which this unit doesn't build (reviewer-2, for the architect).

## Findings

### The comment on the time limit says that the rest of a line is left plain (reviewer-1)

- **Tier:** C.
- **Current behavior:** `packages/site/src/code/highlight.ts`, lines 70 and 71: _"Shiki leaves the rest of a line plain after a time limit"_. The rest gets the kind of the place where Shiki stopped. With the site's theme and a clock that moves on by 120 ms at each reading, everything after `color=` in a start tag is drawn as one string. At 200 ms it is drawn as an attribute's name, and only at 600 ms is the whole line plain ([`clock.txt`](checks/clock.txt)).
- **Why it is a problem:** a reader who looks for this fault in a page looks for a line without colors, and the line can have a wrong color instead. The reason to set the limit to 0 stands.
- **Required property:** the comment is true of each line that the limit cuts. The body of #1367 says _"one plain part"_ too, which is the architect's to amend or leave.

### The API reference's examples keep the time limit (reviewer-2, for the architect)

- **Tier:** A, by the measure of #1367, which has that tier. It isn't a defect of this unit: #1367 property 1 speaks of the code blocks _"that the site's build writes"_, and TypeDoc writes these in a later step of `just docs-build`.
- **Current behavior:** the pages under `/api/` are published with the site. TypeDoc 0.28.20 highlights the examples of the JSDoc there with its own copy of Shiki, and gives it no limit, so the default of 500 ms holds. With a clock that moves on by 600 ms, a line of TypeScript comes back as one part instead of eight ([`clock.txt`](checks/clock.txt)).
- **How much it concerns today:** two examples, both in `packages/core/src/utils/spring.ts`.
- **Not read:** a build of the API reference that loses a line, and whether TypeDoc has an option for the limit. Storybook's own pages weren't read either.
- **Required property:** the architect decides whether #1367's property is to hold for the API reference too.

## What holds

- **The pages differ from the base's in the quiet part alone.** This review built the site from the head, and again with the base's three source files. Of 364 files, 331 are the same, and the 33 component pages with token tables are the same once the 1,380 quiet `<span>`s are taken out. So the columns _Value_ and _Resolved_, the line breaks, the copy buttons and every highlighted block are byte for byte the base's ([`names.txt`](checks/names.txt)).
- **Each of the 1,380 names on the 33 pages, in both schemes and the three engines** ([`names.txt`](checks/names.txt)):
  - the quiet part has the color `outline`, and the rest has the text's. The contrast is 4.24:1 in the light scheme and 5.85:1 in the dark one, above the 4.2:1 of `RD-289` property 2;
  - a selection, the copy button and the browser's search (`window.find`) each give the whole name;
  - no quiet part is anywhere else on the page.
- **The layout doesn't move:** at 360, 700 and 1280px each cell of each token table has the base's size, in the three engines. On _Buttons_, a double and a triple click select what they select at the base, and the row's text for assistive technology is the same.
- **The site's own search is unchanged:** the token tables were outside its index before, and still are.
- **`BreakableCode` relies on a name that begins with its set's name and a dot.** That is so for all 6,520 tokens in the store's 183 sets, so a new component page can't break it with today's store.
- **#1367's witness fails without the repair,** in the three engines' projects, and passes with it.
- **No other code of the site's build goes to a highlighter.** `shiki` is called in `highlight.ts` alone, in its one call. Astro would highlight a fenced block of the spec copy by itself, and the copy has none. No built page has a block of Astro's.

## What was read

- **The affected files, unmutated, in the three engines** ([`engines.txt`](checks/engines.txt)): `components`, `highlight`, `spec-rendering`, `code-card` and `narrow-code`. Chromium passes 493 of 493. Firefox passes 491, and 2 rows are skipped. WebKit passes 488 with the same number skipped. Its other 3 failed once on a busy machine, two of them by the 30 s limit, and pass when repeated alone. None of the three reads a component page's token names.
- **Mutations repeated in the three engines** ([`mutations.txt`](checks/mutations.txt)): the implementer's six, and two of this review's, no quiet part at all and none in one name of each page. Each is caught in each engine. None is read from the implementer's record alone.
- **The pages were looked at** in the three engines: _Buttons_ and _Dialogs_ at 1280px and _Buttons_ at 390px, of which six pictures, light and dark, were opened.
- **The comments:** the agent `comments` read `highlight.ts`, `BreakableCode.astro` and `breaks.ts` whole, and the changed parts of `[name].astro`, `spec.styles.css`, `components.node.test.ts` and `highlight.node.test.ts`. Its growth report, `node .scripts/checks/jsdoc-growth.ts 10490b1bb 88ff3abef`: _"No JSDoc of an exported declaration or its member changed."_ It returned one point, which is reviewer-1, confirmed here with the site's theme. The JSDoc of `BreakableCode.astro` keeps both of its old conditions: a break at each break of `cutAtBreaks`, and the slot on the last part's line.
- **`verify`** passed on `88ff3abef`, [run 53188370723](https://github.com/ausginer/material-x/actions/runs/53188370723), with Chromium's jobs only. Its `site-chromium` ran the site's other row files.
- **The owner's pages:** slot `p`'s `packages/site/dist` is byte for byte what a clean build of `88ff3abef` writes. This review built in a worktree of its own and didn't touch it.
- **The status sentence** of `RD-289` property 5 names #1380.

## What wasn't read

- The site's other row files in Firefox and WebKit. The merge queue runs them.
- The merge with `main` after `10490b1bb`, which has the new page _Date pickers_ (#1178). A trial merge has no conflict.
- A whole build on a machine slow enough to pass Shiki's limit.
- **Baselines:** no proposal exists and none is owed. The site has no visual rows, so the `baselines` pass wasn't launched.

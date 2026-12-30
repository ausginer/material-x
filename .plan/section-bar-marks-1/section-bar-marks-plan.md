# The section bar's script finds its style elements by their ids

The plan for #1263, on `repo/section-bar-marks-1` from `413bec902`. The finding's body states the properties and their witnesses. One architect session does the whole unit ([rule](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit)).

## What the readings show

The [probe](probes/extension.ts.txt) opens the built Buttons page with the real Dark Reader (its npm package, whose dynamic theme is the extension's), with a stand-in that adds an empty style after each style, and with neither. The [readings](checks/before.txt) are the same in Chromium, Firefox and WebKit.

- **The cause is the position.** `setUpSectionBar` takes the element before its script as the section's style, and the element two before that one as the hold's. Dark Reader puts a `<style class="darkreader darkreader--sync">` after each of the two, before the script runs. The script then rewrites Dark Reader's style in place of the page's, and stops at the hold with an error.
- **On a load,** the tabs stay invisible at every address. At `#tokens` the page shows Playground and Tokens together, because the page's own rule still shows the first section. At `#accessibility-title` it shows Playground, with no tab selected.
- **A press on a tab still answers,** because the script adds its `click` listeners before the error. It shows the pressed section and Playground together. Back changes the address alone, because the script stops before it listens to `popstate`.
- **With an id on each style element,** each of these cases is right, with Dark Reader too.

## The approach

**Each of the two `<style>` elements has an id, and the script finds each by its id.** The hypothesis of a mark in place of the position is accepted.

**The project already has this solution, in the same package:** `packages/site/src/layouts/Page.astro` gives the text fonts' `<style>` the id `TEXT_FONTS_ID` and passes that id to the inlined `waitForTextFonts` (`packages/site/src/fonts/wait-for-text-fonts.ts`), which finds the element by it and disables its sheet. The section bar's page and script do the same. So the unit meets both conditions of the rule for one session.

- **The ids are constants of the page,** `packages/site/src/pages/components/[name].astro`, passed to the script as arguments beside the marker. The page's elements and the script then have one source for them.
- **No decision changes.** `repo:RD-202` leaves the hold's mechanism to its implementer, and the build writes the ids, so the script still changes no node and no attribute at an address without a fragment (its property 2).
- **An address that names one of the two ids** is one that names no section: the page shows the first section, as at `#no-such-id`.

**Rejected:**

- **Going back from the script to the nearest style that has the page's text,** or skipping styles with a `darkreader` class. It depends on what one extension writes.
- **A constructed sheet in place of the hold's style.** Without scripts and before the script, the hold has to be in the HTML (`repo:RD-202` property 1).

## Work

1. The ids in `[name].astro`, and the script's two lookups in `packages/site/src/components/section-bar.ts`, whose comment names the elements by their position today.
2. The finding's rows in `packages/site/tests/rows/components.node.test.ts`, beside the rows of `repo:RD-202`, and their witnesses.
3. The probe again on the repaired build, with Dark Reader, in the three engines.

`verify` runs Chromium alone, so the affected file runs here in the three engines, one at a time.

**Beside other units:** A2 of #1212 moves `[name].astro` and edits the same test file. The change here is a few lines of the page and one block of rows, so the later of the two merges resolves it.

## Read beside it

The site's other scripts and sheets were read for a dependence on a neighbor's position (`previousElementSibling`, `currentScript` and the like, and the selectors with `+`, `:first-child` and `:last-child`).

- **No other script of the site finds an element by its position.**
- **One rule of Home does:** `.recolor:not(:has(+ script + *)) .controls` in `packages/site/src/styles/home.styles.css` hides the recolor bar's controls until the parser has passed the script after the bar. An element that something adds directly after the bar hides the controls for good, in the three engines ([readings](checks/before.txt)). Dark Reader adds none there, and Home is right with it. It isn't part of #1263, and the closing message proposes it as an observation of its own.

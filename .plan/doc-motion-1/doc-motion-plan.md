# The document-level reduced-motion multiplier — plan

**Status: decided as [`repo:RD-153`](../decisions/RD-153.md), with no question open. Ready for an implementer on this branch once #660 has merged.** Written by the architect on 2026-12-10, on the coordinator's task for #671, on `material-x/doc-motion-1` from `origin/main` at `e73f5b60a`. #671 r1's body holds the required properties' witnesses, and this plan restates none of them. Where the decision and this plan differ, the decision governs. Size: large, as #671 r1 says.

**The base is `main` after #660.** #660 repairs #655 at its revision 7's scope: it adds the change sheet to `useCore` and its rows. This unit removes the change sheet, #401's listener and `repo:RD-149`'s declaration, so the implementer merges `origin/main` into this branch once #660 has merged, and starts from there. Nothing here is implemented before that.

## Readings

- **#671 r0,** read with `.scripts/finding.ts` on 2026-12-10: the window, the readings and its Q1, whose answer is (b).
- **The probe,** Mx Architect Explainer's, at `e73f5b60a` in slot g, committed by #672 in [`checks/doc-motion-probe/`](checks/doc-motion-probe/), whose links here resolve once #672 is on `main` and merged into this branch: the [readings](checks/doc-motion-probe/readings.md), the [probe](checks/doc-motion-probe/doc-motion-probe.browser.test.ts), the [variants](checks/doc-motion-probe/mutate.py) and the transcripts. In 10 iterations of each case, in Playwright's Chromium, Firefox 159 and WebKit:
  - `none` (`main`) and `r7` (#660's `useCore.ts` at `52a12aae5`): WebKit stale for a new element in the page's listener and in a microtask after it, and for an element connected again in the listener; Firefox stale for the element connected again. Each caught up a frame later. Chromium read none stale.
  - `doc` (the document sheet alone) and `docprop` (with `@property`): the `mx-fab`'s multiplier read none stale. The loading and circular indicators' own media rules read stale in WebKit in every case under `reduce`, and in Firefox for an element connected again, and stayed stale a frame later.
  - `docsq` (the document sheet, and the three indicators' rules under `@container style(--_motion: 0)`): no case stale in any engine. In that run, one row of `reduced-motion.browser.test.ts`, `RD-149`'s ancestor row, and 23 rows of `private-properties.browser.test.ts`, one per element whose sheets have a multiplied duration, failed in each engine, and `select-motion.browser.test.ts` passed.
- **At `e73f5b60a`:** `useCore.ts` holds #401's insertion and deletion on the host sheet at each change; `core/styles/host/host.styles.css` holds `RD-149`'s layered `initial` declaration and `RD-148` property 1's media rule; the three indicators' sheets hold the package's other `prefers-reduced-motion` rules; `tests/reduced-motion.node.test.ts` reads the built sheets for the two rules and for each multiplier's name; `tests/private-properties.browser.test.ts` takes its exceptions by element, in `INHERITED`; `vite-custom-element-assets`' `compileCSS` renames each `--_` name in a `.css.ts` module's text before its transform, the style query's included.
- **At #660's head, `52a12aae5`:** `useCore.ts` adds the change sheet. `reduced-motion.browser.test.ts` adds a row for #655's sequence, _"…after an earlier one changed its set of sheets (#655)"_, and one for an element connected again, _"…removed without reduced motion and connected again under it (#401)"_, and drops #655's skip.
- **Style queries for custom properties:** Chromium 111, Safari 18, Firefox 151, released on 2026-05-19 (MDN's Firefox 151 release notes). `releasing.md` sets `baseline newly available` as a package's `browserslist` before 1.0.0. material-x's `package.json` has no `browserslist` yet.

## Design

The decision's properties, by file. Where a choice is left to the implementer, the item says so.

1. **The document sheet,** `src/core/styles/document/document.styles.css` with its `document.css.ts`, as `core/styles/host/` has them. It holds `RD-153` property 1's rule and a comment that names `RD-153` and why the rule is on `:root` and not on `:host`.
2. **`src/core/utils/useCore.ts`:** imports the document sheet, and at module evaluation calls `document.adoptedStyleSheets.push()` with it. #401's listener, the change sheet, its counter and their comment go, and `useCore` adopts the component's sheets and the host sheet. A comment says that the multiplier is the document's (`RD-153`), and that a page that renders in its own listener of the change gets elements that follow it (#671).
3. **`src/core/styles/host/host.styles.css`:** the multiplier's section, its layer and its media rule, goes. The `hidden` rule stays.
4. **The three indicators' sheets,** `loading-indicator/styles/default/main.styles.css`, `progress-indicator/styles/circular/main.styles.css` and `progress-indicator/styles/linear/main.styles.css`: each `@media (prefers-reduced-motion: reduce)` becomes `@container style(--_motion: 0)`, with the same rules inside. Their comments name the document sheet's multiplier in place of the host sheet's.
5. **`packages/vite-custom-element-assets`:** the comments of `css/css.ts`, `css/transform.ts` and `css/motion.ts` that name the host sheet as the multiplier's setter name the document sheet. The code doesn't change.
6. **`src/core/animations/ripple/ripple.ts`:** its comment on the host sheet's multiplier names the document sheet. It still reads `matchMedia` at each press (`RD-148` property 8).
7. **The rows,** as #671's _Required property_ lists them:
   - a new file, `tests/reduced-motion-document.browser.test.ts`, for #671's row: its query and listener are created before any material-x module is evaluated in the file's page, and it imports the elements with `import()`;
   - in `tests/reduced-motion.browser.test.ts`, `RD-149`'s ancestor row goes, and a row for nested shadow trees takes its place. #660's two rows stay, because they run the sequences of #655 and #401, which the document sheet must still meet. Their titles and comments name the property, `RD-153` property 1, and not the mechanisms that go;
   - in `tests/reduced-motion.node.test.ts`, the built package's rows read the document sheet's one rule, and the names of each multiplier and each style query. The sources' rows read that no component sheet has a `prefers-reduced-motion` rule, and that only the document sheet and the three indicators' sheets name the multiplier;
   - in `tests/private-properties.browser.test.ts`, one exception for every element, with its reason: `--_motion`, read from the document on purpose (`RD-153` property 6). How the check holds it beside `INHERITED` is the implementer's;
   - `tests/select/select-motion.browser.test.ts`' `(#401)` rows stay as they are.
8. **Current-state documentation:**
   - `.agents/docs/accessibility.md`, _Reduced motion_: the document sheet's one rule sets the multiplier in place of the host sheet's, and _Missing requirements_ gets `RD-153` property 8's limits, each marked `[Docs]`.
   - `packages/material-x/README.md`, where it says how the package is loaded: material-x adds one sheet to `document.adoptedStyleSheets`, and a page that assigns that array keeps the sheets that it reads from it. The implementer chooses the section.
   - The indicators' `.mdx` pages, where they say what reduced motion does, if they name the media query.
9. **The record:** `RD-153`'s status sentence once the pull request has its number, and the report in this directory.

## Size

The report gives Brotli for `complete` and for one element's entry, `button/button`, by composition (`CONTRIBUTING.md` §15), against `main` after #660 on the same build. The unit removes a listener, a counter, a function and a sheet per element, and adds a module-level `push` and a sheet of one rule, so `complete` is expected to shrink. A growth returns to the architect with the composition.

## Stopping boundary

The implementer stops and returns to the architect if any of these happen:

- the production build doesn't keep a style query, renames its name differently from the multiplier's, or Lightning CSS refuses it;
- #671's row fails in an engine with the repair in place, or passes in WebKit or Firefox without it;
- the nested shadow trees' row, or one of #660's two rows, fails in an engine;
- `private-properties.browser.test.ts` needs another exception than `RD-153` property 6's;
- a row needs an engine condition;
- `complete` grows.

## Not read

- The linear indicator under the style query: the probe read the loading and circular indicators. #671's row reads all three.
- The production build of the style queries: the probe ran the development build.
- Safari on macOS and iOS, and a real change of the system setting.
- A page that assigns `document.adoptedStyleSheets`, and how often pages do.

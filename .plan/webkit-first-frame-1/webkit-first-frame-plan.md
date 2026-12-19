# A closed menu, select, tooltip or search view doesn't hold back WebKit's first frame

The unit of #858, on `material-x/webkit-first-frame-1` from `origin/main` at `0372eddc7`. The finding's body is the contract. This plan records how the repair meets it and what the rows read.

## What the readings ask of the code

1. **WebKit holds the frame for the closed element's computed style.** A closed popover or dialog whose computed style has `position-try-fallbacks`, `anchor()` or `anchor-size()` keeps the page blank until every image and font has loaded. The same value in a custom property that no declaration reads doesn't. `position-anchor`, `position-area`, `position-visibility` and `anchor-name` don't. A closed popover inside a rule that matches only an open ancestor doesn't ([readings](checks/hold.txt), with the architect's on `repo/site-fonts-1`).
2. **An element and styles that are there while the document parses hold it.** A style element or content that a module adds after the parse doesn't, and a document's adopted sheet set in the head does ([readings](checks/parsed-styles.txt)). An element that a script defines while the document parses, as a classic bundle in the head does, holds it with its shadow root's adopted sheets, a closed dialog as well as a popover ([readings](checks/defined-during-parse.txt)). So the menu, the select and both tooltips hold it after their script at `0372eddc7` ([rows](checks/after-script.txt), and the review's [readings](../reviews/webkit-first-frame-1/checks/during-parse.txt)). A style read while the document parses, such as `checkVisibility()` or `getComputedStyle()`, lets the page draw: the docked search view reads its dialog's visibility when the parser gives it `layout`, so it doesn't hold the frame after its script at `0372eddc7`.
3. **A closing popover is drawn only in Chromium,** which transitions `overlay`. There, a menu or a tooltip that loses its fallbacks or its anchored size as it stops matching `:popover-open` jumps to its base place or its own width for the frames of its exit ([readings](checks/hold.txt)).
4. **The existing rows read every running transition** of a closing tooltip and the length of the menu's `transition-duration` list, so the place can't be kept by another transition. The build multiplies the duration of each finite animation that isn't colour, opacity or presence by the reduced-motion multiplier (`repo:RD-148` property 3), and leaves an `infinite` one alone.
5. **A page's placement rule stands over the menu's own** (`repo:RD-78`), and the menu's and the tooltips' documentation says so for `position-try-fallbacks`. An animation's value would stand over the page's rule.

## The repair

- **The menu and the tooltips switch their anchored declarations with a private toggle.** `--_menu-anchored` on `mx-menu`'s host, and `--_anchored` on the tooltips' host, is `initial` by default, which makes each declaration that reads it invalid at computed-value time, so its value is the initial one. `:popover-open` sets it to the empty value, which leaves the declarations as written. The declarations stay where they were, in the base rules, and a page's rule stands over them as before.
- **The closed state runs `step-end infinite` keyframes that set only the toggle.** A closing element is drawn until its `display` transition ends, and the animation keeps the toggle on until then. A closed element has no box and runs no animation. The animation is infinite, so the build keeps its time under reduced motion and `settleAnimations` passes over it.
- **The select gives the menu its smallest width through `--_menu-min-inline-size`,** which the menu's `min-inline-size` reads under the toggle. The menu declares it `initial` in a layer, as #217 asks.
- **The docked search view's anchored rules match an open dialog alone:** `.host[open]`, and `.host[open] .anchor` for the element that the view reads its place from. The view has no exit, and only an open view reads its place.

## The rows

- **Property 1,** [`first-paint.browser.test.ts`](../../packages/material-x/tests/first-paint.browser.test.ts): for each of the six cases, a page of its own with the element, text and an image that Playwright never answers, before the element's script, as a declarative shadow tree with its sheets as style elements, and after it. After the script, a classic script in the head imports the element's modules while the parse waits at a script that the command answers once the modules have run, so the parser creates the element defined, and the page marks its content only when every element of it is defined. Each reads the first contentful paint within 1 s of the page's content. A new browser command, `readFirstContentfulPaint`, opens the page, so the rows are tagged `playwright`. In WebKit, the five rows before the script that the finding names fail at `0372eddc7` with the five sheets restored, and the full-screen search view's passes, as the finding says. After the script, the rows of the menu, the select and both tooltips fail with the six sheets restored, and both search views' pass, by reading 2 ([readings](checks/after-script.txt)).
- **Property 2,** [`closing-place.browser.test.ts`](../../packages/material-x/tests/closing-place.browser.test.ts), in an engine that transitions `overlay`: a menu flipped above its anchor, a select's menu flipped above its field and as wide as it, a plain tooltip flipped below its anchor and a rich tooltip flipped above and before its anchor each keep their layout box in every frame of their closing. A menu whose page sets `position-try-fallbacks: none` stays at its base place in those frames. The existing placement and motion rows pass unchanged.
- **Property 3** is the site's: of #857 and this unit, the pull request that merges second adds WebKit to FN3 with scripts disabled. #857 is open as this unit opens its pull request.

## Verification

In Chromium: the package's suite, both new files, and the mutations below. In WebKit: `first-paint.browser.test.ts`, with the repair and with the five sheets restored. CI runs the rest.

| Mutation | Rows that fail |
| --- | --- |
| The five sheets restored, WebKit | property 1, before the script: menu, select, tooltip, rich tooltip, docked search view |
| The six sheets restored, WebKit | property 1, after the script: menu, select, tooltip, rich tooltip ([readings](checks/after-script.txt)) |
| The menu's hold animation removed | the menu's and the select's place rows |
| The tooltips' hold animation removed | the plain and the rich tooltip's place rows |
| The menu's keyframes set its fallbacks themselves | the row of the page's `position-try-fallbacks: none` |

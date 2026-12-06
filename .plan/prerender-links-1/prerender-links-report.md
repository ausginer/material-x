# Link elements that are links before they upgrade — report

**Prototype P1 of [`repo:RD-143`](../decisions/RD-143.md) (#570), for the owner's evaluation.** The [plan](prerender-links-plan.md) names this report and P1's probes. Built by the implementer on 2026-12-06, on `material-x/prerender-links-1` from `21ac1df8a`. It uses the templates that `main` has, with no `@withParts` (#580). The code is provisional: it sits at its normal paths, and each file that it adds or changes says `PROTOTYPE P1`.

## The result in short

- **Both elements are links before they upgrade, in each engine.** Each one draws the box and the pixels that it draws after the upgrade, with scripts off and with scripts on. The one exception is a navigation item in a rail that a script expands. Its accessibility tree has the link and its name, and Enter and a click follow `href`.
- **The upgrade keeps the root, `delegatesFocus`, every box and the drawing.** The focus is kept once `useShadowDOM` restores it, which the prototype adds to `@ydinjs/core`.
- **Styles inline, as a `<style>` in each root:** this adds 3.7 kB brotli over 11 roots on the home page. With a `<link>`, the browser draws nothing until the sheet arrives, and Chromium also stops parsing at it.
- **Four findings that change the design** (_For the architect_): a navigation item reads its container's sheet; the elements' scripts add a sheet and register a custom property; the render lists each element's sheets a second time; #580 hides the composed template from a direct import.

## Launch

From the repository root, after `aube install`:

```sh
(cd packages/core && aube exec just build)
(cd packages/material-x && aube exec just build)
cd packages/site && aube exec just build && aube exec astro preview --host
```

The site is then at `http://localhost:4321/material-x/`. `MX_PRERENDER_STYLES=link aube exec just build` builds it with a `<link>` in each root instead of a `<style>`.

**With scripts off:** `node .plan/prerender-links-1/probes/view.ts --no-scripts [--engine=firefox|webkit] [url]`, from the repository root, opens a visible browser with JavaScript disabled. It needs a display. The browser's own setting does the same: in Chromium, DevTools, then the command menu (Ctrl+Shift+P), then _Disable JavaScript_.

## What the prototype adds

- **`packages/material-x/src/prerender/prerender.ts`**, a runtime entry in `files.json`, published as `@ydinjs/material-x/prerender/prerender.js`. No element's module imports it.
  - `prerender(tag, attributes, { styles, context })` returns the host's marker attribute and the `<template shadowrootmode="open" shadowrootdelegatesfocus>`. `context` names the container and its attributes.
  - `prerenderStylesheet(tag)` gives the text of the file that a root links to.
  - `prerenderProperties(tags)` gives the `@property` rules for the document.
  - It runs in plain Node, without a DOM.
- **`packages/core/src/controllers/useShadowDOM.ts`** gives the focus back after the upgrade (P1-c).
- **The site:**
  - `src/chrome/LinkButton.astro` and `src/chrome/NavigationItem.astro` render the two elements, through `src/chrome/prerender.ts`;
  - `src/pages/mx-styles/[tag].css.ts` emits the linked sheets;
  - `Page.astro` puts the `@property` rules in `<head>`;
  - `rail-expansion.ts` updates the items' marker when it expands the rail;
  - `chrome.styles.css` loses the two elements' `:not(:defined)` boxes.
- **The site's row G5** (`tests/rows/chrome.node.test.ts`) measured a `display: contents` host by its root's first element, which is now the root's `<style>`. It skips the root's style elements now.

## P1-a — styles in the root

[`checks/p1-a-delivery.txt`](checks/p1-a-delivery.txt), from [`probes/p1-a-delivery.ts`](probes/p1-a-delivery.ts).

**Weight, home page** (11 roots: 3 link buttons, 8 navigation items). The baseline is the inline build with the probe's strip applied: the roots, the marker and the `@property` rule removed.

| Build                                |     Raw |  gzip | brotli |
| ------------------------------------ | ------: | ----: | -----: |
| Without the prototype                |   4,172 | 1,538 |  1,192 |
| `<style>` in each root               | 105,089 | 6,671 |  4,911 |
| `<link>` in each root                |  19,567 | 2,614 |  2,046 |
| …plus `mx-link-button.css`, once     |  12,878 | 2,883 |  2,433 |
| …plus `mx-navigation-item.css`, once |   5,942 | 2,026 |  1,667 |

- **Inline adds 100.9 kB raw and 3.7 kB brotli** to each page. A link button's root is about 12.9 kB raw, and a navigation item's about 7.7 kB: its own 5.9 kB and its container's part, 1.0 to 2.0 kB (P1-b).
- **The repetition compresses away:** eleven copies cost 3.7 kB brotli, and one copy of the two sheets costs 4.1 kB.
- **In link mode, the container's part stays inline.** It depends on the container's attributes. That is why the `<link>` build adds 15.4 kB raw.

**Frames, with scripts off and the linked sheets held for a second:**

| Engine | `<style>` | `<link>` |
| --- | --- | --- |
| Chromium | Styled from the first frame. Nothing changes when the page loads (0 px). | **The parser stops at the first root's `<link>`.** After 1 s: `readyState` `loading`, 1 of 11 hosts parsed, and the rest of the page not parsed. No unstyled element, but no page either. |
| Firefox | As Chromium | Parses on (`interactive`, 11 hosts). The anchors compute unstyled: `display: inline`, underlined, `rgb(0, 0, 238)`. **No frame is painted:** a screenshot times out after 5 s. `load` fires before the roots' sheets apply. |
| WebKit | As Chromium | As Firefox |

**Recommendation: inline.** A `<link>` never showed an unstyled element, but in every engine it holds the first paint of the whole page until the sheet arrives. Chromium also holds the parse. Inline costs 3.7 kB brotli on the home page.

**Scripts off against scripts on,** each link element's anchor box and the pixels inside it:

| Page, width | Anchors that move | Pixels that differ inside the anchors |
| --- | --: | --: |
| `/`, 1280 | 0 of 11 | 0 |
| `/`, 412 (bar) | 0 of 11 | 0 |
| `/components/`, 800 | 0 of 11 | 0 |
| `/components/`, 1280 | **4 of 11** | 8,116 |

Each engine gives the same table, except the last row's pixels: 8,145 in Firefox and 8,133 in WebKit. The page's other differences lie outside the two elements: the top app bar's other controls, which keep `visibility: hidden` until they upgrade.

**The gap: an expanded rail.** At ≥ 840px, `/components/`'s rail is expanded by `rail-expansion.ts`, a module script. The rail's `:not(:defined)` rule gives it 220px at that width. Without the script, each item keeps the collapsed layout, 220×64 with its label under its icon, and the script gives it 220×56 with its label beside the icon.

Before the prototype, the site's `:not(:defined)` rules drew the expanded item under `@media (width >= 840px)`. So **this is a regression, and the site's row G5 fails on it**: "should keep each chrome part's box on /components/ at 1280px", rail items #1 to #4. The other 99 of the site's 100 rows pass.

Closing it needs the item's root to draw the horizontal layout under the same media query:

- a second copy of the item's layout rules and of the expanded rail's part, inside `@media`, with each `[data-mx-state~="horizontal"]` turned on and each `vertical` one turned off;
- or a layout that the container decides without a script.

Either is a design choice (_For the architect_, 1).

## P1-b — `:state()` before the upgrade

**The mechanism: a marker attribute.**

- The render writes `data-mx-state="<states>"` on the host.
- The root's copy of the sheets reads each `:state(x)` as `[data-mx-state~="x"]`.
- The upgrade removes the copy with the declarative root's other children. The adopted sheets then read the custom states.
- The marker stays on the host, and nothing reads it after the upgrade.

The render is given the host's attributes, and the context below. The copy is the build's minified CSS, rewritten with one regular expression.

**Which states the attributes don't determine:**

- **`mx-link-button`: none.** `color`, `size` and `shape` each give a state of the value's name, and `disabled` gives `disabled`.
  - The sheets read 12 state names: `square`, `checked`, `disabled`, `text`, `outlined`, `standard`, `xsmall`, `medium`, `large`, `xlarge`, `elevated` and `tonal`.
  - `checked` and `standard` belong to the toggle buttons that share the sheets, so a link button never has them.
- **`mx-navigation-item`: `horizontal` and `vertical`,** 3 selectors in its sheet. The render takes them from the container: `horizontal` in a rail with `expanded` or in a bar with `layout="horizontal"`, `vertical` otherwise. `selected` is an attribute.
- **For the other four elements,** the `:state()` uses in their directories' built sheets, by name:
  - `fab/`: `extended` 25, `tonal` 24, `secondary` 16, `primary` 16;
  - `card/`: `outlined` 7, `elevated` 4, `vertical` 2;
  - `list/`: `selected` 10, `disabled` 7, `drag` 5, `has-support` 3, `has-overline` 3, `command` 2, `lead-large` 1;
  - `button/`, beyond the link button's: `wide`, `narrow`, `focus-visible` and `open`.

  `has-support` and `has-overline` are states that a slot's content gives, so the render would have to read the host's children. `drag` and `focus-visible` only arise in interaction, so a prerendered root never needs them.

**What else the root needs, which `:state()` doesn't cover:**

1. **The container's sheet.** A navigation item's sizes, type and colours come from its container: the rail's and the bar's sheets set its custom properties through `::slotted(mx-navigation-item)`, and the rail's `:host` sets custom properties that those read. Before the container upgrades, neither applies, and the item drew 45×24 in the rail.
   - The render now reads the container's built sheet. For the container's attributes, it keeps the declarations of `::slotted(mx-navigation-item)` and the custom properties of `:host`, and puts them in a second `<style>` in the item's root, as `:host{…}`.
   - That's 48 declarations and 1,769 bytes raw for a collapsed rail, 60 and 1,988 for an expanded one, and 33 and 1,051 for a bar.
   - It walks the minified sheet's nesting, and leaves out rules inside an at-rule.
2. **The container's placement of the item.** The rail stretches its items, and the bar gives them equal columns, in their own shadow trees. A prerendered item's host is `display: contents`, so the site's `:not(:defined)` rules for the rail and the bar now place the item's anchor, through `::part(impl)`.
   - **So `chrome.styles.css` keeps two `:not(:defined)` rules for a prerendered element,** against PL-6's second row. They are the containers' rules, which the prototype keeps, as the plan's Q1 (a) says.
3. **The sheets that a hook adds.** `useRipple` pushes the ripple's sheet into `adoptedStyleSheets` after `useCore`. The root's copy lacked it at first, and each link button was 8px wider before the upgrade.
   - Its `--mx-wo`, `--mx-wm`, `--mx-wn` and `--mx-wp` were missing. The ripple's `:host` rule sets them, and they were the property differences that showed.
   - The render now lists the ripple's sheet. `useAriaNotifyPolyfill` and `useNotchedOutline` push sheets the same way.
4. **The custom properties that a script registers.** `elevation.runtime.ts` registers `--_level` (built as `--mx-sm`) with `CSS.registerProperty`, when the element's module runs. Unregistered, `box-shadow` was invalid and computed `none`. A shadow tree's `@property` rule is ignored, so the root can't carry it.
   - The render's shim collects the registrations, and `prerenderProperties()` gives them as `@property` rules, which the site puts in `<head>`.
   - That left 23 pixels in Chromium, on the outlined button's anti-aliased corners, at most 2 of 255 in a channel. A control screenshot a frame apart differs by 0, so the 23 come from the upgrade. Firefox and WebKit differ by 0.

The fixture of P1-c covers the contexts:

- link buttons: the default, `outlined`, `text`, `tonal`, `elevated`, `xsmall`, `large` with `square`, `disabled`, and one with an `aria-label`;
- navigation items, selected and not, in a collapsed rail, an expanded rail and a bar.

## P1-c — the upgrade over a declarative root

[`checks/p1-c-upgrade.txt`](checks/p1-c-upgrade.txt), from [`probes/p1-c-upgrade.ts`](probes/p1-c-upgrade.ts), on a fixture that [`probes/fixture.ts`](probes/fixture.ts) writes. The fixture's containers are defined. The two link elements are defined only after the probe reads them.

|  | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `attachShadow` returns the declarative root | 15 of 15 | 15 of 15 | 15 of 15 |
| `delegatesFocus`, before and after | true | true | true |
| The root's children after | the template's (`a`) | as Chromium | as Chromium |
| Boxes that move, same task as the definition | 0 | 0 | 0 |
| Boxes that move, two frames after | 0 | 0 | 0 |
| Pixels that differ | 23, ≤ 2/255 (P1-b, 4) | 0 | 0 |
| Roots that serialize as a script-created element's (PL-2) | 15 of 15 | 15 of 15 | 15 of 15 |
| Enter on the focused link, before the definition (PL-1) | goes to `#b0` | as Chromium | as Chromium |
| A click on a navigation item, before the definition (PL-1) | goes to `#c1` | as Chromium | as Chromium |
| Focus after the upgrade, with the anchor focused | kept, `:focus-visible` | kept, `:focus-visible` | kept, `:focus-visible` |
| Focus events during the upgrade | `focusout`, `focusin` | `focusin` | `focusin` |

**The focus was lost without a fix.** `attachShadow` removes the declarative root's children, and the focused anchor is one of them. Each engine then put the focus on `<body>`.

The prototype's fix is in `useShadowDOM`:

- before `attachShadow`, it records the focused element's position, as child indices below the root, skipping style elements;
- after the template is cloned in, it focuses the element at the same position;
- it does so in a microtask, because the anchor is focusable only once its `href` is written, after the constructor.

`:focus-visible` holds in each engine. Chromium fires a `focusout` and a `focusin` on the host; Firefox and WebKit fire only a `focusin`.

This changes `@ydinjs/core` for every element (_For the architect_, 2). Core's 585 tests and material-x's 591 button and navigation behavior tests pass in Chromium.

## P1-d — the build's interface

[`checks/p1-d-assets.txt`](checks/p1-d-assets.txt), from [`probes/p1-d-assets.ts`](probes/p1-d-assets.ts).

**How the render reads the build:**

- It imports the package's built modules, with `with { type: 'html' }` and `with { type: 'css' }`. The package's build resolves those imports to the chunks that the elements import, so there is no second copy of a template or a sheet.
- Those modules call `document.createElement('template')` and `new CSSStyleSheet()` at evaluation, and the elevation module calls `CSS.registerProperty`. The render installs a shim of the three for the evaluation, reads `innerHTML` and the sheets' text, and removes the shim.
- **Plain Node:** no DOM global before the render, and none after. The first render takes 6 to 10 ms, with the modules' evaluation, and each render after that 65 to 200 µs.
- **The sheets agree** in each engine, rule for rule and in order, compared through each engine's CSSOM. A link button adopts 13 sheets of 47 rules, and a navigation item 3 sheets of 19 rules.

**What it duplicates:** the render lists each element's sheets in the order that the element adopts them: `useButtonCore`'s order, then the variants', then `useCore`'s `host.css`, then `useRipple`'s. It also lists the modules that register properties, and each container's sheet.

That list is a second source for something that the element's module already knows. P1-d's probe catches drift, but only for the fixture's elements.

The element modules could export their style list and their template, or the build could emit a manifest for each element. Either one changes the package's public surface (_For the architect_, 3).

**What changes with #580** (`repo:RD-136`):

- Property 7 composes a template per importing module: the element's module imports a variant of `link-button.tpl.html`, with its parts filled, and `.tpl.html` itself stays as it is.
- **So the render's direct import of `link-button.tpl.html` would give the template without its parts,** the ripple's `<div>` among them. The prototype's roots would then serialize differently from a script-created element's, and PL-2's browser row would fail.
- The render must read the composed variant. Each of these needs a design:
  - the element's module exports it;
  - the render's own module lists the same parts with `@withParts`, which is a second list;
  - the build emits each element's composed template under a stable name.
- The sheet list is unaffected: #580 moves markup, not sheets.

## P1-e — the limit

[`checks/p1-e-crawlers.txt`](checks/p1-e-crawlers.txt), from [`probes/p1-e-crawlers.ts`](probes/p1-e-crawlers.ts), on both builds.

**parse5 8.1.1,** which Astro's toolchain uses:

- `<template shadowrootmode>` is a `template` element in the tree, and its anchor is in the template's `content`, not in the tree.
- A walk of the tree finds 6 `<a href>` on the home page. A walk that goes into each template's content finds 17.
- The navigation items' `href`s are only inside the templates. The hosts carry each `href` too, because the site writes it on the host.

**cheerio 1.2.0** (a link extractor on parse5):

- `$('a[href]')` finds 17, the roots' anchors included, and `$('template a[href]')` finds 0. Its selectors see into the template content, and its descendant combinator doesn't cross into it.
- **`.text()` of a link button includes the root's whole `<style>`:** 12,896 characters, ending with the label "Storybook". So a link checker or a crawler that takes link text from the host reads the CSS. With a `<link>` in the root, the text is "Storybook".

**A browser** (what a crawler that renders reads), scripts off:

- Each engine's accessibility tree has `link "Storybook"` (`/url: /material-x/storybook/`) and `link "Home"`.
- There are 13 links by role, and 14 with scripts on. The 14th is the rail's `mx-link-fab`, which this prototype doesn't render.

## The plan's rows, as far as P1 reaches them

| Row | In P1 |
| --- | --- |
| PL-1 | Both elements, scripts off and before the definition: the link and its name in each engine's accessibility tree, Enter and a click follow `href`, and the render writes `aria-current` and `aria-label` on the anchor. `target` and the disabled link are rendered (`disabled` gives `role="link"` and `aria-disabled` without `href`), but no row covers them yet. |
| PL-2 | The browser row holds (15 of 15). The root declares `shadowrootdelegatesfocus`. No Node row yet. It changes with #580 (P1-d). |
| PL-3 | Holds for the fixture's contexts in each engine, with 23 near-identical pixels in Chromium. On the site it holds except in the expanded rail at ≥ 840px (P1-a). |
| PL-4 | Holds with the `useShadowDOM` fix (P1-c). |
| PL-5 | No element's module imports `prerender/prerender.js`. The size bench wasn't run. Bytes: P1-a. |
| PL-6 | G1, with scripts off: the chrome's material-x links are links. The second row doesn't hold: the containers' two `::part(impl)` rules remain (P1-b, 2). |

## For the architect

1. **A layout that the page decides at a breakpoint.** The rail expands at ≥ 840px by script, and before the prototype the site drew that with `@media`. A prerendered item draws the layout that its marker names. Options:
   - the render also takes a media query for a second context, and emits the layout rules under it;
   - a container that decides its layout without a script;
   - accept the shift on the pages that expand the rail.
2. **The focus across the upgrade** needs a change to `@ydinjs/core`'s `useShadowDOM`, as P1-c describes. The prototype's version restores the focus in a microtask, and Chromium fires `focusout` and `focusin` on the host. It may belong to RD-143's mechanism.
3. **One source for each element's sheets and template.** The render lists the sheets a second time today, and #580 makes the template reachable only through the element's module (P1-d).
4. **What an element takes from outside its root:** a container's sheet, a hook's pushed sheet and a registered property (P1-b, 1 to 4). Each one is part of RD-143's mechanism for the other four elements, and the list may grow:
   - `mx-link-fab` sits in the rail's `fab` slot;
   - a list item sits in a list.
5. **The marker attribute's name and life.** `data-mx-state` stays on the host after the upgrade, and the site's rail script keeps it current. Removing it at the upgrade would be one more line in the elements' scripts.

## Checks run

- **Format, lint and typecheck** of every changed file, as `handoff.md` says: material-x, core and the site.
  - Lint reported four errors in my new code: `no-dynamic-delete` and `no-confusing-non-null-assertion` in `prerender.ts`, `logical-assignment-operators` in `useShadowDOM.ts`, and `TS7006` in the site's `prerender.ts`. I rewrote each statement. No rule is disabled.
  - The site's `.astro` and `.css` files are outside its lint configuration, which warns that it ignores them.
- **Tests:**
  - `@ydinjs/core`: 585 of 585.
  - material-x `test-behavior tests/button tests/navigation`, Chromium: 591 of 591.
  - The site's `just test`: 99 of 100. G5 at `/components/`, 1280px fails, as P1-a's gap says. One full run also timed out on G5 at 700px, which passed alone and on the next full run.
- **The probes** ran in Chromium, Firefox and WebKit, through Playwright. Each probe's rows depend on what each engine does, which is what P1 asks. The site's and the packages' test suites ran in Chromium only.

## Scratch

The link-mode build that P1-a and P1-e read lives in the session's scratchpad, not in the tree. `MX_PRERENDER_STYLES=link aube exec astro build --outDir dist-link` from `packages/site` rebuilds it. The probes' fixtures are written under the system's temporary directory.

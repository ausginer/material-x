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

---

# Prototype P2: the snapshot

**Prototype P2 of [`repo:RD-143`](../decisions/RD-143.md) (#570), for the owner's evaluation.** The plan's [_After P1_](prerender-links-plan.md#after-p1-the-snapshot-2026-12-07) names it. Built by the implementer on 2026-12-07, on `material-x/prerender-links-1` from `8ece29733`, with `RD-143` as amended at `92e3d8bfe`, the second amendment of that day, which allows a popover that a script opens while the page loads. The code is provisional. Each file that it adds says `PROTOTYPE P2`.

## The result in short

- **The site's build serializes every open root on its pages,** 33 on each of the six pages. It names no element and imports no material-x module. Two builds write the same bytes. Each page, without its roots, markers and `@property` rule, is byte for byte the page that Astro wrote.
- **Before the upgrade, every element draws its upgraded box,** in Chromium, Firefox and WebKit, with scripts off and with scripts on before the definitions load. This holds at 412, 800 and 1280px on `/`, and at 412 and 800px on `/components/`. The exception is Q2: the expandable rail at 1280px. Under Q2 (b), with scripts on, it holds there too.
- **The weight:** 173.7 kB raw and 7.1 kB brotli on each page. P1's 11 roots added 3.7 kB brotli.
- **The time:** about 2.3 s added to a 1.3 s `astro build` for six pages, or 0.35 s a page.
- **At the stopping boundary:** the site's row G3 fails at 840px with scripts off, which isn't one of the plan's exceptions. The cause is Q2's, as the plan says. See _The stopping boundary_.

## Launch

From the repository root, after `aube install`:

```sh
(cd packages/core && aube exec just build)
(cd packages/material-x && aube exec just build)
cd packages/site && aube exec just build && aube exec astro preview --host
```

The site is then at `http://localhost:4321/material-x/`. `just build` runs `astro build`, whose last step is the snapshot, and then Pagefind.

- **Q2 (b):** `MX_SNAPSHOT_RAIL=b aube exec just build`.
- **Without the snapshot:** `MX_SNAPSHOT=off aube exec just build`.
- **With scripts off:** P1's viewer, `node .plan/prerender-links-1/probes/view.ts --no-scripts [--engine=firefox|webkit] [url]`.

## What P2 changes

- **Removed from P1,** as the plan lists: `packages/material-x/src/prerender/` with its `files.json` and `package.json` entries, the site's `LinkButton.astro`, `NavigationItem.astro`, `src/chrome/prerender.ts` and `src/pages/mx-styles/`, the `@property` rule of `Page.astro` and the marker loop of `rail-expansion.ts`. Every `:not(:defined)` rule of `chrome.styles.css` is removed too, because every material-x element on the site is serialized. The two `::part(impl)` rules that remain anchor the search view, and they place no item.
- **Kept from P1:** `useShadowDOM`'s focus restore, and G5's skip of a root's style elements.
- **The snapshot,** in `packages/site/src/snapshot/`:
  - `integration.ts` is an Astro integration. At `astro:build:done` it runs `snapshot.ts` in Node, over the built `dist/` with the site's base. Node runs the snapshot, not Vite, so the functions that it sends to the page reach the page as written.
  - `snapshot.ts` serves `dist/` at the base and opens each page in Playwright's Chromium at 800×900. It checks the page's rest and that the page is unchanged, serializes it, and splices the roots, markers and `@property` rules into the HTML that Astro wrote, at offsets that parse5 gives. It writes no page if any page fails, and names each failure.
  - `page.ts` holds the functions that run in the page:
    - `record`, an init script, keeps each sheet's text from `replaceSync` and `replace`, marks a sheet that `insertRule` or `deleteRule` changes after its text, keeps each `attachInternals` result and each `CSS.registerProperty` definition;
    - `checkRest` waits, for at most 10 s, for no element to be undefined, the fonts to load and no animation to run. It then reports what is still undefined, focused, running or scrolled, and lists the open popovers for the report. It presses, focuses, scrolls and opens nothing;
    - `findChanges` compares the light DOM with the built HTML, as `DOMParser` parses it;
    - `serialize` writes each root: a `<style>` for each adopted sheet's given text, in adoption order, with `:state(x)` read as `[data-snapshot-state~="x"]`, then `getHTML({ shadowRoots })` over every root of the page, so a nested root is a nested declarative root. It writes `shadowrootdelegatesfocus` and `shadowrootclonable` as the root has them, and each element's states as its marker.
  - The marker is `data-snapshot-state`. A page that already uses it fails.
- **The site's repairs from P2-c:** `extended="closed"` on the FAB and `layout="docked"` on the search view are in the page's HTML, and the search results module creates its `mx-list`.
- **Q2 (b):** `src/chrome/rail-early.ts` and the flag in `Page.astro`.
- **`astro.config.ts`** installs the integration. It adds no client code, so the pages still ship no Astro runtime.

## P2-a — the sheets' text

[`checks/p2-abd-build.txt`](checks/p2-abd-build.txt), from [`probes/p2-build.ts`](probes/p2-build.ts). The probe read 32 distinct sheets that the pages' roots adopt. Before comparing, it passes the given text and the text of Chromium's CSSOM through lightningcss, so that differences of serialization alone don't count. I checked each remaining candidate against the CSSOM's text.

| Sheet | Given text | Chromium's CSSOM |
| --- | --- | --- |
| `mx-icon` | `-moz-osx-font-smoothing: grayscale` | **dropped** |
| `mx-icon` | `word-wrap: normal` | `overflow-wrap: normal`, the alias |
| `.host` of the search bar, the icon button, the FAB and the navigation item, and `.field` of the search view | `all: unset` | **Chromium's longhands**, each `unset`, and no `all` |
| the FAB's `extended` sheet | `transition-property: grid-template-columns,gap`, then `transition: …` | the later shorthand's `transition-property: opacity`. The given text overrides it too, in every engine |

- **So today's sheets need the given text in two places.** The Firefox-only `-moz-osx-font-smoothing` would be lost. `all: unset` would reset only the properties that Chromium knows, and a property that only Firefox or WebKit has would keep its value in those engines.
- **An observation outside P2:** in the extended FAB, `transition-property: grid-template-columns,gap` has no effect in any engine, because the `transition` shorthand after it resets the property. It isn't the snapshot's, and I left it as it is.

## P2-b — the states

Same check file. The markers on the six pages:

| Element | Marker |
| --- | --- |
| `mx-top-app-bar` | `has-default has-trail` |
| `mx-search-bar` | `has-icon has-default has-trail` |
| `mx-icon-button`, `mx-switch-icon-button` | `standard` |
| `mx-link-button` | `text`, or `outlined` |
| `mx-navigation-rail` | `has-fab has-default` |
| `mx-link-fab` | `extended` |
| `mx-navigation-item` | `vertical`, or `selected vertical` |
| `mx-search-view` | `has-lead has-default` |

- **States that a slot's content gives** (`has-*`), which P1 would have had to read from the host's children, come from the running element, with no list.
- **The bar's items are `vertical`,** as the page has them at 800px, where the bar isn't shown.
- **The site's own sheets read no `:state()`:** `theme.css` and the inline chrome sheet have none, so the snapshot rewrites nothing of the site's.

## P2-c — what the page's scripts change

[`checks/p2-c-page-changes.txt`](checks/p2-c-page-changes.txt), from the snapshot's report mode. Before any repair, each page had:

| Finding | Whose | What was done |
| --- | --- | --- |
| `extended="closed"` added on `mx-link-fab` | the site's `rail-expansion.ts` | The HTML has it. The script writes the same value there. |
| `layout="docked"` added on `mx-search-view` | the site's `search-entry.ts`, at 600px and wider | The HTML has it. The script removes it under 600px. |
| `mx-list` undefined after 10 s | the page held it, and only the results module, loaded at the first search, defines it | The results module creates the list. |
| a sheet of `mx-switch-icon-button` with no given text | an empty `new CSSStyleSheet()`, which the CSS plugin builds for a file with no rules | A constructed sheet that was never given a text and has no rules is serialized as nothing. One with rules still fails. |
| a popover open: `mx-top-app-bar`'s `.scroll-start` | the element's own script, on connection | Allowed by `RD-143` property 2 as amended at `92e3d8bfe`. Listed, not a failure. |

**No element's script writes outside its root on the site's pages.** Each change came from the site's scripts or HTML, and a change of the site removed it.

## P2-d — the weight and the time

Same check file. Bytes, raw / gzip / brotli:

| Page | Without | With | Added |
| --- | --: | --: | --: |
| `/` (33 roots) | 7,666 / 2,454 / 1,953 | 181,429 / 12,744 / 9,040 | 173,763 / 10,290 / 7,087 |
| `/components/`, the largest | 7,727 / 2,488 / 1,992 | 181,490 / 12,784 / 9,079 | 173,763 / 10,296 / 7,087 |

- **Every page adds the same, within 60 bytes,** because the roots are the chrome's.
- **The roots repeat** (eight navigation items in the rail, eight in the bar), and that repetition compresses: 7.1 kB brotli for 173.7 kB raw.

**The time,** `astro build` alone, warm, three runs each, in this container:

| Build                     | Runs                |
| ------------------------- | ------------------- |
| `MX_SNAPSHOT=off`         | 1.7 s, 1.3 s, 1.3 s |
| with the snapshot         | 4.1 s, 3.9 s, 3.6 s |
| with the snapshot, Q2 (b) | 4.1 s, 3.3 s, 4.0 s |

The snapshot logs 2.1 s for six pages, of which about 0.35 s a page. Chromium's start is in it.

**CI:** only the `chromium` job of `verify.yml` builds the landing site, through the site's rows, and that job already installs Chromium through `.github/actions/browser`. The `firefox` and `webkit` jobs select `*/firefox` and `*/webkit` projects, which don't include the site's. No workflow deploys the landing site yet. A job that builds it would need Playwright's Chromium and its system dependencies, as `verify.yml`'s `chromium` job installs them. The site's `package.json` names neither `playwright` nor `parse5`, which the snapshot imports and the root's `devDependencies` hoist. The production unit adds them to the site's manifest.

## P2-e — the drawing

[`checks/p2-ef-drawing-a.txt`](checks/p2-ef-drawing-a.txt) and [`checks/p2-e-drawing-b.txt`](checks/p2-e-drawing-b.txt), from [`probes/p2-drawing.ts`](probes/p2-drawing.ts). For each element of the light DOM with a root, the probe reads its border box and its root's `part` elements' boxes, and the pixels inside them. It compares scripts off, and scripts on with every definition held back, against the upgraded page.

**Q2 (a), the default build.** Boxes that differ / pixels that differ inside the boxes:

| Page, width | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `/`, 412 | 0 / 0 | 0 / 0 | 0 / 0 |
| `/`, 800 | 0 / 0 (held: 62 px, ≤ 7/255) | 0 / 0 | 0 / 0 |
| `/`, 1280 | 0 / 0 | 0 / 0 (held: 575 px, ≤ 87/255) | 0 / 0 |
| `/components/`, 412 | 0 / 0 | 0 / 0 | 0 / 0 |
| `/components/`, 800 | 0 / 0 | 0 / 0 | 0 / 0 |
| `/components/`, 1280 | **off 10 / 17,559; held 9 / 15,975** | **off 10 / 17,630; held 9 / 16,391** | **off 10 / 17,494; held 9 / 15,957** |

- **The `/components/` row at 1280px is Q2.** With scripts off, the rail stays collapsed at 96px, and the upgrade widens it to 220px and lays its items out horizontally. With scripts on and the definitions held, `rail-expansion.ts` has already written `expanded`. So the rail's root draws 220px, and the items still have their `vertical` markers: 96px items of 64 to 80px in a 220px rail, against 220×56 after. The content beside the rail moves when the rail widens.
- **The small pixel counts are unexplained, and they didn't repeat.** In a first, identical run they came out elsewhere: Chromium `/` at 1280px 158 px (≤ 27/255) with scripts off and held, and Firefox `/components/` at 800px 90 px (≤ 87/255). In this run those cells are 0. No box moved with them. I didn't isolate them. The Google fonts, which load from the network, are the first thing to rule out.

**Q2 (b)** (`MX_SNAPSHOT_RAIL=b`), at 1280 and 800px on `/components/` and `/`, in each engine:

- **with the definitions held:** 0 boxes and 0 pixels differ everywhere, the expanded rail at 1280px included;
- **with scripts off:** the rail at 1280px is collapsed, as under (a), 10 boxes. No script runs, so (b) can't change that.

So (b) closes the gap with scripts on, and doesn't close it with scripts off. Only a rail that decides its expansion without a script, Q2 (c), would close both.

## P2-f — the order

Same files. The probe holds every definition back, then defines them all in one task, containers first or items first. It reads the boxes before the first definition and then:

1. at once, after the last;
2. after 20 microtask turns, still in that task;
3. in the first frame's animation callbacks;
4. once settled.

| Read | `/` and `/components/` at 800px, `/` at 1280px | `/components/` at 1280px |
| --- | --- | --- |
| 1. at once | 14 or 18 boxes differ | 18 |
| 2. after the microtasks | 0 | 9, Q2's |
| 3. first frame | 0 | 9, Q2's |
| 4. settled | 0 | 9, Q2's |

The two orders give the same numbers, in each engine.

- **Nothing that a frame shows differs, in either order.**
- **A read at once, before the microtasks, differs.** The upgraded items have no custom state yet, and the declarative root's styles, which read the marker, are gone: `attachShadow` removed them. A navigation item is 96×56 at that moment, not 96×64, and the search bar's and the switch's parts have no box. The elements write their states in microtasks that the definitions queue.
- **PL-4's row says "in the same task".** Read at once, it fails. Read once the definitions' microtasks have run, it holds. Which one the row means is the architect's ruling (_For the architect_, 2).

## PL-7 — the fixture

[`checks/p2-fixture.txt`](checks/p2-fixture.txt), from [`probes/p2-fixture.ts`](probes/p2-fixture.ts). This is a probe in place of the production unit's rows.

- **The build fails and names each failure:**
  - `inserted.html: x-odd: sheet 0 was changed after its text`;
  - `never.html: x-never is still undefined`;
  - `writes.html: html > body > x-odd: added data-late="1"`.
- **The page that passes is serialized.** `ok.html` is written even though the other pages fail. That is a departure from "writes no page if any page fails", which I describe in the next section.
- **Chromium's unparsed declaration is kept:** `-moz-osx-font-smoothing:grayscale` is in `x-odd`'s root.
- **The marker and the delegation:** `<x-odd data-snapshot-state="on"><template shadowrootmode="open" shadowrootdelegatesfocus>`.
- **The popover row,** in each engine: `x-pop`'s popover, which it opens on connection, is serialized without a failure. It is closed with scripts off (`:popover-open` false, no box) and open once the element upgrades.

## Departures and limits

- **A page that passes is written even when another fails.** The build still fails. For production, the snapshot should write nothing until every page passes, so that a failed build leaves no half-serialized `dist/`.
- **The recorder sees `insertRule` and `deleteRule`,** not a change through a rule's `style` or `cssText`, or through `CSSGroupingRule.insertRule`.
- **The unchanged-page check compares the light DOM's elements, attributes and text.** It doesn't read comments' text, the `<template>` content of the page, or properties that a script sets without an attribute.
- **The rest check doesn't blur, scroll or close anything.** A page that a script scrolls or focuses fails.
- **The `@property` rules** are written as the definitions give them, in the order of registration, with `syntax:"*"` when a definition has none.

## The plan's rows, as far as P2 reaches them

| Row | In P2 |
| --- | --- |
| PL-1 | No row run for the snapshot. On `/`, each of the 12 link roots (3 link buttons, the FAB, 8 navigation items) has its anchor with its `href`. P1's PL-1 readings were on P1's render, and the fixture's other three link elements aren't built yet. |
| PL-2 | Each root is the running element's own. On `/`, the 12 link roots all have `shadowrootdelegatesfocus`. No row compares the upgraded root yet. |
| PL-3 | P2-e, in each engine at three widths on two pages: holds except Q2's cell and the unrepeated pixel residues. |
| PL-4 | First row: `useShadowDOM`'s focus restore is kept, and P2 didn't run it again. Second row: P2-f, which holds once the microtasks have run. |
| PL-5 | No material-x `prerender` entry. The snapshot names no material-x module. P2-d gives the bytes and the time. The size bench wasn't run. |
| PL-6 | `chrome.styles.css` has no `:not(:defined)` rule. The two remaining `::part(impl)` rules anchor the search view. G1: the site's rows pass. G5: fails at 1280px on `/components/`, as Q2 (a) says. **G3: fails at 840px with scripts off** (below). |
| PL-7 | Same bytes twice; each page without the snapshot is the built page; the fixture's three failures, its unparsed declaration and its popover; the markers and the `@property` rule on the site. |

## The stopping boundary

**Reached:** _"a row of the site or the package that passed at `4ba656afc` fails, other than G5 at 1280px."_

- **The row:** G3, _should show only the 220px rail on /components/ at 840px, scripts off_. It reads `railWidth` 96, not 220.
- **Why it passed at `4ba656afc`:** P1 kept the rail's `:not(:defined)` rule, which gave it 220px at 840px and wider. `RD-143` property 6 removes that rule. The serialized rail is collapsed, because the snapshot's viewport is 800px.
- **The cause is Q2's,** as the plan's Q2 says: _"With scripts off, the rail stays collapsed at every width."_ (b) doesn't change it, because no script runs. Only (c) would.
- **What I didn't do:** I changed no row. The site's other 98 rows pass, and G5 at 1280px fails as expected.

The other two conditions weren't reached:

- No element's script writes outside its root (P2-c).
- No serialized element draws differently in an engine for a reason that its sheets' text and marker don't explain, except the small pixel residues of P2-e. Those didn't repeat between two runs, and no box moved with them.

## For the architect

1. **Q2 and G3.** At 840px and wider, the plan's Q2 decides the expandable rail with scripts on, and G3's scripts-off row needs a ruling of its own. G5's exception doesn't cover it.
2. **PL-4's "same task".** Read at once after the definitions, the layout differs, because the elements write their states in microtasks. Read once those microtasks have run, before any frame, it agrees in each engine and in either order.
3. **The given text is needed** on today's sheets for `-moz-osx-font-smoothing` and for `all: unset` (P2-a).
4. **A failed snapshot writes the pages that passed.** Production should write all or none.
5. **The site's manifest** should name `playwright` and `parse5`, which the snapshot imports.

## Checks run

- **Format, lint and typecheck** of every changed file of the site, as `handoff.md` says.
  - `just lint` leaves five errors in `src/snapshot/page.ts`: `@typescript-eslint/unbound-method`, on the engine's own methods that the recorder keeps and calls with `.call(this, …)`. That is how the recorder wraps them, so I didn't work around the rule.
  - Earlier lint errors that I fixed by rewriting statements: `no-await-in-loop`, `no-console`, `func-names`, `func-name-matching` and `no-unnecessary-type-conversion`. The one loop that awaits on purpose, one page at a time, carries a disable comment.
  - `just typecheck`, tsrs and `astro check`, has 0 errors.
  - The `.astro` and `.css` files were formatted. The site's lint configuration ignores them.
- **Builds:** core and material-x built. The site builds with the snapshot, with Q2 (b) and without the snapshot.
- **The site's `just test`, in Chromium:** 98 of 100. G3 at 840px with scripts off and G5 at 1280px fail, as above.
- **The probes** ran in Chromium, Firefox and WebKit through Playwright, P2-a, P2-b and P2-d in Chromium. Material-x's and core's suites weren't run: P2 changes neither package's source, except the removal of P1's `prerender` entry.

# Production

**The production unit of [`repo:RD-143`](../decisions/RD-143.md) (#570),** as the plan's [_After P2_](prerender-links-plan.md#after-p2-the-production-unit-2026-12-07) states it, with `RD-143` as amended a third time and `repo:RD-139` property 4 as restated, at `cfdd5065f`. Built by the implementer on 2026-12-07, on `material-x/prerender-links-1`, after merging `origin/main` at `948d3d269`. No file says `PROTOTYPE` now.

## The result in short

- **Every row of _After P2_ has a test, and each passes in Chromium:** 226 of the site's rows, 106 of them new (`checks/production-rows-chromium.txt`), and core's 317 controller tests, 3 of them new. Firefox and WebKit run in CI.
- **Each witness that the plan names fails its row** (`checks/production-witnesses.txt`).
- **The cost:** about 173.5 kB raw and 7.1 kB brotli on each page, as in P2. The snapshot adds 2.7 to 3.6 s to a 4 s `astro build` of six pages. The six link elements grow by 116 to 133 B brotli each, and `useShadowDOM`'s entry by 111 B, for property 4's focus restore (`checks/production-cost.txt`).
- **The stopping boundary wasn't reached.**

## The merge of `main`

- **One conflict,** in `packages/site/src/styles/chrome.styles.css`. On `main`, #586 rewrote the rail's and the bar's `:not(:defined)` rules for a rail that is always collapsed. P2 had removed those rules. `RD-143` property 6's side is kept, as the plan's design says, so the file has no `:not(:defined)` rule.
- **`main`'s side for the rail:** `rail-expansion.ts` is gone, and G3 and G5 are as #586 wrote them.
- **After the merge, before any change,** the site's G3 failed its eight rows with scripts off at 600px and wider. `fabWidth` read 0, because G3 measures a `display: contents` host by its root's first element, and that element was a `<style>` in P2's roots. With the styles at the end of each root, G3 passes. No package row failed.
- **#580's composed templates and `@withParts`** change nothing for the snapshot. PL-2's rows hold, so the stopping boundary's first condition isn't reached.

## What changed from P2

The design is _After P2_'s, with no departure:

- **`page.ts`:**
  - the recorder keeps the given texts, the internals and the registrations. It doesn't wrap `insertRule` or `deleteRule` any more;
  - `serialize` compares each adopted sheet's rules with the rules that a new sheet parses from its given text, in the same page, and a difference fails the page with the element and the sheet's index;
  - the `<style>`s are appended after the root's own nodes;
  - the report-only fields are gone (`sheets`, `openPopovers`);
  - each `@typescript-eslint/unbound-method` report on the recorder's kept native methods has a disable comment that gives the reason.
- **`snapshot.ts`:**
  - `serializePages` serializes every page and returns the HTML, writing nothing;
  - `snapshot` writes the pages only when every page has passed, and otherwise throws with every failure named;
  - Playwright's routing aborts every request whose origin isn't the served build's, and Chromium's `--host-resolver-rules` resolves no host but `127.0.0.1`, so a page's `preconnect` doesn't leave the machine either;
  - the `isNetworkAllowed` option turns both off. Only the rows use it;
  - `MX_SNAPSHOT_REPORT`'s report mode is gone, because no row reads it.
- **`integration.ts`:** `MX_SNAPSHOT=off` stays, because the rows build the site's pages without the snapshot to compare with.
- **Removed:**
  - `src/chrome/rail-early.ts`, and `Page.astro`'s `MX_SNAPSHOT_RAIL` flag and its imports;
  - G5's skip of a root's style and link elements in `chrome.node.test.ts`. G5 measures a root's first element again.
- **`@ydinjs/core`'s `useShadowDOM`:** the focus restore stays, without its skip of style and link elements. A serialized root's styles come after the template's nodes, so a child's index in the old root is its index in the new one. Its comment no longer says `PROTOTYPE P1`.
- **The site's `devDependencies`:**
  - `playwright` 1.65.0 and `parse5` 8.1.1, at the root's versions;
  - `pngjs` 7.0.0 and `@types/pngjs` 6.0.5, which the drawing rows use to compare the pixels inside each box. Before this, `pngjs` was only a transitive dependency.
- **Comments:** `search-entry.ts`, `search-results.ts` and `chrome.styles.css` cite `RD-143`'s properties in place of prototype P2.

## The fixture

`packages/site/tests/fixture/` is an Astro project that the site's own integration serializes, at the base `/fixture/`. It isn't published. Its `astro.config.ts` chooses its pages through `SNAPSHOT_FIXTURE`:

- **`pass/`** serializes:
  - `links` holds `mx-link-icon-button` with `download`, `target` and `aria-label`, `mx-link-card`, and a selected and a `target` `mx-list-link-item`;
  - `contexts` holds the contexts that _After P1_ lists: each `color` and `size` of the two buttons, `shape="square"`, the icon button's `width`, the FAB's `extended` by `size`, the card's variants, a selected and an unselected list item, and a selected and an unselected navigation item in a collapsed rail, an expanded rail and a bar;
  - `edge` holds the fixture's own elements from `elements.ts`, an elevated `mx-link-button` and a stylesheet at `http://127.0.0.1:1/remote.css`. Its own elements are `x-pop`, whose popover opens on connection and draws nothing, as `mx-top-app-bar`'s sentinel does; `x-odd`, which has a Chromium-unparsed declaration, a custom state and a grouping rule; and `x-late`, which writes its state in a later task.
- **`fail/`** makes the build fail. It has `ok`, `never`, `writes`, and one page for each of the five ways to change a sheet: `insert-rule`, `delete-rule`, `grouping-rule`, `set-property` and `css-text`.

The rows' global setup, `tests/support/build-site.node.ts`, also builds these into `tests/fixture/dist/` on each run, which `.gitignore` ignores:

- the site without the snapshot (`site-astro`);
- the passing fixture with and without the snapshot (`pass`, `pass-astro`);
- the failing fixture without the snapshot (`fail-astro`);
- the failing fixture with it (`fail`). This build is expected to fail, and its output is given to the rows.

## The rows

The tests are in three files:

- `tests/rows/snapshot.node.test.ts`, the site's pages, in each engine;
- `tests/rows/snapshot-fixture.node.test.ts`, the fixture's pages, in each engine;
- `tests/snapshot.node.test.ts`, the rows that read the builds, once, in the Chromium project. `.scripts/vitest-config.ts` adds it beside `gates.node.test.ts`.

| Row | Tests |
| --- | --- |
| PL-1 | Home and Components at 1280px, scripts off and with the definitions held. Each `mx-link-button`, `mx-link-fab` and rail `mx-navigation-item` has the upgraded element's aria snapshot, which is a `link` with its name, and the same anchor attributes. The Tab order is the upgraded one, with each link reached once. A click and Enter follow `href` for each element type, a bar item at 412px included. A selected item's anchor has `aria-current="page"`. The fixture's `links` page does the same for the other three elements, with `download`, `target`, `aria-label` and `aria-current`. |
| PL-2 | After the upgrade, every root's `getHTML()`, nested ones included, is the root on the page without the snapshot: on Home and Components, and on the fixture's three pages. In the build: each of the six elements' roots declares `shadowrootdelegatesfocus`, and each root's `<style>`s are its last children, on the site and the fixture. |
| PL-3 | Home and Components at 412, 800 and 1280px, and the fixture's three pages at 1280px, scripts off and held, against the upgraded page. The border box of each host and anchor is compared, and so is every pixel inside those boxes. An image difference counts only when a second pair of pages repeats it. The elevated link button's `box-shadow` before the upgrade is its shadow after. |
| PL-4 | The focus row is on a serialized anchor of each of the site's three link elements. After the upgrade, the focus is on the host and the root's anchor. The row then focuses an element outside the host, reads that neither the host nor the anchor is focused, and `host.focus()` delegates to the anchor. The navigation item's row is expected to fail in Firefox (#622). The layout is read before the definitions, after 100 microtask turns in the defining task, and in the first frame. It is read on Home and Components at 800 and 1280px and on the fixture's `contexts`, with the containers first and with the items first. Witness: on the fixture's `edge`, only `x-late` differs after the microtasks. |
| PL-5 | A Node row finds no `prerender` in material-x's `exports`, `files` or `files.json`. A second one finds that no built `.js` file of material-x imports `playwright`, `parse5` or a `snapshot` module. The size bench, the bytes and the time are in the next section. |
| PL-6 | G1, G3 and G5 pass as `main` states them. With scripts off, PL-1 follows every chrome link type. `chrome.styles.css` has no `:not(:defined)` and no `::part(impl)` of a navigation item, rail or bar. With the definitions held, at 412 and 1280px, no host's marker differs from the page's HTML. |
| PL-7 | On Home and Components: each root's `<style>`s are the recorder's given texts, in order, with the marker for `:state()`; each host's marker is its custom states; each registered property is an `@property` rule in `<head>`. Each site and fixture page, without what the snapshot adds, is byte for byte what Astro wrote. A second serialization, and one with the refusal removed and the network available, give the site's bytes. The Chromium-unparsed declaration is in `x-odd`'s root. The failing build names all seven failures, and every page of `fail/`, `ok` included, is Astro's. `edge` with a counting server in place of the remote stylesheet is serialized with 0 requests, and with 1 or more once the refusal is removed. The popover is closed before the upgrade and open after it. |

## Witnesses

From `checks/production-witnesses.txt`. Each was run in Chromium, over a fresh build:

| Mutation | Fails |
| --- | --- |
| No marker on the hosts | 19 PL-3 rows, on the site and the fixture |
| No `shadowrootdelegatesfocus` | PL-2's two build rows, and PL-4's focus row for `mx-navigation-item` |
| `<style>`s at the start of the root | PL-2's two build rows on style placement |
| `useShadowDOM`'s focus restore removed | PL-4's three focus rows, and core's two new tests |
| The rule comparison removed | PL-7's five changed-sheet rows |
| Each page written as soon as it passes | PL-7's _write no page_ row. Two other rows fail as a side effect, because the mutation also writes into the directories that they read |
| The refusal removed | PL-7's _no request out of the served build_ |
| `x-late`'s state written in a later task | This is the row itself: only `x-late` differs after the microtasks |

**The PL-4 focus row was strengthened by its witness.** Without `shadowrootdelegatesfocus`, it at first passed, because the focus restore lands the focus on the anchor whether or not the root delegates. The row now also moves the focus off the host and calls `host.focus()`. Without the attribute, the navigation item fails that check. The link button and the FAB still pass it, because their `FocusForwarding` trait forwards the host's `focus()` to the anchor (the architect's ruling). PL-2's build rows catch the missing attribute for all six elements.

## PL-5 — the weight, the time and the size

From `checks/production-cost.txt`.

- **Bytes added, raw / gzip / brotli:**
  - the home page: 173,527 / 10,291 / 7,053;
  - the largest page, `/components/`: 173,527 / 10,295 / 7,076.
  - Every page adds the same within about 100 bytes, because the roots are the chrome's.
- **Time:** `astro build` takes 4.0 to 4.7 s without the snapshot and 7.3 to 8.2 s with it. The snapshot logs 2.7 to 3.6 s for six pages, Chromium's start included.
- **Size, Brotli bytes, against the merge base `948d3d269`:**
  - the link button +124, the link icon button +130, the link FAB +116, the link card +133, the list link item +121 and the navigation item +127;
  - `complete` +48;
  - core's `controllers/useShadowDOM.js` grows from 144 to 255 (+111).
  - Every one of these changes is `useShadowDOM`'s focus restore, property 4's handling. `RD-143` sets no ceiling.

## Readings and limits

- **Site scripts that write before the upgrade.** None does. Under 600px, `search-entry.ts` removes `layout="docked"` from `mx-search-view`, but after the view's upgrade: the module imports `@ydinjs/material-x/search/search-view.js` before its body, so the view is defined before `updateLayout()` runs. That makes it `RD-143` property 3's case, and the closed view draws nothing (the architect's ruling; this corrects the reading that the write comes before the upgrade). PL-6's row on the state reads the markers, which no script changes. PL-3 holds at 412px, where the view is closed.
- **`::part(impl)` in `chrome.styles.css`.** The two rules on `mx-search-bar` and `mx-search-view` anchor the search view. They hold the same before and after the upgrade, and they place no navigation item. `RD-143` property 6 removes the rules by which P1 placed a navigation item, and PL-6's row reads it so. The plan's row says _no `::part(impl)` rule for a serialized element_. If it means every such rule, these two need a ruling.
- **PL-4's microtasks** are a chain of 100 `await`s in the defining task. A definition that queues a deeper chain would be read early.
- **The fixture's failing build** waits the snapshot's 10 s bound on its `never` page, which adds about 10 s to each run of the site's rows.
- **Engines.** I ran every row in Chromium only. Firefox and WebKit run the two `rows/` files in CI.

## The stopping boundary

Not reached:

- After the merge, each root upgrades to the root on the page without the snapshot (PL-2).
- No element's script writes outside its root. The serialization's unchanged-page check passes on every site page.
- No serialized element draws differently before its upgrade in Chromium, and no image difference repeated.
- The bytes with the network available are the same.
- No row that passes on `main` fails.

## Checks run

- Format, lint and typecheck of every changed file, as `handoff.md` says:
  - `just lint` passes on the site's and core's changed files and on `.scripts/vitest-config.ts`;
  - the `.astro` and `.css` files were formatted. _Corrected:_ the site's ESLint configuration ignores the `.astro` files, but its oxlint doesn't. Six of the fixture's `fail/` pages failed `import(newline-after-import)`, and the remediation below fixes them;
  - the site's `just typecheck`, tsrs and `astro check`, has 0 errors. Core's typecheck passes.
- **Tests, in Chromium:**
  - the site's `just test --project rows`: 8 files, 226 passed;
  - core's controller tests: 317 passed, the 3 new `useShadowDOM` tests included.
- **Builds:** macros, the Vite plugins, the size-limit preset, box-quad, core, tproc and material-x; the site with the snapshot, and without it; and the fixture.

# The remediation of #612's feature proof

**The implementer's repair of the [feature proof](../reviews/prerender-links-1/feature-proof-claude.md)'s findings,** on 2026-12-07, at the architect's [ruling](review-ruling.md) (`d93d4b8b1`). No material-x source changes.

## `reviewer-1`: the site's build in the `firefox` and `webkit` jobs

- **`verify.yml`'s `firefox` and `webkit` jobs now install Chromium** through `.github/actions/browser` with `engine: chromium`, after their own engine and before their tests, whose global setup builds the site with the snapshot.
- **The install provides the build that the serialization launches,** so `snapshot.ts` keeps `chromium.launch()`. The action runs `playwright install chromium`, which installs the headless shell as well as the full build. The `chromium` job installs Chromium through the same action, and its site build passed in run 47825244001. Locally, `~/.cache/ms-playwright` holds `chromium-1254` and `chromium_headless_shell-1254` after the same install.
- **The change is under `.github/`,** so the owner merges the pull request.

## `reviewer-2`: PL-4's focus row

- **The row no longer calls `blur()`.** It focuses an element outside the host, a `<button>` appended to the body and then removed, and reads that the document's focus is that element and the root's is `null`. Then it calls `host.focus()`. The row reads `{ isKept, isCleared, isDelegated }`.
- **The navigation item's row is expected to fail in Firefox,** with `it.fails`, and its title names #622 there. The other two link elements' rows stay plain.
- **D1 read again,** with the new row, in each engine ([checks/remediation-focus-d1.txt](checks/remediation-focus-d1.txt)):

| State | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Unmutated | 3 pass | 2 pass, 1 expected failure | 3 pass |
| Unmutated, the navigation item's row plain | 3 pass | the navigation item fails: `isDelegated: false` | 3 pass |
| D1, the navigation item's row plain | the navigation item fails: `isDelegated: false` | the navigation item fails: `isDelegated: false` | the navigation item fails: `isDelegated: false` |
| D1, as committed | the navigation item fails | 2 pass, 1 expected failure | the navigation item fails |

- With the new row, D1 fails the navigation item's assertion in the three engines, and `isKept` and `isCleared` hold in each.
- In Firefox, the row as committed doesn't tell D1 from #622: both fail its assertion, and `it.fails` passes either way. Chromium and WebKit catch D1, and PL-2's build rows catch it in the build.

## `reviewer-3`: not repaired, for a ruling

**What the rows read before the page settles is a drawing that a reader sees before the upgrade.** The proof's tier note names that case as a question of `RD-139` property 4, so I stopped there and changed no row for it.

- **The cause.** When a page's parse is slow, the engine styles and draws a serialized root before it has parsed the root's later `<style>`s. The given texts sit at the end of each root in adoption order (`RD-143` property 2), so the first styles are the base sheet's and the variant's come later. The variant's values then reach the anchor through the anchor's own transitions, `padding-inline`, `border-radius`, `background-color` and `color`, at 348 ms.
- **The readings** ([probe](probes/load-transitions.node.test.ts.txt), [checks/remediation-load-transitions.txt](checks/remediation-load-transitions.txt)), with five pages loading at once and scripts off on the fixture's `/contexts/` (1 MB):
  - In Chromium, `mx-link-icon-button`'s anchor runs from `rgb(76, 102, 43)` to transparent, from white text to `rgb(68, 72, 61)`, from a 20px radius to 48px and from 16px padding to 32px.
  - In Firefox, `mx-link-button`'s anchor runs from `rgb(76, 102, 43)` to transparent or to `rgb(220, 231, 200)`, from white text, from a 20px radius to 68px, and from 16px padding to 64px.
  - That is the filled default drawn first, then the outlined, text or tonal variant.
  - WebKit showed none.
  - On the site's own pages, smaller, none showed in any engine, and loaded one page at a time none showed on any page.
  - The proof's drifting boxes are these transitions part way through: `mx-link-button #9`, outlined and extra-large, read 181 to 199.9px wide with its padding at 68.5px, and settled at 190.9px with 64px.
- **Why the rows' waits miss it.** `document.getAnimations()` doesn't list a transition inside a shadow root, and the off and held states wait for the fonts alone. A row that waited for each root's animations would pass, and would hide the drawing.
- **The question for the architect.** Is a variant drawn first as the filled default, then transitioning, before the upgrade on a slowly parsed page, a breach of `RD-139` property 4's no flash? If it is, the remedy is in the serialization or the decision: the order of the given texts, or no transition until the root's styles are parsed. If it isn't, the rows wait for every root's animations.
- **Also seen, in WebKit.** A page draws the navigation bar's and the rail's text in one of two antialiasing variants, which stay for the page's life. Two upgraded pages differed so in up to 4 of 16 pairs, alike with the support file as it was and with an added wait for animations. PL-3's second pair of pages usually hides it: with the support file as committed, WebKit's PL-3 rows passed 8 of 8 runs. With a wait for the roots' animations they failed 3 of 13 runs on it. I didn't find what chooses the variant.

## `reviewer-4`: the site's lint

The six pages of `tests/fixture/fail/pages/` have an empty line after the import in their `<script>`. `just lint` in `packages/site` passes. `just lint` in `packages/site` runs oxlint, which reads `.astro` files, and ESLint, which ignores them. _Checks run_ above corrects the claim that the lint configuration ignores them.

## Checks run

- `just fmt`, `just lint` and `just typecheck` in `packages/site` pass, the last with `astro check`'s 0 errors.
- **The two snapshot row files,** three runs per engine on the remediated rows, before the probes: Chromium 95 passed each time; Firefox 94 passed and 1 expected failure each time. That was with a wait for each root's animations, which isn't committed (`reviewer-3`). Without it, PL-3's and PL-4's `/contexts/` rows still fail as the proof found.
- `verify`'s `firefox` and `webkit` jobs are read in CI.

# The remediation of `reviewer-3`

**The implementer's repair of `reviewer-3`,** on 2026-12-07, at the architect's [second ruling](review-ruling.md#reviewer-3-the-styles-go-first) and `RD-143`'s fourth amendment (`845478f3f`). The evidence is in [checks/remediation-style-placement.txt](checks/remediation-style-placement.txt).

## The change

- **`page.ts`:** `serialize` prepends each root's `<style>`s, so they are the root's first children, in adoption order.
- **`snapshot.ts`:** `splice` writes one `<style>` before each page's `</head>`. It holds `:not(:defined){transition:none}` followed by the page's `@property` rules. Every page that the snapshot writes gets it, including a page that registers no property.
- **`@ydinjs/core`'s `useShadowDOM`:** the focus restore skips the root's `<style>` elements when it reads the focused element's index among the root's children. The template's tree has no `<style>`, so this keeps PL-4's first row. Core's test reads it with two leading `<style>`s, and fails without the skip.
- **G3 and G5** (`chrome.node.test.ts`) measure a `display: contents` host by its root's first element after the `<style>`s, as the plan's design says.
- **The size,** Brotli, against _PL-5_'s head reading above: `useShadowDOM.js` 255 → 284 (+29). The link button is 5,640, the link icon button 6,025, the link FAB 4,825, the link card 3,864, the list link item 5,750, the navigation item 4,259, and `complete` 44,533. Those are within 25 bytes of the reading above. The same method: core's entry is read with a row added to `.size-limit.json` for this reading and then removed.

## The rows

- **PL-2's third row** reads, in the build of the site and of the fixture, that no node of any kind, text included, comes before a root's last `<style>`.
- **PL-3 and PL-4 read every root.** `readAnimations` lists the running or pending animations of the document and of every shadow root as `host > target: property`. `compareWithUpgraded` reads it on the page that hasn't upgraded, before the boxes and the screenshots, in each pair of pages, and the row expects none. `defineAndRead` reads it before the definitions, and PL-4's layout rows expect none. The upgraded page still waits only for its document's animations, as before.
- **The page that arrives in parts.** `serveSite` can send a page in parts. `readArrivalAnimations` cuts the page after each serialized host's start tag and after each root's first child, nested roots included, with 20 ms after each part. It opens the page with scripts off at 1280×900, and reads `readAnimations` every 25 ms until the page has loaded and for 500 ms after. The rows are in PL-3 of the two engine files: the site's `/` and the fixture's `/contexts/`. Each expects none.
- **PL-7's row on the rule** reads, for each page of the site and of the fixture, a `<style>` in `<head>` that holds `:not(:defined){transition:none}`. The rows that strip what the snapshot adds remove that `<style>` too.

## Witnesses

| Mutation | Fails | Engines read |
| --- | --- | --- |
| Each root's `<style>`s appended after its nodes | PL-2's third row on the site and on the fixture; the in-parts rows on `/` and `/contexts/` | PL-2: Chromium, where the build rows run. The in-parts rows: Chromium and Firefox |
| The rule left out of `<head>` | PL-7's row on the site and on the fixture; the in-parts row on `/contexts/`, which reads the extended `mx-link-fab`'s `--mx-sm` and its anchor's `box-shadow` | Chromium. In Firefox, both in-parts rows pass without the rule, and in Chromium the row on `/` passes, as the architect's probe read |
| `useShadowDOM`'s style skip removed | Core's new test | Chromium |

## The runs

The two snapshot row files, six runs, each in Chromium and in Firefox, with fresh builds each time and no wait for the roots' animations. Each run has 194 rows: 97 in each engine, and Firefox's navigation item focus row is the expected failure of #622.

- **Chromium:** every row passed in all six runs. Two later runs failed once each, below.
- **Firefox:** every row passed in five runs. **In run 3, PL-3's _"should draw / at 412px, off, as upgraded"_ failed** on the images of the top app bar, the navigation bar and three of its items, and the second pair of pages repeated the difference. It read no animation and no box difference.
- **What the failure is.** A probe ([probes/upgraded-text-variant.ts.txt](probes/upgraded-text-variant.ts.txt)) repeated that pair in Firefox. Alone, 20 of 20 rounds were equal. With four probes at once, 2 of 60 rounds differed in the same five boxes. In both rounds, the page before the upgrade is pixel for pixel a normal upgraded page taken alone, and the upgraded page differs: 466 pixels in 33 rows of text, the bar's labels and some text of the page, rasterized differently. The difference stays the same a second later, and neither page runs an animation.
- **Chromium shows the same,** on another row. After the six runs, a run of all the site's rows in Chromium failed PL-3's _"should draw /components/ at 800px, held, as upgraded"_, and so did one of two later runs of the two engine files. The images of the top app bar, the rail and three of its items differed, with no animation and no box difference. With four probes at once, 4 of 60 rounds differed. In three of them the upgraded page was the variant. **In the fourth, the held page was the variant and the upgraded page was normal,** and that held page is pixel for pixel the variant upgraded page of another round.
- **So it isn't the serialization's.** A page draws its text in one of two variants, the same variant before the upgrade as after it, and keeps it for its life. A row compares one page of each state, and fails when the two pages drew different variants. Neither page drew differently because it hadn't upgraded, which is what the ruling's seventh item and the plan's third stopping condition ask about, so I didn't stop. It is the class of the WebKit antialiasing that the remediation above reported and the ruling left unruled, now read in Chromium and Firefox under load. I didn't find what chooses the variant, and I didn't read whether the rows showed it before this remediation.
- **The proof's required property isn't met:** PL-3's image rows didn't pass on every run, in Chromium or in Firefox. The failures are this variant. The second pair of pages doesn't remove it, because both pairs drew it in each failure. Whether the row should compare otherwise, or the variant is a finding, is the architect's.

## Checks run

- `just fmt`, `just lint` and the typecheck pass on every changed file in `packages/site` and `packages/core`. Core is rebuilt, and material-x is rebuilt on it.
- **Core:** `useShadowDOM.browser.test.ts` in Chromium, 7 passed.
- **The site's rows in Chromium:** `--project rows`, 8 files, 230 rows, the 226 above and 4 new: all passed before the witnesses, and 229 passed with the variant's failure after the six runs. The two engine files in Chromium again, twice: 97 passed, then 96 with the variant's failure.
- The six runs and the witnesses above. WebKit runs in CI.

# The third ruling: the rows read no network

**The implementer's work on the architect's [third ruling](review-ruling.md#the-third-ruling-pl-3s-text-variant),** on 2026-12-07, at `932a639ab`, with `origin/main` at `8cc4c3b20` merged first. The merge had no conflict and changed no manifest. The evidence is in [checks/refusal-fonts.txt](checks/refusal-fonts.txt).

## The change

- **`refuseOtherOrigins(context, url)`** in `tests/support/snapshot.ts` aborts each request whose origin isn't the served build's, and lets the build's own requests through, as the serialization does.
- **Every page that the snapshot's rows open uses it:**
  - `openState`, which opens PL-1's to PL-4's pages, PL-6's and PL-7's popover pages included;
  - `readArrivalAnimations`, which opens the pages that arrive in parts;
  - the build rows' `readRecording`.
- The site's other rows don't change. PL-3's comparison doesn't change.

## The reading

The architect's probe, unchanged, with four probes at once, PL-3's pair counted per round:

| Engine, page | Without the refusal | With it |
| --- | --- | --- |
| Chromium, `/components/` at 800px, held | 17 of 120 rounds differ, in the five boxes of the earlier failures | 0 of 120 |
| Firefox, `/` at 412px, off | 3 of 60, in run 3's five boxes | 0 of 60 |

- With the refusal, every font request failed: 120 per Chromium probe and 60 per Firefox probe.
- Without it, Firefox's first attempt ended in each probe with Playwright's timeout on the page's `load`. Run alone, a probe loaded, and the second attempt is the one in the table.

**The markers left out, with the refusal:** 19 PL-3 rows fail in each engine, the same rows that the production witness failed. The refusal hides none of them.

## The runs

The two snapshot row files, six runs, each in Chromium and in Firefox, with the refusal and no wait for the roots' animations. Every run: 193 passed and Firefox's #622 row as its expected failure. A run took about 77 s, where the runs before the refusal took 100 to 260 s. No PL-3 image row failed, so the ruling's stopping condition isn't reached.

## Checks run

- `just fmt` and `just lint` on the two changed files, and the site's `tsrs` typecheck, pass.
- The site's rows in Chromium, `--project rows`: 230 passed, after core and material-x were rebuilt on the merged `main`.
- WebKit is CI's.

# After #626: the navigation item's focus row is plain

**The implementer's work on the coordinator's task of 2026-12-08,** after the recheck accepted `5d3d6feb8`. The one item still owed was the navigation item's focus row, which became plain once #626 merged. `origin/main` at `de4f4ed88` is merged first. The merge had no conflict and changed no manifest. The evidence is in [checks/merge-626.txt](checks/merge-626.txt).

## The change

- **PL-4's focus row for `mx-navigation-item` is plain in every engine.** #626 (`f5c1d6de6`, for #622) makes the navigation item forward `focus()` to its anchor, which removed the cause of Firefox's failure. `tests/rows/snapshot.node.test.ts` drops the `it.fails` for Firefox and the title's "(#622)". The three link elements' rows are now one plain row each, and `ENGINE` is no longer imported there.
- The sections above that call the row an expected failure describe it before this change. The plan's PL-4 text is the architect's, and this unit doesn't change it.

## The runs

The site's rows (`--project rows` and its engine projects) were run with core and material-x rebuilt on the merge:

| Engine   | Files |       Rows | The navigation item's focus row |
| -------- | ----: | ---------: | ------------------------------- |
| Chromium |     8 | 230 passed | passes                          |
| Firefox  |     6 | 195 passed | passes, now plain               |
| WebKit   |     6 | 195 passed | passes                          |

The first Chromium run failed one row, G13's typecheck gate: `tsrs` found no `@types/pngjs`. Slot c's `node_modules` had been installed for another branch. After `aube install --frozen-lockfile` and the rebuilds, every run above passed. Core's `useShadowDOM.browser.test.ts` passed 7 of 7 in each of the three engines.

## Checks run

- `just fmt`, `just lint-fix` and `just lint` on `tests/rows/snapshot.node.test.ts` report nothing, and the site's typecheck (`tsrs` and `astro check`) has 0 errors.

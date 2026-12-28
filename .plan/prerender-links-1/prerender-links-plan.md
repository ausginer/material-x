# Link elements that are links before they upgrade — plan

**Status: `RD-143` amended a third time on 2026-12-07, on the owner's evaluation of P2, which he accepted as the mechanism, and his answer to Q2, (a). Its next step is the production unit of [_After P2_](#after-p2-the-production-unit-2026-12-07), for an implementer. The architect ruled on #612's feature proof on 2026-12-07 ([ruling](review-ruling.md)), which refines PL-4 and registers #622. PL-4 was amended on 2026-12-08, after #626 repaired #622.** Written by the architect on 2026-12-06, on the coordinator's task for #570, on `material-x/prerender-links-1` from `origin/main` at `e6274724c`, and revised on 2026-12-07 at `4ba656afc`. Where `RD-143` and this plan differ, the decision governs. Size: _large_. The plan, the prototypes and the implementation share this branch. _(The status of 2026-12-06 said: decided, with no question open, and P1 next. Until the owner's evaluation of P2, the status said: "`RD-143` amended 2026-12-07 on the owner's answer to P1, (b), changes needed. Prototype P2 of *After P1* was built at `e01bb024a` and waits for the owner's evaluation, and Q2, in *Questions*, waits for that evaluation. The architect ruled on three of P2's points on 2026-12-07, which changed PL-4, PL-7 and the design." Until the ruling on P2, the status's second sentence said: "Its next step is the prototype P2 of *After P1*, for an implementer, and then the owner's evaluation; Q2, in *Questions*, waits for that evaluation.")_

## Inputs

- **Records:** #570; `repo:RD-139` property 4 as amended 2026-12-06 (`444d98990`); `repo:RD-136` and its plan on `repo/template-parts-1` (#580, in feature proof); `repo:RD-20`; `repo:RD-122`; [`attribute-vs-state-styling.md`](../../.agents/docs/attribute-vs-state-styling.md).
- **Code at `e6274724c`, unchanged since `78e43f05b`:** the six elements' modules and `.tpl.html` templates, under `packages/material-x/src/{button,fab,card,list,navigation}`; `packages/core/src/controllers/useShadowDOM.ts` and `useARIA.ts`; `packages/core/src/traits/linkable.ts`; `packages/vite-custom-element-assets/src/html.ts`.
- **The site at `e6274724c`:** `packages/site/src/layouts/Page.astro` and `styles/chrome.styles.css`.
- **The spec:** WHATWG DOM, _attach a shadow root_, read 2026-12-06.
- **No owner hypotheses** for this unit.

## Readings

- **Each of the six templates holds the anchor** as `<a class="host" part="impl">`, and its slots.
- **`useShadowDOM` attaches an open root,** sets its `adoptedStyleSheets` and appends a clone of each template. Each of the six asks for `delegatesFocus: true`, through `ButtonCore.ts`, `FABCore.ts`, `InteractiveCardCore.ts`, `ListInteractiveItemCore.ts` or `navigation-item.ts`.
- **A template is a static HTML file** that `compileHTML` minifies into a `<template>` created at module evaluation. Nothing in it depends on an instance.
- **What only the script writes, per instance:**
  - on the anchor: `href` and `target` (`useLinkable`), the host's `aria-*` (`useARIA`), `aria-current="page"` for a selected navigation item, and the disabled treatment of `useDisableableLinkable`, which removes `href` and sets `role="link"` and `aria-disabled`;
  - on the host: custom states. Over the five directories' sheets, the link elements' rules use `:state()` for their variants (`outlined`, `elevated`, `text`, `large`, `square` and others), for `selected` and `disabled`, and for a navigation item's `horizontal` and `vertical`. A navigation item gets its layout from its container through `NAVIGATION_CTX`, not from an attribute of its own.
- **The DOM spec** keeps a declarative root's `delegates focus` when the script calls `attachShadow`, and removes its children (`RD-143` _Why_).
- **The site** draws `mx-link-button`, `mx-link-fab` and `mx-navigation-item` in its chrome, and gives them their box before the upgrade with `:not(:defined)` rules in `chrome.styles.css`. Its footer's links are `<a>` elements.

## Required properties

_Superseded on 2026-12-07 by [*After P1*](#after-p1-the-snapshot-2026-12-07), whose rows replace these. They stay as P1's rows, which its report reads._

`RD-143`'s properties, as rows read them. Each row holds in each engine at `RD-20`'s floor, and names none.

### PL-1 — A link before the upgrade

For each of the six elements, in a page whose elements have their prerendered roots and whose definitions aren't loaded, and in a page with scripts disabled:

- the accessibility tree has a `link` with the name that the upgraded element has, the host's `aria-label` included;
- Tab reaches the link once, and Enter follows `href`;
- a click on the element follows `href`;
- `target`, `download` on the link icon button and `aria-current` on a selected navigation item are the anchor's.

### PL-2 — One tree

- A Node row: the prerendered root's tree, without the anchor's per-instance attributes, is the template that the element clones, as the build composes it.
- A browser row: after the upgrade, a prerendered element's root serializes as an element's root that wasn't prerendered, given the same attributes.
- The root declares `shadowrootdelegatesfocus`.

### PL-3 — The same box and drawing

For each element in each of `RD-143` property 3's contexts, the host's border box and the anchor's are the same before the definition loads and after the upgrade, and an image of the element before is the image after. The rows list the contexts: each `color`, `size` and `shape` of the buttons, the FAB's `extended` and `size`, the card's variants, a selected and an unselected list item and navigation item, and a navigation item in a collapsed rail, an expanded rail and a navigation bar.

### PL-4 — The upgrade

- With the prerendered anchor focused, defining the element leaves `document.activeElement` on the host and the root's `activeElement` on the anchor.
- A layout read before the definition agrees with one read in the task that defines it, after the microtasks that the definition queues, and with one read in the animation callbacks of the first frame after that task. _(Changed 2026-12-07 by the [ruling on P2](p2-ruling.md). It said: "A layout read before the definition and one in the same task after it agree.")_

### PL-5 — The cost

- A Node row over the built package: no element's module imports the prerender's entry, directly or through another module.
- The package's size bench reports each of the six elements' sizes, and the change from this branch's base, `e6274724c`.
- The plan's report gives the bytes that a prerendered instance adds to a page's HTML, raw and compressed, and the total on the site's home page.

### PL-6 — The site

- RD-139's G1 rows, with scripts disabled: each of the chrome's material-x links is followable.
- `chrome.styles.css` has no `:not(:defined)` rule for a prerendered element.

## The prototype, P1

_Done: the owner evaluated it and answered (b), changes needed (`RD-143`'s amendment of 2026-12-07)._

**Task, for an implementer, in this branch's worktree:** prerender `mx-link-button` and `mx-navigation-item` in the site's build, and stop for the owner's evaluation. `mx-link-button` covers variants that attributes choose, and `mx-navigation-item` covers a state that its container gives. Deliver it as committed source at its normal paths, with a launch command that builds the site and previews it, and a way to load the site with scripts disabled. Report each probe's result in `.plan/prerender-links-1/prerender-links-report.md`, and its outputs under `checks/`.

**Probes**, for the assumptions most likely to change the design:

- **P1-a, styles in the root.** Compare a `<style>` with the sheets' text in each root against a `<link rel="stylesheet">` to an emitted file. For each, report whether a frame draws the element unstyled in each engine, and the bytes that it adds to the home page, raw, gzip and brotli.
- **P1-b, `:state()` before the upgrade.** How the root makes property 3's state-keyed rules match without a script: for example, a variant of the sheets for the root only, or a marker that the upgrade removes. Report how many rules of the six elements are keyed on a state that the element's own attributes don't determine, and what the render must be told about the element's container for those.
- **P1-c, the upgrade over a declarative root,** in each engine: `attachShadow` returns the root with its children removed, `delegates focus` is kept, and whether the focus and the drawing hold across it.
- **P1-d, the build's interface.** How the render reads the template and the sheets that the assets plugin builds, without a second copy of either. Report what changes when #580's composed templates land.
- **P1-e, the limit.** What a non-browser HTML parser gives for a link inside a `<template shadowrootmode>`. Use parse5, which Astro's toolchain uses, and one link extractor.

**What the owner evaluates:** the pages before and after the upgrade, the weight from P1-a, and the render's API from P1-b and P1-d. The architect then amends `RD-143` with the mechanism, states PL-3's contexts and any ceiling of PL-5, and the implementation continues for the other four elements.

## Order

_Superseded on 2026-12-07 by [*After P1*](#after-p1-the-snapshot-2026-12-07)'s order._

- **The prototype starts after #569 merges,** because the site is its consumer. It may run before #580 merges, on templates as `main` has them, and P1-d says what changes.
- **The production implementation starts after #580 merges,** because the render's tree is `RD-136`'s composed template (PL-2). The branch merges `main` then.

## After P1: the snapshot, 2026-12-07

**Written by the architect** on the owner's answer to P1, (b), changes needed, which `RD-143`'s amendment of 2026-12-07 records, at `4ba656afc`. Mx Architect Explainer's observations F1 to F3 and proposals 1 to 8 were weighed as input, not as the owner's decisions.

### Readings of P1 that the design rests on

- **P1's render restates each element** (report, P1-b and P1-d): its sheets in their order, `useRipple`'s pushed sheet, the registered properties, the states that its attributes give and each container's part. The snapshot removes the list (F1).
- **P1's container part** is a hand reading of the minified sheet that drops at-rules, and the site kept two `::part(impl)` rules to place the items (P1-b, 1 and 2). It is part of why G5 fails at 1280px. A serialized container removes both (F2).
- **A declarative root's `<style>`s reach its slotted children before the host upgrades,** so a serialized container styles its items whichever is defined first. F3, an item defined before its container losing the container's styles, was P1's case, where the container wasn't serialized. PL-4 reads both orders.
- **`getHTML` serializes neither `adoptedStyleSheets` nor custom states,** and the CSSOM of a sheet holds only the declarations that its engine parses. Hence `RD-143` property 2's sheet text, marker and `@property` rules.
- **The focus across the upgrade** needs P1-c's change of `useShadowDOM`, which stays.
- **P1-a's weights:** inline `<style>` in each root, 3.7 kB brotli over 11 roots on the home page, and a `<link>` holds the first paint in every engine.

### The design

The architect recommends this. The implementer may take another that keeps `RD-143` and the rows, and says so in the report.

- **Where it runs:** an Astro integration of the site, at the end of its build, or a step over the built `dist/`. It serves the built pages, opens each in the Chromium of the repository's tests, and writes each page back. It imports no material-x module and names no element.
- **Its dependencies:** the site's `devDependencies` name `playwright` and `parse5`, which the serialization imports, each at the version that the root names. _(Added 2026-12-07 by the [ruling on P2](p2-ruling.md).)_
- **What it records while a page loads,** through a script that runs before the page's: the text that each `CSSStyleSheet` receives from `replaceSync` or `replace`, whether a script changes its rules afterwards, each `CSS.registerProperty` call, and each element's `ElementInternals`, from `attachInternals`, for its `states`.
- **What it writes:** each open shadow root of a custom element through `getHTML({ shadowRoots })`, which needs no `serializable` root (`RD-143`, rejected (h)); in each root, a `<style>` for each adopted sheet with `:state(x)` read as the marker; the marker on each host that has a state; and the `@property` rules in `<head>`. The marker's name is the integration's, and a page that already uses it fails the build.
- **The viewport** is a width below 840px, so the site's rail is serialized collapsed, as it is without its script (Q2).
- **Removed from P1:** `packages/material-x/src/prerender/`, its `files.json` and manifest entries, the site's `LinkButton.astro`, `NavigationItem.astro`, `src/chrome/prerender.ts` and `src/pages/mx-styles/`, the `@property` rules of `Page.astro`, the marker loop of `rail-expansion.ts`, and the `:not(:defined)` and `::part(impl)` rules of every serialized element in `chrome.styles.css`.
- **Kept from P1:** `useShadowDOM`'s focus restore (P1-c).

### Rows

_Superseded on 2026-12-07 by [*After P2*](#after-p2-the-production-unit-2026-12-07)'s rows, which keep what they cite from these._

`RD-143`'s properties, as rows read them. Each row holds in each engine at `RD-20`'s floor, and names none, unless it says that it reads the build.

- **PL-1, a link before the upgrade.** For each of the six link elements on a serialized page, with scripts disabled and with the definitions not loaded: the accessibility tree has a `link` with the name of the upgraded element, the host's `aria-label` included; Tab reaches it once; Enter and a click follow `href`; `target`, `download` on the link icon button and `aria-current` on a selected navigation item are the anchor's. The site's pages have `mx-link-button`, `mx-link-fab` and `mx-navigation-item`; a fixture page that the same integration serializes has the other three.
- **PL-2, one tree.**
  - After the upgrade, each serialized element's root serializes as the root of the same element on a page that wasn't serialized.
  - Each of the six has `shadowrootdelegatesfocus`.
- **PL-3, the same box and drawing.** For every serialized element on the site's pages at 412, 800 and 1280px, and for the fixture's contexts (P1's: each `color`, `size` and `shape` of the buttons, the FAB's `extended` and `size`, the card's variants, a selected and an unselected list item and navigation item, and a navigation item in a collapsed rail, a rail with `expanded` in the page's HTML and a bar): the host's border box and each anchor's are the same before the definitions load and after the upgrade, and an image of the element before is the image after. The rail of an expandable page at 1280px follows Q2's answer.
- **PL-4, the upgrade.**
  - With a serialized anchor focused, defining the element leaves `document.activeElement` on the host and the root's `activeElement` on the anchor.
  - A layout read before the definitions agrees with one read in the task that defines them, after the microtasks that the definitions queue, and with one read in the animation callbacks of the first frame after that task, with the container defined before its items and with the items defined before their container. A read at once after the last definition isn't one of them: no frame can draw it. Witness: a fixture element whose script writes its custom state in a later task, through `setTimeout`, fails the read after the microtasks in each engine. _(Changed 2026-12-07 by the [ruling on P2](p2-ruling.md). It said: "A layout read before the definitions and one in the same task after them agree, with the container defined before its items and with the items defined before their container.")_
- **PL-5, the cost.**
  - A Node row over the built package: no `prerender` entry, and no element's module imports a module of the serialization.
  - The size bench reports `useShadowDOM`'s entry and the six elements, against this branch's base.
  - The report gives the bytes that the roots add to the home page and to the largest page, raw, gzip and brotli, and the time that the serialization adds to the site's build.
- **PL-6, the site.** RD-139's G1 rows with scripts disabled: each of the chrome's material-x links is followable. `chrome.styles.css` has no `:not(:defined)` rule and no `::part(impl)` rule for a serialized element. RD-139's G5 rows pass, as Q2's answer states them at 1280px.
- **PL-7, the serialization.** Rows that read the build, over the built pages and over a fixture page that the integration serializes:
  - each root's `<style>`s are the sheets' given text, in adoption order, with `:state()` read as the marker: the fixture has an element whose sheet holds a declaration that Chromium doesn't parse, and the declaration is in its root;
  - each host's marker names exactly the states that `:state()` matches on it after the upgrade;
  - each registered property is an `@property` rule in `<head>`: the elevated link button's `box-shadow` before the upgrade (PL-3) and a Node row that lists them;
  - a fixture page with an element that is never defined fails the build, and so does one whose script writes an attribute on a host or whose sheet is changed by `insertRule`, and the failure names it;
  - a fixture element that opens a popover of its own root on its connection, as `mx-top-app-bar` does, is serialized without a failure: its popover is closed before the upgrade and open after it. _(Added 2026-12-07 with `RD-143`'s second amendment of that day.)_
  - each serialized page, without its roots, markers and `@property` rules, parses as the page that the build wrote, and two serializations of one build give the same bytes.
  - a build in which the serialization fails on any page writes no serialized page: each page in `dist/` is byte for byte the page that the build wrote before the serialization, and the build fails with every failure named. Witness: after the fixture's build fails, its passing page is byte for byte as the build wrote it. _(Added 2026-12-07 by the [ruling on P2](p2-ruling.md).)_

### The prototype, P2

_Done: the owner evaluated it and accepted it as the mechanism (`RD-143`'s third amendment of 2026-12-07)._

**Task, for an implementer, on this branch:** replace P1's render with the serialization of _The design_ in the site's build, for every element on the site's pages, and stop for the owner's evaluation. Deliver it as committed source at its normal paths, with the launch commands of P1's report and a way to load the site with scripts disabled. Report each probe in `prerender-links-report.md`, below P1's, and its outputs under `checks/`.

**Probes:**

- **P2-a, the sheets' text.** Over every sheet that the site's pages adopt, the declarations that Chromium's CSSOM drops from the given text, by sheet. This reads whether the given text is needed on today's sheets.
- **P2-b, the states.** Each element on the site's pages and its marker. The rules of the site's own sheets that read an element's `:state()`, which the serialization doesn't rewrite.
- **P2-c, what the page's scripts change.** What the unchanged-page check of `RD-143` property 2 finds on the site's pages before any repair: each attribute or node that an element's script or the site's writes outside a root, and what was done about it.
- **P2-d, the weight and the time.** PL-5's bytes, the build's time with and without the serialization, and what the site's CI jobs need to install for it.
- **P2-e, the drawing.** PL-3 on the site's pages in each engine, scripts off against scripts on, as P1-a's table. On an expandable page at 1280px, the rail's and the content's movement under Q2 (a), and the same under Q2 (b), built behind a flag as P1's `MX_PRERENDER_STYLES` was.
- **P2-f, the order.** PL-4's second row, in each engine.

**What the owner evaluates:** the pages before and after the upgrade, the weight and the build time of P2-d, and Q2. The architect then amends `RD-143` with the mechanism and Q2's answer, sets any ceiling of PL-5, and the implementation continues with the rows.

### Stopping boundary

_P2's. [*After P2*](#after-p2-the-production-unit-2026-12-07) states the production unit's._

The implementer stops and returns to the architect when:

- an element's script writes outside its root on a site page, and no change of the site removes it (P2-c);
- a serialized element draws differently before its upgrade in an engine for a reason that its sheets' text and its marker don't explain;
- a row of the site or the package that passed at `4ba656afc` fails, other than G5 at 1280px.

### Order

- **P2 starts now.** It reads no template, so it doesn't wait for #580.
- **The production implementation follows P2's evaluation,** on this branch.
- **The render without a browser** is a unit of its own after #580 merges (`RD-143` property 7).

## After P2: the production unit, 2026-12-07

**Written by the architect** on the owner's evaluation of P2, which `RD-143`'s third amendment of 2026-12-07 and `repo:RD-139`'s amendment of property 4 of that day record, at `578755e1d`. The owner accepted P2 as the mechanism, and answered Q2 with (a). He accepted (a) on the condition that #610 is repaired, a material-x finding outside this unit. He restated `RD-139` property 4. The architect's [ruling on P2](p2-ruling.md) stands. Mx Architect Explainer's proposals on P2 were weighed as input, not as the owner's decisions:

- **Taken:** the roots' `<style>`s at the end of the root, which `RD-143`'s fourth amendment reverses ([ruling on `reviewer-3`](review-ruling.md#reviewer-3-the-styles-go-first)); a serialization that reads no network, in place of the site serving its own fonts (`RD-143`, rejected (m)); and a check that sees a sheet changed through a rule's `style` or `cssText` or through a grouping rule, which `RD-143` property 2 now makes a comparison with the sheet's own text.
- **Already ruled:** all the pages or none, and `playwright` and `parse5` in the site's manifest ([ruling](p2-ruling.md), 2 and 3).
- **PL-4:** his reading, _"before the first frame after the definitions, once their microtasks have run"_, is the first of the ruling's two reads. The second, at the first frame, stays.

### Inputs

- **Records:** `RD-143` and `RD-139` as amended at this plan's commit; `repo:RD-141`; the [ruling on P2](p2-ruling.md); [P2's report](prerender-links-report.md#prototype-p2-the-snapshot) and its `checks/p2-*.txt`.
- **The code:** P2 at `e01bb024a`, provisional, each file marked `PROTOTYPE P2`.
- **`main`, which this branch hasn't merged** (`cf5dba3fa` when this was written): #586 implements `RD-141`. It removes `packages/site/src/chrome/rail-expansion.ts`, so no page expands the rail, and it rewrites G3's and G5's tests in `packages/site/tests/rows/chrome.node.test.ts`. #580 brings `repo:RD-136`'s composed templates and `@withParts`, and #590 brings `repo:RD-142`'s navigation item.

### The design

P2's, as `RD-143` property 2 now states it, with these changes. The implementer may take another design that keeps `RD-143` and the rows, and says so in the report.

- **The branch merges `main` first.** For the rail, `main`'s side is the one kept: no `rail-expansion.ts`, and G3 and G5 as #586 wrote them. For `chrome.styles.css`, `RD-143` property 6's side is kept: no `:not(:defined)` rule and no `::part(impl)` rule for a serialized element.
- **Removed from P2:** `src/chrome/rail-early.ts`, and the `MX_SNAPSHOT_RAIL` flag in `Page.astro` (`RD-143`, rejected (k)). The `MX_SNAPSHOT=off` switch stays only if a row or the site's README uses it.
- **The styles go at the start of each root,** before the template's nodes, and the page's `<head>` holds a rule that sets `transition: none` on every element that isn't defined (`RD-143`'s fourth amendment). A row that reads a root's first element skips the styles. _(Amended 2026-12-07 by the [ruling on `reviewer-3`](review-ruling.md#reviewer-3-the-styles-go-first). It said: "The styles go at the end of each root, after the template's nodes. G5's skip of a root's style elements, kept from P1, goes if nothing else needs it.")_
- **The sheet check compares rules.** At the serialization, each adopted sheet's rules are compared with the rules that its given text parses to in the same page. A difference fails the build and names the sheet. This replaces the recorder's watch on `insertRule` and `deleteRule`.
- **No network.** The integration answers the requests for the build's files and fails every other request.
- **All the pages or none.** No page is written until every page has passed.
- **The site's `devDependencies`** name `playwright` and `parse5` at the root's versions.
- **Lint passes.** Each `@typescript-eslint/unbound-method` report on the recorder's `.call(this, …)` takes a disable comment with its reason ([ruling](p2-ruling.md), _Also read_).
- **Kept from P1:** `useShadowDOM`'s focus restore in `@ydinjs/core`.
- **A fixture build** that the same integration serializes holds the cases that the site's pages don't: `mx-link-icon-button`, `mx-link-card` and `mx-list-link-item` for PL-1, and the failing and edge pages of PL-7. Where it lives is the implementer's choice, and it isn't published.

### Rows

`RD-143`'s and `RD-139`'s properties, as rows read them. These rows replace _After P1_'s. Each row holds in each engine at `RD-20`'s floor, and names none, unless it says that it reads the build.

- **PL-1, a link before the upgrade.** As _After P1_ states it. The site's pages hold `mx-link-button`, `mx-link-fab` and `mx-navigation-item`, and the fixture holds the other three.
- **PL-2, one tree.**
  - After the upgrade, each serialized element's root serializes as the root of the same element on a page that wasn't serialized.
  - Each of the six has `shadowrootdelegatesfocus`.
  - Each root's `<style>`s are its first children, in adoption order. _(Amended 2026-12-07 by the [ruling on `reviewer-3`](review-ruling.md#reviewer-3-the-styles-go-first). It said "last children".)_
- **PL-3, no jump and no flash.** For every serialized element on the site's pages at 412, 800 and 1280px, on Home and on Components, and for the fixture's contexts as _After P1_ lists them: with scripts off, and with scripts on and the definitions held, the host's border box and each anchor's are the same as after the upgrade, and an image of the element is the image after. A pixel difference must repeat in a second run before it counts. One that repeats is a failure, unless the row records what explains it.
  - **The pages read no network.** Every page that the snapshot's rows open refuses each request that leaves the served build, such as the site's remote fonts, so both pages of a pair draw with the same fonts. _(Added 2026-12-07 by the [third ruling](review-ruling.md#the-variant-comes-from-the-remote-fonts).)_
  - **The rows read every root.** Before a page that hasn't upgraded is compared, the rows read the animations of the document and of every shadow root, not the document's alone. One that runs fails the row and names its element and property, and isn't waited out. The upgraded page may wait for them. This holds for PL-4's read before the definitions too. _(Added 2026-12-07 by the [ruling on `reviewer-3`](review-ruling.md#reviewer-3-the-styles-go-first).)_
  - **A page that arrives in parts.** The fixture's `contexts` and the site's Home, at 1280px with scripts off, are served with a pause after each serialized host's start tag and after each root's first child, long enough that the engine draws between the parts. Until the page has loaded, no transition runs on a host or in a root. Witnesses: the `<style>`s placed at the end of each root fails it, and so does the page's rule on undefined elements' transitions left out. _(Added 2026-12-07 by the [ruling on `reviewer-3`](review-ruling.md#reviewer-3-the-styles-go-first).)_
- **PL-4, the upgrade.**
  - With a serialized anchor focused, defining the element leaves `document.activeElement` on the host and the root's `activeElement` on the anchor.
  - The row then clears the focus by focusing an element outside the host, reads that neither the host nor the anchor is focused, and reads that the host's `focus()` focuses the anchor. _(Added 2026-12-07 by the [ruling on the feature proof](review-ruling.md).)_ _(Amended 2026-12-08 by the architect: #626 repaired #622, and the row is plain in every engine at `bece63536` ([report](prerender-links-report.md#after-626-the-navigation-items-focus-row-is-plain)). It said "For `mx-navigation-item` it is expected to fail in Firefox until #622 is repaired, and its title names #622.")_
  - A layout read before the definitions is compared twice: with a read in the task that defines them, after the microtasks that the definitions queue, and with a read in the first frame after that task, once the frame's animation callbacks and its resize observers have run. Both agree with it when the container is defined before its items and when the items are defined before their container. Witness: a fixture element whose script writes its custom state in a later task, through `setTimeout`, fails the read after the microtasks.
  - The read after the microtasks leaves out the items of a carousel, and no other element. The read in the frame leaves out none, and for a carousel's item it also has the box that the item draws, which isn't its host's. Witness: a carousel that arranges its items one frame after its observer's delivery fails the read in the frame. _(The two bullets changed 2026-12-26 by the [ruling on the carousel](../carousel-1/carousel-plan.md#the-ruling-on-pl-4). The first said "with a read in the animation callbacks of the first frame after that task", and the second is new.)_
- **PL-5, the cost.**
  - A Node row over the built package: no `prerender` entry, and no element's module imports a module of the serialization.
  - The size bench reports `useShadowDOM`'s entry and the six elements, against this branch's merge base with `main`.
  - The report gives the bytes that the roots add to the home page and to the largest page, raw, gzip and brotli, and the time that the serialization adds to the site's build. `RD-143` sets no ceiling on them.
- **PL-6, the site.**
  - RD-139's G1 rows with scripts disabled: each of the chrome's material-x links is followable.
  - `chrome.styles.css` has no `:not(:defined)` rule and no `::part(impl)` rule for a serialized element.
  - G3 and G5, as `main` states them since #586, pass with the serialized pages, G3 with scripts disabled included. No page expands the rail, so G5's boxes are equal at every width that it measures.
  - No script of the site writes an element's state before the element upgrades.
- **PL-7, the serialization.** Rows that read the build, over the built pages and over the fixture:
  - _After P1_'s rows on the sheets' text, the markers, the `@property` rules, the popover, and the unchanged page with its same bytes;
  - each serialized page's `<head>` holds the rule that sets `transition: none` on every element that isn't defined _(added 2026-12-07 by the [ruling on `reviewer-3`](review-ruling.md#reviewer-3-the-styles-go-first))_;
  - a fixture page fails the build, naming the page, the element and the sheet, for a sheet changed after its text through each of: `CSSStyleSheet.insertRule`, `CSSStyleSheet.deleteRule`, a grouping rule's `insertRule`, a rule's `style.setProperty`, and an assignment to a declaration block's `cssText`;
  - a fixture page that never defines an element, and one whose script writes an attribute on a host, fail the build and are named;
  - after the fixture's build fails, its passing page is byte for byte as `astro build` wrote it ([ruling](p2-ruling.md), 2);
  - a fixture page that requests a stylesheet from another origin is serialized, and the serialization reads that no request left the served build. Witness: with the integration's refusal of other origins removed, the row fails;
  - the site's pages, serialized as the build does, are the same bytes as when serialized with the refusal removed and the network available.

**Witnesses,** each a mutation that removes a row's mechanism and fails it, besides those that the rows name: the markers left out for PL-3; `shadowrootdelegatesfocus` left out for PL-2's second row and PL-4's first; the `<style>`s placed at the end of each root for PL-2's third row _(amended 2026-12-07 by the [ruling on `reviewer-3`](review-ruling.md#reviewer-3-the-styles-go-first); it said "placed at the start")_; `useShadowDOM`'s focus restore removed for PL-4's first row; the rule comparison removed for PL-7's changed sheets; and each page written as soon as it passes, for PL-7's all-or-none row.

### Stopping boundary

The implementer stops and returns to the architect when:

- after the merge of `main`, a serialized element's root isn't the root that the element builds on a page that wasn't serialized (PL-2), as #580's composed templates or `@withParts` might cause;
- an element's script writes outside its root on a site page;
- a serialized element draws differently before its upgrade, in an engine, in a way that repeats and that its sheets' text and marker don't explain;
- the serialized bytes differ when the refusal of other origins is removed and the network is available;
- a row of the site or of a package that passes on `main` fails, other than a row that this plan changes.

### Order

- **The production unit starts now,** on this branch, with the merge of `main`.
- **#610 isn't part of it, and this unit doesn't wait for it.** The owner's condition binds a rail that changes its width, and with `RD-141` no page of the site does. If a decision lets a page expand the rail again, #610's repair comes first.
- **The render without a browser** stays a later unit (`RD-143` property 7). #580 has merged, so that unit can start once this one merges.
- **The unit's pull request** says `Closes #570`. Its report goes in `prerender-links-report.md`, below P2's, as _Production_.

## Questions

- **Q1, the scope.** The chrome's other elements, such as the top app bar, the rail, the bar, `mx-search-bar` and `mx-switch-icon-button`, keep their `:not(:defined)` boxes in the site. Should this unit prerender them too, which would remove all of those rules? (a) No, only the six link elements. (b) Yes, every element of the chrome. **Recommendation: (a).** They aren't links, and #570 is about links. P1's render isn't specific to links, so a later unit can extend it to them. **Answered 2026-12-06 by the owner, relayed by the coordinator: (a).** This unit covers the six link elements only. **Overtaken 2026-12-07 for what is serialized:** the owner's answer to P1 has the site serialize the elements' roots, the containers' included, and `RD-143` property 6 serializes every material-x element on the site's pages, because a list of elements would be a second source (`RD-143`, rejected (j)). PL-1, the link rows, still covers the six link elements alone.

**Q2, the expandable rail at 840px and wider, before the upgrade.** The site's script expands the rail in a window 840px or wider, and the serialization's viewport is narrower. With scripts off, the rail stays collapsed at every width. With scripts on, it expands when the script runs.

- **(a) The rail expands when the site's script runs.** The content beside it moves once, by the expanded rail's width less the collapsed rail's. **Cost:** an exception to `RD-143` property 3 and `RD-139` property 4 on the expandable pages at that width, and G5's rows at 1280px read it.
- **(b) The site's script runs before the first paint,** as a classic script after the rail, and writes the rail's `expanded`, the FAB's `extended` and the markers of the navigation items' `horizontal` and `vertical`, as P1's script did. **Cost:** the site names the two states that the rail gives its items and the marker's name, a list of the kind that `RD-143` property 2 removes elsewhere, and a script that blocks the parse at the rail.
- **(c) The rail decides its expansion from a media query of its own,** with no script. **Cost:** a change of `mx-navigation-rail`'s API and a decision of its own, outside #570, and the site waits for it.

**Recommendation: (b).** It keeps RD-139 property 4's requirement with scripts on, as `main`'s site does with its `:not(:defined)` rules, and its list is two states of one container, in the site that owns the expansion. (c) is the clean design, but it is a component's API change that #570 doesn't need. P2 builds (a) and (b), so the owner chooses from the pages.

**Answered 2026-12-07 by the owner, at his evaluation of P2, relayed by the coordinator, which he confirmed to it: (a),** on the condition that #610 is repaired: while the rail's width changes, its items' labels break one letter per line. `RD-143` property 3 and `RD-139` property 4 record it, and P2's `rail-early.ts` and its flag go. **Overtaken for the site by `repo:RD-141`:** this plan wrote Q2 from the branch's base, `e6274724c`, which had the rail expansion that #586 has since removed from `main`. On `main`, no page expands the rail, and the rail is collapsed with scripts on and off. So (a) binds a page that would set such a state, and G3 and G5 hold as #586 states them. **Dated 2026-12-16:** the owner keeps one exception beside this answer, the early script of Home's recolour bar ([`repo:RD-182`](../decisions/RD-182.md)).

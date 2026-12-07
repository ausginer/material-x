# Link elements that are links before they upgrade — plan

**Status: `RD-143` amended 2026-12-07 on the owner's answer to P1, (b), changes needed. Prototype P2 of [_After P1_](#after-p1-the-snapshot-2026-12-07) was built at `e01bb024a` and waits for the owner's evaluation, and Q2, in _Questions_, waits for that evaluation. The architect ruled on three of P2's points on 2026-12-07 ([ruling](p2-ruling.md)), which changed PL-4, PL-7 and the design.** Written by the architect on 2026-12-06, on the coordinator's task for #570, on `material-x/prerender-links-1` from `origin/main` at `e6274724c`, and revised on 2026-12-07 at `4ba656afc`. Where `RD-143` and this plan differ, the decision governs. Size: _large_. The plan, the prototypes and the implementation share this branch. _(The status of 2026-12-06 said: decided, with no question open, and P1 next. Until the ruling on P2, the status's second sentence said: "Its next step is the prototype P2 of *After P1*, for an implementer, and then the owner's evaluation; Q2, in *Questions*, waits for that evaluation.")_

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

The implementer stops and returns to the architect when:

- an element's script writes outside its root on a site page, and no change of the site removes it (P2-c);
- a serialized element draws differently before its upgrade in an engine for a reason that its sheets' text and its marker don't explain;
- a row of the site or the package that passed at `4ba656afc` fails, other than G5 at 1280px.

### Order

- **P2 starts now.** It reads no template, so it doesn't wait for #580.
- **The production implementation follows P2's evaluation,** on this branch.
- **The render without a browser** is a unit of its own after #580 merges (`RD-143` property 7).

## Questions

- **Q1, the scope.** The chrome's other elements, such as the top app bar, the rail, the bar, `mx-search-bar` and `mx-switch-icon-button`, keep their `:not(:defined)` boxes in the site. Should this unit prerender them too, which would remove all of those rules? (a) No, only the six link elements. (b) Yes, every element of the chrome. **Recommendation: (a).** They aren't links, and #570 is about links. P1's render isn't specific to links, so a later unit can extend it to them. **Answered 2026-12-06 by the owner, relayed by the coordinator: (a).** This unit covers the six link elements only. **Overtaken 2026-12-07 for what is serialized:** the owner's answer to P1 has the site serialize the elements' roots, the containers' included, and `RD-143` property 6 serializes every material-x element on the site's pages, because a list of elements would be a second source (`RD-143`, rejected (j)). PL-1, the link rows, still covers the six link elements alone.

**Q2, the expandable rail at 840px and wider, before the upgrade.** The site's script expands the rail in a window 840px or wider, and the serialization's viewport is narrower. With scripts off, the rail stays collapsed at every width. With scripts on, it expands when the script runs.

- **(a) The rail expands when the site's script runs.** The content beside it moves once, by the expanded rail's width less the collapsed rail's. **Cost:** an exception to `RD-143` property 3 and `RD-139` property 4 on the expandable pages at that width, and G5's rows at 1280px read it.
- **(b) The site's script runs before the first paint,** as a classic script after the rail, and writes the rail's `expanded`, the FAB's `extended` and the markers of the navigation items' `horizontal` and `vertical`, as P1's script did. **Cost:** the site names the two states that the rail gives its items and the marker's name, a list of the kind that `RD-143` property 2 removes elsewhere, and a script that blocks the parse at the rail.
- **(c) The rail decides its expansion from a media query of its own,** with no script. **Cost:** a change of `mx-navigation-rail`'s API and a decision of its own, outside #570, and the site waits for it.

**Recommendation: (b).** It keeps RD-139 property 4's requirement with scripts on, as `main`'s site does with its `:not(:defined)` rules, and its list is two states of one container, in the site that owns the expansion. (c) is the clean design, but it is a component's API change that #570 doesn't need. P2 builds (a) and (b), so the owner chooses from the pages.

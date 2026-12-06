# Link elements that are links before they upgrade — plan

**Status: decided as [`repo:RD-143`](../decisions/RD-143.md), with no question open. Its next step is the prototype P1, for an implementer, and then the owner's evaluation.** The owner approved handing P1 to an implementer. Written by the architect on 2026-12-06, on the coordinator's task for #570, on `material-x/prerender-links-1` from `origin/main` at `e6274724c`. Where `RD-143` and this plan differ, the decision governs. Size: _large_. The plan, the prototype and the implementation share this branch.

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
- A layout read before the definition and one in the same task after it agree.

### PL-5 — The cost

- A Node row over the built package: no element's module imports the prerender's entry, directly or through another module.
- The package's size bench reports each of the six elements' sizes, and the change from this branch's base, `e6274724c`.
- The plan's report gives the bytes that a prerendered instance adds to a page's HTML, raw and compressed, and the total on the site's home page.

### PL-6 — The site

- RD-139's G1 rows, with scripts disabled: each of the chrome's material-x links is followable.
- `chrome.styles.css` has no `:not(:defined)` rule for a prerendered element.

## The prototype, P1

**Task, for an implementer, in this branch's worktree:** prerender `mx-link-button` and `mx-navigation-item` in the site's build, and stop for the owner's evaluation. `mx-link-button` covers variants that attributes choose, and `mx-navigation-item` covers a state that its container gives. Deliver it as committed source at its normal paths, with a launch command that builds the site and previews it, and a way to load the site with scripts disabled. Report each probe's result in `.plan/prerender-links-1/prerender-links-report.md`, and its outputs under `checks/`.

**Probes**, for the assumptions most likely to change the design:

- **P1-a, styles in the root.** Compare a `<style>` with the sheets' text in each root against a `<link rel="stylesheet">` to an emitted file. For each, report whether a frame draws the element unstyled in each engine, and the bytes that it adds to the home page, raw, gzip and brotli.
- **P1-b, `:state()` before the upgrade.** How the root makes property 3's state-keyed rules match without a script: for example, a variant of the sheets for the root only, or a marker that the upgrade removes. Report how many rules of the six elements are keyed on a state that the element's own attributes don't determine, and what the render must be told about the element's container for those.
- **P1-c, the upgrade over a declarative root,** in each engine: `attachShadow` returns the root with its children removed, `delegates focus` is kept, and whether the focus and the drawing hold across it.
- **P1-d, the build's interface.** How the render reads the template and the sheets that the assets plugin builds, without a second copy of either. Report what changes when #580's composed templates land.
- **P1-e, the limit.** What a non-browser HTML parser gives for a link inside a `<template shadowrootmode>`. Use parse5, which Astro's toolchain uses, and one link extractor.

**What the owner evaluates:** the pages before and after the upgrade, the weight from P1-a, and the render's API from P1-b and P1-d. The architect then amends `RD-143` with the mechanism, states PL-3's contexts and any ceiling of PL-5, and the implementation continues for the other four elements.

## Order

- **The prototype starts after #569 merges,** because the site is its consumer. It may run before #580 merges, on templates as `main` has them, and P1-d says what changes.
- **The production implementation starts after #580 merges,** because the render's tree is `RD-136`'s composed template (PL-2). The branch merges `main` then.

## Questions

- **Q1, the scope.** The chrome's other elements, such as the top app bar, the rail, the bar, `mx-search-bar` and `mx-switch-icon-button`, keep their `:not(:defined)` boxes in the site. Should this unit prerender them too, which would remove all of those rules? (a) No, only the six link elements. (b) Yes, every element of the chrome. **Recommendation: (a).** They aren't links, and #570 is about links. P1's render isn't specific to links, so a later unit can extend it to them. **Answered 2026-12-06 by the owner, relayed by the coordinator: (a).** This unit covers the six link elements only.

# The site's unit S6: the seed picker, with twelve schemes generated at build time and opened from the palette icon on every page

**Status: decided as [`repo:RD-170`](../decisions/RD-170.md), with no question for the owner. Ready for an implementer.** Written by the architect on 2026-12-12, on the coordinator's task for #174, on `repo/site-picker-1` from `origin/main` at `315654595`. S6 is [`repo:RD-139`](../decisions/RD-139.md) property 1's sixth unit. It plans the picker that [`repo:RD-49`](../decisions/RD-49.md) and [`repo:RD-109`](../decisions/RD-109.md) decide, and places what `RD-109` property 3 left to the site plan. The implementer continues on this branch.

## The answer in short

- **The picker is twelve fixed schemes,** four seeds by three variants, so the build generates them, and no visitor downloads the colour library (`RD-170` properties 1 and 2). That supersedes `RD-49` property 1, which generated in the browser for the hex field and the sliders that `RD-109` removed.
- **The palette icon opens a native popover on every page,** a non-modal dialog under the top app bar, holding `RD-109` property 3's controls: the four swatches, the variant group, the _Dark_ switch and the seed and variant as text (`RD-170` properties 6 to 8). The picker's script and the schemes load when the icon is first pressed.
- **The picked theme is stored as colours, and the head script checks every name and value** before it applies them, because the site's origin is shared with every Pages site of the account (`RD-170` property 5). Choosing the starting selection removes it.
- **Home's recolour bar is the same component,** and whichever of S4 and S6 merges second puts it on Home (`RD-170` property 9). S6 needs no unit that hasn't merged.
- **Not established:** which variant reproduces the default theme. The design's own table matches the export under _Tonal spot_, and `RD-49` property 4's witness decides it in the unit (C4).

## Inputs

- **The task,** from the coordinator: plan S6 (#174) in slot g, while tabs (#531) is under review, with S3, S4 and S5 as separate units and S4 unplanned.
- **Records:** `repo:RD-49` and the [landing plan](../landing-1/landing-plan.md#theme-picker-a-unit-after-the-site); `RD-139` property 1 and the [site plan](../site-1/site-plan.md#the-sites-units); the [landing design plan](../landing-design-1/landing-design-plan.md), `RD-108`, `RD-109` and `RD-110`; `RD-48`, `RD-140`, `RD-141`, `RD-142` and `RD-143`.
- **The design,** in the main checkout's untracked `.coordinator/`: the board `landing-screenshots/sketch-3/home-desktop.png`, read at a quarter of its size, the briefs `landing-design-brief.md` and `landing-design-brief-round3.md`, searched for the picker, and the bundle `ydinjs-landing-3.html`, decoded as text ([`s6-readings.txt`](checks/s6-readings.txt) §1). None is copied.
- **Code at `315654595`:** `packages/site`'s `Page.astro`, `chrome.ts`, `site.ts`, `theme/`, `pages/theme.css.ts`, `chrome.styles.css`'s window size classes, `snapshot/`, `tests/rows/scheme.node.test.ts`, `Justfile`, `astro.config.ts` and `package.json`; material-x's `shape/shape.mdx` and `shape/definitions.ts`, `button-group/connected-button-group.ts` and its page, `button/ButtonCore.ts`, and core's `controllers/useARIA.ts`.
- **The npm registry,** read on 2026-12-12 for `@material/material-color-utilities`.

## What exists

- **S1 has merged** (#569), with the chrome, the theme and the dark-mode switch. `theme.css` is an endpoint that writes each role of the export as `--md-sys-color-<role>: light-dark(<light>, <dark>)` on `:root`, and the head's inline script sets `data-scheme` on the root from `mx-site-scheme` in `localStorage`.
- **S2 has merged** (#717), with `/spec/`. The snapshot of `RD-143` (#612) serializes every page's shadow roots at the end of the build.
- **W5, the shape library, has merged:** 35 shapes, each `@ydinjs/material-x/shape/<name>.css`, a `polygon()` in `--md-shape-<name>` for `clip-path`.
- **Home is S1's stub,** and S4 has no plan. No picker code exists, and `packages/site` doesn't depend on the colour library.

## Readings

**C1. The board's seeds** ([`s6-readings.txt`](checks/s6-readings.txt) §1). The bundle's data names four seeds, _Green_ `#63A002`, _Blue_ `#2F6BFF`, _Coral_ `#F0553C` and _Violet_ `#8A4DFF`, labelled _"Green seed #63A002"_ and so on, and three variants, _Tonal spot_, _Vibrant_ and _Expressive_. The top bar's palette button, named _Recolour_, is before the dark-mode button. **One difference from the decisions:** the board starts at _Vibrant_, and `RD-109` property 4 starts at the variant that reproduces the default theme. The decision governs (`RD-108` property 1), and `RD-170` property 3 keeps it.

**C2. The swatch's outline is `cookie-9-sided`** (§2). The board's swatch path has nine lobes, and a selected swatch turns by 40°, one lobe, so its outline ends where it began. The shape library has `cookie-9-sided`. The turn is the swatch's own transition, at component level, and a reduced-motion preference removes it as the site removes its other motion.

**C3. The colour library, 0.4.0** (§3, §4). It is the latest, of 2026-01-21, Apache-2.0, with no dependencies. **Plain Node can't import it:** `dynamiccolor/color_spec_2025.js` imports `./dynamic_color` without an extension, and Node 26 fails with `ERR_MODULE_NOT_FOUND`. Vite resolves extensionless specifiers, so the build bundles the library rather than leaving it external, as `astro.config.ts` leaves tproc external to the prerender environment.

**C4. Which variant reproduces the default isn't measured** (§5). The run that would have compared each variant with the export was refused by the session's permission classifier. The board's own table for _green-tonal-light_ has the export's light values, such as `primary` `#4C662B`, which suggests _Tonal spot_. That is the designer's table, not the library's output, so the unit's witness decides, with the specification version (`RD-170` property 3).

**C5. The site shares its origin.** GitHub Pages serves every project site of the account from `https://ausginer.github.io`, so each of them reads and writes the same `localStorage`. S1's head script reads only `light` or `dark` from it. A stored theme is longer text that the head script writes into the page's styles, hence `RD-170` property 5's checks.

**C6. The head script comes before `theme.css`** in `Page.astro`. A `<style>` that the script inserts when it runs comes before the stylesheet's `<link>`, and at equal specificity `theme.css` wins. The picked theme has to win by its place in the document or by its selector. PK7 reads the result.

**C7. The snapshot fails the build on an undefined element.** `snapshot.ts` fails when an element of a page is still undefined at rest, and it walks the document and each shadow root, not a `<template>`'s content. So the popover's controls aren't undefined custom elements in every page's HTML: either they are inert until the picker loads, as in a `<template>` that the picker's script clones, or every page defines them, which loads their modules on every page. `RD-170` property 4 rules out the second.

**C8. The palette icon's ARIA.** `ButtonCore` mirrors the host's `aria-*` attributes to its native `<button>` (`useARIA`), so `aria-haspopup` and `aria-expanded` on `mx-icon-button` reach the button that assistive technology reads.

**C9. The variant group.** `mx-connected-button-group`'s `value` checks the `mx-switch-button` whose `value` equals it, and selection follows focus, as in a native radio group (`connected-button-group.ts`).

**C10. The top bar by window size class.** Under 600px S1 hides the elements with the `wide` class and shows the search icon button and the dark-mode switch. The palette icon isn't `wide`, so it shows in every class (`RD-170` property 6).

## What S6 builds

1. **The generation** (`RD-170` properties 1 to 3): the colour library at an exact version in `packages/site`'s `devDependencies`; the twelve schemes generated at build time with every role of the export; and the version derived from them. Where the generated schemes live in the build, such as an endpoint like `theme.css.ts`, is the implementer's choice.
2. **The stored theme** (property 5): the entry, written by the picker, and the head script that checks and applies it before the first paint, beside S1's scheme script.
3. **The palette icon** (property 6) in `Page.astro`'s top bar, and its box before the upgrade, which the snapshot serializes.
4. **The popover and the controls** (properties 4, 7 and 8): the controls as one Astro component, the popover that holds them, and the picker's script that loads on the first press. The _Dark_ switch shares S1's scheme state: `scheme-switch.ts` drives every control of the one choice, and the top bar's switch keeps G7.
5. **The rows** below, in the three engines' test jobs, as S1's are.

## What S6 doesn't build

- **Home's recolour bar,** unless S4 has merged when S6 is ready to merge: then S6 places it, and S4 otherwise (`RD-170` property 9). Whichever places it meets PK12.
- A custom seed, contrast levels, copying or exporting the theme (`RD-170` _Not decided_), `<meta name="theme-color">`, and a recolouring transition.
- Any material-x change. If a material-x element can't do what a row needs, the implementer stops and reports it.

## Rows

A row runs against the built site served at `/material-x/` (`RD-139` property 11), except PK1, which reads the generated schemes in Node.

| Row | Property |
| --- | --- |
| PK1 | **The schemes.** There are twelve, one for each seed and variant of `RD-170` property 1. Each has, in light and in dark, a `#rrggbb` value for exactly the roles of the export's light and dark schemes. The starting selection's light and dark schemes are the export's, role by role. If step 1's report finds roles that differ and the owner accepts the closest variant, the row names those roles with both values, and every other role is equal |
| PK2 | **Nothing before use.** No built client file contains the colour library. A page that is loaded and not pressed requests neither the picker's script nor the schemes |
| PK3 | **The popover.** Pressing the palette icon opens the popover in the top layer, sets the icon's `aria-expanded` to `true` and moves focus to the selected swatch. Escape closes it, returns focus to the icon and sets `aria-expanded` to `false`. A press outside closes it. At 1280px it is below the top app bar at the inline end, inside the window. At 599px it spans the window's width below the bar |
| PK4 | **The controls show the state.** On opening, with no stored theme, the selected swatch is Green, the group's `value` is the starting variant, the _Dark_ switch shows the scheme in effect and the text names the seed and the variant. With a stored theme, they show its seed and variant |
| PK5 | **Recolour.** Choosing Blue and then _Expressive_ gives each `--md-sys-color-*` role on the root the generated Blue _Expressive_ value of the scheme in effect, stores the entry, and updates the text. Pressing the top bar's switch then gives each role its value in the other scheme |
| PK6 | **Reset.** Choosing Green with the starting variant removes the entry, and each role is the export's |
| PK7 | **Theme before paint.** With a stored Blue _Vibrant_ entry and the system dark, the first frame that has the body's background has Blue _Vibrant_'s dark `surface`, and the entry's roles are on the root before the body is parsed |
| PK8 | **The entry is checked.** An entry of another version, one with a role missing, one whose value is `red;} body{display:none`, and one with a name outside `--md-sys-color-` and lowercase words, each sets no role, is removed, and the page has the default theme. With `localStorage` throwing, a pick recolours the page for the visit |
| PK9 | **One scheme choice.** Pressing the popover's _Dark_ switch does what G7 says of the top bar's switch, and after a press of either, both show the scheme in effect |
| PK10 | **Swatches.** The swatches are a radio group named _Seed colour_, each radio named as the board labels it. With keyboard focus, an arrow key selects the next swatch and recolours the page, and the focused swatch has a visible focus ring outside its clipped outline |
| PK11 | **No shift.** With scripts disabled, the palette icon has the box that it has once defined, as G5 measures the top bar's other controls, at 599px, 700px and 1280px |
| PK12 | **Home's bar,** owed by the unit that places it. The bar's controls are PK10's. A change in the bar is shown in the popover and in the page's colours, and a change in the popover is shown in the bar. With a stored theme and the dark scheme, each frame that draws a control of the bar shows the stored seed and variant, their text and the switch in dark, with no transition, while the page arrives in parts and while the elements upgrade. The bar's image before its elements are defined is its image once they are. At 599px and 1280px, each material-x element of the bar has the box before the upgrade that it has after, which S4's SR2 reads. With a stored theme, a seed pressed before the bar's elements upgrade is marked in each frame from the press on, and after the upgrade the bar's text, the page's colours, the stored entry and the popover are that seed's with the stored variant. After a step back in the history to Home and after a reload of it, when another seed has been picked elsewhere in the meantime, and when the starting selection has, each frame that draws a control of the bar marks the seed of the page's theme alone, the stored entry is unchanged, and one press picks the seed that Home had before. When another tab stores a theme and the dark choice after Home's head script has run and before the bar arrives, with a stored theme and with none, each frame that draws a control of the bar shows the seed, the variant, the text and the scheme that the page has, the page keeps its colours, what the other tab stored is unchanged, and Home requests neither the picker's script nor the schemes. A press on the bar's _Dark_ switch then gives the page and the bar the dark scheme, and leaves the seed, the variant, the text and the stored theme as they were, with no such request. One press then picks the other tab's seed, with the page's variant. _(Amended 2026-12-16, five times.)_ |

**Witnesses,** each a mutation that removes a row's mechanism and fails it:

- for PK1, a fourth variant that the starting selection doesn't use, such as _Content_, generated as the starting one;
- for PK2, the picker's module imported at the top of `chrome.ts`, and, separately, the library imported into the picker's script;
- for PK3, the focus not moved on opening;
- for PK5, the stored entry written but not applied to the root;
- for PK6, the starting selection stored like any other;
- for PK7, the entry applied by the picker's script rather than the head's inline script, and, separately, the entry's style placed where `theme.css` overrides it (C6);
- for PK8, the head script that writes the stored values without checking them;
- for PK9, the popover's _Dark_ switch with a state of its own;
- for PK10, the focus ring drawn on the clipped element;
- for PK12, the stored selection written by the page's module rather than the inline script, the bar's controls displayed before the parser has passed that script, the script without its write of the marker attribute, and the module that binds the bar's controls showing the starting selection for two frames before the stored one. _(Added 2026-12-16, the last one with the second amendment.)_ With the third amendment, three more: the module that binds the bar's controls not reading the seed that the visitor pressed, that seed shown but the picker not loaded for it, and the state that the browser restores to the bar's radios let through. With the fourth amendment, four more: the bar's inline script reading the stored theme, the modules reading it, a checked seed taken for a pick when it differs from the stored one, and the bar's inline script reading the stored light or dark choice. With the fifth amendment, one more: each change in the bar loading the picker, the _Dark_ switch's included.

**PK12, amended 2026-12-16 by the architect,** on [`repo:RD-182`](../decisions/RD-182.md). Its sentence on the stored theme read: _"With a stored theme, the bar shows its seed and variant at its first frame."_ That sentence named no scheme, no transition and no slow page, and the fault that S4 repaired was in the last two.

**PK12, amended 2026-12-16 a second time by the architect,** on the two gaps that [S4's report](../site-home-1/site-home-report.md#pk12-against-its-amended-text) left open. The [rulings](../site-home-1/site-home-plan.md#rulings-on-the-reports-open-points-2026-12-16) give the reasons and the readings.

- It read _"with no transition, also while the page arrives in parts"_. The frames in which the elements upgrade are now named.
- It ended _"G5's measure holds for the bar's elements."_ That was the chrome's measure, at 599px, 700px and 1280px and for each element.

**PK12, amended 2026-12-16 a third time by the architect,** on [`repo:RD-184`](../decisions/RD-184.md) and on `reviewer-1` and `reviewer-2` of [#794's feature proof](../reviews/site-home-1/feature-proof-claude.md). Its sentences on the press before the upgrade, and on the step back and the reload, are new. No text is replaced. The [rulings](../site-home-1/site-home-plan.md#rulings-on-the-feature-proofs-findings-2026-12-16) say what the rows read and how long.

**PK12, amended 2026-12-16 a fourth time by the architect,** on [`repo:RD-186`](../decisions/RD-186.md) and on `reviewer-5` of [#794's recheck](../reviews/site-home-1/recheck-claude.md). Its last two sentences, on another tab, are new. No text is replaced. Where the row says _"a stored theme"_ and no other tab stores one, the stored theme is the page's. The [rulings](../site-home-1/site-home-plan.md#rulings-on-the-rechecks-findings-2026-12-16) say what the row reads.

**PK12, amended 2026-12-16 a fifth time by the architect,** on [`repo:RD-187`](../decisions/RD-187.md). Its sentence on the press on the bar's _Dark_ switch is new. No text is replaced. The [rulings](../site-home-1/site-home-plan.md#ruling-on-the-bars-dark-switch-2026-12-16) say what the row reads.

**Engines.** The rows involve the top layer, light dismiss, focus, storage and `light-dark()`, which engines implement differently, so S6 asks for a feature proof.

## Measurement

The report gives, gzipped: the picker's script and its imports that the first press loads, and the generated schemes; the head's inline script before and after S6; and one page's HTML before and after S6.

## Documentation

None for users: the picker is the site's own code. Its modules carry the comments that [CONTRIBUTING.md](../../CONTRIBUTING.md#comments-and-jsdoc) asks for, and cite `RD-170` where a reader needs the reason.

## Order of work

1. The colour library and the generation, with PK1. The report gives `RD-49` property 4's witness: the variant and the specification version that reproduce the default, or the roles that differ. If none reproduces it exactly, the unit continues with the closest, and the owner accepts it or not at the feature proof.
2. The stored theme and the head script, with PK6 to PK8.
3. The palette icon, the popover and the controls, with PK2 to PK5 and PK9 to PK11.
4. Home's bar with PK12, only if S4 has merged.
5. CI, the measurement and the report, and `verify` on the head.

## Stop for the architect if

- the library can't be built without a change to the root `overrides`, an `allowBuilds` entry, or a second Vite or rolldown;
- a material-x element of the controls can't do what a row needs;
- the popover can't be placed or closed as `RD-170` property 7 says without anchor positioning, an Astro integration, a client island or a script on top of signals (`RD-134` property 2);
- the snapshot can't build a page with the popover's controls as C7 says.

## The owner's questions

None. `RD-49` property 4 already holds one conditional question: if no variant reproduces the default theme exactly, the owner accepts the closest or not, after step 1's report.

## Issues

#174 stays S6's, and its size stays **medium**, as the landing plan sized the picker: page code, one development dependency and no material-x component. S4's plan places Home's recolour bar if S6 has merged by then (`RD-170` property 9).

## Not read

- Material's colour pages in `m3-spec/` and the library's documentation of its variants: `RD-170` doesn't depend on them, and the witness settles the variant.
- Which variant and specification version Material Theme Builder uses for an export (C4).
- The board's dark passes and the phone boards, which don't draw the picker's open state.
- Whether each engine's popover returns focus to an invoker that a script names. PK3 reads the result.

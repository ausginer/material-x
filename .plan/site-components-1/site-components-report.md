# The site's unit S3, the Components page and the component pages: the implementer's report

Written by the implementer on 2026-12-13, on `repo/site-components-1` from `c732bc91f`, with `origin/repo/site-roadmap-1` (#735) merged into it, for #736, [`repo:RD-172`](../decisions/RD-172.md) and [`repo:RD-175`](../decisions/RD-175.md), against the [plan](site-components-plan.md).

## Done

- **The entries, the icons and the build's checks** (CC11). Each of the 27 components with a page has a module in `packages/site/src/components/content/`, whose default export is its entry. `src/components/icons.ts` gives each of the 36 components an icon. `src/components/content.ts`'s `checkContent` refuses each of property 12's six causes and names the component and the file. `SITE_COMPONENT_CONTENT` and `SITE_COMPONENT_ICONS` name the directory and the icons' module, so the rows can build a fixture's entries and icons: the spec copy's fixture builds with `tests/fixture/content-none/` and `tests/fixture/spec-copy-icons.ts`, and `tests/fixture/content-fail/` is the failing build that CC11 reads.
- **The sizes** (CC3). `src/components/sizes.ts` runs material-x's `size-limit --json` once per build, which adds 1172 ms. The sizes are in kB of 1,000 bytes, to one decimal, after Brotli.
- **The component pages** (CC1 to CC10, CC12): `src/pages/components/[name].astro`, with the tree, the header card, the section bar, the playground and its controls from the manifest (`src/components/declarations.ts`), the variants, the token tables (`src/components/tokens.ts`) and the notes. A subject that only a script opens, a dialog or a snackbar, has a _Show_ button: the playground calls its `showModal` or `show`, whichever the manifest declares.
- **The tile and `/components/`** (CP1 to CP5): `src/components/ComponentTile.astro` and `src/pages/components/index.astro`, with the status filter.
- **The status fact** (CS1) on each component's spec page, with S2's SP12 changed to match.
- **The entry's script** (`src/components/components-entry.ts`) and Pagefind's section _Components_ (CG2). The header card's links are outside the index, as the code is.
- **RD-175's rest check** in `src/snapshot/page.ts`'s `checkRest`: a CSS animation with an infinite iteration count doesn't hold off rest. The rows' own helpers in `tests/support/snapshot.ts` read rest the same way, and `compareWithUpgraded` compares a host that holds such an animation by its box alone.
- **CG3** reads every page that the build writes, at 1280px, from its first frame, with the definitions held back (scripts off) and with scripts on.
- **Other rows that read `/components/` as a stub.** `/components/` now draws a navigation bar, a navigation rail and a top app bar among its previews, so the chrome's rows (G1, G3, G4) and the snapshot's PL-1 name the chrome's own: `body > mx-top-app-bar`, `.frame > mx-navigation-rail` and `body > mx-navigation-bar`. `src/styles/chrome.styles.css` scopes its rules the same way. G2's list leaves out the component pages' routes, as it leaves out the spec pages', and a component page loads its entry. G12 read `<mx-button>` from the stub's text. `/components/`'s introduction now holds it, and G12 picks the result whose excerpt holds it.
- **The rows**: `tests/rows/components.node.test.ts` (CP1 to CP5, CC1 to CC12, CS1, CG1 to CG3) and `tests/rows/snapshot-rest.node.test.ts` (CR1, CR2, CR4). CR3 is `tests/snapshot.node.test.ts`'s two rows of the same bytes.
- **RD-139's link** to the theme's export points at `packages/site/material-theme.json`.

## Verification, in Chromium

`MX_TEST_ENGINES=chromium aube exec just test` in `packages/site`, at the last run of each file: 397 of 406 passed in the full suite before the last fixes. After them, `search`, `snapshot-rest` and `components` ran again: 80 of 88 passed. Every row that still fails reads one of three causes:

- **Finding A (#741), the checkbox's reveal.** CG3 fails on `/components/` and `/components/checkbox/` and nowhere else, in both states: `mx-checkbox > mx-icon: check-reveal` and `indeterminate-reveal`. CG1 on `/components/` and PL-3 on `/components/` read the same animations and the checkbox tile's image. The checked boxes stay, as the owner ruled, and nothing works around them.
- **CR4 on the progress indicators: a stop for the architect** (below).
- **RM10's 1280px `mx-card #0` image** failed once in _held_. S5's report records the same flake under load.

typecheck (`tsrs`, `astro check`), `fmt`, `lint-fix`, `fmt` and `lint` on every changed file: no error. ESLint warns that it ignores the `.astro` files and the stylesheets.

Firefox and WebKit: CI's `verify`.

### Witnesses

- **CR2:** with every running animation exempted, both rows fail. With the exemption by iteration count alone, the row of the script's `animate()` fails, and the transition's row passes.
- **CR1:** without the exemption, the build fails on `/components/loading-indicator/` (`mx-loading-indicator: CSSAnimation still runs`), read before RD-175 was implemented.
- **CP3, CP4 and CG1** each failed against a defect that the implementation had at first: a preview's names in the tile's accessible name, which Chromium takes from an inert element whose role comes from its ElementInternals, so the preview is `aria-hidden` as well; the filter's `hidden` outweighed by a tile's `display`; and the text field's measured notch.
- **CG3:** finding A's fix reverted is owed once the fix is on `main` (the plan's order of work against finding A).
- **The other witnesses of RD-172's rows aren't run yet,** one mutation at a time. They are owed before the unit is proposed for merging, with CG3's.

## Stop for the architect: CR4 on the progress indicators

**CR4 fails unmutated in Chromium for `mx-circular-progress-indicator` and `mx-linear-progress-indicator`,** and passes for `mx-loading-indicator`. Read on `/components/progress-indicators/`, with the definitions held back:

- Before the upgrade, the linear indicator's root runs `head1`, `tail1`, `head2` and `tail2` at 600 ms, and the circular one's `rotation`, `arc-head` and `spins` at 583 ms, on their `.indicator` and SVG nodes.
- At the upgrade, those nodes leave the root, and each animation's target is detached. The element's template writes new nodes, whose animations start from 0: 67 ms five frames later.

So the upgrade restarts each one, which is the jump that `RD-175` property 3 excludes. The loading indicator's animations run on `:host::before`, which the upgrade doesn't replace. That is why it keeps them.

The rest check reads `document.getAnimations()`, which lists no animation of a shadow root's nodes. So it never read the progress indicators' animations. The exemption matters only for animations whose target is a host, as the loading indicator's are.

## Other findings

- **The outlined text field writes a measured width into its root:** `style="--mx-abj: 42.515625px"` on its notched outline, `42.5px` in the build with the network available. So PL-7's _same bytes with the network available_ failed with an outlined field on `/components/`. The preview is a filled field, which has no notch. This is beside finding B (#742): no entry gives `mx-text-field` a value or `outlined`, and the playground's `outlined` control turns it on only after load.
- **material-x's manifest has an attribute without a name:** `inputmode` of `mx-text-field` and `mx-multiline-text-field`. `readDeclarations` skips it.
- **RD-48's link** to `../site-1/checks/material-theme.json` (line 17) is broken since S1 moved the file. It is outside this unit.
- **Choice labels are the literals capitalized,** such as _Xsmall_ and _Xlarge_. An entry names only an absence.
- **The components are 29 available and 27 pages:** Segmented buttons and the Navigation drawer are available and left out of the copy. Their tiles lead to Button groups and Navigation rail.
- **Playwright's ARIA snapshot reads neither `inert` nor a role from ElementInternals,** so CP3 reads the engine's own tree through CDP, and CC6 finds the controls by their attributes.

## Measurements

Each component route's HTML in bytes, as Astro writes it and after the snapshot, raw and after gzip -9. None is over the plan's 150 kB after gzip.

| Page                                  | Astro  | gzip  | Snapshot  | gzip   |
| ------------------------------------- | ------ | ----- | --------- | ------ |
| `/components/`                        | 31,291 | 5,472 | 1,187,438 | 72,589 |
| `/components/app-bars/`               | 19,110 | 5,087 | 333,006   | 25,159 |
| `/components/badges/`                 | 20,244 | 5,082 | 292,251   | 22,205 |
| `/components/button-groups/`          | 26,273 | 5,656 | 1,224,621 | 38,762 |
| `/components/buttons/`                | 48,138 | 6,977 | 812,506   | 34,697 |
| `/components/cards/`                  | 29,706 | 5,818 | 436,751   | 27,251 |
| `/components/checkbox/`               | 48,117 | 6,539 | 368,738   | 27,500 |
| `/components/chips/`                  | 37,174 | 6,281 | 342,419   | 26,117 |
| `/components/dialogs/`                | 34,985 | 6,399 | 492,807   | 34,812 |
| `/components/divider/`                | 18,076 | 4,975 | 435,731   | 29,759 |
| `/components/extended-fab/`           | 22,195 | 5,437 | 636,375   | 32,360 |
| `/components/floating-action-button/` | 19,875 | 5,178 | 533,493   | 30,668 |
| `/components/icon-buttons/`           | 42,141 | 6,602 | 987,867   | 36,246 |
| `/components/lists/`                  | 85,604 | 8,573 | 376,779   | 28,625 |
| `/components/loading-indicator/`      | 19,504 | 4,983 | 315,878   | 27,966 |
| `/components/menus/`                  | 60,175 | 6,885 | 533,351   | 44,492 |
| `/components/navigation-bar/`         | 39,669 | 6,413 | 405,196   | 29,403 |
| `/components/navigation-rail/`        | 19,414 | 5,136 | 317,837   | 25,032 |
| `/components/progress-indicators/`    | 20,600 | 5,114 | 330,128   | 27,742 |
| `/components/radio-button/`           | 27,453 | 5,387 | 335,434   | 25,122 |
| `/components/search/`                 | 34,034 | 6,044 | 309,171   | 23,744 |
| `/components/sliders/`                | 53,658 | 7,387 | 500,313   | 33,347 |
| `/components/snackbar/`               | 33,241 | 6,038 | 424,746   | 28,437 |
| `/components/split-button/`           | 25,226 | 5,545 | 1,166,274 | 58,569 |
| `/components/switch/`                 | 46,178 | 6,538 | 358,113   | 26,274 |
| `/components/tabs/`                   | 41,849 | 6,547 | 498,625   | 30,777 |
| `/components/text-fields/`            | 54,933 | 6,941 | 381,151   | 29,094 |
| `/components/tooltips/`               | 21,915 | 5,341 | 330,748   | 25,425 |

- **Script:** each page loads the site's entry, `Page.astro`'s, 35,625 B (9,456 B after gzip), and a components page also loads `components-entry.js`, 179,350 B (39,292 B after gzip), with the chunks that it shares with the site's entry.
- **Build:** 48.2 s for 112 pages, 44.4 s of it the snapshot's. Measuring the sizes adds 1172 ms.
- **CG3** adds 28 s to the site's rows in Chromium: 12.8 s scripts off and 15.3 s scripts on, for 112 pages each.

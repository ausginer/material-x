# Unit 3, tabs: #852

**Implemented on 2026-12-20 by the implementer, on `repo/site-tabs-1`,** from `main` at `c246f4efe`, on the coordinator's task: `#852 r0` with decisions at `c246f4efe`, which implements [`repo:RD-190`](../decisions/RD-190.md), all eight properties. The [plan](site-owner-findings-plan.md) sets the unit's place, after _Tables_.

## What changed

- **CSS hides the sections** that aren't shown, in `components.styles.css`, under `@media screen and (scripting: enabled)`. Print and a page without scripts match no rule that hides one (property 6). Each section is at least as high as the window less the top bar and 64px, the tabs' 48px and the gap, so a press on a shorter section never makes the page shorter than its scroll position (property 2). A section, and an element in it with an id, stops 80px under the top bar: the tabs, the gap and 16px.
- **One rule shows the section.** The build writes `<style>#playground{display:block}</style>` after the tabs. An inline script after it, `setUpSectionBar` in `src/components/section-bar.ts`, which the page inlines as the layout inlines the stored scheme's, rewrites that rule to show the section that the address names, or the one that holds the element it names, and the first section for any other address. It runs before the sections are parsed, so the rule applies to each section as it arrives, and no other section is drawn first (property 4). While the page is still parsing, the first section isn't the fallback, because the named element may not have arrived. It also moves `selected` and `aria-current` to the tab of the shown section (property 1).
- **A press** on a tab, without a modifier key, cancels the link's navigation, pushes the tab's address and shows its section, so the page doesn't scroll (properties 2 and 3). With Ctrl, Meta, Shift or Alt the browser follows the link, so a new tab or window opens at the section's address (property 3). The pushed entry's `scrollRestoration` is `manual`: Back and Forward to it leave the page where it is. With `auto`, Chromium scrolled to the section on Back to an entry for which it had saved no position.
- **`popstate` and `hashchange`** show the section of the new address (property 3). A fragment navigation from elsewhere, such as an edited address, creates an entry whose state is `null`, and the script then scrolls to the named element once its section is shown: Firefox and WebKit scroll to the fragment before `popstate`, while the element is hidden, and then don't scroll. Every entry that the page has shown carries a state, so Back and Forward keep the browser's scroll.
- **At the end of parsing,** `readystatechange`, the script shows the section again, now that a named element exists, and scrolls to that element if the page is at its top. While a module script is pending, Chromium and WebKit don't scroll to the fragment, and in a window lower than the tabs' place they would stay out of the window (property 4).
- **The entry** no longer sets up the section bar, so a held or failed entry changes nothing of it (property 7). `components-entry.ts` drops the import.
- **The snapshot** checks that no script changes a page's light DOM. The script rewrites the build's `<style>` with the same text when the address names no section, which is the snapshot's case, so the check holds. A `<style>` added to the head failed it on every component page.

## Rows

CC4 in `packages/site/tests/rows/components.node.test.ts` replaces the rows of the section in view with #852's. Except where a row says otherwise, they read Buttons at 1280 by 900, whose sections are 624px, 764px, 3,521px and 236px high:

- **Properties 1 to 3, a press:** from a page scrolled so that the tabs are about 200px down the window, a press on Tokens, Accessibility, Variants and Playground each displays that section alone, puts `aria-current` on its tab alone, leaves the tabs at the same place, and sets the address. Tokens to Accessibility is to the shorter section.
- **Property 3, Back and Forward:** after those presses, four steps Back and two Forward each read the same, the last Back at the address without a fragment.
- **Property 3, a new tab:** a press with `ControlOrMeta` leaves the page as it was and opens a page that shows Tokens at `#tokens`.
- **Property 5, the playground:** after _Tonal_ and _Disabled_, a press on Tokens and Back, the subject's `outerHTML`, the code and each control's `checked` are as before.
- **Property 4, loads:** `#tokens` and `#accessibility-title`, with the module scripts held, refused and served, in a window 600px high, below the tabs' place. Every frame from the first displays no section or the named one, the tab is current, the tabs are under the top bar, and the section's start or the element is after them and in the window.
- **Property 4, a page that arrives in parts:** the same two addresses, with the server pausing 200ms before each `<section` and the module scripts held. No frame displays another section.
- **Property 4, an address changed on the page:** from the page's end, `location.hash = '#accessibility-title'` displays Accessibility, with the tabs and the heading in the window.
- **Property 7:** a press on Tokens with the module scripts held, and with them refused, reads as a press with them served. The row presses the tab's link with `force`: until the tab upgrades its host has no box, and WebKit draws no frame while a module script is held, so Playwright never finds the link stable.
- **Property 6:** with scripts disabled, every section is displayed in order, each tab's link has its section's address, and a press on Tokens puts its start 80px under the top bar. In print, after a press on Tokens, every section is displayed.
- **Property 5, the instances:** the box of every element of the Variants instances, their roots' included, from the section's start, is the same after a press on Variants as on a load of `#variants`.
- **Property 8:** CC4's first row, kept, reads from the built HTML that each page's tabs link to its sections in order. The search rows, unchanged, read the index.

**Other rows that read a hidden section** now open its address: CC7 at `#variants`, CC8 and #851's at `#tokens`, CC14 presses Variants before an instance's tab, CC16 reads the playground and then `#variants`, and #850's in `spec-page.node.test.ts` opens Buttons at `#tokens`. CG1 compares a component page with scripts disabled with the upgraded one with every section displayed in both, because with scripts disabled the page shows every section and upgraded one, which `RD-190` property 6 decides. G2 in `output.node.test.ts` allows a component page's inline script.

## Discrimination

[Transcript](checks/tabs-mutations.txt), [mutations](probes/tabs-mutations.js.txt). Chromium unless the row says otherwise:

| Property | Mutation | Fails |
| --- | --- | --- |
| 1 | `aria-current` stays on a tab that isn't current | 12 rows: presses, Back, new tab, loads, the address change |
| 2 | No `min-block-size`: a repair that only hides the sections | the press row, at Tokens to Accessibility, and Back |
| 2, 7 | The press follows the link and scrolls | the press row, Back, and the presses with the script held and refused |
| 3 | No `popstate` or `hashchange` listener | Back, the playground's row, the address change |
| 3 | `scrollRestoration` stays `auto` | Back |
| 3 | A press with a modifier key is cancelled too | the new tab |
| 4 | `:target` alone, during the load | the loads, held, refused and served, and the parts, in Chromium and WebKit; in Firefox, which matches `:target` at once, the parts alone |
| 4 | The first section as the fallback while the page parses | the parts, for both addresses, in the three engines, and Chromium's held `#accessibility-title` load |
| 4 | No scroll at the end of parsing | the held loads at 600px |
| 4 | No scroll after an address change | the address change, in Firefox and WebKit. Chromium runs `popstate` before its scroll to the fragment, so the section is shown by then |
| 5 | A switch puts back the playground's instance as built | the playground's row |
| 5 | `.component-section:target { display: grid !important }` | the instances' row |
| 6 | The sections hidden in every medium | scripts disabled, print |
| 7 | The script waits for `mx-link-tabs` to be defined | the loads and the presses with the script held and refused, and the served loads |
| 8 | The HTML has no Tokens section | CC4's first row, and 10 rows that press or load Tokens |

**Two mutations read nothing, and why.** A switch that sets the playground's `outerHTML` to itself keeps the subject's attributes, the code and the controls, because `outerHTML` writes the current state: it isn't a fault. A Variants section laid out off-screen at 300px wide, or at 0 by 0px, before the press draws every instance as a load of `#variants` does, on each of the eight pages with Variants among the fifteen that it read ([reading](checks/tabs-hidden-variants.txt), [probe](probes/tabs-hidden-variants.ts.txt)): each instance lays out again when shown. The instances' row therefore reads a section whose style depends on how it was shown.

## Verification

- CC4's 19 rows in Chromium, Firefox and WebKit: 57 of 57, before the last edit of `section-bar.ts`, a rewrite of the rule's text and of the current tab's choice. After it, Firefox and WebKit 38 of 38.
- The site's whole suite in Chromium after the last edit: 19 files, 678 of 678 rows.
- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on the changed `.ts` and `.css` files, and `just fmt` on `[name].astro`. ESLint ignores the `.css` file. `just lint` reported `prefer-nullish-coalescing` on the current tab's choice, `(… && location.hash) || first`, which has no autofix, and the choice is now an `if`. `just typecheck` in `packages/site`: 0 errors.

## Limits and notes

- **While the entry is held, the tabs' look:** the script sets `selected` and `aria-current` on tabs that aren't upgraded, and the rows read the attributes. The tab's selected drawing waits for the upgrade.
- **_Find in page_** finds only the shown section's text, as `RD-190` accepts.
- **The inline script costs each component page** its source, 2,074 bytes on Buttons before compression, as the layout's stored scheme does.
- **`RD-190`'s status** names this pull request in a commit after it opens.

# #918 (Closes #914 r0): feature proof

**Files read at `a66b797a4`**, the head of `material-x/fab-label-1` and of #918, in slot e. The branch's base on `main` is `b23549615`.

Written by the reviewer on 2026-12-21, on the coordinator's task.

**Governing records:** [#914](https://github.com/ausginer/material-x/issues/914) revision 0, read with `node .scripts/finding.ts 914 r0`, and [`repo:RD-191`](../../decisions/RD-191.md) as `8d5851b49` amends it. The implementer's report is [`fab-label-report.md`](../../fab-label-1/fab-label-report.md).

**Verdict: #918 is not accepted at `a66b797a4`.** Properties 1, 3 and 4 hold, and `verify` passed on this head. Property 2 doesn't hold in WebKit for a label made of more than one text run: the FAB's name loses the space between the words (`reviewer-1`, tier A, to the implementer). Separately, a sentence of `link-fab.mdx` that is outside property 4's places now contradicts the element's own `@slot` line (`reviewer-2`, tier B, to the architect).

## Scope

- **Read:** the whole diff against `b23549615`, the amendment of `RD-191`, the implementer's report, [readings](../../fab-label-1/checks/witnesses.txt) and [motion probe](../../fab-label-1/checks/motion.txt), the pull request's description, and `fab.mdx`, `link-fab.mdx` and `extended-fab.mdx`.
- **From CI:** `verify` run [50883435469](https://github.com/ausginer/material-x/actions/runs/50883435469) on this head passed. In its `firefox` and `webkit` jobs, the five files of `tests/fab/` pass, `fab-label` with 108 rows and its 12 name rows skipped, as do the other files that render a FAB. `axe` is skipped in both, and `forced-colors.spec` in WebKit, as in every run. The `chromium` job passed with its visual rows.
- **Ran locally**, one engine at a time ([transcript](checks/runs.txt)):
  - `tests/fab/` unmutated in Chromium, Firefox and WebKit: all rows pass, apart from the 15 rows that run only in Chromium;
  - the 19 other files that render a FAB, unmutated in Chromium: 1,594 of 1,594 rows;
  - the five mutations below, in the three engines;
  - two probes in the three engines: the [label's content](probes/label-content.browser.test.ts.txt) and the [names](probes/names.ts) that each engine's own accessibility tree gives.
- **Not run locally:** the rest of the suite, which is CI's. Safari, a screen reader, and a FAB with a label in a navigation rail's or a floating toolbar's `fab` slot beyond the probe's geometry.
- **Baselines:** no proposal is recorded, and none is owed. No visual row changes, and the visual rows passed in `verify`'s `chromium` job on this head.

## The properties

| Property | Reading |
| --- | --- |
| 1. A FAB that isn't extended draws its icon alone, whatever its default slot holds | **Holds** in the three engines. The rows pass, and so does the probe beyond them: long text, a large font, a block with a border, a shadow and an outline, an absolutely positioned child, an SVG, an `mx-icon`, and text with elements. Each is read in right-to-left text, in a vertical writing mode, and in a floating toolbar's and a navigation rail's `fab` slot. It reads after `none`, the absence, and a change from `closed` and from `open`. The container, the icon, the frame's scrollable size and the pixels are the same as with an empty slot, 70 of 70 rows in each engine |
| 2. The default slot's content names that FAB as it names a closed one | **Holds in Chromium and Firefox, and not in WebKit** for a label of more than one text run (`reviewer-1`). The witness holds as #914 states it (below) |
| 3. An `open` and a `closed` FAB draw, move and are named as at `b23549615` | **Holds.** The existing rows pass in the three engines, and the closed and open names are those of the layout at the base in each engine. A rule that also applies to an extended FAB is caught by the visual rows and not by the others (M6 below) |
| 4. The default slot's documentation, in its three places | **Holds.** The `@slot` lines of `fab.ts` and `link-fab.ts`, and _Anatomy_ of `fab.mdx`, say that the label is visible only while `extended` is `open` and that it names the FAB in each form, and _Anatomy_ says that the icon goes in the `icon` slot |

### Property 2's witness

**It holds as #914 states it.** With `display: none` (M2), the rows of a label that is an element fail for each element and each form, 6 of 6. The rows of a text label can't fail by any hiding in Chromium: with `display: none` and with `visibility: hidden` (M5), Chromium still names the FAB by bare text in the slot, as the rows' comment says. So they read the name and show nothing about how the label is hidden.

**The rows run only in Chromium,** so the witness has no reading in the engines where hiding the label costs the name more. In Firefox and WebKit, `display: none` and `visibility: hidden` both remove the name of a text label too ([Firefox](checks/names-firefox.txt), [WebKit](checks/names-webkit.txt)). The probe reads the name from each engine's own tree, as the reviews of `badge-1` and `navigation-1` did: Chromium through CDP, WebKit through the inspector's `DOM.getAccessibilityPropertiesForNode`, and Firefox through Marionette. It reads 2 elements × 7 labels × 6 forms, and two controls, in five sheets: the built one, `display: none`, `visibility: hidden`, the label laid out as at the base (`none`), and the rule with `white-space: nowrap`.

## The mutations

**Repeated in the three engines**, of the rule in `styles/default/main.styles.css`, run on `tests/fab/fab*` and `tests/fab/link-fab*`:

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1, property 1's mechanism: the rule removed | container and pixels fail, 36 + 36 | the same | the same |
| M2, property 2's mechanism: `display: none` | the element's name rows fail, 6. `fab-hover` fails, 2 | `fab-hover` fails, 2 | `fab-hover` fails, 2 |
| M3, the clip: no `overflow: hidden` | pixels fail, 36 | the same | the same |
| M5, the accessibility tree: `visibility: hidden` | the element's name rows fail, 6 | survives | survives |
| M6, property 3's boundary: the rule on every FAB | survives | survives | survives |

- **M2 and M5 survive in Firefox and WebKit** because the name rows don't run there, and the comment above them says so. The probe shows that both mutations remove every name there.
- **`fab-hover` fails with M2** because its meter is an element in the default slot of a FAB with no `extended`. The meter now lies in the label's clipped box of no size, and the row passes there in the three engines locally and in CI. It is the elevation's witness, not this unit's.
- **M6 removes the open label from the layout,** and no behaviour or spec row in `tests/fab/` or in the 19 other files sees it. The local visual rows with an open FAB differ from their baselines by about twice as many pixels with M6: 1,256 to 2,190 in _the FABs in every color, size and extended form_, and 2,844 to 6,383 in _an expanded rail_. Every local visual row differs from the runner's baselines, so this is a change and not a failure. CI's visual gate, in Chromium only, is what holds property 3 against M6. It is a note, not a finding.

**Read from the implementer's record only:** M4, the label in the flow before the icon, which fails the container, icon and pixel rows in Chromium. It shows that the icon's rows can fail. No mechanism of it differs by engine.

## Findings

### reviewer-1 — tier A — In WebKit, a label of more than one text run names a FAB that isn't extended without its spaces

- **Finding:** In WebKit, an `mx-fab` or an `mx-link-fab` with `extended="none"` or without `extended`, whose label is text and an element, or two elements, is named with the words run together. For `Create <b>file</b>` and `<b>Create</b> <span>file</span>`, the name is `Createfile`.
- **Current behaviour:** the same label names a `closed` or an `open` FAB `Create file`. In each form it names the FAB `Create file` when the label is laid out as at the base, and in Chromium and Firefox in every form. Text alone and one element keep their spaces: `Get started`, `<span>Get started</span>` and a label over two lines of markup are named in full. All 16 differing readings out of 86 are in WebKit, for those two labels, in each element and each form that isn't extended ([readings](checks/names-webkit.txt)).
- **Why it is a problem:** property 2 says that the content names the FAB _"as it does for a closed FAB"_. A screen reader on WebKit reads a different word than the page wrote, and the label changes its name when `extended` changes. A label with an emphasised word, or with a count in a `<span>`, is ordinary markup.
- **Evidence:** [`probes/names.ts`](probes/names.ts), WebKit 27.2 on Linux, at this head. Its `nowrap` sheet, the rule with `white-space: nowrap` added, gives `Create file` in all 86 readings of each engine. So the name follows the lines that the label's zero-size box breaks its text into. That reading is evidence for the cause, not a remedy. The rows can't see it: they run in Chromium only, and their labels are one word.
- **Required property:** in each engine, a FAB that isn't extended is named by the default slot's content exactly as the same FAB is named while `closed`, for any inline content, and a row shows it in an engine where it would otherwise differ.
- **Route:** the implementer. Property 2 already requires this, so no decision is needed. Not read in Safari.

### reviewer-2 — tier B — `link-fab.mdx` says that only an open link FAB is named by its label

- **Finding:** section _Accessibility_ of `packages/material-x/src/fab/link-fab.mdx` says: _"An open extended link FAB is named by its label. Otherwise set `aria-label`"_.
- **Current behaviour / contract:** the label names a `closed` link FAB, and one that isn't extended, in the three engines. A `closed` one did already at `b23549615`, and a plain one did too. Since this branch, the `@slot` line of `link-fab.ts`, which the same page's _API reference_ table shows, says that the label _"names the FAB in each form"_. The page now contradicts itself. Its _Anatomy_ still calls the default slot _"the extended label"_.
- **Why it is a problem:** an integrator who reads _Accessibility_ adds an `aria-label` that repeats the label, or thinks a FAB without one is unnamed. No behaviour changes, so it is tier B. _Accessibility_ of `fab.mdx` is near it, and reads true only of a FAB with no label content: _"Always set `aria-label` on a FAB that has only an icon … without it the FAB has no name"_.
- **I read the sentence as wrong.** It is outside property 4's three places, so the unit didn't owe it.
- **Required property:** every statement of the FAB pages about what names the FAB agrees with the `@slot` line.
- **Route:** the architect, with the closure of #914, as the coordinator's prompt says.

## Notes

- **The `mx-tooltip` rows give `mx-fab` and `mx-link-fab` an `mx-icon` in the default slot** (`tests/tooltip/tooltip.browser.test.ts`). That is the form that _Anatomy_ no longer allows, and the icon is now hidden. The rows pass, because they read the tooltip and not the FAB. No finding.
- **Sizes and static checks** are read from the implementer's record and from `verify`'s `measurements` and `static` jobs, which passed.

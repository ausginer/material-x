# `mx-menu`'s visual baselines in #434: the icons and the focused first item

**Investigated 2026-12-02 by the reviewer, in slot e,** for #429, requested by the coordinator on the owner's report.

- **Files read at `33c34202b`** (`material-x/menu-1`).
- **#434's baselines read at `17e792cc9`,** and its earlier head `34560d615`.
- **The images:** `menu-standard-chromium-linux.png` and `menu-vibrant-chromium-linux.png`.

## Verdict

**The icons are a #429 finding.** The menu's visual fixture names icons that the tests' vendored icon font doesn't hold, so each icon draws its name as text (baselines-1, tier B).

**The focus ring's shape is not a defect.** It is the item's own shape, drawn as an inner focus indicator from the tokens. Its presence in the baselines is a fixture defect: the fixture blurs before the menu focuses its first item (baselines-2, tier C).

**Neither defect comes from the 2px block padding.** `34560d615`'s baselines, recorded at `f8a96a9fd` with 8px, draw the same letters and the same ring. `main` has no menu baselines.

## Findings

### baselines-1 — The menu's visual row draws its icons' names, because the test font doesn't hold those glyphs

- **Tier:** B. The visual row records a wrong drawing, so it can't catch an icon regression, and a review reads letters as icons.
- **Current behaviour:**
  - `tests/menu/menu.visual.browser.test.ts` uses five icon names: `content_cut`, `content_copy`, `content_paste`, `chevron_right` and `delete`.
  - `tests/support/browser-setup.ts` registers `tests/support/fonts/material-symbols-subset.ttf` as `Material Symbols Outlined`. Its [README](../../../packages/material-x/tests/support/fonts/README.md) lists the subset's glyphs as `check`, `check_small`, `check_indeterminate_small`, `radio_button_checked` and `radio_button_unchecked`.
  - No ligature forms for the five names. Each icon's text is laid out as letters in the 20px icon box, which shows its first letter: "C", or "D" for `delete`.
- **Why it is a problem:** the README says: _"A component whose glyph is missing from the subset renders its ligature name as text … Add the glyph and regenerate rather than accepting such a baseline."_
- **Scope:**
  - **Menu only.** The only other visual file that uses `mx-icon` is `top-app-bar.visual.browser.test.ts`, which uses `check`, a glyph in the subset.
  - The select's open-menu baselines draw no icon.
  - The defect is the same in both of #434's heads and in both colour styles, and it doesn't depend on the runner.
- **Evidence:** the [probe](../checks/baselines-434-probe.txt), in Chromium, Firefox and WebKit:
  - the icon's box is 20px wide;
  - `content_cut`'s text is 220px wide, so it is laid out as letters;
  - `check`'s text is 20px wide, so its ligature forms.
  - At zoom 4, `check` draws its glyph and `content_cut` draws a "C".
- **Required property:** each icon in the menu's visual row draws its Material Symbols glyph.
- **The fix, from the README:** the font must hold the glyphs, or the fixture must name glyphs that the font holds. The README names two constraints:
  - **Regenerating the shared subset** can change the outlines that other baselines draw.
  - **`keyboard-arrow-down.ttf` is the precedent for a glyph only one file needs:** a separate vendored file that only that test loads.
  - Choosing between those is the implementer's, and the baselines are recorded again afterwards.

### baselines-2 — The visual fixture's blur runs before the menu focuses its first item, so Chromium's baseline draws a focused item

- **Tier:** C. The fixture captures a state that it tries to exclude. The first item's rest state has no visual row, and a focus ring is in the image by accident.
- **Current behaviour:**
  - The fixture calls `showPopover()`, then finishes the animations and blurs `document.activeElement` synchronously, before it awaits anything.
  - The menu focuses its first item in its `toggle` listener (`src/menu/menu.ts:187`), and `toggle` fires after that blur.
  - At the screenshot, Cut has focus and matches `:focus-visible` in Chromium and WebKit. In Firefox, `document.body` has focus.
- **Why it is a problem:**
  - The blur shows that the row is meant to capture a menu with no focused item.
  - `menu.spec.browser.test.ts`'s `createMenu` awaits `toggle` before it blurs, and its comment says _"Opening focuses the first item."_
  - Whether the ring is in the image depends on the order of the blur and the toggle task, and that order differs between engines.
- **Evidence:** in the [probe](../checks/baselines-434-probe.txt), the fixture's sequence leaves the first item focused in Chromium and WebKit. The same sequence with `await` on `toggle` before the blur leaves `body` focused in all three engines.
- **Required property:** the row captures the state that it states. If the owner wants a focused item in the baseline, the fixture states that intent.

## The focus ring's shape, which is not a finding

- **The ring follows the item's shape,** with its bottom corners at the first item's inner corner.
- **Tokens, from `md.comp.menus`:**

  | Token | Value |
  | --- | --- |
  | `menu-item.first-child.shape` | `md.sys.shape.corner.medium`, 12 |
  | `menu-item.first-child.inner-corner.corner-size` | `extra-small`, 4 |
  | `menu-item.focus.indicator.thickness` | `md.sys.state.focus-indicator.thickness`, 3 |
  | `menu-item.focus.indicator.outline.offset` | `md.sys.state.focus-indicator.inner-offset`, -3 |

- **What the item draws:** `src/menu/styles/item/main.styles.css` gives the first item `12px 12px 4px 4px`, and draws `:focus-visible` as an outline at those values. The probe reads `solid 3px offset -3px` and those radii in each engine.
- **Why the bottom looks square:** the ring is drawn inside the item's edge. Its outer edge has the item's 4px bottom corners, and its inner edge about 1px, so the bottom looks square next to the 12px top.
- **Contract:**
  - `RD-91` property 10 draws the item from `md.comp.menus`.
  - The vertical menu has no `focused.shape` token; only the horizontal menu has one. So a focused item keeps its shape.
  - The ring is the same in Chromium, Firefox and WebKit at zoom 4, and nothing clips it: neither the container nor a group. The menu has no group element.
  - The block padding changes no radius.

## Scope

**Covered:**

- the four baselines of both of #434's heads;
- the menu's visual fixture, the test fonts, and the other visual files that use `mx-icon`;
- the focus ring's tokens, styles and drawing in three engines, one at a time.

**Not covered:**

- the spec page's drawing of a focused first item, which this environment can't read;
- Compose's focus indicator for a menu item.

## Next

- **The implementer:** baselines-1 and baselines-2, in the visual fixture and the test fonts. #434's baselines are then recorded again. #434 isn't merged as it is.

# Outlined buttons draw their size's outline width (#400 r0) — feature proof

**Files were read at:** `02758cde3` (`material-x/outline-width-1`, the head of #402, detached in slot g, equal to `origin`). **Diff reviewed:** `ac06b84c6`, the merge base with `main`, to `02758cde3`.

**Governing records:**

- #400 at revision 0, tier A, read with `node .scripts/finding.ts 400 r0`: properties 1 and 2 and their witnesses. The body names no decision, and no plan.
- #402's description, which carries the implementer's readings. The unit commits no record of its own ([reviewer-1](#findings)).

**Lens:** feature proof. Each claim below is my own reading, or a run saved in [`checks/feature-proof-checks.txt`](checks/feature-proof-checks.txt) (§1 to §9). I repaired nothing and amended no record. Each mutation was reverted, and the tree was clean after each one. The probe was untracked, is saved as [`probes/review-probe.spec.browser.test.ts.txt`](probes/review-probe.spec.browser.test.ts.txt), and was removed.

**Verdict: the implementation meets #400 r0.** Properties 1 and 2 hold in Chromium, Firefox and WebKit. The witness reproduces the finding's _before_ reading in Chromium, and each property's mechanism is caught in the three engines. `verify` passed on the reviewed head. **One Tier C record finding.** Two questions for the architect, about elements and states that #400 doesn't cover.

## Scope

**Covered:**

- The diff: `outlined/main.styles.css`, `outlined/tokens.ts`, `buttonAllowedTokensSelector` in `styles/utils.ts`, the outlined row of `button.color.spec`, and the new `outline-width.spec`.
- Who reads the changed source: the size packages (`size/tokens.ts`, `md.comp.button.<size>`) and the icon packages (`icon/tokens.ts`, `md.comp.icon-button.<variant>`), which select `outlined.outline.width`. The colour packages (default, elevated, tonal, text, outlined) also use the selector, and their sets give no `outlined.outline.width`. The order of stylesheets in `useButtonCore` (`ButtonCore.ts:86`–`94`): `size/main` comes before the element's own sheets, so in an icon button `icon/main` comes later and wins.
- The store: the five `md.comp.button.<size>` and five `md.comp.icon-button.<size>` sets each give `outlined.outline.width`, and no other button, icon-button or split-button set gives an outline width. `md.comp.button.outlined` gives `unselected.{hovered,focused,pressed,disabled}.outline.color` and `selected.container.color`, and no `selected.*.outline.color`.
- The affected files, unmutated, in Chromium: `tests/button/*` and `tests/button-group/*` without the visual files, and `tests/axe.browser.test.ts`. 17 files, 545 rows, all pass ([§1](checks/feature-proof-checks.txt)). In Firefox and WebKit, I read them from CI ([§8](checks/feature-proof-checks.txt)).
- The witness against `ac06b84c6`'s three changed source files, in Chromium ([§2](checks/feature-proof-checks.txt)).
- Four mutations in the three engines ([§3–§6](checks/feature-proof-checks.txt)), and one probe in Chromium ([§7](checks/feature-proof-checks.txt)).
- The implementer's claims in #402's description, and the size report.

**Not covered:**

- The rest of the suite, and the visual rows. Those are CI's: `verify` passed, and the `baselines` run on the same head succeeded ([§9](checks/feature-proof-checks.txt)). I didn't read the proposed images.
- Format, lint and typecheck: CI's `static` job passed on `02758cde3`.
- The probe in Firefox and WebKit. Its questions are about `mx-split-button` and the selected state, not about engines.
- Material's documentation of a selected outlined toggle button. I read only the store.

## Property by property

| Property | Reading | Evidence |
| --- | --- | --- |
| 1. With `color="outlined"`, at each `size` (none means small), `mx-button`, `mx-link-button` and `mx-switch-button` draw a border whose width is `md.comp.button.<size>.outlined.outline.width` | **Holds.** The size packages select `outlined.outline.width` and give `--_outlined-outline-width`. The outlined stylesheet draws `border: var(--_outlined-outline-width) solid var(--_outline-color)`. 15 rows pass in each engine: 1px at xsmall, small (no attribute) and medium, 2px at large, 3px at xlarge | Chromium locally ([§1](checks/feature-proof-checks.txt)). Firefox and WebKit: run 46661184989, `outline-width.spec` 25 of 25 ([§8](checks/feature-proof-checks.txt)) |
| 2. The same for `mx-icon-button` and `mx-switch-icon-button`, with `md.comp.icon-button.<size>.outlined.outline.width` | **Holds.** The icon packages select the token from `md.comp.icon-button.<size>`, and `icon/main` comes after `size/main`, so the icon-button set's value applies. 10 rows pass in each engine | As above |
| The witness: one row per element and size, against the token resolved by `resolveMaterialTokens`. Before the repair, the large and xlarge rows fail in Chromium, and the others pass | **Reproduces.** The rows name the Material token (`md.comp.<set>.<size>.outlined.outline.width`) and resolve it with `resolveMaterialTokens`, not with the package's `effective`. With `ac06b84c6`'s three source files, 10 rows fail in Chromium, large and xlarge for each of the five elements: expected `2px` or `3px`, received `1px`. The other 15 pass | [§2](checks/feature-proof-checks.txt) |

`button.color.spec`'s outlined row now checks only the colour. The width that it used to check at the default size is now `outline-width.spec`'s `null` row for `mx-button`, which passes.

## Mutations

**Repeated in the three engines.** Each engine has the same result.

- **`fixed`**: the outlined stylesheet draws `1px` in place of `var(--_outlined-outline-width)`. This is the pre-repair drawing, and it removes the stylesheet's part of both properties' mechanism. 10 rows fail, large and xlarge for each element ([§3](checks/feature-proof-checks.txt)).
- **`size`**: the size packages drop `outlined.outline.width`. This removes property 1's mechanism. The 15 rows of `mx-button`, `mx-link-button` and `mx-switch-button` fail with `0px`, because the custom property is undefined and the `border` declaration becomes invalid. The 10 icon-button rows pass, so icon buttons don't take their width from the size packages ([§4](checks/feature-proof-checks.txt)).
- **`icon`**: the icon packages drop `outlined.outline.width`. **It survives:** 25 of 25 pass ([§5](checks/feature-proof-checks.txt)). An icon button also adopts `size/main`, which gives `md.comp.button.<size>`'s width, and the store gives both sets the same widths (1/1/1/2/3 dp). At the store's values this mutation is equivalent. The drawn width still equals property 2's token, so this isn't a finding. If the two sets ever differ, the rows would catch it.
- **`both`**: `size` and `icon` together. This removes property 2's whole mechanism. All 25 rows fail, the 10 icon-button rows included ([§6](checks/feature-proof-checks.txt)).

No mutation is caught in one engine and missed in another. The mechanism is custom properties under `:host(:state(<size>))`. It isn't on the list of mechanisms that engines implement differently, and I repeated these mutations because they are the required properties' mechanisms, and `icon` because it survived.

**Read from the implementer's record:** none. The unit has no record ([reviewer-1](#findings)). #402's description gives only the witness's _before_ and _after_ readings, and §2 and §8 confirm both.

## The implementer's claims

| Claim (#402's description) | Reading |
| --- | --- |
| Before the repair, in Chromium, the 10 large and xlarge rows fail (1px against 2px and 3px), and the other 15 pass | **Confirmed** ([§2](checks/feature-proof-checks.txt)) |
| After the repair, all 25 pass in Chromium, Firefox and WebKit | **Confirmed:** locally in Chromium ([§1](checks/feature-proof-checks.txt)), and in the `firefox` and `webkit` jobs of run 46661184989 ([§8](checks/feature-proof-checks.txt)) |
| `mx-split-button`, outlined: its inner `mx-button` and `mx-icon-button` draw 1px at small, 2px at large and 3px at xlarge, and no row covers them | **Confirmed:** both parts draw 1/1/1/2/3px at none, xsmall, medium, large and xlarge ([§7](checks/feature-proof-checks.txt)). No row covers them. See [question 1](#questions-for-the-architect) |
| A checked outlined switch button keeps its outline at the size's width, in `outline-variant`, over the `inverse-surface` container. The store has no outline token for the selected state | **Confirmed** for `mx-switch-button` and `mx-switch-icon-button` at all five sizes: `rgb(194, 202, 178)` (`outline-variant`) over `rgb(46, 50, 39)` (`inverse-surface`), 1/1/1/2/3px ([§7](checks/feature-proof-checks.txt)). See [question 2](#questions-for-the-architect) |
| Size: `complete` 29713 → 29640 B Brotli (−73 B). No material-x row has a limit | **Confirmed** from the size report on #402. The per-entry changes match the description |

The `record-baselines` label isn't on #402 now. The timeline shows that it was added at 13:53:20Z and that the workflow removed it at 13:55:08Z, after the `baselines` run 46661189266, which succeeded on `02758cde3`. This is the documented behaviour, not a finding.

## Findings

### reviewer-1 — Tier C: the unit commits no record of its readings

- **Current behaviour:** the branch adds no `.plan/` file. The witness's _before_ reading, the size reading and the two observations beyond the finding are in #402's description only. No mutation record exists.
- **Why it is a problem:** `findings.md` (_Evidence_) says that a reading that a run produced is committed in the repository, on the unit's branch, in `.plan/<unit>/` when the repair follows at once. `handoff.md` (_Record the handoff_) puts substantive results in the record. Without that record, a feature proof has no implementer's mutation record to read from, and must repeat each mutation itself.
- **Evidence:** `git diff --stat ac06b84c6 02758cde3` lists five files, all source and test files. `git ls-tree` at `02758cde3` has no `packages/material-x/.plan/`.
- **Required property:** the unit's readings that a run produced (the witness's _before_ and _after_, and the size reading) are committed on its branch.
- **Consequence:** none for a consumer. This review's [checks](checks/feature-proof-checks.txt) now commit my own run of the _before_ reading and the mutations on the branch. The size reading stays in #402's description and the bot's comment.

## Questions for the architect

Neither question is a gap in this unit. #400's properties name five elements and no state. Its _Not read_ lists `mx-split-button`'s outlined form and a selected switch button's outline.

1. **An outlined `mx-split-button`'s outline width.** After this unit, its leading `mx-button` and trailing `mx-icon-button` draw 1/1/1/2/3px. Before it, they drew 1px at every size. So this unit changes what an outlined split button draws at large and xlarge, and no spec row covers it. The `md.comp.split-button.<size>` sets give no outline width. The width comes from the parts' own sets, through the group's size and colour. Does the split button owe a row, and against which token: `md.comp.button.<size>` for the leading part and `md.comp.icon-button.<size>` for the trailing part, or another one?
2. **A checked outlined switch button's outline.** When checked, `mx-switch-button` and `mx-switch-icon-button` draw an `outline-variant` border over the `inverse-surface` container. The store gives the outlined set `unselected.*.outline.color` and `selected.container.color`, and no `selected.*.outline.color`. The colour was the same before this unit. This unit changes the width to 2px at large and 3px at xlarge, which makes the border more visible. Property 1, read literally, holds for a checked switch button too, and §7 shows that it does. Does Material draw an outline on a selected outlined toggle button? If it doesn't, that is a consumer-observable rendering difference, a Tier A finding of its own, and property 1's text needs a state qualifier.

## Next

The architect's acceptance of #400 at `02758cde3`, or at this record's commit, revision 0, and a ruling on the two questions. The coordinator routes both. `verify` passed on `02758cde3`, and this record's commit is `[noci]`.

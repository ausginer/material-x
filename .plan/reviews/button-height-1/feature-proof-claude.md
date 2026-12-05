# #463 r1 / PR #467 — feature proof of the button's height cap

**Files read at:** `98ed17e4e`, the head of PR #467 (`material-x/button-height-1`), from `origin`, in a detached scratch worktree, since removed. Slot c is untouched. The base is `3af840896`, `main`.

**Subject:**

- #463 r1, read with `node .scripts/finding.ts 463 r1`. Its body names no decision.
- `.plan/button-height-1/button-height-plan.md` at `7db226c60`.
- `98ed17e4e`'s change and report.

The browsers are Playwright's Chromium, Firefox and WebKit, headless, on Linux.

**Verdict: no findings.**

- Both of #463 r1's required properties hold in the three engines.
- Both witnesses fail when the mechanism is removed, in the three engines.
- #294's wrapped-label behaviour holds at every size and height.

## The change

- `:host` declares `--_height: var(--md-button-container-height, var(--_container-height))`. `--_shape-full`, `--_padding-block` and `.host`'s `max-block-size` read it.
- **Where `--_height` is substituted** moves from `.host` to `:host`. That changes nothing, because in the built sheets every button's `--_container-height` is set on `:host` or on `:host(:state(<size>))` only: the default, size and icon sheets. No inner selector sets it.
- The sheet's header comment says that the property also sets the cap.

## Readings

1. **The affected files, unmutated.** These are `button.override.spec`, `button-label-breaks`, `press-target.spec` and `button.spec`, in the `browser` and `spec` projects, and `vitest list` confirms the engine of each project. Each engine passes 116 of 116: Chromium, Firefox and WebKit.
2. **Mutations, repeated in the three engines.**

   | Mutation | Chromium | Firefox | WebKit |
   | --- | --- | --- | --- |
   | M1: `max-block-size: var(--_container-height)`, `main`'s cap | 18 fail: the 14 BH-T1 rows, BH-T2's three 64px rows and press-target's 64px box row | the same 18 | the same 18 |
   | M2: the cap removed | 6 fail: BH-T2's six rows, unset and at 64px | the same 6 | the same 6 |

   The implementer's Chromium record agrees with these. Its 15 for M1 counts the BH-T1 and press-target rows. M1 also fails BH-T2's 64px rows, which its record didn't count against M1.

3. **A probe at every size,** in the three engines ([test](r467-probe.browser.test.ts.txt)).
   - **The elements:** `mx-button`, `mx-link-button`, `mx-switch-button`, `mx-icon-button` and `mx-switch-icon-button` (each holding an `mx-icon`), and the split button's two parts.
   - **The sizes:** `xsmall`, `small`, `medium`, `large` and `xlarge`.
   - **The values:** unset, 8px below the size's container height, and 24px above it.
   - **Property 1:** every one-line box is the value, or the size's container height when unset.
   - **Property 2:** a wrapped label (_Download the file_ in a 60px container, two lines) keeps the box at that same height on all three text buttons. The lines run past the box where they are taller than it, as at `xsmall` unset and at 24px.
   - **The engines:** the box heights are identical. Only the glyph rectangles' offsets differ, by 1px.
   - **On `main`'s sheet, in Chromium:**
     - a value above the size's height gave 44 at `small` and 36 at `xsmall`, as #463 says, and the size's height at `medium` and above;
     - a wrapped label below the size's height gave the size's height, not the value.

     The plan's BH-D1 states the change to the value.
4. **The rows against the witnesses that #463 r1 names.**
   - **BH-T1** covers the six elements and both split parts, at the default size and `xsmall`, with the property at 64px on the element and the literal 64 as its oracle. Every row fails on `main`'s cap.
   - **BH-T2** covers `mx-button`, `mx-link-button` and `mx-switch-button`, with a wrapped label, unset and at 64px, and every row fails with the cap removed. The unset row's oracle is the same button's one-line box. `button.spec.browser.test.ts`'s rows hold that box at the size's container height, so together they state property 2.
   - **Press target:** the spec's 64px case now reads the default size and passes. Under M1 it fails.
   - `button.spec.browser.test.ts` and `button-label-breaks.browser.test.ts`'s earlier rows pass unedited.

## The icon button with a text span

**Outside property 1, and not a defect of this change.**

- An `mx-icon-button` or `mx-switch-icon-button` holding `<span>star</span>` reads 36 unset, on `main` and at the head alike, against a container height of 40.
- At 64px it reads 60 at the head, and 40 on `main`, where the cap held it.
- The box is the padding, computed for content of the larger of the icon size and the label's line, plus the actual content. So content shorter than the icon size leaves the box short by the difference at every height, the unset one included.
- The icon button's default slot is documented as _"Icon content."_, and property 1's rows read it with an `mx-icon`. Its "at least the larger of the icon size and the label's line height" describes the value, and assumes content of that height.
- With the cap at the value, the head is at least as close to the value as `main` for this content (60 against 40).
- Whether an icon button with content shorter than its icon size should reach its height is a question for the architect, apart from #463.

## `verify`

Run 47158709397 on `98ed17e4e` (`pull_request`) was in progress when read:

- passed: `scope`, `static`, `system-deps` (3), `docs` and `measurements`;
- skipped: `records` and `deploy`;
- running: `chromium`, `firefox` and `webkit`.

## Scope

**Covered:**

- the sheet's diff, and where the variable resolves in the built sheets;
- the four affected files in the three engines, unmutated and under M1 and M2;
- the probe across the sizes and heights, one-line and wrapped;
- the text-span case on `main` and at the head;
- the PR's description, which says `Closes #463` and carries no session link.

**Not covered:**

- the visual project (CI's);
- a stretching flex container, which the plan names and #463 doesn't require;
- values below the larger of the icon size and the line, outside #463 by BH-D1;
- the size readings.

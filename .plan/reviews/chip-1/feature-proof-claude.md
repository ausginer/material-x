# PR #690 — feature proof of the chips (`repo:RD-154`, #681), with the baselines proposal PR #695

**Files read at:** `ba33dbce6`, the head of PR #690 (`material-x/chip-1`), from `origin`, checked out detached in slot e. The head didn't change during the review. The decisions were read at the same commit.

**Subject:**

- [`repo:RD-154`](../../decisions/RD-154.md) as amended on the owner's answers Q1 (a), Q2 (a) and Q3 (a). Its status reads _"**Implemented** by #690, as amended"_;
- [the plan](../../chip-1/chip-plan.md): rows C1 to C20, its witnesses, the visual rows V1 to V11, _Engines_, _Work_, _Size_ and the stopping boundary;
- [the implementer's report](../../chip-1/report.md): its probe, its 14 witnesses, its size reading and its interpretations;
- the change from `origin/main` to `ba33dbce6`: 54 files;
- the eleven baselines that PR #695 (`baselines/material-x/chip-1`, `4e5f74224`, recorded on GitHub's runner at `ba33dbce6`) proposes into the branch.

The browsers are Playwright's Chromium, Firefox and WebKit, headless, on Linux.

**Verdict on #690: findings.** The four chips and the set behave as `RD-154` says in the three engines. The filter chip is a toggle button. The input chip has two buttons named by its label and by `removelabel`, and fires `remove` and no `click` from its remove button. A remove-only chip has one button. The set is a toolbar with one tab stop whose arrows reach every action, and it moves focus after a removal. Each engine's own accessibility tree shows the C6, C11, C12 and C20 roles and names. Each of the plan's 14 witnesses fails the rows that the report names, in Chromium, and the same rows in Firefox and WebKit, other than the Chromium-only tree rows and the forced-colors rows that WebKit skips. Two findings concern the elements' behaviour or their rows. One concerns a row that cannot fail in Firefox. Two are internal:

- reviewer-1 (A): `click()` on an `mx-input-chip`'s host reaches no listener of the page, in the three engines;
- reviewer-2 (B): C19's rows can't fail in Firefox: they change `selected` before Firefox has resolved the button's style, so no transition can start;
- reviewer-3 (B): no row holds the set's condition that the removed chip had focus when it fired `remove` (property 10);
- reviewer-4 (C): the input chip's rule for its remove button's press target repeats the shared press-target sheet;
- reviewer-5 (C): the report doesn't name its head or `verify`'s state, and the pull request's description says that `RD-154` doesn't name it.

**Verdict on #695: the images are approved, as the `baselines` pass read them.** The pass found no defect in the 11 images. It read them against the rows and the text of `m3-spec/pages/components/chips.md`, and it opened none of the page's figures. Its approval is of the images against the rows and the page's text, without the figures. None of the findings above changes what a visual row draws.

## `verify`

Run [48563709508](https://github.com/ausginer/material-x/actions/runs/48563709508) on `ba33dbce6` (`pull_request`):

- passed: `scope`, `static`, `system-deps` (3), `docs`, `measurements`, `firefox` and `webkit`. Skipped: `records` and `deploy`;
- **`chromium` failed** with 1 failed file of 339: `tests/chip/chip.visual.browser.test.ts`, whose V1 to V11 have no reference screenshot on the branch until #695 merges. Nothing else failed;
- **`firefox`** passed: 9101 passed, 1 expected fail, 401 skipped. The affected files passed: `chip.browser` (93, 6 skipped), `chip-set.browser` (28, 1 skipped), `chip.spec.browser` (250), `reduced-motion`, `traits-baseline`, `private-properties`, `core/hidden`, `preflight-restore` and `core/parts`. `axe` runs in Chromium only;
- **`webkit`** passed: 8850 passed, 3 expected fail, 650 skipped. The same affected files passed. `chip.spec.browser` skipped 18, the forced-colors rows.

The skipped rows are the Chromium tree rows (`describe.runIf(server.browser === 'chromium')`), the forced-colors rows in WebKit, which the plan names, and the reduced-motion describe, which runs under Playwright only. The `baselines` run [48568757225](https://github.com/ausginer/material-x/actions/runs/48568757225) recorded #695.

Merging #695 into `material-x/chip-1` gives #690 a new head, on which `verify` must pass before anything is accepted.

## Readings

1. **The affected files, unmutated, in Chromium:** `tests/chip/` (the three row files), `axe`, `reduced-motion`, `traits-baseline`, `preflight-restore`, `core/hidden`, `private-properties`, `support/visual-contracts.node.test.ts` and `core/parts.node.test.ts`: 11 files, 1110 passed. The visual file is CI's.

2. **Each engine's own accessibility tree** ([`engine-trees.ts`](engine-trees.ts), [transcript](checks/engine-trees.txt)), read through CDP in Chromium, Marionette in Firefox and the inspector protocol in WebKit, as the plan's _Engines_ asks for C6, C11 and C12. C20 was read with them. A set named _Recipients_ holds two filter chips, one selected, an input chip and a remove-only input chip:

   | Node | Chromium | Firefox | WebKit |
   | --- | --- | --- | --- |
   | Filter chip's button | `button`, pressed `false`, _Images_ | `button`, pressed `false`, _Images_ | `button`, pressed `false`, _Images_ |
   | Selected filter chip's button | `button`, pressed `true`, _Videos_ | `button`, pressed `true`, _Videos_ | `button`, pressed `true`, _Videos_ |
   | Its checkmark | ignored | no accessible | ignored, hidden |
   | The set's host | `toolbar`, _Recipients_ | `toolbar`, _Recipients_ | `toolbar`, _Recipients_ |
   | Input chip's primary button | `button`, _Ping Qiang_ | `button`, _Ping Qiang_ | `button`, _Ping Qiang_ |
   | Its remove button | `button`, _Remove Ping Qiang_ | `button`, _Remove Ping Qiang_ | `button`, _Remove Ping Qiang_ |
   | Remove-only chip's primary button | ignored | no accessible | ignored |
   | Its remove button | `button`, _Remove Travel_ | `button`, _Remove Travel_ | `button`, _Remove Travel_ |

   In Firefox the toolbar's four children are the two filter chips' buttons and the two input chips' hosts, which are the parents of their buttons.

3. **Mutations, repeated in the three engines.** [`mutations.sh`](mutations.sh) applies each mutation to `packages/material-x/src`, runs the row files that hold its rows in one engine, and restores the source with `git checkout` ([Chromium](checks/mutations-chromium.txt), [Firefox](checks/mutations-firefox.txt), [Firefox's reruns](checks/mutations-firefox-rerun.txt), [WebKit](checks/mutations-webkit.txt)). Unmutated, the three chip row files pass: 371 rows in Chromium, 364 and 7 skipped in Firefox, and 346 and 25 skipped in WebKit. The table counts the failed rows.

   | Mutation | Property | Chromium | Firefox | WebKit |
   | --- | --- | --- | --- | --- |
   | W1: no `aria-pressed` | C6 | 5: 3 attribute rows, 2 tree rows | 3: the attribute rows | 3 |
   | W2: the checkmark `display: none` | C6 | 8: flat and elevated, with and without an icon, LTR and RTL | 8 | 8 |
   | W3: the filter chip writes `selected` at its command | C10, C15 | 7: C10's 4, C15's Enter, Space and single-select | 7 | 7 |
   | W4: the remove button's `click` reaches the host | C9, C11, C20 | 7: C11's click, Enter and Space, C9's 20px press, C20's click, Enter and Space | 7 | 7 |
   | W5: no `preventDefault()` for Backspace and Delete | C11 | 4 | 4 | 4 |
   | W6: no 88px minimum | C9 | 1 | 1, in the rerun | 1 |
   | W7: no roving items (`isItem: () => false`) | C13, C16, C20 | 12: C13's Tab, arrows both ways in LTR and RTL, Home and End, Shift+Tab's two re-entries and its exit, `hidden`; C16's Tab; C20's arrows | 12 | 12 |
   | W8: no input chip arrows | C13, C14 | 7: C13's 4 arrow rows and the Shift+Tab re-entry at the remove button; C14's LTR and RTL | 7 | 7 |
   | W9: no focus step after a removal | C16 | 4 | 4 | 4 |
   | W10: the removal record never cleared | C16 | 1: the Tab row | 1 | 1 |
   | W11: no forced-colors edge | C8 | 3 | 3, in the rerun | none: WebKit skips C8, as the plan says |
   | W12: 8px between rows | C12 | 2: LTR and RTL | 2 | 2 |
   | W13: a pressed chip with 12px corners | C1 | 9 | 9 | 9 |
   | W14: no `inert` on a remove-only chip's primary button | C20 | 4: Tab, the label's press, 2 tree rows | 2: Tab and the label's press | 2 |
   | R1: no `.remove > .press-target` rule | C9 | **none** | **none** | **none**: equivalent (reviewer-4) |
   | R2: the set doesn't land on the remove button backward | C13 | 2: backward in LTR and RTL | 2 | 2 |
   | R3: the input chip's buttons don't report their own `focus` | C13 | 2: Shift+Tab re-entry at the remove button and the exit from it | 2 | 2 |
   | R4: a remove-only chip's host click isn't stopped | C20 | 1: the label's press | 1 | 1 |
   | R5: no shared press target on the assist, filter and suggestion chips | C9 | 6: 7px above and below, three chips | 6 | 6 |
   | R6: the set records a `remove` without `:focus-within` | C16 | **none** | **none** | **none** (reviewer-3) |
   | R7: a 200ms `background-color` transition on the chip's button | C19 | 4: both C19 rows from both states | **none**, in three runs ([repeats](checks/mutations-firefox-r7.txt), reviewer-2) | 4 |
   | R8: the filter chip without `useClickActivation` | C10 | **none** | **none**, in the rerun | **none** (reviewer-1) |
   | R9: the input chip's arrows not mirrored in RTL | C13, C14 | 3 | 3 | 3 |
   | R10: the set's backward key not mirrored in RTL | C13 | 2 | 2 | 2 |

   The rows that a mutation fails in Firefox and WebKit are its Chromium rows less the tree rows. The exceptions are the unrelated rows of reading 5: W14's third row in WebKit and R9's fourth are two of them.

   **From the implementer's Chromium record**, not repeated: none of the plan's witnesses. Each one's mechanism is a property of the unit, or one that engines implement differently, so all 14 ran in the three engines. Every witness's rows in Chromium are the report's, with one more for W8: C13's Shift+Tab re-entry at the remove button.

4. **Probes.**
   - [`probes/host-click.ts`](probes/host-click.ts) ([transcript](checks/host-click.txt)): what a page's listeners on each host receive when the page calls the host's `click()` (reviewer-1).
   - [`probes/selected-transition.ts`](probes/selected-transition.ts) ([transcript](checks/selected-transition.txt)): a page outside the test runner, where the three engines run the R7 transition and `ShadowRoot.getAnimations()` returns it.
   - A row written in `tests/chip/` for the probe alone and deleted after it ([transcript](checks/c19-first-style.txt)): C19's steps under R7, with and without reading the button's style before the change (reviewer-2).

5. **Rows that failed without their mutation.** In the first Firefox pass, W6 also failed _mx-suggestion-chip activation > should fire click at a real Enter_, W11's run stopped after 98 of 250 rows with _mx-input-chip flat label (C2) > should end a long label with an ellipsis in a set 100px wide_ failed, R7's run stopped before any row, and R8's printed nothing. The rerun of the four ran whole, and each failed only its own rows. In WebKit, W14's run also failed _elevated chips under reduced motion > should run no motion that takes time while mx-filter-chip is pressed_, and R9's _mx-input-chip removal > should leave the chip in the document after remove_. [The unmutated repeats](checks/unmutated-repeats.txt) read the three row files three times in WebKit and in Firefox. Each run passed whole: 346 passed and 25 skipped in WebKit, 364 and 7 in Firefox. None of the five rows touches the mechanism of the mutation under which it failed, and none failed again, so the review attributes them to nothing and reports no finding on them. The record keeps them, in case they recur.

6. **Records.** The size reading (`checks/size.txt`) is the implementer's, and CI's `measurements` passed. It wasn't repeated. Every entry is in `files.json`, `react.ts` and `preflight-restore.css`. Each documentation page has the plan's items: the variants, `elevated` on an image, the set's name and a label before it, the hidden icon and avatar, single-select in the page's `change` handler, `removelabel`, the page's announcement through `document.ariaNotify` or a live region, `removeonly`, the scrolling set, a menu from an assist chip through `showPopover({ source })`, and the 48px targets.

## Baselines: PR #695

The `baselines` pass inspected the 11 images that `4e5f74224` adds. Its prompt named the proposal's number, its base and its recorded commit, and nothing else. Each image is new, and none changes one on the base.

| Image (`chip-…-chromium-linux.png`) | Row | The pass's verdict |
| --- | --- | --- |
| `assist-flat` | V1 | approved |
| `assist-elevated` | V2 | approved |
| `suggestion-flat` | V3 | approved |
| `filter-set` | V4 | approved: the selected chip with an `icon` draws the checkmark and not the icon |
| `filter-set-elevated` | V5 | approved |
| `input-set` | V6 | approved |
| `input-set-rtl` | V7 | approved: mirrored |
| `set-wrapped-focused` | V8 | approved |
| `disabled` | V9 | approved |
| `forced-colors` | V10 | approved: the elevated chip keeps an edge |
| `remove-only-focused` | V11 | approved: the focus ring goes along the chip's shape |

**Scope:** the pass read `m3-spec/pages/components/chips.md`'s text and token tables, and the plan's rows. It opened none of the page's figures, so its approval is without the figures. It names pixel-level offsets of 1px as below what it can judge.

**The pass noted two things and named neither a defect.** I viewed both images:

- V8: the input chip whose remove button has focus draws a ring around the remove icon, and its outline turns darker. The darker outline is the input chip set's focus outline colour, which the chip draws at its host's `:focus-within`, so while either button has focus. C4 reads it as a flat chip's focus outline colour. The ring is C5's.
- V11: a ring along the remove-only chip's shape, offset from its darker outline, as C5 and C20 say.

## Findings

### reviewer-1 (A): `click()` on an input chip's host reaches no listener of the page

- **Behaviour.** A page that calls `click()` on an `mx-input-chip` receives no `click`, with or without `removeonly`, in the three engines. Its listeners on the host don't run, and the event doesn't bubble to the page. On the assist and suggestion chips, `click()` fires `click` at the host. On the filter chip it fires `click`, `input` and `change`, as on `mx-switch-button`. `mx-button` fires `click`.
- **Mechanism.** The input chip's own `click` listener on its host calls `stopImmediatePropagation()` for every `click` whose path starts at the host. The listener is there for a press on a remove-only chip's inert primary button, which lands on the host. It doesn't distinguish that press from a `click` that the page dispatches at the host, such as `click()`, and it applies without `removeonly` too.
- **Requirement.** `RD-154` property 2: the input chip's primary button is the one _"whose `click` is the page's"_. `HTMLElement.click()` is how a page activates an element, and every other element of the button family delivers it. Property 15 says what a press on a remove-only chip's primary button does. It doesn't say what `click()` on the host of a remove-only chip does. That is the architect's reading if a row is to hold it.
- **Evidence.** [`checks/host-click.txt`](checks/host-click.txt): `mx-input-chip: []` and `mx-input-chip[removeonly]: []` in the three engines, against `["click"]` for the assist and suggestion chips and `mx-button`. No row calls `click()` on a chip's host: C10's _should fire click at the host itself_ presses the button. R8, the filter chip without `useClickActivation`, fails no row in the three engines.
- **Required property.** `click()` on the host of an input chip with a primary action reaches the page as the primary button's activation does. Some row calls `click()` on each chip's host.

### reviewer-2 (B): C19's rows can't fail in Firefox

- **Behaviour.** With a 200ms `background-color` transition added to the chip's button (R7), C19's four rows fail in Chromium and WebKit and pass in Firefox, in three runs.
- **Mechanism.** The rows mount the chip, wait for a microtask and one frame, and change `selected`. At that point Firefox hasn't resolved the button's style, so there is no style to transition from: no transition starts, and the next frame already reads the final colours. Chromium and WebKit have resolved it. With one style read before the change, Firefox starts the transition too, and the C19 steps read it ([`checks/c19-first-style.txt`](checks/c19-first-style.txt): Firefox, no read: 0 animations and the final colour; one read: 1 animation and `rgba(220, 231, 200, 0.067)`).
- **Requirement.** The engines rule ([`test-architecture.md`](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review)): _"A mutation that a row catches in one engine and not in another is a finding, unless the row or the contract says why."_ Neither says why. C19's rows hold property 16 in Chromium and WebKit, and nothing in Firefox.
- **Required property.** C19's rows change `selected` on a chip whose style each engine has already resolved, so that a transition on it fails them in each engine.

### reviewer-3 (B): no row holds the set's condition that the removed chip had focus

- **Behaviour.** The set records a removal only when the chip matches `:focus-within` at its `remove`. Without that condition (R6), no row fails in any engine.
- **Why it matters.** `RD-154` property 10 moves focus after the removal of an input chip _"that has focus"_. A `remove` from a pointer press that doesn't move focus, such as on an engine that doesn't focus a button that is clicked, or on a page that prevents the press's default, comes from a chip without focus. Without the condition, the set would take focus from wherever it is when the page removes the chip. C16's rows each remove a chip that had focus at its `remove`, and its Tab row moves focus after the `remove`.
- **Evidence.** The R6 row of reading 3: 28 of 28 pass in Chromium, 27 and 1 skipped in Firefox and WebKit.
- **Required property.** A row in which the page removes an input chip that didn't have focus when it fired `remove`, and focus stays where it was.

### reviewer-4 (C): the remove button's press-target rule repeats the shared sheet

- **Behaviour.** `src/chip/styles/input/main.styles.css` gives `.remove > .press-target` `inset-inline: min(0px, (100% - 48px) / 2)`. The shared press-target sheet already gives every `.press-target` that inset when `--_press-target-min-inline-size` is unset, which the input chip never sets.
- **Evidence.** R1, the rule removed, fails no row in the three engines, and C9's _press 20px from the remove icon_ row still passes.
- **Required property.** Each declaration of the input chip's sheet changes what the chip draws or takes. Internal: nothing that a consumer sees changes.

### reviewer-5 (C): the report's head and `verify`, and the pull request's description

- **Behaviour.** [`report.md`](../../chip-1/report.md) names no head and no `verify` state, which the plan's _Work_ item 5 and `handoff.md` ask for. The pull request's description says _"RD-154's status sentence doesn't name this pull request yet"_. `ba33dbce6` added that sentence.
- **Required property.** The report names its head and `verify`'s state there, and the description agrees with the branch.

## Not read

- The size reading, which wasn't repeated.
- Screen readers: no instrument of the repository reads an announcement.
- The plan's _Not read_ items: Material's videos and the theme's contrasts.
- The figures of the Material 3 page, for the images. The pass read the page's text.

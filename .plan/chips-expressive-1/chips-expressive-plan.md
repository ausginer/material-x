# The chips' Expressive look, and the removal of the assist and suggestion chips — plan

**Status: decided as [`repo:RD-287`](../decisions/RD-287.md), with no question open. Ready for an implementer on this branch.** Written 2026-12-30 by the architect, on the coordinator's task for [#1299](https://github.com/ausginer/material-x/issues/1299), on `material-x/chips-expressive-1` from `repo/m3-changes-1` at `1a29f2a5f`. Where the decision and this plan differ, the decision governs. Size: large. **Accepted for closure on 2026-12-30** at `3b610c81f`: see [The closure](#the-closure-2026-12-30).

The text fields with the select ([#1300](https://github.com/ausginer/material-x/issues/1300)) and the sheet's handle with the tabs ([#1301](https://github.com/ausginer/material-x/issues/1301)) are units of their own.

## What a user of the package sees change

- **Corners:** 12px instead of 8px. A selected filter chip and an input chip with an avatar are fully round. While pressed, a chip's corners shrink to 8px on a short spring.
- **Icons:** the icon of an unselected filter chip is gray instead of the primary color. An input chip's icon is gray at rest today, and no longer turns to the primary color on hover, focus and press.
- **Width:** 4px between the parts of a chip instead of 8px. A filter chip with an icon or a checkmark is 4px narrower. An input chip is 4px narrower, or 8px with an icon or an avatar, down to its 88px minimum.
- **Hover:** a chip gets a light shadow. The list for the owner didn't name this.
- **Focus:** a flat chip's outline no longer darkens. The focus ring stays.
- **Disabled:** the outline and the fill are at 10% instead of 12%.
- **Gone:** `mx-assist-chip` and `mx-suggestion-chip`. A page uses an extra-small square `mx-button`.

## Readings

- **The two token sets against the older ones** ([tokens](checks/tokens.txt), [script](probes/tokens.ts.txt)). What differs for the parts that the package draws:

| Part | Before | `md.comp.chips` |
| --- | --- | --- |
| Corners, unselected / selected / with an avatar / pressed | 8px in each case | 12px / full / full / 8px |
| Space between the parts | No token, 8px | `gap.horizontal`, 4px |
| Filter chip's unselected icon | `primary` | `on-surface-variant` |
| Input chip's icon on hover, focus, press | `primary` | `on-surface-variant` |
| Flat chip's outline on focus | `on-surface-variant` | No token, so `outline-variant` as at rest |
| Level on hover, flat | 1 for a selected filter chip, 0 otherwise | 1 |
| Disabled outline and fill | 0.12 | 0.1 |
| Filter chip's pressed state layer | Unselected `on-secondary-container`, selected `on-surface-variant` | The other way round, as on hover |
| Disabled elevated chip, unselected | `on-surface` at 0.12, level 0 | No token |

The names differ too: `hovered` and `focused` instead of `hover` and `focus`, `focused.indicator.offset` instead of `focus.indicator.outline.offset`, and the prefixes `filter.` and `input.`.

- **Material's figures,** of the page's release 2026-12-17:
  - `specs-8` and `specs-9` give the spaces: 16 | label | 16; 8 | 18 | 4 | label | 16; 12 | label | 4 | 18 | 8; 4 | 24 | 4 | label | 4 | 18 | 8. Each is the token's value.
  - `specs-7` draws the input chip's states. A press on the chip gives smaller corners, also with an avatar. A press on the remove icon leaves the chip's corners and its fill at rest, and draws a circle of about 24dp around the icon.
  - `specs-6` and the tokens differ, as `RD-287` property 10 says.
  - `guidelines-22` keeps 8dp between chips and 16dp between rows.
- **The package now:**
  - `src/chip/styles/` reads the four variant sets, and `md.comp.chips` for the paddings alone. The 8px spaces are literals in `main.styles.css` and `input/main.styles.css`.
  - The input chip's sheets include no elevation. A flat filter chip draws only one of the three layers of a shadow, because `::before` and `::after` have content only with `elevated`.
  - `useChipCore`, `useChipBehavior` and `ChipLike` in `ChipCore.ts` serve the filter chip alone once the two elements are gone, and `chip.tpl.html` serves nothing. `chipContext` still serves both chips and the set.
  - `usePress` in `src/core/animations/press/` is the shared press. `src/list/press.runtime.ts` registers the names of the list items' typed corners, and `src/button/press.runtime.ts` the buttons'. A name is registered once in a document, by one module (`RD-164` property 8).
- **The site:** the chips page's playground is an assist chip. `keepState` in `packages/site/src/components/instance-state.ts` answers the checkbox, the switch, the radio button, the select, the tabs and the navigation items, and not `mx-filter-chip`. So a filter chip in a playground wouldn't change when pressed.
- **The menu that a chip opens** (`RD-179`) is documented on the assist chip's page. `tests/menu/menu-anchor.browser.test.ts` holds the same rows for a button, so the chip's rows go without a replacement.

## Properties and their witnesses

The rows of [the first chips plan](../chip-1/chip-plan.md#required-properties-and-their-witnesses), C1 to C20, stay for the two chips and the set, unless a row below replaces them. Where such a row uses an assist or a suggestion chip as any chip, a filter chip takes its place. A spec row compares with the token that `RD-287` names, as [`repo:RD-85`](../decisions/RD-85.md) says.

| # | Property (`RD-287`) | Witness |
| --- | --- | --- |
| E1 | **Corners at rest** (4). Each corner of a filter chip, flat and elevated, unselected and selected, and of an input chip with and without an avatar: 12px, or half of the height. The same while hovered, focused and disabled. Replaces C1's corners. | A spec row for each case. It fails with a selected chip or a chip with an avatar at 12px. |
| E2 | **The press** (5). With a real pointer held on a filter chip, unselected and selected, and on an input chip's primary button, with and without an avatar, each corner settles at 8px, and at its value at rest after the release. The same while `Space` is held. `Enter` starts no press. A press held off the chip lasts until its release. A disabled chip starts none, and one that becomes disabled ends its press. | Browser rows with real input. They fail without the press, and with one that ends when the pointer leaves the chip. |
| E3 | **The remove button isn't the chip's press** (5). With a real pointer or `Space` held on the remove button, the corners stay at rest and no press runs. The same for a remove-only chip. | A browser row. It fails with the host as the press's target. |
| E4 | **The spring** (5). The press runs with the stiffness and the damping of `md.sys.motion.spring.fast.spatial` in the expressive scheme, on an element that has a box. During it, the corner has values between its two ends in successive frames. | A spec row for the two numbers, and a browser row that reads frames, as the list items' rows do. The second fails when the press moves on the filter chip's host, in an engine that skips such an animation. |
| E5 | **A press that selects** (5). A page's `change` handler sets `selected` at the end of a real press. The corner goes from its pressed value to fully round without a jump. The colors, the checkmark and the width have their final values in the next frame. Replaces C19, which allowed no animation but the ripple's. | A browser row. It fails with no transition of the corner at rest, and with a transition of the width. |
| E6 | **The first frame** (5). A chip that is inserted with `selected`, and an input chip that is inserted with an avatar, draw fully round corners in their first frame, with no running animation. _(Clarified 2026-12-30: a chip that the page draws with no shadow tree before its definition is outside the row.)_ | A browser row for each. |
| E7 | **What follows the corners** (5). While a chip is pressed and focused, the focus indicator, the state layer, the ripple's edge and the shadow have the corners of the chip's box, less the outline's width where they are inside it. | A spec row for each chip. It fails with a corner that reads the token and not the moving value. |
| E8 | **Reduced motion** (5). Under `prefers-reduced-motion: reduce`, the corners reach the pressed value and the value of a new selection at once. Extends C18. | Browser rows in `tests/reduced-motion.browser.test.ts`. |
| E9 | **Colors and state layers** (3). The label, the icons, the outline, the fill and the state layers in each state, for an unselected and a selected chip, are those of `md.comp.chips`. The outline of a focused flat chip is its outline at rest. Replaces the values of C1, C2 and C4 to C6. | Spec rows by state, with real pointer and key input. They fail with `primary` on an unselected icon. |
| E10 | **Elevation** (6). The level at rest, hovered, focused, pressed under the pointer, and disabled: flat unselected, flat selected and elevated filter chips, and an input chip. At level 1, a flat chip and an input chip draw all three layers of the shadow. _(Clarified 2026-12-30: a press on an input chip's remove button gives the level at rest too. No row is owed for it.)_ | Spec rows. They fail with a flat chip that draws one layer, and with an input chip without a shadow on hover. |
| E11 | **Disabled** (7). As property 7 says, for each chip, and for an elevated chip unselected and selected. Replaces C7's values. | Spec rows. They fail with the enabled fill or level on a disabled elevated chip. |
| E12 | **Spaces** (8). 4px between the parts, in left-to-right and right-to-left text, and the paddings as today. Replaces C3's 8px. C9 stays: a press 20px from the remove icon's center toward the label fires `remove`, and a one-letter chip is 88px wide. | Spec rows against `gap.horizontal`. |
| E13 | **The removed elements** (1). The package has no entry, type, export or restored style for them. After `complete` is imported, neither tag is defined. | The node rows of the package's entries and exports, and a browser row for the two tags. |
| E14 | **A button in a set** (2). In a set of a filter chip, an `mx-button` and a filter chip, the arrow keys move between the two chips, and Tab reaches the button as a stop of its own. | A browser row with real keys. The list for the owner read this in the source and didn't run it. |
| E15 | **The site's chips page.** A press on a filter chip in the playground turns `selected` on and off, in the instance, in the code and in the control. The page shows the tokens of `md.comp.chips`. | An entry for the chips in the table of presses of CC14, and the existing rows CC7, CC8 and CG4. The first fails without the new case in `keepState`. _(Amended 2026-12-30: the property also asked for a press in *Variants*, a section that the page doesn't have, because the filter chip has no attribute with a choice of values: `repo:RD-172` property 6.)_ |

**Mutations for the report,** each with the row that fails: no `selected` corner (E1); no press (E2); the input chip's host as the press's target (E3); the press on the filter chip's host (E4); no transition of the corner at rest (E5); a ripple with a fixed corner (E7); `primary` icons (E9); no `::before` and `::after` on a flat chip (E10); the enabled fill on a disabled elevated chip (E11); an 8px gap (E12); no case in `keepState` (E15).

**Engines.** The rows name none. The press, the first frame and the shadows can differ between engines, so the unit asks for a feature proof.

## Images

`tests/chip/chip.visual.browser.test.ts` has 11 images. `chip-assist-flat`, `chip-assist-elevated` and `chip-suggestion-flat` go with their rows. The other eight change. Three of those rows hold an assist chip, `chip-set-wrapped-focused`, `chip-disabled` and `chip-forced-colors`, and a filter chip takes its place: elevated in the third. No other visual row draws a chip. The pull request opens with `record-baselines`.

## Work

1. **The styles.** `tokens.ts` and `utils.ts` read `md.comp.chips` for both chips, and the grouper follows its names. The gap comes from its token. The corners mix their values at rest and pressed as `interactive-box.styles.css` does for a list item. A chip's corner isn't public, so it needs none of that sheet's code for a value that a page sets.
2. **The press.** Both chips call `usePress`. The filter chip gives its native button as the element that moves, and the input chip gives its host, with the primary button as the target.
3. **The removal.** The two elements with their templates, styles, stories and pages, and the shared code that then serves one chip, by `CONTRIBUTING.md`. Also: `files.json`, the exports in `package.json`, `src/react.ts`, `preflight-restore.css`, the README's list, the visual contracts, the baseline of the traits, and the shared suites that list the elements.
4. **The documentation of the chips:**
   - _When not to use_ on the pages of the two chips names the button of `RD-287` property 2 for an action or a suggestion, with its markup. The sentence _"chips aren't buttons"_ becomes Material's advice: buttons for primary choices, chips for secondary ones.
   - The set's page says that it holds filter and input chips, and what a button in it does.
   - The deltas lose _"8 px in every state"_, and gain where the figures differ from the tokens. _Anatomy_ says what moves at a press.
   - The stories of the set use filter chips where they use the removed ones.
5. **The site.** `content/chips.ts`: the summary no longer says that chips start actions, the token set is `md.comp.chips`, and the playground's subject is `mx-filter-chip`, in a set of two filters, the first with an icon. The icon `event`, which the page draws today, is in the site's font. `elements.ts` and `components-entry.ts` lose the two elements. `keepState` toggles `selected` at an `mx-filter-chip`'s `change`.
6. **What still names them.** `git grep -iE "(assist|suggestion)-?chip"` finds nothing outside `.plan/`, `.agents/docs/`, `m3-spec/` and `packages/tproc/tokens/`. The last two are Material's.
7. **A report** in this directory: the rows, the mutations, the size of the chips' three entries and of `complete` before and after, and the state of `verify`. `RD-287`'s status sentence, once the pull request has its number.

**Size.** No limit applies before the first release (`repo:RD-24`). The two chips' entries grow by the press and its spring, and `complete` loses two entries.

**The branch.** It stands on `repo/m3-changes-1`, which stands on #1286. #1270 moves the site's addresses and merges soon. The implementer takes `main` into the branch after both have merged, and before the site's rows run for the report.

## What other work this changes

- **#685,** the link forms of the two removed chips: the coordinator closes it as not planned once this unit merges.
- **`.agents/docs/accessibility.md` and `.agents/docs/architecture.md`** each name the two elements in one list. Project documentation has its own pull request, so a documentation unit takes them out after the merge. In `accessibility.md`, the same line also loses `src/chip/chip.tpl.html`.

## Stopping boundary

The implementer stops and returns to the architect if:

- a row needs an engine condition, other than those that C8 and the Chromium tree rows have;
- the first frame of a chip can't have its corners at rest without a change of the shared press or of the slots' marking;
- the shadow of property 6 needs a change of the shared elevation that another component would see.

## Not read

- Material's videos of the chips, and most of the figures of its _Guidelines_ tab.
- Material's own implementations, for the shadow on hover and for the motion of a selection.
- Nothing was run in a browser, and no chip was drawn with the new values. The press, the typed corners and the shadow are existing mechanisms with readings of their own.
- How the shadow of a chip without a fill looks over an image.

## The closure, 2026-12-30

**Accepted by an architect who wrote neither this plan nor `RD-287`, at `3b610c81f`,** the last commit that changes more than records, on the coordinator's task. The head is `e27d5ddb0`, which adds the recheck. The contract is `RD-287` as amended on 2026-12-30, and this plan. #1299 has no `tier:` label, so no _Accepted for closure_ comment is due on it ([findings.md](../../.agents/docs/findings.md#closing)), and #1319's `Closes #1299` closes it.

| Finding | Tier | How it is closed |
| --- | --- | --- |
| `reviewer-1` | B | `RD-287` property 5, the input chip's JSDoc and its page say that no press moves a remove-only chip's corners, by the [recheck](../reviews/chips-expressive-1/recheck-claude.md) |
| `reviewer-2` | C | The three comments are true of what they name, by the recheck |
| `reviewer-3` | C | Both citations name the release `2026-11-19_06-20-01`, by the recheck |
| `reviewer-4` | C | E15 asks for no press in _Variants_, and gives the reason, by the recheck |

The proof's question on the remove button's focus ring is answered by `RD-287` property 8 as amended, and the recheck finds the texts true of the image `chip-set-wrapped-focused`.

**What it rests on:**

- **The [feature proof](../reviews/chips-expressive-1/feature-proof-claude.md),** which accepts `be13d813c` once its images are merged, and **the recheck,** which accepts `3b610c81f` with no finding. Both read the affected chip files in the three engines. The recheck's limits are its _What wasn't read_, and none of them is owed before the closure: the site's rows run in Chromium, and the base's later commits change records only.
- **`verify`,** which passed on `3b610c81f` ([run 52848615552](https://github.com/ausginer/material-x/actions/runs/52848615552)), with the eight visual rows, and on `e27d5ddb0` ([run 52853266217](https://github.com/ausginer/material-x/actions/runs/52853266217)), which changes records only.
- **The owner's merge of the eight images,** #1320.
- **The architect's own reading** at `e27d5ddb0`: `RD-287`'s status sentence names #1319; the pull request's description says `Closes #1299`; and `git grep -iE "(assist|suggestion)-?chip"` finds nothing outside the four directories of _Work_ step 6. No test was run.

**What lands with it.** The branch holds `repo/m3-changes-1` at `1a29f2a5f`, the list of Material's changes for #1290, which has no pull request of its own. It reaches `main` with #1319.

### The merge of `main` after #1286

**The branch takes `main` once #1286 has merged, and not before.** While #1286 is open, `main` reaches this branch through it ([Stacks](../../.agents/docs/agent-workflow.md#stacks)). One merge after #1286's squash commit is enough. A merge of `repo/spec-rows-1` before that is allowed and isn't owed.

**This merge has conflicts, and only one of them is in dispute.** #1286 reaches `main` as one squash commit, and this branch has #1275's and #1286's changes as commits. Simulated with `main` at `dad2b8c37` and #1286 at `67e7f983c` squashed onto it, eight files conflict: four records of #1275 and #1286, the input chip's sheet, the deleted `styles/main.styles.css`, `chip.spec.browser.test.ts` and `traits-baseline.json` ([transcript](checks/main-merge.txt)).

- **The right result can be computed.** With the newest commit of `repo/spec-rows-1` that this branch holds as the merge base, Git merges the two with one conflict:

  ```sh
  git merge-tree --write-tree --merge-base=18f17c2d5 origin/main HEAD
  ```

  That commit is `18f17c2d5` today. If the branch takes a later commit of `repo/spec-rows-1` first, the base is that commit: `git merge-base HEAD origin/repo/spec-rows-1`, read before the lower branch is deleted.

- **The conflict in `traits-baseline.json` is a real one, and comes from `main`.** #1268 adds the section of `KeepOpen` to the snapshot, with rows that name `mx-assist-chip` and `mx-suggestion-chip` inside each sheet, and this branch removes the two elements. Neither side's text is right, and the conflict is there with today's `main` too. The merged file is what `traits-baseline.browser.test.ts` writes at the merged head, and its difference from `main`'s file is this unit's own: the entries and the rows of the two removed elements go, and nothing else changes.
- **`main` also changes the press that the chips use.** #1317 ends the press of a `Space` `keydown` that a listener cancels, in a task after the dispatch. Both chips call `usePress` on a button, and no chip listener cancels `Space`, so the chips should press as before. Their press rows were read in three engines before this change.

**What the merge owes:**

- **The implementer makes the merge** with `git merge origin/main`, no rebase and no force-push. Its tree is the command's output, with `traits-baseline.json` as said above.
- **A recheck** compares the merge commit's tree with the command's output, run on the merge's two parents. They may differ in `traits-baseline.json` alone, and the recheck reads that file's difference from `main`'s. It runs `traits-baseline.browser.test.ts` and the four chip files in Firefox and WebKit, unmutated, and reads nothing else.
- **`verify` passes on the new head.** The acceptance then stands at the recheck's head.
- **If the command reports a conflict in another file,** `main` has changed lines that this unit changes. The implementer then resolves it, and the recheck reads the resolution and its rows in the three engines.
- **A later merge of `main` without a conflict** owes `verify` on the new head, and no recheck.

### After the merge

- **#685 closes as not planned.** `RD-287` property 1 says that no link form of a chip is planned, on the owner's answer to question 3 of the [list](../m3-changes-1/m3-changes-list.md#questions-for-the-owner), and it supersedes `RD-154` property 14, which left the link forms to a later unit, from this merge. Until the merge, property 14 is in force on `main`, so #685 closes after it.
- **The roadmap needs no refresh by hand.** `packages/site/roadmap.json` lists #685 as _Link chips_. `RD-169` property 4 doesn't show an entry closed as not planned, and `RD-236` property 1 has every run of `verify`'s `docs` job run the site's `roadmap` recipe before the build. So the deployed page drops the card at the first build of `main` after #685 closes. The recipe is the site's, in `packages/site/Justfile`. A committed refresh of `roadmap-reading.json` is a pull request of the site's, which `RD-169` property 8 asks for when an entry changes, and no entry changes. The entry stays in `roadmap.json`, hidden, as property 4 has it for a dropped item.
- **The documentation unit** of [_What other work this changes_](#what-other-work-this-changes) takes the two elements out of `accessibility.md` and `architecture.md`.

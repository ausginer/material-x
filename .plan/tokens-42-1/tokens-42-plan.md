# The store and the spec copy at Material's database 42.0.1 — plan

Written by the architect on 2026-12-03, on the coordinator's task for #460, on `repo/tokens-42-1` from `origin/main` at `48d1729c0`. It plans a store update under [`repo:RD-28`](../decisions/RD-28.md) properties 2 and 6, and the refresh of the 19 pages that the freshness check lists under [`repo:RD-94`](../decisions/RD-94.md) property 7. It amends `RD-28` property 4 with one ruling, for a value field that upstream added. It leaves no question to the owner.

**#476's closure acceptance is recorded here,** at `b6d71511e`, where `verify` passed ([record](#closure-acceptance-of-476-on-2026-12-03)).

## The answer in short

- **The update is small.** Database `42.0.1` adds one token set, `md.comp.chips` (_"Chips"_), with 76 tokens, 18 of them deprecated already. Nothing is removed, no existing token gains a deprecation, and no selected value changes in the rendered context. Every existing file of the store stays byte-identical ([reading 5](#readings)).
- **One field blocks it.** One of the 76 tokens has a value field that the converter doesn't know, `colorAndOpacity`, so today's converter refuses the release. [Ruling 2](#rulings) keeps the field and says how the CSS layer reads it. That's the only source change.
- **material-x doesn't change.** Its built output is byte-identical, so no visual baseline and no spec row moves, and the pull request doesn't get the `record-baselines` label ([reading 6](#readings)).
- **The copy refreshes cleanly.** All 19 pages pull without a refusal. 11 of them change in their text or images, 6 change only in their attribution, and the two left-out pages stay left out for the same reasons. No generated token table changes except for the store's release that it names ([readings 7 and 8](#readings)).
- **No conflicts with the open pull requests.** #467, #469 and #425 share no file with this unit, and neither of the first two changes the store or the copy ([reading 12](#readings)).
- **One unit, medium,** after this plan.

## Readings

The architect took the readings on 2026-12-03, at `origin/main` `48d1729c0`, in slot h. The [transcript](checks/reading.txt) has the commands and their output. Every change made to the slot was reverted after it was read.

1. **material-x's baseline:** 260 built files, 58 of them stylesheets.
2. **The update refuses** at `TOKEN_TABLE.484a63be03b01a17` (Chips), token `md.comp.chips.filter.elevated.unselected.container.color`, path `values.colorAndOpacity`: _"is neither kept nor dropped"_.
3. **Only one key is new.** A scan of all 39 tables at both releases finds one new key path, `values[].colorAndOpacity.baseTokenName`, once, in the Chips table. Four key paths are gone: `dsdbVersion` and `_isResolved`, under the system record and under `parentVersionsMapping`. The converter already drops all four.
4. **The new field's one token** is new at `42.0.1`. Its one value is `{ "colorAndOpacity": { "baseTokenName": "md.sys.color.surface-container-low" } }`.
   - Each of its 24 tree entries has `md.sys.color.surface-container-low` as the root's one child.
   - In the rendered context it resolves to `#f7f2fa`, which is the base token's own value in that context. So with no opacity given, the value is the base color at full opacity.
5. **With a provisional rule for the field** (reverted afterwards), the update writes the store with 0 conflicts. Against the store it replaces:

   |  | Count |
   | --- | --- |
   | Tokens added | 76, all in `md.comp.chips` |
   | Tokens removed | 0 |
   | Deprecations added | 18, all on tokens of `md.comp.chips` that are new and already deprecated |
   | Selected values changed, in the rendered context | 0 |
   - The manifest changes the release and the database, and adds `md.comp.chips` first to the Chips row's `tokenSetNames` and to the file rows.
   - `context.json` and all 182 existing set files are byte-identical.
   - Nothing under `packages/material-x/src` names the new set.

6. **material-x after the update:** the same 260 files, byte-identical.
7. **The copy after `just m3-spec-build`:** 81 files change. Each changed line names the store's release or is a page's SHA-256. The chips page's token module names the four chip sets of its page, so the new _"Chips"_ set isn't in its table.
8. **The 19 pages, each pulled with `--report`:**
   - Every pull exits 0, with no refusal, no signal that no rule covers, and no page that requested no content file.
   - **Text or images change on 11 pages:** `components/buttons`, `carousel`, `floating-action-button`, `lists`, `menus`, `navigation-bar`, `search` and `tabs`, `foundations/interaction/inputs` and `selection`, and `styles/elevation`.
   - **Only the attribution changes on 6 pages,** its page release and pull date: `components/radio-button`, `snackbar` and `time-pickers`, `foundations/layout/breakpoints`, `styles/color/system` and `styles/typography`.
   - **The two left-out pages stay left out for the same reasons:** `components/navigation-drawer` (the Expressive update's note) and `styles/motion/easing-and-duration` (450-Q4).
   - No generated token module changes.
   - **Two pages are missing from the reports' _Pages changed_:** `inputs` and `selection`. They have no `##` tab heading, and the pull lists a change only by tab ([observation O1](#observations)).
9. **tproc's 359 tests pass** with the provisional rule. Its typecheck fails only because the rule didn't touch `schema.ts`.
10. **No spec row's `source` cites one of the refreshed pages.** Only MDX links, stories and two `spec-consistency.md` files name them.
11. **The revert:** the slot is clean, and material-x's rebuild matches reading 1.
12. **The open pull requests** on 2026-12-03:
    - #466 has merged.
    - #467 changes material-x's button styles and tests.
    - #469 changes tproc's default theme, `variable.ts`, `.storybook` and 38 visual baselines. The theme gives `md.sys.color.*`, not the store.
    - #425 changes 100 files, none under `m3-spec/` or `packages/tproc/`.

## Rulings

1. **The whole store moves to release `2026-12-01_23-50-07`, database `42.0.1`,** under `RD-28` property 2.
   - The update names that release, `--release 2026-12-01_23-50-07`, and not `--current`, so the store matches what #460 names and this plan read.
   - If the site has a newer database by then, this unit still takes `42.0.1`. The newer one is the next `tokens-release` issue's work: `tokens.yml` comments it on #460 while #460 is open, and opens a new issue after #460 closes.
   - The update can't take part of a release, which is why the Chips table's new field blocks all 39 tables.
2. **The store keeps the `colorAndOpacity` value field.** This amends `RD-28` property 4.
   - **Stored as upstream gives it:** `{ "baseTokenName": <token name> }`, under its own name, as an entry of a token's `values`, and as a `customComposite` property, which takes any value field. Its spec is exact, as every value field's is. A key that upstream adds under it, such as an opacity, refuses the update and names its path. That key is the next ruling's subject, because then the field no longer means the base color as it is.
   - **Not a resolved value.** Upstream resolves it to a `color`, so `resolvedValue` and a resolved composite property don't accept it, and the converter refuses one that has it.
   - **The reference is checked as today's references are.** The base token is the tree root's child, so the existing check of child nodes already refuses a base token that the store doesn't hold.
   - **The CSS layer reads it as a one-hop reference to `baseTokenName`.**
     - `toCSSValue` gives the base token's name, as it gives a `tokenName` value's.
     - `processToken` checks the base token as it checks a `tokenName` reference: one missing from the store throws, and a deprecated one warns.
     - The copy's build and the update report need no change. The build writes `toCSSValue`'s result, and the report writes the selected value field as JSON.
   - **`storeVersion` becomes 4,** because the value schema gains a field, as `context.json`'s new key made it 2 and the manifest's `tokenSetNames` made it 3.
3. **The drop lists keep the four keys that `42.0.1` no longer sends.** A drop entry for a key that is absent costs nothing, and dropping it is still correct if a later release sends the key again. Pruning them isn't this unit's work.
4. **The copy refreshes the 19 pages that the freshness check lists, one pull each, after the store update.**
   - `RD-94` property 7 asks a token update to refresh them or to say that it leaves them. This unit refreshes them, so that each page's text and the store's values come from one database, as [#461's ruling 3](../scroll-fields-tokens-1/scroll-fields-tokens-plan.md#rulings) deferred them to this update.
   - Each pull is one page, not a section. A section pull changes every page's pull date and release, which would make the diff larger and say nothing more.
   - The two left-out pages are pulled too. A pull checks again whether the reason a page is left out still holds, and both still hold (reading 8).
5. **No visual baseline and no spec row moves.** material-x's output is byte-identical, every store file that it reads is byte-identical, and no spec row cites a refreshed page. The pull request doesn't get `record-baselines`.

### Rejected

- **Dropping `colorAndOpacity`.** The token would have no value field, so the converter would refuse it anyway. It would also lose token data, which property 4 keeps.
- **Rewriting it into `tokenName` in the converter.** The store keeps upstream's field names and values (property 4).
- **Accepting any keys under it.** Every value field's spec is exact, so that a field whose meaning changes is ruled on.
- **Mapping it to no CSS value.** The value has a plain meaning, and a `null` would make the copy write _"no CSS value"_ for a token that has one.
- **Mapping it to `color-mix()` with an opacity.** Upstream gives no opacity, so this would be written for data that doesn't exist yet. The exact spec makes the first opacity a ruling.
- **Updating every table but Chips, or keeping Chips at `41.1.12`.** Property 2 takes every table from one release.
- **Pulling the `components`, `foundations` and `styles` sections.** Rejected in ruling 4.

## Steps and proofs

The implementer, on this branch. If another store update has merged by then, merge `main` first and run the update on that state.

1. **The field.**
   - `scripts/convert.ts`: the `colorAndOpacity` value field.
   - `src/store/schema.ts`: its type, a `Literal` field that `ResolvedLiteral` omits, and `STORE_VERSION` 4.
   - `src/processToken.ts`: its CSS value and the base token's check.
   - Tests for each.
2. **The store.** From `packages/tproc`, run `aube exec just update-tokens --release 2026-12-01_23-50-07 --report ../../.plan/tokens-42-1/checks/update-report.md`. The recipe ends with the freshness check, and its output goes into the implementation transcript.
3. **The copy.** From the repository root, pull each of the 19 pages that the freshness check lists, one at a time: `aube exec just m3-spec-pull <page> --report .plan/tokens-42-1/checks/pulls/<page with / as _>.txt`. Each pull ends with the build.
4. **The pull request.**
   - Its description says `Closes #460`.
   - It names `foundations/interaction/inputs` and `foundations/interaction/selection` as changed pages, which their reports don't list (O1).
   - It doesn't get `record-baselines`.

- **P1 — the field.**
  - A table whose value is `{ "colorAndOpacity": { "baseTokenName": … } }` converts, and the store holds it as given.
  - A table whose `colorAndOpacity` has another key refuses, and names the token and the path.
  - A table whose `resolvedValue` has `colorAndOpacity` refuses.
  - `toCSSValue` of the field gives `baseTokenName`.
  - `processToken` throws for a token whose base token the store doesn't have, as it does for a `tokenName` reference.
  - **Witness:** with step 1's converter change reverted, step 2's update refuses as reading 2 did.
- **P2 — the store.**
  - The report has release `2026-12-01_23-50-07` and database `42.0.1`, and 0 conflicts. It lists 76 tokens added, all in `md.comp.chips`, none removed, 18 deprecations added, all in `md.comp.chips`, and no selected value changed.
  - The store's diff is `manifest.json` and the new `sets/md.comp.chips.json`. The manifest's diff is `storeVersion` 4, the release and database, the fetch date if the day differs, the Chips row's `tokenSetNames` and the new file's row.
  - A second run of the update leaves the store byte-identical.
- **P3 — material-x.** Its built output (`just build-prepare` and `just build-lib`) is byte-identical before and after steps 1 and 2. This is the CSS difference that `RD-28` property 6's report states. The spec project, `aube exec just test-spec` in Chromium, passes with no change to a row.
- **P4 — the copy.**
  - Every pull exits 0 and its report is in `checks/pulls/`.
  - After the last pull, `just m3-spec-check` passes and `just m3-spec-fresh` lists no page.
  - A page outside the 19 changes only in lines that name the store's release. In `m3-spec/manifest.json` and `index.md`, nothing else changes for it but its SHA-256 and the store's release.
  - The two left-out pages are still in the manifest's left-out list, with the same reasons.
  - No generated token module changes a value or a gap.
- **P5 — the tools.** tproc's tests, typecheck and lint pass, and so do the copy's node tests, `.scripts/m3-spec/*.node.test.ts`.

## Observations

Recorded here for the coordinator to route. None blocks this unit, and none is repaired in it.

- **O1 — a pull's report doesn't list a changed page that has one section.**
  - `RD-94` property 7 says that the report lists the pages changed against the manifest, with each changed page's changed tabs.
  - `pull.ts`'s `tabsOf` splits a page's Markdown at its `##` headings. A page with one section has none, so its change has no tab, and the report leaves the page out.
  - 15 pages of the copy have no tab heading. In this refresh it hides `foundations/interaction/inputs` (92 lines changed) and `selection` (14 lines).
  - It is proposed for registration as a finding. The size is _small_.
- **O2 — an upstream replacement name that isn't a token name.** `md.comp.chips.with-avatar.padding.leading` is deprecated with `replacementTokenName` `input.with-avatar.padding.leading`, which lacks the `md.comp.chips.` prefix.
  - The store keeps it as given, and the report prints it as given.
  - Nothing resolves a replacement name, so nothing breaks.
- **O3 — the lists page's guidance changed.** It now says that a trailing icon shows status and isn't interactive, and that a trailing action is an icon button. Whether `mx-list`'s trailing slot agrees is a reading for the list's own unit, not this one.

### Not in this unit

- The copy's two gaps, _"Icon button"_ and _"Spacing"_, which are unchanged (#461's _not in this unit_).
- A `chips` component in material-x. The new set is store data only.
- O1's repair.

## Implementation

Implemented on 2026-12-03 by the implementer, on this branch from `8a9efa988`, in slot h. The [transcript](checks/implementation.txt) has the commands and their output, the [update report](checks/update-report.md) is step 2's, and [`checks/pulls/`](checks/pulls/) has the 19 pull reports.

- **P1–P5 hold.** The store at `42.0.1` adds `md.comp.chips` (76 tokens, 18 deprecated) with 0 conflicts and no selected value changed, and a second run leaves it byte-identical. material-x's built output is byte-identical, and the spec project passes in Chromium. Every pull exits 0, the copy matches the store, and the freshness check lists no page.
- **The witness holds.** With the converter change reverted, the update refuses at `values.colorAndOpacity` as reading 2 did.
- **One report differs from reading 8.** `components/buttons` lists _Specs_ as changed as well as _Overview_. The update doesn't run the copy's build, so the first pull is the first build on the new store, and its generated part's head names the new release. Reading 8 pulled after a build.
- **One left-out page's address changed.** `styles/motion/easing-and-duration`'s tab _"Applying easing and duration"_ is at `…/applying-easing-duration` now. The page is still left out, for the same reason.

## Closure acceptance of #476 on 2026-12-03

**Accepted by the architect at `b6d71511e`, where `verify`'s run 47176277888 passed,** on the coordinator's task. #476 implements this plan and `RD-28`'s amendment of property 4, and closes #460. The acceptance was given before the merge, while the run was in progress, on the condition that it passed, and the coordinator read the run. The record was written after the merge: a commit on `repo/tokens-42-1` would have moved the head and restarted `verify`.

- **The head.** After the plan (`8a9efa988`), the branch has:
  - the unit, `992edea98`;
  - a merge of `main` at `3d15cd7d9`, `992fe97a0`, which brings only #467's files and changes none of the unit's;
  - `RD-28`'s status, **Implemented** by #476 (`51b9cc6e5`);
  - the remediation of review-1 (`b6d71511e`), which removes the update report's final newline and adds the transcript's section 10.
- **The deliverables** (_Steps and proofs_), each present at the head:
  - the `colorAndOpacity` field in `scripts/convert.ts`, `src/store/schema.ts` and `src/processToken.ts`, as ruling 2 says, with tests:
    - it is stored as given, with an exact spec;
    - it isn't a resolved literal;
    - `toCSSValue` gives `baseTokenName`;
    - `processToken` checks the base token as it checks a `tokenName` reference;
    - `STORE_VERSION` and the manifest's `storeVersion` are 4;
  - the store at release `2026-12-01_23-50-07`, database `42.0.1`. Its diff is `manifest.json` and the new `sets/md.comp.chips.json`, and the update report is in `checks/`;
  - the 19 pages' pulls, with their reports in `checks/pulls/`;
  - the transcript, this plan's _Implementation_, and `RD-28`'s status sentence;
  - the pull request's description, which says `Closes #460`, names the two pages that O1 hides, and carries no `record-baselines`.
- **The rulings are carried out.** The whole store moves to one release, and the drop lists keep their four keys. Each page is pulled one at a time, and no visual baseline or spec row moves.
- **No visual baseline changes.** The branch's diff against `main` has no file under `__screenshots__`.
- **What the acceptance rests on:**
  - the reviewer's feature proof at `51b9cc6e5`. P1 to P5 held, each re-run independently:
    - the P1 witness holds with the converter change reverted, and six mutations of the field ran;
    - the second update run leaves the store byte-identical;
    - across the 6394 existing tokens, no selection or CSS value changes, and 76 tokens are added, all in `md.comp.chips`, 18 of them deprecated;
    - material-x's built output is byte-identical;
    - the spec project passes 2234 rows;
    - the copy's checks are clean;
  - review-1, tier C, and recheck-1 at `b6d71511e`, which found nothing. The coordinator relayed the review, and it isn't committed in the record;
  - this reading of the head: the source diff against ruling 2, the merge's files, and the branch's files outside the store, the copy and this directory, which are `RD-28` alone. I ran no tests myself. `verify`'s run on the head verifies the engines and the static checks.
- **The report's final newline.** `update-tokens --report` writes the committed report's bytes and one final newline, which oxfmt removes, as the repository's `.editorconfig` asks for Markdown. P2's re-run property is about the store, which is byte-identical, and P2 asks the report only for its contents. So the committed report satisfies P2, and the transcript's section 10 says how a re-run compares it.
- **Not findings of this unit:**
  - O1 is registered as #475;
  - O2 and O3 stay observations, as the plan says;
  - the trailing spaces in four pulled pages are generated output, as on `main`;
  - that the report as written fails `fmt-check` is routed to the coordinator, because it recurs in every update unit, as it did in #461's.

## Revisions

- **2026-12-03, #476's closure acceptance** ([above](#closure-acceptance-of-476-on-2026-12-03)), recorded here on the coordinator's direction after the merge. The plan had no _Revisions_ section until then. Nothing else in the plan changed.

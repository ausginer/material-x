# A button's own colour, size and shape win over its group's — note

**Implemented 2026-12-19 by the implementer, on `material-x/group-own-value-1`,** for #802 r1, decisions at `49d66c4c8`, from the [plan](group-own-value-plan.md) at `e12f2fd15`, requested by the coordinator, finished for #802 r2, decisions at `0b6dcc696`, from the plan's _The default keywords_, and repaired for #802 r3, decisions at `5ef2a27d6`, from the plan's _The site's controls_, on finding `reviewer-1` of the [feature proof](../reviews/group-own-value-1/feature-proof-claude.md), and merged with `main` for #802 r3, decisions at `89fdcb0f7`, from the plan's _Ruling on the recheck_, on finding `recheck-2` of the [recheck](../reviews/group-own-value-1/recheck-claude.md). `repo:RD-126` property 5 as amended on 2026-12-19, `repo:RD-194`, `repo:RD-195` as amended and `repo:RD-191` govern. The source before the unit is `5c8e2e5b8`'s: `e12f2fd15` changes only records.

## What the unit holds

- **`8b9915dac` — `Holder`.** `packages/material-x/src/core/utils/Holder.ts` holds the class that keeps the release of the parent that holds a child (#802 property 6). `hold` forgets the kept release, runs it and keeps the new one. `free` forgets it without running it. `Held` in `useChildren.ts` is now `Readonly<{ holder: Holder }>`. Every receiver of the plan's reading 6 has a `holder`, and none extends `Holder`: `TabPart`, `PanelPart`, `OptionReceiver`, `ListItemReceiver`, the navigation items' parts, `ChipActions` and the button family's membership. The chips' and the buttons' copies of `release` and their comment are gone. No receiver has a release field, and only `useChildren` calls `hold` and `free`.
- **`9641fe811` — the module and the rule.** `packages/material-x/src/button/useGroupMember.ts` has `GroupMember`, `groupMembers`, `GROUP_ATTRIBUTES`, `GroupAttribute`, `GroupValueCallback` and the hook `useGroupMember` (#802 properties 4 and 5). `GroupMember` keeps the group's values, the look state that it wrote last of each attribute and the group's press callback in `#private` fields. Its public fields, `holder` and `setTabStop`, are `readonly`. `update(attr)` computes the value that applies, the host's own when set, else the group's, else none, and replaces the state that it wrote last only when the value changes. `useButtonBehavior` keeps `updateDisabled` with its three sources, the press and the focus-visible state, and calls the hook once. The group's join is one `member.join` call, which takes a reader of the group's attributes and the press callback, and its leave no longer writes `press`. #802's rows are in `packages/material-x/tests/button-group/button-group-leave.browser.test.ts`, beside #413's, and its header comment covers both findings.
- **`6d906d4a9` — the default keywords** (#802 r2, `repo:RD-194`, the plan's _The default keywords_). `ButtonColor` names `filled`, `ButtonSize` `small` and `ButtonShape` `round`, and `IconButtonColor` and `SwitchButtonColor` take `filled` from `ButtonColor`. The `@attr` lines of `color`, `size` and `shape` of the seven button elements and the two groups name each keyword and say that the attribute's absence selects it. The nine Playground stories pass the chosen keyword as it is, with no story-local union. Property 1's new rows, the pairs with `filled` and `small` and the `round` row, are in `button-group-leave.browser.test.ts`. Property 8's rows are in `packages/material-x/tests/button/button-default-keywords.browser.test.ts`. No style and no runtime code changes.
- **`b364bd189` — the pages.** The _Anatomy_ section of `button-group.mdx`, `connected-button-group.mdx`, `button.mdx`, `icon-button.mdx`, `link-button.mdx`, `switch-button.mdx` and `switch-icon-button.mdx` says that a button's own `color`, `size` and `shape` win over the group's, that the group's apply where it sets none, and that it takes its default look in such a group with `filled`, `small` or `round` (#802 property 3 as amended).
- **`0ab3bfffe` — the site's controls** (#802 r3 property 9, `repo:RD-195`). `ContentEntry` in `packages/site/src/components/content.ts` has `defaults`, the keyword of an attribute's default by the attribute. `buttons.ts`, `icon-buttons.ts`, `split-button.ts` and `button-groups.ts` name `filled`, `small` and `round` for `color`, `size` and `shape`, and no label for the absence of `color` or `size`. `icon-buttons.ts` keeps `width`'s _Default_. `readControls` in `declarations.ts` takes the entry: a union attribute has one choice for each literal, in the type's order, and the default's choice has the value `null`, so the playground's selection, its removal of the attribute and the variants follow from it unchanged. An attribute without a default keeps the absence first. `checkContent` gets the attributes' types in `ContentFacts` and refuses, naming the component, the attribute and the entry's file, a default that isn't a literal of the attribute's type, a default and an absence's label for one attribute, and a control with two choices of one label, which it reads from `readControls`. CC5 has the three controls' labels in order and a row for the choices without a value, its fixture row no `null` beside `filled`, CC6 removes `color` by _Filled_, CC7 has the new rows and each instance's attributes, and CC11 has the three refusals.
- **`9a4d061b5` — the merge with `main` at `65106b900`** (the plan's _Ruling on the recheck_, `repo:RD-195` property 3 as amended). `ContentEntry` has both `defaults` and `main`'s `alwaysPresent` (`repo:RD-191`). `readControls` gives an attribute in `alwaysPresent` its literals and no choice for its absence, an attribute with a default's keyword its literals with the keyword's value `null`, and any other attribute the absence first. `checkContent` keeps both sides' checks: the declared attributes of `omitted`, `absences`, `defaults` and `alwaysPresent`, `RD-191`'s check of the markup, and `RD-195` property 6's three refusals. `RD-172.md` keeps both status paragraphs.
- **`d10dbea98` — #848's second row.** The second row of `main`'s #848 describe in `components.node.test.ts` reads each choice of the Buttons page's `size` control with its label and its value, _Xsmall, Small, Medium, Large, Xlarge_, where _Small_ alone has no value, and its title says that the absence of Buttons' size is still offered, as its default's keyword. It read `RD-172`'s absence first, _Small_ by `buttons.ts`'s label, and no value.

### Where the implementation departs from the plan

- **`Holder` is in a module of its own,** by the plan's fallback. With `Holder` in `useChildren.ts`, a build's `button/ButtonCore.d.ts` and `chip/ChipCore.d.ts` start with `import "../core/utils/useChildren.js";`, and `tests/parent-child.node.test.ts` fails on both: [the reading](checks/parent-child-node-holder-in-useChildren.txt). With `Holder` in `core/utils/Holder.ts`, the test passes, and both declarations import neither `useChildren` nor `Holder`. The two copies of `release` didn't need to stay.
- **`GROUP_ATTRIBUTES` moved from `ButtonGroupCore.ts` to `useGroupMember.ts`, as a literal list,** so that the group's subscription and the member's join read one list. `ButtonGroupCore.ts` derived it from the converters of `ButtonLike`, `Disableable` and `Valuable`, in the same order. It now imports `ButtonCore.ts` for types alone, and no longer imports `converters`, `Disableable` or `Valuable` as values.
- **The hook has one call site and stays a function,** as the plan's _The module_ says: it is everything that a group does to its member, under `CONTRIBUTING.md` Part II §2.1.

## Verification

All in headless Chromium, in `packages/material-x`.

- **#802's rows, 64 of them:** for each group element, the 24 pairs of two different set values of `color` and of `size`, the size and colour sequences, the shape row, the move between the group elements, and one row for each other element. All pass at `9641fe811`.
  - At `5c8e2e5b8`'s source, 62 fail, and the shape row passes in each group: [the reading](checks/rows-at-5c8e2e5b8.txt).
  - With `update` giving the group's value priority over the button's own, the same 62 fail: [the reading](checks/rows-mutation-group-first.txt).
  - With `update` adding the new state without deleting the state that it wrote last, 10 fail, the two shape rows among them, and so do #413's rows with no own value and with a move: [the reading](checks/rows-mutation-no-delete.txt). So each row fails at the old source or under a named mutation.
- **The keywords' rows** (`6d906d4a9`): 34 new rows of property 1 and 27 of property 8 pass, with the rest of the two files, 161 rows. `aube exec just test-behavior tests/button/ tests/button-group` passes, 18 files and 780 rows.
  - At `5c8e2e5b8`'s source, every new row of property 1 fails, and so do property 8's six rows in a group. Its 21 rows outside a group pass there, as they should, because nothing outside a group changes: [the reading](checks/keywords-rows-at-5c8e2e5b8.txt).
  - With `update` giving the group's value priority, the same rows fail: [the reading](checks/keywords-rows-mutation-group-first.txt).
  - With a sheet that gives `:host(:state(filled))`, `:host(:state(small))` and `:host(:state(round))` a look other than the default's, each of property 8's 27 rows fails: [the reading](checks/keywords-rows-mutation-default-style.txt). A label button's height follows `--md-button-container-height`, so the size part takes a second run that sets it.
  - The package's typecheck, which covers the stories, passes. The `@attr` lines reach `custom-elements.json` as written, read after `aube exec just build-cem`.
- **`Holder`'s mutation:** with `hold` keeping the new release without running the kept one, 12 rows of `tests/parent-child-sequences.browser.test.ts` and `tests/parent-child.browser.test.ts` fail: [the reading](checks/holder-mutation.txt).
- **The existing rows,** unedited: `aube exec just test-behavior` on `tests/parent-child*`, `tests/button/`, `tests/button-group`, `tests/switch`, `tests/chip`, `tests/select`, `tests/list`, `tests/navigation` and `tests/tabs` passes, 48 files and 1692 rows with #802's, and 3 skipped. It passed with 1628 rows after commit 1's change. `aube exec just test-spec` on the same directories, without `tests/parent-child*`, passes, 23 files and 2176 rows.
- **`tests/parent-child.node.test.ts`,** after `aube exec just build` at `9641fe811`, passes.
- **Format, lint and typecheck** of each changed file, by `handoff.md`'s loop: clean. Lint's autofix left `ButtonGroupCore.ts`'s import of `Valuable` and `ValuableProps` as inline type specifiers, which `no-import-type-side-effects` reports. The unit's own change removed the last value use of `Valuable`, so the import became `import type`. `aube exec just typecheck` passes.
- **The site's controls** (`0ab3bfffe`): `aube exec just test tests/rows/components.node.test.ts` in `packages/site` passes, 121 rows, with material-x's build of the same source. Each mutation of the plan's _The site's controls_, _Checks_ fails its rows: [the readings](checks/site-controls-mutations.txt).
  - With `readControls` ignoring the entry's defaults, the absence first as at `83d374cfa`, the five rows of property 9 that read the controls or the variants fail: CC5's three, CC6's first and CC7's first. checkContent's label check is switched off in this run too, because with it on the build refuses the real entries and every row fails.
  - With each of the three new checks removed, its CC11 row fails, and only that row.
  - The site's typecheck (`tsrs` and `astro check`) passes, and format and lint are clean on the eight changed files. No visual row of material-x changes.
- **The merge with `main`** (`d10dbea98`): `aube exec just test tests/rows/components.node.test.ts` in `packages/site` passes, 124 rows, with material-x's build of the same source. Each mutation of the plan's _Ruling on the recheck_, _Checks_ fails its rows: [the readings](checks/merge-site-mutations.txt).
  - The four mutations of _The site's controls_, run again on the merged tree, fail the same rows as before: CC5's three, CC6's first and CC7's first, and each CC11 row alone.
  - With `readControls` ignoring `alwaysPresent`, the first row of #848's describe fails, and only that row of the filter.
  - With `checkContent` without `RD-191`'s check of the markup, CC11's #848 row fails, and only that row.
  - With `readControls` giving every attribute `alwaysPresent`'s choices, one for each literal and none whose value is `null`, the second row of #848's describe fails, and only that row. Forcing the code's `alwaysPresent` branch alone wouldn't be that mutation: the branch keeps the keyword's `null`, the case of an attribute in both `defaults` and `alwaysPresent` that the merge leaves to a later unit, so the run also gives the literals their own values.
  - The site's typecheck passes, and format and lint are clean on `components.node.test.ts`.
- **No visual row changes what it draws** (the plan's reading 9), so the pull request needs no `record-baselines` label. Firefox and WebKit are CI's.

## Size

Brotli bytes from `aube exec size-limit --json`, the rows of `aube exec just size`, each after `aube exec just build` of the committed source: [before](checks/size-before.json) at `e12f2fd15`, [after `Holder`](checks/size-holder.json) at `8b9915dac`, and [after the unit](checks/size-unit.json) at `9641fe811`. Two builds of one tree give the same figures. The rows that no change reaches, such as `badge/badge`, `card/card`, `divider/divider`, `menu/menu` and `list/sortable-list`, are unchanged in both readings, and the table leaves them out.

| Row | Before | `Holder` | Δ | Unit | Δ | Δ unit |
| --- | --: | --: | --: | --: | --: | --: |
| `button/button` | 7542 | 7598 | +56 | 7691 | +93 | +149 |
| `button/icon-button` | 7820 | 7852 | +32 | 7953 | +101 | +133 |
| `button/link-button` | 7473 | 7512 | +39 | 7602 | +90 | +129 |
| `button/link-icon-button` | 7830 | 7912 | +82 | 8037 | +125 | +207 |
| `button/switch-button` | 8023 | 8087 | +64 | 8162 | +75 | +139 |
| `button/switch-icon-button` | 8470 | 8478 | +8 | 8558 | +80 | +88 |
| `button/split-button` | 11142 | 11216 | +74 | 11251 | +35 | +109 |
| `button-group/button-group` | 5320 | 5305 | -15 | 5259 | -46 | -61 |
| `button-group/connected-button-group` | 5730 | 5771 | +41 | 5710 | -61 | -20 |
| `chip/assist-chip` | 4497 | 4538 | +41 | 4538 | 0 | +41 |
| `chip/chip-set` | 3903 | 3904 | +1 | 3904 | 0 | +1 |
| `chip/filter-chip` | 5031 | 5077 | +46 | 5077 | 0 | +46 |
| `chip/input-chip` | 5442 | 5487 | +45 | 5487 | 0 | +45 |
| `chip/suggestion-chip` | 4505 | 4547 | +42 | 4547 | 0 | +42 |
| `navigation/navigation-bar` | 1848 | 1850 | +2 | 1850 | 0 | +2 |
| `navigation/navigation-item` | 4526 | 4575 | +49 | 4575 | 0 | +49 |
| `navigation/navigation-rail` | 2706 | 2704 | -2 | 2704 | 0 | -2 |
| `list/list-item` | 3223 | 3262 | +39 | 3262 | 0 | +39 |
| `list/list-button-item` | 7352 | 7395 | +43 | 7395 | 0 | +43 |
| `list/list-link-item` | 7616 | 7631 | +15 | 7631 | 0 | +15 |
| `select/option` | 2377 | 2420 | +43 | 2420 | 0 | +43 |
| `select/select` | 9409 | 9422 | +13 | 9422 | 0 | +13 |
| `tabs/tabs` | 3917 | 3899 | -18 | 3899 | 0 | -18 |
| `tabs/tab` | 4866 | 4937 | +71 | 4937 | 0 | +71 |
| `tabs/tab-panel` | 848 | 887 | +39 | 887 | 0 | +39 |
| `tabs/link-tabs` | 3484 | 3479 | -5 | 3479 | 0 | -5 |
| `tabs/link-tab` | 4950 | 4955 | +5 | 4955 | 0 | +5 |
| `text-field/text-field` | 11501 | 11546 | +45 | 11633 | +87 | +132 |
| `complete` | 54917 | 55036 | +119 | 55106 | +70 | +189 |

- **`Holder` (#802 property 7's comparison):** each element whose receiver gets a `holder` pays the class and its construction: about 40 B for most, between 5 B (`tabs/link-tab`) and 82 B (`button/link-icon-button`). A parent that only calls `hold` and `free` changes by a few bytes either way. `text-field/text-field` reaches `mx-icon-button`, so it moves with the buttons.
- **The membership class:** each button element pays 35 to 125 B for `GroupMember` in place of the closures, and `button-group/button-group` and `button-group/connected-button-group` get smaller, because the group's join is one call and the attribute list is a literal. `complete` grows by 189 B over the unit.

A first reading after `Holder`, taken before `fmt` and `lint-fix` sorted the new imports, gave other figures for some rows, such as 4908 B for `tabs/tab`. The committed source gives the figures above.

## Open

- **#802 property 3, the pages, waits on the architect.** Property 3 has the pages say that a button in a group that sets an attribute can't take a default that no value names, _"such as `mx-button`'s filled colour, small size and round shape"_. The `@attr` documentation of every button element and of both groups names `shape` as `"round"|"square"`, and `shape="round"` gives the host a `round` state that no style reads, so a button with it in a square group is drawn round. Only the type `ButtonShape`, `'square'`, leaves `round` out. The plan's _Not in scope_ says that the untyped values aren't documented. The implementer asked the owner, who answered on 2026-12-19: stop for the architect. The seven pages were unchanged at `810fec4da`, and the pull request said `Refs #802`. **Resolved 2026-12-19:** the architect decided `repo:RD-194` and amended #802 to r2, and `b364bd189` writes the pages.
- `repo:RD-194`'s other parts are #872's, every other component, and a documentation unit's, `CONTRIBUTING.md`.
- `RD-126`'s amendment of 2026-12-19 and `RD-194`'s part for the button family are implemented: their status sentences say so, each in a commit of its own.
- **Resolved 2026-12-19:** the feature proof's `reviewer-1`, the site's Components pages offering _Filled_ and _Small_ twice. The architect decided `repo:RD-195`, and `0ab3bfffe` implements #802's part of it. `RD-195`'s status sentence says so, in a commit of its own. Its other part, the default keywords of the other components' entries, is #872's.
- **Resolved 2026-12-19:** the recheck's `recheck-2` and `recheck-1`, the conflict with `main`. The architect amended `repo:RD-195` to keep `repo:RD-191`'s exception, and `9a4d061b5` merges `main` with both. #848's second row failed on the merge, CI's `verify` `50530537069`, until the architect's ruling of `89fdcb0f7`, which `d10dbea98` implements. `RD-195`'s amendment says _"**Implemented** by #868"_ for property 3's second item, in a commit of its own. Its last sentence, an attribute in both `defaults` and `alwaysPresent`, waits for the unit that gives such an attribute's default a keyword.
- No size reading is owed for `6d906d4a9` and `b364bd189`, which reach no module that a bundle holds. No visual row changes what it draws, so the pull request has no `record-baselines` label. The spec rows weren't run again after `6d906d4a9`, which changes types, comments, stories and rows.

## Revisions

- **2026-12-19** — written.
- **2026-12-19** — the default keywords and the pages, for #802 r2 and `repo:RD-194`: _What the unit holds_, _Verification_ and _Open_.
- **2026-12-19** — the site's controls, for #802 r3 and `repo:RD-195`: the introduction, _What the unit holds_, _Verification_ and _Open_.
- **2026-12-20** — the merge with `main` and #848's second row, for `repo:RD-195` as amended and the plan's _Ruling on the recheck_: the introduction, _What the unit holds_, _Verification_ and _Open_.

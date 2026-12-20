# A button's own colour, size and shape win over its group's — feature proof

**Files were read at:** `83d374cfa` (`material-x/group-own-value-1`, slot `i`, clean, equal to `origin`), the head of #868. **Diff reviewed:** `5c8e2e5b8` to `83d374cfa`. **Requested by** the coordinator.

**Governing records:**

- #802 r2, read with `node .scripts/finding.ts 802 r2`, which accepts it as the current revision.
- `repo:RD-126` as amended on 2026-12-19, and `repo:RD-194`, both read at `0b6dcc696`. The only change to either between `0b6dcc696` and the head is `RD-194`'s status sentence, _"**Implemented** by #868 for the button family's part"_.
- The [plan](../../group-own-value-1/group-own-value-plan.md), with _The default keywords (amended 2026-12-19)_, and the implementer's [note](../../group-own-value-1/group-own-value-note.md).

**Lens:** feature proof. Every claim below comes from my own reading or run, or from CI's run as cited. The commands, the outputs and the mutations are in [`checks/feature-proof-checks.txt`](checks/feature-proof-checks.txt). Nothing in the tree is changed.

**Verdict: not accepted. `verify` fails on the head, in Chromium, Firefox and WebKit, in three rows of the site that the unit's manifest change breaks (`reviewer-1`, tier A, routed to the architect).** Everything else that the prompt names holds: #802 r2's properties 1 to 8 and their witnesses, `RD-194` properties 1 to 3 for the button family, the seven pages under property 3, the three size readings, and the four mutations in the three engines.

## Scope

**Covered.**

- A reading of `useGroupMember.ts`, `ButtonCore.ts`, `Holder.ts`, `useChildren.ts`, `ButtonGroupCore.ts`, `connected-button-group.ts` and each receiver of the plan's reading 6, for properties 4 to 6.
- A reading of `ButtonColor`, `ButtonSize`, `ButtonShape`, `IconButtonColor` and `SwitchButtonColor`, of the `@attr` lines of `color`, `size` and `shape` in the nine elements, and of the nine Playground stories, for property 8. A reading of the seven pages, for property 3.
- A reading of #802's rows against each witness of properties 1 and 8.
- CI's `verify` run `50509609012` on the head: every job, and the affected files in the `firefox` and `webkit` jobs.
- Locally, in Chromium: the affected files unmutated, the site file that fails in CI, and `tests/parent-child.node.test.ts` after a build.
- Locally, in Chromium, Firefox and WebKit: the four mutations that the plan's _Checks_ name.
- The three size readings, rebuilt from the source at `5c8e2e5b8`, `8b9915dac` and the head.

**Not covered.**

- Format, lint and typecheck: I read them from CI's `static` job, which passes. I didn't run them again.
- Visual rows: CI's. They pass in all three jobs at the head.
- The site's other rows outside `components.node.test.ts`: CI's, where they pass.

## Engines

**From CI** (`verify` `50509609012`, head `83d374cfa`, conclusion failure). The `chromium`, `firefox` and `webkit` jobs each fail one file, `packages/site/tests/rows/components.node.test.ts`, in rows CC5, CC6 and CC7 (`reviewer-1`). In each job, every other file passes, with the affected material-x files among them: `button-group-leave.browser.test.ts` (134), `button-default-keywords.browser.test.ts` (27), `parent-child.browser.test.ts` (30), `parent-child-sequences.browser.test.ts` (5), and the button, button-group, switch, chip, select, list, navigation and tabs files. `verify` passes on `main` at `4cc1edc5f` and `7037f6bd5`.

**Locally, Chromium, unmutated** (the shared host had a load average of 47 to 67 on 12 cores, from other worktrees' runs):

- `test-behavior` on the nine directories that the note names: 1752 passed, 3 skipped, and 1 timed out in `sortable-list.browser.test.ts`, which passes alone (237 rows).
- `test-spec` on the same directories without `tests/parent-child*`: 2175 passed, and 1 failed in `sortable-list.spec.browser.test.ts`, a ripple wave's opacity in a pointer drag. Run alone, it failed again, in 4 rows. With `5c8e2e5b8`'s `useChildren.ts` and `ListItemCore.ts` put back in the tree, a row of the same four failed too. The head then passed all 41. CI passes the file at the head. I read this as the host's load, not the unit.
- `tests/parent-child.node.test.ts` after `aube exec just build`: passes. `button/ButtonCore.d.ts` has a side-effect import of `./useGroupMember.js`, whose declaration is a side-effect import of `./ButtonCore.js` alone. No declaration names an accessor or `Holder`.
- The site file: the same three rows fail as in CI.

**Mutations repeated in the three engines.** Each removes the mechanism of a required property, and custom states and computed styles are mechanisms that engines implement apart. Each fails the same rows in Chromium, Firefox and WebKit:

| Mutation | Property | Files | Failed, in each engine |
| --- | --- | --- | --: |
| `GroupMember.update` gives the group's value priority | 1, 8 | `button-group-leave`, `button-default-keywords` | 102 of 161 |
| `GroupMember.update` adds the new state without deleting the one that it wrote last | 1 | `button-group-leave` | 12 of 134 |
| `Holder.hold` keeps the new release without running the kept one | 6 | `parent-child-sequences`, `parent-child` | 12 of 35 |
| A sheet gives `:state(filled)`, `:state(small)` and `:state(round)` a look other than the default's | 8 | `button-default-keywords` | 27 of 27 |

These agree with the implementer's Chromium record. Group-first: 62 rows of property 1, 34 new rows of property 1 and 6 rows of property 8 in a group. No-delete: the note's 10 rows, and the two `round` rows that came after it. `Holder`: the same 12. Default style: 27, in one run where the note took two, because my sheet also sets `--md-button-container-height`.

**Read from the implementer's record and not repeated:** the readings at `5c8e2e5b8`'s source (`rows-at-5c8e2e5b8.txt`, `keywords-rows-at-5c8e2e5b8.txt`). They show that each row fails before the repair. They remove no mechanism of the head.

## Property by property

| Property | Reading |
| --- | --- |
| 1. One state of each look attribute: the own value, else the group's | Holds. `GroupMember.update` takes `host[attr] ?? groupValues[attr]` and replaces the state that it wrote last only when the value changes. The join, a group attribute's change, an own attribute's change and the leave all go through it. Each witness has its row: the 40 pairs per group element with `filled` and `small`, the size and colour sequences, both shape rows, the move, and one row for each of the other four elements. |
| 2. Disabled while any of the three sources is set | Holds. `updateDisabled` keeps its three sources, and the group's `disabled` reaches it through `onGroupDisabled`. The rows of #404 and of #413's property 1 are unedited and pass. #413's helper `LOOK_STATES` gains `filled`, `small` and `round`, which makes #413's rows read more states, not fewer. |
| 3. The pages | Holds. The paragraph is in the _Anatomy_ section of each of the seven pages. It says that the button's own `color`, `size` and `shape` win, that the group's apply where the button sets none, and that the button takes its default look with `filled`, `small` or `round`. The two group pages give the example of `color="filled"` in a `tonal` group. |
| 4. Everything that a group does to its member is in `useGroupMember.ts` | Holds. The module has `groupMembers`, the receipt of the five attributes, the press callback, the leave and `useConnectionAnnouncement`. `ButtonCore.ts` keeps `updateDisabled`, the press and the focus-visible state, and calls `useGroupMember` once. |
| 5. The membership is a class with private state | Holds. `GroupMember` keeps the group's values, the written states and the press callback in `#` fields. Its public fields `holder` and `setTabStop` are `readonly`. `join` takes the values and the press callback, `leave` drops both, and `press` reaches the holding group's callback. The class subscribes to nothing: the hook calls `useAttributes`. |
| 6. `Holder` | Holds. It is in its own module, `core/utils/Holder.ts`, by the plan's fallback, which the note records with its reading. `hold` forgets the kept release, runs it and keeps the new one, and `free` forgets it. `Held` is `Readonly<{ holder: Holder }>`. Each receiver has one and none extends it: tabs, panels, options, list items, navigation items, chips and the button family. Only `useChildren` calls `hold` and `free`. The only remaining `release` field is `SortableItem.release`, which the plan's reading 7 excludes. |
| 7. No change of behaviour, and the sizes around `Holder` | Holds. Property 6's change is `8b9915dac` alone. Every committed row passes unedited (above). The three size readings reproduce exactly: the head, `8b9915dac` and `5c8e2e5b8` each give their file's figures in all 56 rows, and the note's table agrees with the files. |
| 8. The default keywords | Holds for the button family's surface: the types, the `@attr` lines of the nine elements, which name each keyword and say that the attribute's absence selects it, and the nine stories, which pass the chosen keyword as it is. The rows read each of the seven elements with each keyword outside a group, and `mx-button` with each keyword in each group element. The keywords' effect on the site is `reviewer-1`. |

## Baselines

No baselines proposal exists at the head: #868 has no `record-baselines` label and `origin` has no `baselines/material-x/group-own-value*` branch. The plan and the note say that no visual row changes what it draws, and CI's visual rows pass at the head in the three jobs. So no `baselines` pass was launched, and no inspection is owed or pending.

## Findings

### reviewer-1

**The site's Components page offers `Filled` and `Small` twice for the button family, and three committed site rows fail in the three engines.**

- **Tier:** A. The site's visitors see a different page: two choices and two variant instances for one look.
- **Current behaviour:** `packages/site/src/components/declarations.ts` `readControls` builds each control from the material-x manifest: a choice for the attribute's absence first, labelled by the entry's `absences`, then one choice for each literal of the attribute's `@attr` type. The entries `buttons.ts`, `button-groups.ts`, `icon-buttons.ts` and `split-button.ts` label the absence of `color` `Filled` and of `size` `Small`. Since `6d906d4a9`, the manifest's types name `filled` and `small`. So each of the four pages offers `Filled` twice and `Small` twice: once for no attribute and once for the keyword. The variants section draws two instances of each.
- **Why it is a problem:** the page shows one look as two choices, and a choice's label no longer says which markup it writes. `verify` fails on the head, so the unit can't be accepted or armed (`repo:RD-15`).
- **Evidence:** CI's run `50509609012` on `83d374cfa`. In the `chromium`, `firefox` and `webkit` jobs, `tests/rows/components.node.test.ts` fails these rows:
  - CC5 (`should give the control a value that a fixture manifest adds to color`): the choices are `[null, 'filled', 'outlined', …]`, where the row expects `[null, 'outlined', …]`;
  - CC6 (`should set color="tonal", remove it, …`): the locator for `Filled` finds two elements, `value="(absent)"` and `value="filled"`;
  - CC7 (`should draw a row for each controlled attribute …, its absence included`): the colour labels are `Filled, Filled, Outlined, …`, and the size labels are `Small, Xsmall, Small, …`.

  Reproduced locally in Chromium on the head's build: 3 failed, 114 passed. `verify` passes on `main` at `4cc1edc5f`. [Checks](checks/feature-proof-checks.txt) §1 and §2.

- **Required property:** the site's Components page offers each state of the button family's `color`, `size` and `shape` once, and its committed rows pass, or are changed under a ruling that says what the page offers.
- **Routed to** the architect. Neither #802 r2, `RD-194` nor the plan reads the site. The repair needs a ruling on what the site's control offers for an attribute whose default has a keyword: the absence, the keyword, or both under different labels. CC5 to CC7 now state _"its absence included"_. `RD-194` property 3 names the stories' controls and not the site's. The same question comes back with #872 for the other entries whose `absences` name a default, such as `cards.ts`'s `Filled` and `tabs.ts`'s `Primary`.

## Observations, not findings

- The note's _Open_ says that the spec rows weren't run again after `6d906d4a9`. I ran them at the head: 2176 rows, with the load-dependent ripple row above.
- The sortable list's rows that time out or read an animation's opacity fail on this host under load, at the base too. CI passes them.

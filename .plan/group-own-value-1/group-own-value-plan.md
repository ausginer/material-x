# A button's own colour, size and shape win over its group's — plan

**Planned 2026-12-19 by the architect, on `material-x/group-own-value-1`,** for #802 r1, decisions at `49d66c4c8`, requested by the coordinator. Read at `49d66c4c8`, which is `origin/main` `5c8e2e5b8` with the record commit of #802's registration. The finding's body is the contract, with `repo:RD-126` properties 4 and 5 as amended on this branch. This plan holds the readings, the design and the work list, and restates no property or witness. No decision is minted. The unit changes no public surface: `groupMembers`, `useChildren` and the receivers are package-internal (`RD-126` property 5), and the change of behaviour is what `RD-126` property 5 already requires. The design of the move and of the two classes is the proposal that the owner approved on 2026-12-16, with its second message of the same day. The coordinator relayed it from Mx Architect Explainer, and #802's properties 4 to 7 state it. _Amended 2026-12-19:_ since #802 r2, `repo:RD-194` is minted and the unit also changes the button family's public types, as [_The default keywords_](#the-default-keywords-amended-2026-12-19) says. _Amended again 2026-12-19:_ since #802 r3, `repo:RD-195` is minted and the unit also changes what the site's controls of the button family offer, as [_The site's controls_](#the-sites-controls-amended-2026-12-19) says. _Amended a third time 2026-12-19:_ `repo:RD-195`'s amendment keeps `repo:RD-191`'s exception, and the merge with `main` combines the two, as [_Ruling on the recheck_](#ruling-on-the-recheck) says.

## Readings

All from the source at `49d66c4c8`.

1. **Two writers for each look state.** In `useButtonBehavior` (`packages/material-x/src/button/ButtonCore.ts`), `useAttributes` calls `createOwnStateUpdate` for the button's own `color`, `size` and `shape`, and `receive` calls `updateState` for the group's. `updateState` deletes the source's old state unless the other source names it, and adds the new one. So the host has the state of each source's value, which is #413's property 3. No code computes one value from the two sources.
2. **The group's `disabled` and `value` go other ways.** `receive('disabled', …)` sets `isGroupDisabled` and runs `updateDisabled`, which also reads the button's own `disabled` and its form's. `receive('value', …)` calls `onGroupValue` with the group's previous value, which `useSwitchBehavior` gives to check a switch. The first value after a join comes from `null`, and `leave` sets the kept `value` to `null` without a call.
3. **The group's join is five calls, in one order.** `useButtonGroupMembers` (`packages/material-x/src/button-group/ButtonGroupCore.ts`) calls `member.receive` for each of `GROUP_ATTRIBUTES` — `color`, `size`, `shape`, `disabled`, `value` — and then writes `member.press`. Its `leave` writes `member.press = undefined` and calls `member.leave()`. A change of one of the group's attributes calls `receive` on each member. So the group writes a field of its member's receiver from outside.
4. **The member's receiver is a plain object with two writable fields.** `GroupMember` is readonly in `receive`, `setTabStop` and `leave`, and writable in `release` and `press`. `release` is a hand-written copy of `useChildren`'s `Held`. A comment says that importing `Held` would make the published declaration of `ButtonCore.ts` import `useChildren`'s module. `ChipActions` in `packages/material-x/src/chip/ChipCore.ts` has the same copy and comment.
5. **The published declarations keep only what an entry reaches.** In a build at `b0db6434a`, `button/ButtonCore.d.ts` and `chip/ChipCore.d.ts` carry the trait classes and the props types, and neither `GroupMember`, `ChipActions` nor `release`. They do carry side-effect imports of modules whose types they once named, such as `import "@ydinjs/core/element.js"`. So whether an import of `Held` would add an import of `useChildren`'s module is a reading of a build, which `tests/parent-child.node.test.ts` makes: its list of accessors has `useChildren` and `groupMembers`.
6. **`useChildren` writes the release in three places.** In `packages/material-x/src/core/utils/useChildren.ts`, `hold` runs the kept release and keeps a new one, the release clears it, and `read` clears it for each child that left before it calls `leave`. The receivers that extend `Held` are `TabPart` and `PanelPart` (`tabs/utils.ts`), `OptionReceiver` (`select/utils.ts`), `ListItemReceiver` (`list/utils.ts`), `navigationItems`' values, which are `Held` alone (`navigation/utils.ts`), and the two copies of reading 4. Seven callers pass a map of them: the two button groups through `useButtonGroupMembers`, the chip set, the select, the sortable list, the navigation containers, the tabs and the tab panels.
7. **`release` has another meaning in the list.** `SortableItem.release` (`list/utils.ts`), which `ListItemCore.ts` and `useSortable.ts` call, removes the sortable semantics and isn't `Held`'s. It doesn't change.
8. **Nothing that the group draws reads its members' look states.** The connected group's styles read its members' `:state(checked)`, `:state(group-first)`, `:state(group-last)` and its own `:state(focus-visible)`. The group's spacing follows the group's own `size`, which `useButtonGroupCore` writes on the group's host.
9. **No row and no story puts a member with its own colour, size or shape in a group that sets one.** A search of `tests/button-group/`, `tests/parent-child*.ts` and the stories of `src/button-group/` finds no member element with its own `size`, `color` or `shape`. So no visual row draws the mix, and no visual row changes.
10. **A value outside the typed set already escapes the limit that the owner accepted.** `color`, `size` and `shape` use the `Str` converter, so `size="small"` on a button gives the host a `small` state, which no style reads. Under property 1's rule, such a button in a `large` group is drawn small. `mx-icon-button`'s `color` accepts `standard`, which its props type names. The types of `mx-button` name no value for its default colour, size or shape, and the documentation that #802 owes names none either.

## Design

### The rule

**One writer for each of `color`, `size` and `shape`.** The member keeps the group's current value of each, and the state that it wrote last of each. On any change of either source, it computes the value that applies — the button's own when set, else the group's, else none — and replaces the state that it wrote last with the state of that value. A change that leaves the value as it was writes nothing. `updateState`, `createOwnStateUpdate` and their comment go.

The own value is the host's accessor, `host[attr]`, read at the change, as `receive` reads it today. The join gives all of the group's values at once, so the member computes each look attribute once per join, where today it writes per source.

`disabled` and `value` keep their paths (reading 2). The order of the effects at a join stays: the look states, then `disabled`, then `value`.

### The module

`packages/material-x/src/button/useGroupMember.ts` holds everything that a group does to its member, as #802's property 4 lists it. It has:

- `groupMembers`, `GroupAttribute` and `GroupValueCallback`, which `ButtonGroupCore.ts` and `connected-button-group.ts` then import from this module;
- the class of the membership, `GroupMember`;
- the hook, `useGroupMember`, which `useButtonBehavior` calls once. It creates the member, registers it in `groupMembers`, subscribes to the button's own `color`, `size` and `shape` with `useAttributes` and gives each change to the member, and announces the button's connections with `useConnectionAnnouncement`. It returns the member, whose `press` the button's `usePress` callback calls.

The hook has one call site and stays a function, as a semantic boundary under `CONTRIBUTING.md` Part II §2.1: everything that a group can do to its member. `useChipActions` in `ChipCore.ts` is the same shape for the chips. The size report records the boundary, as §2.1 asks.

`ButtonCore.ts` keeps `updateDisabled` with its three sources, `usePress`, the focus-visible state, and its `useAttributes` call for `disabled` alone. It gives the hook a callback for the group's `disabled`, which sets `isGroupDisabled` and runs `updateDisabled`, with `onGroupValue` and `setTabStop`. The JSDoc of `useButtonBehavior` states the rule and names the module, and no longer says that the state of either source's value is present.

### The class of the membership

`GroupMember` is a class in `useGroupMember.ts`, under `CONTRIBUTING.md` Part I, _Class encapsulation_: its state is in `#private` fields, and each public field is `readonly`. It is a class because it is state with rules — the group's values, the states that it wrote and the press callback of the group that holds it — which today's plain object leaves writable from outside (reading 4). `AttributeClaimer` in `@ydinjs/core` is the precedent. It has:

- a join, which takes the group's values of every `GroupAttribute` and the group's press callback, or none for a connected group. `useButtonGroupMembers`' `join` calls it once, in place of five `receive` calls and a field write;
- a receipt of one group attribute's change, which the group's attribute subscription calls on each member;
- a change of one of the button's own look attributes, which the hook calls;
- a leave, which drops the group's values and press callback, applies the rule, clears the group's `disabled`, sets the kept `value` to `null` without calling `onGroupValue`, and puts the button in the tab order, as `leave` does today. `useButtonGroupMembers`' `leave` calls it, and no longer writes `press`;
- the press, which the button calls, and which reaches the press callback of the group that holds the member, if any;
- `setTabStop`, an optional `readonly` field, because `canTakeTabStop` in `connected-button-group.ts` reads whether it is there;
- a `readonly` instance of `Holder`, below.

It subscribes to nothing: the hook does. Its method names are the implementer's.

### `Holder`

`Holder` is a class beside `useChildren`, in `useChildren.ts`, that keeps the release of the parent that holds a child. It replaces `Held`'s writable `release`:

- **hold** takes a parent's release. It runs the release that it keeps, if any, and then keeps the new one. It forgets the old one before it runs it, so a release that reaches the same holder finds nothing to run.
- **free** forgets the release without running it. A parent's own read needs it: the read lets go of each child that left, and runs its own `update` once.

It exposes no read of the release (`RD-126` property 4, its last bullet). `Held` becomes a receiver that has a `readonly` `Holder`. Each receiver of reading 6 has one, and `GroupMember` and `ChipActions` take `Holder` in place of their copies. The other receivers stay plain objects with a `Holder` in them: options, list items, tabs, panels, chips and navigation items. No receiver extends `Holder`. In `useChildren`, `hold` calls the holder's hold with the release of this parent, the release no longer writes the holder, and `read` calls the holder's free for each child that left.

If a build's `tests/parent-child.node.test.ts` fails because a published declaration names `useChildren` once `ButtonCore.ts`'s or `ChipCore.ts`'s module imports `Holder`, `Holder` moves to a module of its own beside `useChildren.ts`, under `core/utils/`. The test then reads the declarations again. If a published declaration still names an accessor, the two copies and their comment stay, and the note says why.

## Rejected

- **Keeping `updateState` and making the group's change skip the state when the button has its own value.** It needs both sources' values at every change, as the one writer does, and still has two writers of one state, whose order of events decides what stays.
- **Deleting every value's state and adding the one that applies, at each change.** It writes four or five states per change where one replacement does, and it reads the states that the host has, which the one writer already knows.
- **`GroupMember` as a plain object with `press` behind a setter.** The setter still lets any holder of the object write the press callback. The owner disagreed with keeping it a plain object, on 2026-12-16: `release` and `press` are writable from outside because their logic is in the wrong place.
- **A generic receiver class for chips, options and list items.** They share only the holder, which `Holder` gives them by composition (`CONTRIBUTING.md` Part II §2.2).
- **`DisposableStack` in place of `Holder`.** It can't be used again after `dispose()`, so each membership would need a new one in a writable field, and it has no direct way to forget a callback without running it.
- **Typing `small`, `filled` and `round` as values, to lift the limit.** It changes the public surface of five elements, and is a decision of its own (reading 10). _Superseded 2026-12-19:_ `repo:RD-194` decides it, on the owner's proposal, and #802 r2 types the three values.

## Not in scope

- The limit that no typed value names the default colour, size or shape. #802 accepts it, and the documentation states it. Reading 10's untyped values aren't documented, and no row covers them. _Superseded 2026-12-19:_ #802 r2 lifts the limit under `repo:RD-194`.
- `mx-split-button`'s inner buttons, whose group is in the split button's shadow root. They take the same code path and owe no row.
- `TabPart`'s writable `onSelectedChange`, and the other writable fields of receivers other than the button family's. Only the holder changes in them.
- A switch's `checked` when it leaves a group, as #413's plan left it.

## Work list

Three commits, in this order:

1. **`Holder`,** in `packages/material-x/src/core/utils/useChildren.ts`, and every receiver and caller of reading 6 moved onto it, the chips' copy among them, with no change of behaviour. Before and after it, the size reading (`aube exec just size` in `packages/material-x`), committed in this directory.
2. **The module and the rule.** `packages/material-x/src/button/useGroupMember.ts` with `GroupMember` and the hook, `ButtonCore.ts` reduced as _The module_ says, and `ButtonGroupCore.ts` and `connected-button-group.ts` on the class. The JSDoc of `useButtonBehavior`, of the hook and of the class. #802's rows, in `packages/material-x/tests/button-group/button-group-leave.browser.test.ts` beside #413's, whose helpers read the look states, or in a file of their own beside it that imports them, as the implementer chooses. The rows' titles name #802. The header comment of `button-group-leave.browser.test.ts` covers both findings if the rows go there.
3. **The pages,** as #802's property 3 says: `button-group.mdx`, `connected-button-group.mdx`, `button.mdx`, `icon-button.mdx`, `link-button.mdx`, `switch-button.mdx` and `switch-icon-button.mdx`.

Then a note on the unit in this directory, `repo:RD-126`'s status sentence of the amendment of 2026-12-19 followed by _"**Implemented** by #868"_ in a commit of its own (`documentation.md` §6), and the description of #868 changed to say `Closes #802`.

## Checks

- #802's rows in Chromium. Each row of #802's property 1 fails at `5c8e2e5b8`'s code, or, where the row passes under #413's rule, fails with a mutation named in the note: a writer that gives the group's value priority over the button's own, and a writer that adds the new state without deleting the state that it wrote last. The readings are committed in this directory.
- With `Holder`'s hold changed so that it keeps the new release without running the old one, `tests/parent-child-sequences.browser.test.ts` or `tests/parent-child.browser.test.ts` fails. The reading is committed in this directory.
- Every existing row passes unedited: the button, button-group, split-button, switch, chip, select, list, navigation and tabs rows.
- `tests/parent-child.node.test.ts` after a build.
- Format, lint and typecheck of the changed files. The size reading of the whole unit against `5c8e2e5b8`, and of commit 1 alone, under `CONTRIBUTING.md` Part II §15, with the compositions that reach `useChildren` and `ButtonCore.ts`.
- No visual row changes what it draws (reading 9), so the pull request has no `record-baselines` label.

## The review owes

- #802 r1, read with `node .scripts/finding.ts 802 r1`, and `repo:RD-126` at the reviewed commit.
- A reading of `useGroupMember.ts`, `ButtonCore.ts`, `useChildren.ts` and each receiver of reading 6, for #802's properties 4 to 6.
- The mutations of _Checks_, run again, and the size readings checked against the build.
- Firefox and WebKit, read from CI's run on the pull request's head.

## The default keywords (amended 2026-12-19)

**Amended 2026-12-19 by the architect,** for #802 r2, on the implementer's stop before the pages ([note](group-own-value-note.md), _Open_) and on the owner's proposal that `repo:RD-194` decides, relayed by the coordinator. Read at `810fec4da`. `RD-194` is the decision of its own that _Rejected_ and _Not in scope_ named. This section holds the readings, the design and the work, and restates no property and no witness.

### Readings

11. **The button family's documentation and stories already offer the defaults, and its types don't.** In `ButtonCore.ts`, `ButtonShape` is `'square'`, `ButtonColor` has no `filled` and `ButtonSize` no `small`. The `@attr` line of `shape` of every button element and of both groups names `"round"|"square"`, and the lines of `color` and `size` say that absence gives the filled style and the small size. The Playground stories of `mx-button`, `mx-icon-button`, `mx-link-button`, `mx-link-icon-button`, `mx-split-button`, `mx-switch-button`, `mx-switch-icon-button` and both groups offer `filled`, `small` and `round`, and pass each as no attribute, such as `color === 'filled' ? undefined : color`, with a story-local type such as `ButtonShape | 'round'`.
12. **No runtime code changes.** `GroupMember.update` in `useGroupMember.ts` takes `this.#host[attr] ?? this.#groupValues[attr]`, so a button's own `filled`, `small` or `round` already wins over the group's, and the host has that state alone.
13. **No style changes.** Each default's styles are on `:host`, and no style reads `:state(filled)`, `:state(small)` or `:state(round)`. `styles/shape/tokens.ts` reads `:state(square)` and `:state(checked)`, and the one negated selector of `styles/default/main.styles.css` names `text`, `outlined` and `standard`. A switch button with `shape="round"` takes the square shape while checked, as one without `shape` does.
14. **The icon buttons' `width` isn't in this unit.** Its stories' `default` stays as it is, and #872 holds it.

### Design

- **The types.** `ButtonColor` gains `'filled'`, `ButtonSize` `'small'` and `ButtonShape` `'round'`. `IconButtonColor` and `SwitchButtonColor` derive from `ButtonColor`, so they gain `filled` with no edit of their own, and so does `IconButtonCore`'s `declare color`.
- **The `@attr` lines** of `color`, `size` and `shape` in the nine elements of #802's property 8 list the default's keyword first, and say that the attribute's absence selects it, in place of _"Omit to use …"_. Their words are the implementer's.
- **The stories** of reading 11 pass the chosen keyword as it is, and their story-local unions go, because the types name the keywords.
- **The pages** are written once, under property 3 as amended. A page's example of the default in a group writes the keyword, such as an `mx-button` with `color="filled"` in a `tonal` group.
- **The rows.** Property 1's pairs now include `filled` and `small`, and its shape rows include `round`. They go beside #802's other rows. Property 8's rows outside a group read each of its seven elements with each keyword against the same element without the attribute, in a file that the implementer chooses, such as one under `tests/button/`.

### Work

Two commits after `810fec4da`, in this order:

1. **The keywords:** the types, the `@attr` lines, the stories, and the rows of property 1's new values and of property 8.
2. **The pages,** the work list's item 3, under property 3 as amended.

Then the note's _Open_ and _Verification_ are brought up to date, #868's description says `Closes #802`, and `RD-194`'s status sentence gets _"**Implemented** by #868"_ for the button family's part, in a commit of its own (`documentation.md` §6).

### Checks

- Each new row of property 1 fails at `5c8e2e5b8`'s code, or with the writer that gives the group's value priority over the button's own, which _Checks_ names. Each row of property 8 fails with a style that gives `:host(:state(filled))`, `:host(:state(small))` or `:host(:state(round))` a look other than the default's. The note records both readings.
- The package's typecheck, the stories included, and the format and lint of each changed file.
- No visual row changes what it draws (reading 13). If one does, the note says why, and the pull request takes the `record-baselines` label.
- No size reading is owed: the change reaches types, documentation, stories, pages and rows, and no module that a bundle holds.

### The review owes

- #802 r2 and `repo:RD-194`, at the reviewed commit.
- A reading of the types, the `@attr` lines and the stories of the nine elements, for #802's property 8, and of the seven pages, for its property 3.
- The mutations of these _Checks_, run again.

## The site's controls (amended 2026-12-19)

**Amended 2026-12-19 by the architect,** for #802 r3, on finding `reviewer-1` of #868's [feature proof](../reviews/group-own-value-1/feature-proof-claude.md) at `83d374cfa`, relayed by the coordinator. Read at `a5141b300`. [`repo:RD-195`](../decisions/RD-195.md) decides what a control of a component page offers once a default has a keyword, and supersedes two clauses of `repo:RD-172`. This section holds the readings, the design and the work, and restates no property and no witness.

### Readings

15. **The site builds each control from the manifest.** `readControls` in `packages/site/src/components/declarations.ts` gives a union attribute the absence first, `{ value: null }` with the entry's label or _Default_, then one choice for each literal of the type. `pages.ts` passes it the entry's `absences`, and the variants and the playground's selection come from the same controls. `checkContent` in `content.ts` checks only that each attribute that `omitted` and `absences` name is declared, and `ContentFacts` gives it the attributes' names without their types.
16. **The button family's entries.** `buttons.ts`, `icon-buttons.ts`, `split-button.ts` and `button-groups.ts` in `packages/site/src/components/content/` name `color`'s absence _Filled_ and `size`'s _Small_, and `icon-buttons.ts` names `width`'s _Default_. None names `shape`. Their subjects, `mx-button`, `mx-icon-button`, `mx-split-button` and `mx-button-group`, each declare `color`, `size` and `shape` with `filled`, `small` and `round` among the literals. No playground markup writes `filled`, `small` or `round`: `buttons.ts` and `button-groups.ts` write `size="medium"`.
17. **The failure.** At `83d374cfa`, CC5's fixture row, CC6's first row and CC7's first row fail in the three engines (CI's `verify` `50509609012`), because each of the four pages offers _Filled_ and _Small_ twice. _Default_ and _Round_ for one shape were already on these pages at `5c8e2e5b8`, and CC7 expected them.
18. **The other entries** name the absences of attributes that #872 lists, none of which has a default's keyword at `a5141b300`, so `RD-195` property 3 keeps their choices as they are.

### Design

- **The entry** names the default's keyword of each attribute that has one, in a field of `ContentEntry` that the implementer names. The four entries of reading 16 name `filled`, `small` and `round` for `color`, `size` and `shape`, and drop the labels of `color`'s and `size`'s absence. `icon-buttons.ts` keeps `width`'s.
- **`readControls`** takes the entry's defaults. For an attribute with one, it gives one choice for each literal in the type's order, and the default's choice has the value `null`, so the playground's selection, its removal of the attribute and the variants follow from the choices as they do now. For any other attribute, the choices are as they are now.
- **The build's checks** of `RD-195` property 6 go where the implementer chooses: `checkContent` with the attributes' types in `ContentFacts`, or the step that builds the controls. Each message names the component, the attribute and the entry's file, as `checkContent`'s other messages do.
- **The rows** of #802's property 9 change CC5 to CC7 in place and add their cases to CC11.

### Work

One commit after `a5141b300`: the entries, `readControls`, the build's checks and the rows. Then `RD-195`'s status sentence gets _"**Implemented** by #868"_ for #802's part, in a commit of its own (`documentation.md` §6), and the note's _What the unit holds_, _Verification_ and _Open_ are brought up to date.

### Checks

- Each row of #802's property 9 that reads the controls or the variants fails with a `readControls` that ignores the entry's defaults, the absence first as at `83d374cfa`. Each new CC11 row fails with its check removed. The note records the readings.
- The site's rows, its typecheck, and the format and lint of each changed file. No visual row of material-x changes.

### The review owes

- #802 r3 and `repo:RD-195`, at the reviewed commit.
- A reading of the four entries and of `readControls` and the build's checks, for `RD-195` properties 1 to 4 and 6.
- The mutations of these _Checks_, run again, and `verify` passing on the head in the three engines.

## Ruling on the recheck

**Amended 2026-12-19 by the architect,** on finding `recheck-2` of #868's [recheck](../reviews/group-own-value-1/recheck-claude.md) at `ae211a55d`, relayed by the coordinator. Read on `main` at `65106b900`. [`repo:RD-195`](../decisions/RD-195.md) property 3 is amended to keep [`repo:RD-191`](../decisions/RD-191.md) property 1: an attribute whose absence the entry doesn't offer has only its literals. This section holds the readings and the properties of the merge with `main` that `recheck-1` owes, and restates no property and no witness.

**Amended again 2026-12-19 by the architect,** on the implementer's stop at `9a4d061b5`, the merge of `origin/main` at `65106b900`, relayed by the coordinator. _The rows_ said that `main`'s #848 row passes unchanged, and reading 19 named the whole describe of #848, whose second row expects `RD-172`'s absence first, which `RD-195` property 1 rules out. That row is rewritten, as _The rows_ now says. #848's body stays true, because the Buttons page still offers the absence of `size`, so the closed finding has no amendment. Before, _The rows_ said: _"**The rows** of both sides pass unchanged: the branch's CC5 to CC7 and CC11, and `main`'s CC11 row of the extended FAB and its #848 row."_ _Checks_ said _"fails the #848 row"_ where it now names the first row, and had no check of the second.

### Readings

19. **`main` has `RD-191` property 1 since `ac951dbd1` (#861).** `ContentEntry` has `alwaysPresent`, and `extended-fab.ts` names `extended` in it. `readControls` takes the entry's `omitted`, `absences` and `alwaysPresent` as one object, and gives an attribute in `alwaysPresent` no choice for its absence. `checkContent` checks that each attribute in `alwaysPresent` is declared, and that the playground's markup gives the subject that attribute, with `cutAtSubject` from `markup.ts`. The rows are CC11's refusal of the extended FAB's entry without `extended` in its markup, and _#848: the extended FAB offers only its open and closed forms_ in `components.node.test.ts`.
20. **The branch's `readControls` and `checkContent` change the same lines,** for `defaults` and the three refusals of `RD-195` property 6, with `ContentFacts.attributes` holding `DeclaredAttribute`s in place of names. `git merge-tree` of `ae211a55d` with `65106b900` conflicts in `content.ts`, `declarations.ts` and `RD-172.md` (the recheck's [checks](../reviews/group-own-value-1/checks/recheck-checks.txt) §1).
21. **No attribute is in both `defaults` and `alwaysPresent` today.** `extended` has no default's keyword, and #872 lists it. The button family's entries name no `alwaysPresent`.
22. **`main`'s #848 describe has two rows** since `ac951dbd1`. The first reads the extended FAB's control and its _Variants_ row, for `RD-191` property 1. The second, _"should still offer the absence of Buttons' size"_, is the row of #848's sentence _"The page of another component, such as Buttons, still offers the absence of `size`."_: it fails a `readControls` that gives every attribute `alwaysPresent`'s choices. It reads the labels of the Buttons page's `size` control as _Small, Xsmall, Medium, Large, Xlarge_, `RD-172`'s absence first with `buttons.ts`'s label, and no value. On the merge at `9a4d061b5` it fails, and the branch's CC5 reads _Xsmall, Small, Medium, Large, Xlarge_ (the implementer's report, relayed by the coordinator).

### The merge's properties

- **`ContentEntry`** has both `defaults` and `alwaysPresent`, documented as `RD-195` and `RD-191` give them.
- **`readControls`** reads the entry's `omitted`, `absences`, `defaults` and `alwaysPresent`. An attribute in `alwaysPresent` has one choice for each literal of its type, in the type's order, and none whose value is `null`. An attribute with a default's keyword has its literals, the keyword's choice with the value `null`. Any other attribute has the absence first, as on the branch. The case of `RD-195` property 3's last sentence, an attribute in both `defaults` and `alwaysPresent`, is the unit's that makes one, and this merge writes nothing for it.
- **`checkContent`** keeps every check of both sides: the declared attributes, read by name, include those of `omitted`, `absences`, `defaults` and `alwaysPresent`; `RD-191`'s check of the markup; and `RD-195` property 6's three refusals. Its documentation lists both sides' failures.
- **`RD-172.md`** keeps both status paragraphs, `main`'s of 2026-12-17 first and the branch's of 2026-12-19 after it, and the branch's markers on properties 7 and 8.
- **The rows** of both sides pass unchanged, but for one: the branch's CC5 to CC7 and CC11, `main`'s CC11 row of the extended FAB, and the first row of `main`'s #848 describe, which reads the extended FAB's _Open_ and _Closed_.
- **The second row of `main`'s #848 describe** stays in that describe, and keeps its purpose: an attribute whose absence the entry offers still has a choice that writes no attribute. Under `RD-195` properties 1 and 2, it reads each choice of the Buttons page's `size` control with its label and its value: _Xsmall, Small, Medium, Large, Xlarge_, in this order, where _Small_ alone has no value and each other choice has its keyword. Its title says that the absence of Buttons' size is still offered, as its default's keyword.
- **`RD-195`'s amendment** gets _"**Implemented** by #868"_ for property 3's second item, in a commit after the merge (`documentation.md` §6).

### Checks

- Each of the plan's four mutations of _The site's controls_ fails its rows again on the merged tree.
- A `readControls` that ignores `alwaysPresent` fails the first row of #848's describe, and a `checkContent` without `RD-191`'s check of the markup fails that CC11 row. A `readControls` that gives every attribute `alwaysPresent`'s choices fails the second row of #848's describe. The note records the three readings.
- The site's rows, its typecheck, and the format and lint of each changed file.

### The review owes

- #802 r3 and `repo:RD-195` as amended, with `repo:RD-191`, at the reviewed commit.
- A reading of the merged `readControls` and `checkContent` for `RD-195` properties 1 to 4 and 6, property 3's second item included.
- The mutations of these _Checks_, run again, and `verify` passing on the head in the three engines.

## Revisions

- **2026-12-19** — written.
- **2026-12-19** — amended for #802 r2 and `repo:RD-194`: _The default keywords_, and a note in the introduction, in _Rejected_ and in _Not in scope_.
- **2026-12-19** — amended for #802 r3 and `repo:RD-195`: _The site's controls_, and a note in the introduction.
- **2026-12-19** — amended for `repo:RD-195`'s amendment, on `recheck-2` of #868's recheck: _Ruling on the recheck_.
- **2026-12-19** — amended on the implementer's stop at `9a4d061b5`: _Ruling on the recheck_'s reading 22, _The rows_ and _Checks_.

# The owner's review of material-x of 2026-12-21: the plan

**By the architect, 2026-12-21, on `material-x/owner-review-1`, from `main` at `2174350cd`.** It plans #900: the seven findings of the owner's review, which he confirmed that day with Mx Architect Explainer. The review read `main` at `86a197412`, whose `core` and `material-x` source is `2174350cd`'s. The review's notes aren't tracked, so this plan and the decisions copy what the units need from them.

## The decisions

| Finding | Decision | What it decides |
| --- | --- | --- |
| 1 | [`repo:RD-203`](../decisions/RD-203.md) | The state `focus-visible` on every component that takes focus through a control of its shadow tree, set by one hook. The registry of native elements goes |
| 5, and 1's squeeze | [`repo:RD-204`](../decisions/RD-204.md) | `ChildContext` links every parent and child. A component calls `internals` only on its own host |
| 2 and 4 | [`repo:RD-205`](../decisions/RD-205.md) | A constructor finds elements and connects hooks |
| 3 | [`repo:RD-206`](../decisions/RD-206.md) | When a new local variable is allowed, and its comment |
| 6 | [`repo:RD-207`](../decisions/RD-207.md) | `observedAttributes` for the host's own attributes. A `MutationObserver` outside a shadow tree is an exception |
| 7 | [`repo:RD-208`](../decisions/RD-208.md) | `<!--#include "path"-->` in templates |
| 2, 3, 5 and 6 | [`repo:RD-209`](../decisions/RD-209.md) | One oxlint plugin for the repository's own rules |

The rules' text for `CONTRIBUTING.md` is in [`contributing-text.md`](contributing-text.md).

## The units

Each unit is one branch and one pull request. All of them come after the site's #884 and #896, as the owner answered, and after #897, whose toolbars change the same button files.

| Unit | Branch | What it does | After |
| --- | --- | --- | --- |
| 1 | `material-x/owner-review-1` | RD-203, except the button group's use of the registry. It repairs #902 | #884, #896, #897 |
| 2 | `repo/template-include-1` | RD-208. It repairs #931 | 1 |
| 3 | `repo/oxlint-plugin-1` | RD-209 properties 1, 3, 4 and 6, with every rule of property 2 written, tested and off | 1 |
| 4 | `material-x/child-context-1` | RD-204. Turns on the rule on the first argument | 1, 2, 3 |
| 5 | `contributing/owner-review-rules-1` | [`contributing-text.md`](contributing-text.md), a documentation unit that the owner merges | 2, 4 |
| 6 | `material-x/select-hooks-1` | RD-205 and RD-206 for the select, RD-207 properties 1 to 3 for the select and the dialog, and the shared hooks | 4 |
| 7 | `material-x/component-hooks-1` | RD-205 and RD-206 for every other component. Turns on the rules on `use(this, …)` and on aliases | 6 |
| 8 | `core/roving-children-1` | RD-207 properties 4 to 6. Its design comes first. Turns on the rule on observers | 4, 7 |

- **Unit 1 continues on this branch,** so the decisions, this plan and the readings reach `main` with the repair that a user sees. The others branch from `main` after it.
- **Units 2 and 3 can run in parallel.** They share no source file.
- **Unit 2 is early** because it changes one import and one decorator line in 27 classes, which units 4 to 7 also edit.
- **Unit 5 comes after unit 4 and not at the end.** Its text names `ChildContext` and the include, so it is true only after units 2 and 4. The rules on hooks and names then govern units 6 and 7 as they are written.
- **Units 1 to 7 come before the production of bottom sheets (#682) and the FAB menu (#883).** Neither waits for unit 8, as the owner answered [Q1](#the-owners-question).

## Unit 1: the visible focus

**What changes.** `useFocusVisible` and its call in `useCore`. `ButtonCore` and `mx-input-chip` lose their listeners. `mx-split-button` takes `FocusForwarding`, doesn't delegate focus, and calls the hook itself. The tooltip reads the selector of RD-203 property 5. The FAB, the navigation item and the search bar stop registering. The button family's registration stays for the button group until unit 4. Each component with the state gets its `@cssstate` line.

**The tooltips' documentation** names the limit that goes, in four places: `tooltip.ts:43`, `rich-tooltip.ts:69`, `tooltip.mdx:109` and `rich-tooltip.mdx:110`. Each then says that every focusable element of the package shows the tooltip on focus, and keeps the limit for a page's own element of `display: contents`.

**The tooltip's finding, #902,** holds what a user sees today and its witness.

**Rows owed besides it:**

- The state equals the deepest focused element's real `:focus-visible` after Tab, after a click, after a key that follows the click, after the focus leaves, and after `disabled` is set on the focused component. The components are every one that takes focus through a control of its shadow tree, `mx-search-view` included, which the probe left out. The row compares with the real value and states none itself, because the engines differ after the key, and a click on a text field gives a visible focus in each.
- `mx-split-button`: `focus()` focuses the leading button, and Tab, Shift+Tab and a click act as in the [readings](checks/split-button.txt).
- `mx-split-button`, a click beside its two buttons and one in the gap between them: nothing has focus after it, and a `click` listener on the split button hears each of the two. The existing row _"should focus nothing on a click between the parts or beside them"_ reads the first half.
- `mx-split-button` with `pointer-events: none` on it, and with `pointer-events: none` on an ancestor: a real press on each of its two buttons fires no `pointerdown`, no `click` and no `secondaryaction` on it, and focuses nothing. At `2e1ad1c53` the row fails in each engine.
- `mx-input-chip` under `removeonly`, and the connected group's member that has focus: the existing rows pass.

**To read in the unit:** `card/styles/outlined/main.styles.css` draws the outline under `:not(:focus-visible)`, and its comment says that a focused card declares no outline. An interactive card's host never matches `:focus-visible`, so the condition is always true there. The implementer reads how a focused outlined card draws, and proposes a finding if the outline covers the focus indicator.

## Unit 2: the includes

**What changes.** The three parts are the ripple, the notched outline and the live region, in 26 templates and 27 classes. The Explainer's prototype is [`prototypes/html-include/`](prototypes/html-include/html.ts.txt). It has every property of RD-208 except property 4's last error, a comment that isn't a well-formed include, and it doesn't touch the tests.

**Rows owed:** in `vite-custom-element-assets`, an include, a nested one, a file that two templates include, each error of property 4 with the names that it gives, and a rebuild after an included file changes, on the dev server and in watch mode. The tests of the parts go. The rows of `macros/tests/builds.node.test.ts` change as [the next section](#unit-2-an-error-about-a-trait-in-another-module) says.

**Documentation:** `.agents/docs/trait-flattener-plugin.md` describes the parts under _What the plugin does_, and loses them, with a row in its change record.

**Measurement:** the built package compared with the parent commit's (property 6). The implementer's trial meets it, as the architect read on 2026-12-22 ([reading](checks/unit-2-built-package.txt), [probe](probes/compare-builds.mjs.txt)). Of 660 built files, no entry's `.js` or `.d.ts` differs. 26 templates differ in the first line's comment alone, and 29 source maps in `sourcesContent` and `mappings` alone. The unit repeats the comparison on its final commit.

### Unit 2: an error about a trait in another module

**Ruled 2026-12-22 by the architect.** This plan said that the fixture of a row in `builds.node.test.ts` "takes an include or another decorator". That was wrong: the row reads the place of a flattener error in another module than the one that is built, which neither gives. The implementer found that only a part's error has such a place, and asked whether the mapping goes with the parts or trait errors start to use it.

**The mapping stays, and an error about a trait of another module uses it.** This repairs a defect, #931, and adds no behaviour that isn't already required: `RD-157` property 9 puts every flattener diagnostic at its place in the file as written. An error about a trait isn't without a place today. It has the trait's offset with the component's id, so Vite's dev server shows `consumer.ts:5:25` for a member at `refused.ts:6:3`.

- **The readings** are in [`checks/trait-place.txt`](checks/trait-place.txt), with the probes for [the builds](probes/trait-place.mjs.txt) and [the dev server](probes/trait-place-dev.mjs.txt). Their third part has a trial edit that gives the error the trait's module. Every message then names the member's place as written, through a macro's expansion and the lowering of `@attribute`, and the plugin's 314 rows pass.
- **#931 is repaired in this unit,** in the same pull request, so the mapping is never in the source without a user or a witness.
- **What stays:** `FlattenerError.id`, `place()`, `originalPlace()` and the stored expansions. Which function gives the error its module is the implementer's choice. The trial's edit isn't the required form.
- **What goes:** every error of the parts, `mayReadDescriptors`, the descriptors' index, and the comments that name a part as the example.

**Rows owed:**

- **The place in the file as written.** The row _"should be at the place in the file as written"_ keeps its title and takes a trait in place of the part, as #931's witness says, with Vite and with tsdown.
- **The dev server,** #931's property 1.
- **The lowering alone,** in `packages/vite-traits-plugin/tests/`. #592's three rows go with `parts.node.test.ts`, and a trait takes their place: a refused member after a line with `@attribute` accessors, and one on the same line as an accessor. The mutations m1 and m2 of [#592's report](../part-error-place-1/part-error-place-report.md) each fail a row, and so does leaving out the expansion's mapping.
- **A module that is read only for what it declares.** The rows of `shape-reader.ts` go, in the builds and on the dev server, because only the parts' check read that module. The rows of `alias-consumer.ts` stay as they are, and are the witness of `RD-157` property 9's first item.

## Unit 3: the lint plugin

**What changes.** The package, its rules and their tests, the root `.oxlintrc.json`, and the two ESLint entries that move. The trial is [`probes/lint-plugin.ts.txt`](probes/lint-plugin.ts.txt).

**To check in the unit, not tried:**

- `eslint-plugin-oxlint` reads `.oxlintrc.json` in `eslint.config.ts`. It has to accept rules of a plugin that it doesn't know.
- `just oxlint-migrate` writes `.oxlintrc.migrated.json`, which the hand-written file extends. The plugin's entry has to be in the hand-written file.
- An override limits a rule of a JS plugin to files, and `just lint` run in a package loads the plugin by the same path.
- An editor's oxlint loads a TypeScript plugin.

**Witness of the move:** each of the two rules reports the same places before and after, on a scratch file with every method of RD-136 property 11 and with RD-150's cases.

**Ruling on the [feature proof](../reviews/owner-review-2026-12-21/feature-proof-unit-3-claude.md), 2026-12-22.** The repository doesn't refuse `for…in` ([`repo:RD-216`](../decisions/RD-216.md)), so the unit adds no rule and no row for it. `reviewer-1`'s comment in `eslint.config.ts` says that `for…in` is allowed, naming `repo:RD-216`, and that oxlint's `no-labels` and `no-with` refuse labels and `with`.

## Unit 4: `ChildContext`

**The input.** The Explainer's prototype, [`prototypes/child-context/`](prototypes/child-context/child-context.patch.txt), moves every link of `main` at `86a197412`: `useChildContext.ts`, `useChildren.ts` and a patch of the components. It is provisional, isn't linted, and holds a first version of the select's hooks, which are unit 6's. The implementer takes the two central files as the starting design and writes the rest against `main`.

**What the prototype doesn't have:**

- **The squeeze** (RD-204 property 8). The group gives two values, one for each neighbour. The member moves its springs with its own parameters, and stops them at 0 at once when the value is withdrawn, as the group does today for a member that left. Then `nativeElements.ts` and `ButtonCore`'s registration go.
- **The toolbars** of #897. They hold the buttons for the tab stop alone. On that branch a connected group tells its members by `isCheckable`, which is whether the button takes the group's `value`, so the link's declared values can answer it.
- **The 3 parameters in core** named `element`, in `useConnected`, `useFormDisabled` and `useFormReset`, which become `host` for the lint rule.

**The places at `2174350cd`,** 18 calls in 6 files:

| Where | What the parent writes on the child |
| --- | --- |
| `select/select.ts:243-287` | `active`, `selected`, `ariaSelected` |
| `tabs/tabs.ts:81, 99` | `tab-selected` on a panel |
| `tabs/TabsCore.ts:109-139` | `tabs-secondary`, `tabs-scrollable` |
| `navigation/NavigationCore.ts:51-64` | `layout-horizontal` |
| `list/useSortable.ts:315-387` | the drag state |
| `button-group/connected-button-group.ts:138-142` | `group-first`, `group-last` |

**The design's two traps:**

- **The withdrawal calls each function with `undefined`.** Today a member that leaves a group forgets the group's `value` without a call of its function. The existing rows on a switch button that leaves a group say what a page sees, and they pass unchanged.
- **The drag state** (RD-204 property 9). In `sortable-list.browser.test.ts`, _the item leaves and returns at the proposed slot_ takes the state's end as the drag's end. Its wait also has to accept an item that isn't connected ([patch](prototypes/child-context/tests.patch.txt)).

**Rows owed:** the `parent-child*` tests for every link, the toolbars' included; a child held by a second parent, of the same kind and of the other kind, has only that parent's values; an item that leaves a sortable list during a drag has no drag state and has it again after it returns; a neighbour's press squeezes a member in Firefox at each frame, by #728's rows; `parent-child.node.test.ts` names the tokens. No appearance changes, so no baseline changes.

**Measurement:** `just size` for every row, against the prototype's figures in RD-204. The owner accepted growth for the protocol. A `complete` that grows is reported and isn't a stop.

## Unit 5: the rules

It applies [`contributing-text.md`](contributing-text.md) to `CONTRIBUTING.md` as `main` has it, with its Change record rows. It also changes the one sentence of `.agents/docs/attribute-vs-state-styling.md` that let a parent write a child's states.

## Unit 6: the select, the dialog and the shared hooks

**The select** (RD-205). The Explainer's prototype is [`prototypes/select-hooks/`](prototypes/select-hooks/select.ts.txt), and unit 4's prototype holds a later form of it, without the writes into the options:

| Hook | Takes in | Returns |
| --- | --- | --- |
| `useSelection` | the options, the selected one, `value`, the field's text, `populated`, the form value and its restore | `getOptions`, `getEnabled`, `getSelected` |
| `useListbox` | `wasOpen`, `beforetoggle`, the press, `focusout`, closing when disabled, and the events of a choice | `isOpen`, `open`, `choose` |
| `useSelectKeyboard` | the typeahead, `PAGE`, `MOVES` and `keydown`, as one function for the closed menu and one for the open | nothing |
| `useSlottedReferences` | the name and the description from the slots | nothing |

The listbox depends on the selection, and the keyboard on both. `ActiveDescendant` stays in the constructor, because the first three share it. Two things go on the way: the clean-up after options that left, which the withdrawal does, and `sync`'s call of `update`, because a change of a slot or of the host's `aria-*` changes no option. The two key functions use only the event's fields and take them destructured, and `preventDefault()` is in the listener alone.

**The shared hooks:**

- `useFormStateRestore` in core, for `select.ts:389`, `SwitchCore.ts:93`, `CheckableCore.ts:152`, and in unit 7 the slider and the text fields.
- One hook for a host's default attribute, such as `useDefaultAttributes(host, { tabindex: '0' })`, for `select.ts:363`, `menu.ts:199`, `menu-item.ts:79` and `CheckableCore.ts:194`.
- One `isCharacter` in `menu/utils.ts`, for `menu.ts:48` and `select.ts:116`.

**The host's own attributes** (RD-207 properties 1 to 3), in `select.ts:369` and `dialog.ts:161`. The dialog sets its default `aria-labelledby` once in the constructor, and its `useConnected` goes. `useAttributes` isn't called for a name that the class doesn't list, and nothing says so. The dialog's rows catch that and the select's don't, because each renders the attribute from the start.

**The manifest.** The analyzer reads a class's own `observedAttributes`. A plugin beside `TYPE_ONLY_EXPORTS` in `cem.config.ts` removes the `aria-*` names in the `moduleLinkPhase`. The Explainer's trial of it kept the `@attr` names. Unit 8 adds `hidden`.

**Rows owed:** `aria-label`, `aria-labelledby` and `aria-describedby` set and then removed on a rendered select, each read on the element that takes the name; the same change while the select is disconnected, read before it connects again; no `aria-*` attribute in `custom-elements.json`; core's browser test of `useFormStateRestore`. The `traits-baseline` snapshot changes by the added names alone.

**A test title** (added 2026-12-22): in `packages/material-x/tests/parent-child.node.test.ts`, `describe('no context links a parent and its children')` becomes `describe('no child looks its parent up through a context')`. Every link is a `ChildContext` now, and the row excludes only core's former `useContext` and its emitter. The row itself doesn't change.

## Unit 7: the other components

| Where at `2174350cd` | The hook |
| --- | --- |
| `search/search-view.ts:149-223` | the docked place: the reads, `resizing` and the `use` call. Returns `place` |
| `checkbox/checkbox.ts:147-217` | the mark and its reveal, with its six variables and functions. Returns `showMark` |
| `progress-indicator/circular-progress-indicator.ts:102-158` | the arc's shape, with `wave` and `connected`. Returns `update` |
| `slider/slider.ts`, the press | the whole press, with its four variables, its listeners and its end on a disconnection |
| `slider/slider.ts:302`, `text-field/TextFieldCore.ts:266` | one shared hook over `useFormStateRestore`: the prefix with the element's name, the guard of an edit, and the comment |
| `list/ListItemCore.ts:102`, `core/utils/useConnectionAnnouncement.ts:21` | `useConnected` |
| the constructors of the slider, the search view, the input chip, the menu and the connected button group | each behaviour that RD-205 property 1 names |
| `button/useGroupMember.ts`, `list/useSortable.ts`, `tooltip/useTooltipBehavior.ts` | moved to `hooks/` |
| `text-field/TextFieldCore.ts:146`, `useTextFieldARIA` (added 2026-12-22) | moved to `text-field/hooks/`, because it isn't one of a shared core's two functions |
| the constructors of the chip set, the navigation rail and the two link buttons (added 2026-12-23) | each behaviour that RD-205 property 1 names, as the implementer found |
| `dialog/dialog.ts`, the listeners of `cancel` and `close` (added 2026-12-23) | the dialog's events at the host, [below](#unit-7-after-the-feature-proof) |

**What stays where it is** (RD-205 property 4, amended 2026-12-22): the two functions of each shared core, such as `ButtonCore.ts`'s, each trait's hook in the trait's module, and the hooks in the folders of `src/core/`, such as the ripple's.

**The names** (RD-206), in every file of `core` and `material-x`. The [readings](checks/lint.txt) list the shapes that the rule reports: `dialog.ts`, `search-view.ts`, `slider.ts`, `TextFieldCore.ts` and `snackbar.ts`, whose change the owner made himself in the main checkout ([patch](prototypes/snackbar/snackbar.patch.txt)). It isn't there any more, and the unit makes it again, with `close()`'s `popover` and the `from` of the `focusin` listener. `returnTo` in `snackbar.ts`, `held` in `Holder.ts` and `previous` in `ActiveDescendant.ts` stay, each with its reason, because the field is written after the read. The event fields:

- in the parameter: `chip/chip-set.ts:62`, `core/animations/ripple/ripple.ts:105`;
- read in place: `menu/menu.ts:216`, `chip/input-chip.ts:182`, and core's `useRovingTabindex.ts:448`. This list also named `core/animations/press/press.ts:137` until 2026-12-23, which was wrong ([below](#unit-7-after-the-feature-proof));
- no second name for `event.target` (added 2026-12-22, read at `55f1570bb`): `chip` in `chip/chip-set.ts:95` and `child` in `core/utils/useChildren.ts:143`. No lint rule reports these two.

**A lint message** (added 2026-12-22): `ydin/no-alias`'s message for a parameter offers reading in place only when the function also uses the parameter whole. RD-206 property 4 allows it for any parameter that isn't an event, and the unit changes the message to say so.

**The same rule's message for a private field** (added 2026-12-23) names one kept variable, the one that keeps its earlier state. RD-206 property 1 now also allows a read taken out of a hot loop, whose suppression names the loop. The unit changes the messages for a private field and for a parameter to say so.

`accessibility.md` names `src/list/useSortable.ts`, whose path changes with the move.

The implementer also reads the 24 variables that no rule reports, which the same file lists, and gives the kept ones their comments.

**Rows owed:** the ones [below](#unit-7-after-the-feature-proof). Until 2026-12-23 this said _"none new"_, because the behaviour doesn't change. Every existing row passes in the three engines. **Measurement:** `just size`, reported.

If the diff is too large for one review, the unit splits in two: the hooks, and then the names. The rule on aliases then goes on with the second.

### Unit 7: after the feature proof

Decided 2026-12-23 by the architect, on the coordinator's task, on [`reviewer-3`](../reviews/owner-review-2026-12-21/feature-proof-unit-7-claude.md) and the review's two points for the architect, read at `b8d246696`. My own readings are in [`checks/unit-7-rulings.txt`](checks/unit-7-rulings.txt).

**The rows go with this unit.** The unit wrote each of these behaviours again in a new place, so its rows are what holds them, as with the five rows of the select from unit 6's review. The probes for them exist, and a later unit would have to read the same code again.

| The row | Its contract | It fails when |
| --- | --- | --- |
| In a chip set, the first ArrowLeft after an ArrowRight enters an input chip at its remove button, and the first ArrowRight after an ArrowLeft enters it at its primary button | [`repo:RD-154`](../decisions/RD-154.md) property 8 | `useBackwardKey` is called after `useRovingTabindex` (`x1`) |
| An input chip whose own `remove` listener removes it gives its focus to the chip that takes its place | RD-154 property 10 | `useRemovedFocus` hears `remove` in the bubble phase (`m6`) |
| Tab enters a chip set at the remove button of a remove-only chip that is its tab stop | RD-154 property 15 | `removeonly` doesn't move the chip's own tab stop (`m8`) |
| `focus()` on a disabled link button in a toolbar focuses nothing | [`repo:RD-124`](../decisions/RD-124.md) property 1 | the disabled anchor gets the toolbar's `tabindex` (`m11`) |
| A connected group, and `mx-tabs`, still have one tab stop after a child joins by the removal of its `slot` attribute | [`repo:RD-144`](../decisions/RD-144.md) property 1 | the parent doesn't choose its tab stop again after a read (`m12`, and the same in `TabsCore.ts`) |
| A page that cancels ArrowDown in the search view's field keeps focus in the field | [`repo:RD-113`](../decisions/RD-113.md) property 9 | `useResultsKeyboard` doesn't read `defaultPrevented` (`m17`) |

- **The chip set needs no row for `x3`.** _should have the values of the parent it is assigned to in the chip set and its chips_, in `parent-child-sequences.browser.test.ts`, fails with it, and so do the toolbars' rows with the same mutation. The review ran `x3` against `chip-set.browser.test.ts` alone.
- **The tabs are in the fifth row** because no row fails there either, and unit 8 changes how both parents hear of their children.
- **The fourth row reads the host's `focus()`,** which a page calls, and not the anchor's.
- **The order.** The six rows are committed before `main` is merged into the branch, so they pass on the unit's own code first and again after the merge. The chips' three go in `chip-set.browser.test.ts`, which #974 doesn't change.
- **In that merge,** #974's `usePressParts(this, [remove])` stays before `useChipActions` in `input-chip.ts`. Both hear the host's `click` in the capture phase, and `useChipActions` would otherwise activate the primary button for a press that slid from one button to the other. The implementer checks that one of #974's rows fails with the other order.

**`press.ts` follows RD-206 property 4.** The `pointerdown` listener uses only the event's fields, as they are at the call, so it takes them in the parameter. The plan was wrong to name it under _read in place_. The inner listener has a `pointerId` too, so one of the two gets another name in its parameter, as `key` has in the same file. The `dragstart` listener stays: it reads `defaultPrevented` in a later task, as RD-206's reading of property 4 says. I searched `core` and `material-x` for an arrow function whose parameter `event` is used for its fields alone, and these two are the only ones left.

**The dialog's `cancel` and `close` are one behaviour, and it is a hook.** They fire the dialog's own events at the host, with two listeners, which is RD-205 property 1's condition.

- It is in `dialog/hooks/`, because one component uses it. It takes the host and the native dialog, and returns nothing.
- The `scroll` listener stays in the constructor: it is one listener without state.
- `mx-search-view` keeps its one `close` listener, for the same reason. It fires no `cancel`.
- It is done here and not with #682, whose sheet fires the same two events. If the sheet uses the hook, #682 moves it to `core/utils/`, by RD-205 property 4.
- It owes no new row when each of its two listeners, removed, fails an existing row of the dialog. Otherwise the unit adds the row.

**The other constructors with two or more listeners keep them:** the menu's `click` and `toggle`, the snackbar's `focusin` and `keydown`, and the text fields' `input` and `change`. In each, the listeners are separate behaviours of one listener, and the state that one writes is a private field, because a method or an accessor of the class uses it too. This is by reading.

## Unit 8: the observers of the light DOM

**Its design is a task of the architect's,** given after unit 4 merges, on RD-207 property 6's terms. It decides how `useRovingTabindex` takes items from a parent and hears of their changes. It reads the toolbars as they are then. The FAB menu doesn't use `useRovingTabindex`, so unit 8 moves nothing in it.

**What moves** (RD-207 property 4): `connected-button-group.ts:160` (`hidden`), `useSortable.ts:133` (`disabled`), and `useRovingTabindex.ts:347` for the tabs, the chip set, the connected group and the toolbars. The item of a sortable list already follows its own `disabled`, and a plain list's items carry no sortable code (RD-126 property 8), so the item reports the change and the list acts on it.

**The design is [`repo:RD-230`](../decisions/RD-230.md), and the unit's [plan](unit-8-plan.md) governs it** (added 2026-12-23). They replace what this section says otherwise.

**What stays with its reason:** `badge.ts:79`, `option.ts:88`, `useARIA.ts:104`, `useARIAReferences.ts:59`, `AttributeClaimer.ts:33`, `useRovingTabindex.ts` for nested items, `useTooltipBehavior.ts`'s observer of the anchor, which #991 added (RD-207's amendment of 2026-12-23), and `useMutationObserver.ts:21`, which is the hook itself.

## What a user of the package sees

In this order:

1. **Unit 1:** a tooltip opens by keyboard around the cards, the chips, the interactive list items, the slider, the tabs, the text fields and the split button. A page can style `:state(focus-visible)` on every component that takes focus through a control of its shadow tree. `focus()` on a split button focuses its leading button.
2. **Unit 2:** `@ydinjs/core/parts.js` goes. Core is unreleased.
3. **Unit 4:** an item that leaves a sortable list during a drag no longer looks dragged outside it. A button that is already pressed when it joins a standard button group narrows its neighbours until its release. Two cases are known: the group is defined while a button in it is held, and a change of a held button's `slot` attribute takes it out of the group and back.
4. **Unit 6:** `@ydinjs/core` has `useFormStateRestore`. The name and the description of a select and a dialog are also right while it is out of the document.

The rest has no effect on a page.

**What unit 4 changed in this text.** The architect added the pressed button that joins on 2026-12-22, after the [recheck](../reviews/owner-review-2026-12-21/feature-proof-unit-4-recheck-claude.md#the-second-case-of-a-pressed-button-that-joins) of the unit at `b34a2d2de`. The behaviour stands. [`repo:RD-204`](../decisions/RD-204.md) property 8 has the group tell each member whether its neighbours _are_ pressed, and not whether a press started in the group. A pressed button in a standard group widens on each side that has a neighbour, however it joined. While its neighbours stayed at rest, the whole group grew by that width, as the stylesheets say; it wasn't measured. Now they give up the space, as in any other press. To keep the old result, the group would have to ignore a press that it can read, for no gain to a page.

## Open work that this touches

- **#897, the toolbars:** merges first. Unit 4 moves their link.
- **#682, bottom sheets, and #883, the FAB menu:** they wait for units 1 to 7, and their components follow the new rules. #682's [plan](https://github.com/ausginer/material-x/blob/material-x/bottom-sheets-1/.plan/bottom-sheets-1/bottom-sheets-plan.md) says what that changes in its code. #883's plan says it in [FM-D4](https://github.com/ausginer/material-x/blob/170ecc058/.plan/fab-menu-1/fab-menu-plan.md#fm-d4--what-the-owners-review-changes-in-the-prototypes-code). The FAB menu has one form, and its item is always a button ([`repo:RD-196`](https://github.com/ausginer/material-x/blob/170ecc058/.plan/decisions/RD-196.md) properties 1 and 9). The FAB menu gives its items no value, so the two need no `ChildContext`.
- **#418, the select on a native input:** takes the select after unit 6.
- **Issues whose text changes:** #257, the slider's press, is done by unit 7. #581, the documentation of the parts, has no subject after unit 2, and core's release then waits for nothing of #584. #567 lists `@withParts` in the macros' iteration 4, and it goes from there.
- **The packages other than `core`, `material-x` and `@ydinjs/drag`:** the variables from before the rule stay ([`repo:RD-206`](../decisions/RD-206.md) property 6). The owner answered that decision's Q1 on 2026-12-22: a read taken out of a hot loop is a third case. `@ydinjs/drag` then gets [a unit of its own](../decisions/RD-206.md#what-the-unit-in-ydinjsdrag-changes), and no unit here waits on it. _(Amended 2026-12-23. This item said that drag's variables stay too, and that the question was the owner's.)_

## The owner's question

**Q1: does the production of #682 and #883 wait for unit 8 too?** The owner answered that this implementation comes before both, so that new components are written by the new rules. Unit 8 changes no rule: it is the last place where the old code doesn't meet one, and its design isn't written yet.

- **(a) Both wait for unit 8.** **Cost:** they wait for one more design, implementation and review.
- **(b) Both wait for units 1 to 7. Recommended.** The rules, the protocol and the lint are then there, and a new component that observes another one is found in its review, because the rule on observers isn't on yet. **Cost:** if one of them uses `useRovingTabindex`, unit 8 also moves that use.

**Answered 2026-12-21: (b),** the owner's, relayed by the coordinator. The production of #682 and #883 waits for units 1 to 7, and not for unit 8.

**What the answer changed in this text.** The list under the units ended _"Unit 8 is Q1."_, and this section ended _"Until the answer, (a) applies, because it is what the owner said."_ The item on #682 and #883 in [Open work that this touches](#open-work-that-this-touches) said _"their plans name none of the things that change, and their components follow the new rules."_ That was wrong for both: #682's prototype code and #883's FM-D3 change.

**What #883's amendment of 2026-12-21 changed in this text.** On the owner's evaluation of its prototype, the FAB menu lost its second form, in which it wrote each item's role and drawing. The item on #883 said that its plan didn't yet name what the new rules change, and that its link to the items is a `ChildContext`. [Unit 8](#unit-8-the-observers-of-the-light-dom) had its design read the FAB menu too.

## Readings and prototypes

- [`checks/focus.txt`](checks/focus.txt), by [the focus probe](probes/focus.browser.test.ts.txt): 29 anchors in three engines.
- [`checks/split-button.txt`](checks/split-button.txt), by [its probe](probes/split-button.browser.test.ts.txt).
- [`checks/split-button-press.txt`](checks/split-button-press.txt), by [its probe](probes/split-button-press.browser.test.ts.txt): the split button's presses in four forms, for the [ruling](unit-1-ruling.md) on unit 1's feature proof.
- [`checks/lint.txt`](checks/lint.txt), by [the trial plugin](probes/lint-plugin.ts.txt) and [its configuration](probes/lint-oxlintrc.json.txt).
- [`checks/unit-7-rulings.txt`](checks/unit-7-rulings.txt), by [its probe](probes/unit-7-rulings.browser.test.ts.txt): which rows fail when a parent doesn't choose its tab stop again, for the [rulings](#unit-7-after-the-feature-proof) after unit 7's feature proof.
- [`prototypes/`](prototypes/): the Explainer's three prototypes and the owner's edit of the snackbar, against `86a197412`. They are evidence and a starting point, not code to merge. The architect read them and didn't run them again, so their sizes and test results are the Explainer's.

# Unit 5 of the owner's review, the rules in `CONTRIBUTING.md`: feature proof

**Files read at `711bbc7b8`,** the head of `contributing/owner-review-rules-1` (#970), in slot p. The unit's diff is `55f1570bb..711bbc7b8`, and it changes Markdown alone. Written by the reviewer on 2026-12-22, on the coordinator's task.

**Governing records:** the [text](../../owner-review-2026-12-21/contributing-text.md) as this branch amends it, [`repo:RD-204`](../../decisions/RD-204.md) to [`RD-209`](../../decisions/RD-209.md), and the [plan](../../owner-review-2026-12-21/owner-review-plan.md).

**Verdict: not accepted as it stands.** `CONTRIBUTING.md` has the contract's text word for word, and most rules say what their decision says. Eight findings, all tier C and all in the text, go to the architect. `reviewer-1`, `reviewer-2`, `reviewer-3`, `reviewer-5` and `reviewer-6` need an answer before the merge, because units 6 and 7 are written by these sentences. The other three don't block.

| Finding | Rule | Before the merge |
| --- | --- | --- |
| `reviewer-1`: the observer rule leaves out two exceptions that `RD-207` keeps | Component encapsulation | yes |
| `reviewer-2`: the example of an alias is a getter, which the next sentence allows | Shape | yes |
| `reviewer-3`: read as written, the variable rule forbids a computed value and an arrow function | Shape | yes |
| `reviewer-4`: `@ydinjs/drag` keeps variables that the rule forbids, and no unit covers it | Shape | no |
| `reviewer-5`: the place of a hook contradicts the shared cores and `core/animations/` | Class encapsulation | yes |
| `reviewer-6`: destructuring covers every parameter, and the owner ruled on an event's fields | Shape | yes |
| `reviewer-7`: the rule on `internals` drops the decision's exception | Component encapsulation | no |
| `reviewer-8`: the text doesn't say what `use` and `ChildContext` are or where they are | Class encapsulation, Parent and child | no |

## Findings

### The observer rule leaves out two exceptions: `reviewer-1`, tier C

- **Contract.** `RD-207` property 5 keeps three observers of a component's own host: `useARIA`, for an open set of names, `useARIAReferences`, _"whose second write of a reference leaves the attribute as it was"_, and `AttributeClaimer`, _"which tells the page's writes from its own"_. The record says that the exceptions are the owner's.
- **Current text.** An exception _"is allowed only where nothing on the other side can report"_, and for the host the list has _"an open set of the host's attributes"_ alone. The bullet before it sends every known attribute to `observedAttributes`.
- **Why it is a problem.** `useARIAReferences` observes three known names, with an `attributeFilter`. `AttributeClaimer` is on the host in `CheckableCore.ts`, `menu.ts`, `menu-item.ts` and `select.ts`, for one known name each. The text forbids both, and the plan's unit 8 keeps both.
- **A second place in the same sentence.** _"An element of the page that isn't a component's child"_ stands for the sortable item's handle, which is a light-DOM child of the item. A reader who doesn't know `RD-207` takes the handle as excluded.
- **Required property.** The text allows every observer that `RD-207` keeps, and no other.

### The example of an alias is a getter: `reviewer-2`, tier C

- **Current text.** _"A local variable that holds the same reference as an expression already in scope is an alias, such as `const root = host.shadowRoot!`"_. The next sentence allows a variable whose initializer is a getter. `shadowRoot` is a getter of `Element`.
- **Why it is a problem.** The two sentences give opposite answers for the first example. The bullet on parameters has the same gap: `event.key` is a getter too, so `const key = event.key` with a comment is allowed by one bullet and refused by the other. `navigation-rail.ts` has `const root = this.shadowRoot!` with a comment, which is right by the third bullet and an alias by the first.
- **Required property.** A reader can tell which getters allow a variable, and no example breaks the rule that it illustrates.

### Read as written, the variable rule forbids ordinary variables: `reviewer-3`, tier C

- **Current text.** _"A new local variable is allowed when its initializer is a function call or a getter, or when it keeps the state of something that is written later."_ `RD-206` property 1 has the same two cases.
- **Why it is a problem.** The sentence is about every new variable and not about a second name. It leaves out a computed value, such as `const offset = (slot + LEADING) * STRIDE`, an object that the function makes, and an arrow function. The first bullet of the same section requires arrow functions for internal functions, and _Class encapsulation_ requires a hook to keep its state in local variables. `RD-209`'s lint reports three shapes of alias and none of these.
- **Required property.** The rule limits second names for a value that already has one, or it names the other variables that are allowed.

### `@ydinjs/drag` keeps variables that the rule forbids: `reviewer-4`, tier C

- **Current behavior.** Part I covers every package. On `main`, drag has variables whose initializer is a plain field, kept for one read before a loop or for several uses:
  - `const { x, y } = this.#drag` in `free-drag/drop-targets.ts:118`;
  - `const values = this.#values` in `sortable/rect-index.ts:281`, with no comment;
  - `const operation = this.#operation` in `kernel/session.ts:588`, whose comment is _"One read for four uses"_.
- **Evidence.** Drag's [cleanup report](../../../packages/drag/.plan/alias-cleanup-report.md), which `RD-206` cites as the rule's source, lists reads hoisted out of loops among the variables to keep with a comment. It also kept `placeholderRect` on a size measurement, which the text now says isn't a reason.
- **Why it is a problem.** The text isn't true of drag, and units 6 to 8 change only `core` and `material-x`. Performance is the first priority of Part I, and the rule names no case for a loop.
- **Required property.** The text says whether a read hoisted out of a hot loop stays, and either drag meets the rule or the rule or a unit says what happens to it.

### The place of a hook contradicts the shared cores: `reviewer-5`, tier C

- **Current text.** _"Each hook is a file of its own in the `hooks/` folder beside its component"_, and a hook that components of different folders use _"is in `core/utils/`"_.
- **Against other sentences of `CONTRIBUTING.md`:**
  - _Shadow tree structure_ gives a shared core two hooks, `use<Name>Core` and `use<Name>Behavior`, and _Naming_ puts a shared core in one PascalCase module, such as `ButtonCore.ts`.
  - The new include bullet puts a part's markup beside its hook. The ripple's hook and markup are in `core/animations/ripple/`.
- **Against `main`.** Hooks that several folders use are also in `core/animations/` (`usePress`, `useRipple`), `core/polyfills/` (`useHasSlottedPolyfill`, `useAriaNotifyPolyfill`), `core/elements/` (`useCheckableCore`, `useCheckableBehavior`) and `core/traits/` (`useFocusForwarding`). The plan moves three files, `useGroupMember.ts`, `useSortable.ts` and `useTooltipBehavior.ts`, and none of these.
- **Why it is a problem.** An implementer of unit 7 can't tell whether to split `ButtonCore.ts` or move the ripple. `RD-205` property 4 has the same words, so the decision has the gap too.
- **Required property.** The text says which hooks the folders are for, and agrees with the two sections and with the places that no unit moves.

### Destructuring covers every parameter: `reviewer-6`, tier C

- **Contract.** `RD-206` attributes to the owner _"the rule and the ruling on an event's fields"_. Its property 4 then says _"a parameter's fields"_, and the text and its Change record row say it of every parameter, _"at the owner's direction"_.
- **Against `main`.** These functions use only their parameter's fields and don't destructure it, and unit 7 lists event fields alone: `(node) => node.textContent` in `menu/utils.ts:10`, `(p) => p.x` and `(p) => p.y` in `shape/definitions.ts:262`, `(item) => item.selected` in `tabs/TabsCore.ts:58` and `:113`, and `(option) => option.value === value` in `select/select.ts:268`. The lint doesn't report them.
- **Required property.** The rule covers what the owner ruled on, or the wider rule is his, and the code that it covers has a unit.

### The rule on `internals` drops the exception: `reviewer-7`, tier C

- **Contract.** `RD-204` property 1 ends _"An exception states its reason where it is."_
- **Current text.** _"A component calls `internals` only on its own host"_, with no exception. The rules on `use` and on observers each name theirs.
- **Why it is a problem.** The text is stricter than the decision. No exception exists on `main`, so nothing breaks today.
- **Required property.** The text and the property agree on whether an exception is possible.

### `use` and `ChildContext` have no introduction: `reviewer-8`, tier C

- **Current text.** The replaced bullet called `use` and `internals` `@ydinjs/core`'s. The new text says _"A constructor doesn't call `use`"_ and doesn't say whose function it is. `ChildContext` is named with neither its module nor the two functions that make a link, `useChildContext` for the child and `useChildren` for the parent.
- **Why it is a problem.** The text is resident, and a reader who doesn't know the review can't start a new link from it. `ChildContext` is the type of the token, and the text uses the name for the link too.
- **Required property.** The text says where `use` comes from, and names what a parent and a child call.

## Where the text goes further than the owner's direction

I can read only what the records attribute to him. The Change record says _"at the owner's direction"_ for the whole of each of these sections, so it covers the points below too.

| Text | What the records say |
| --- | --- |
| A parameter is destructured in the parameter, for every parameter | His ruling is on an event's fields (`RD-206`). This is `reviewer-6` |
| A hook that one folder shares stays there, and one that several folders use is in `core/utils/` | The architect's reading of 2026-12-22 (`RD-205`). The files and their folder are the owner's |
| §2.1 doesn't inline a hook, for every hook | `RD-205` property 7, which isn't attributed to him. He decided the rule, the files and the width |
| A lifecycle callback that is all there is takes a hook of `@ydinjs/core` | `RD-205` property 5, not attributed to him |
| One token for each kind of child _"for every kind of parent"_ | `RD-204` property 6, which is _"from the toolbars (#897), which the review didn't see"_ |
| The link's one callback, and a typed method for each question | `RD-204` properties 5 and 7. The record gives him the protocol and not its form |
| _"Any other question to a child about what it doesn't show a page is a method of the child's `ChildContext`"_ | The architect's sentence of 2026-12-22. `RD-204` property 10 only keeps `menuItemLabels`, and doesn't close the list |
| A hook names its host `host` | `RD-209` property 2, because the lint reads names. The text cites `RD-204` |

**In two places the text asks for less than he did.** He asked for a comment on each kept variable, and a call's result has none, which `RD-206` calls the architect's reading. The other is `reviewer-1`: two of his exceptions are missing.

## The rules that hold

- **Parent and child components:** the rest agrees with `RD-204` properties 1 to 7 and 10, and with `useChildContext.ts`, `useChildren.ts` and `Holder.ts` on `main`. `optionContext` and `focusLast()` exist. The first paragraph no longer contradicts the protocol, and keeps the ban on a child that looks up its parent.
- **`menuItemLabels` is the only such accessor.** I read every `WeakMap` and every static block of `core` and `material-x`. The others are the tokens, or are read by an element's own class and hooks.
- **The constructor and `use`:** they agree with `RD-205` properties 1 to 3. Seven calls of `use(this, …)` are left on `main`, and units 6 and 7 hold them. `select/hooks/useListbox.ts` and `tooltip/hooks/useTooltipBehavior.ts` don't exist yet and are theirs too.
- **`observedAttributes`:** it agrees with `RD-207` property 1. The select's and the dialog's observers are unit 6's, and the connected group's and the sortable list's are unit 8's.
- **The include:** it agrees with `RD-208` properties 1 and 2 and with the templates on `main`.
- **`attribute-vs-state-styling.md`:** the new sentence is true, and the rest of the document agrees with it.
- **The other documents and the skills:** I found no sentence in `.agents/docs/`, `.claude/skills/` or `AGENTS.md` that keeps a replaced rule.
- **The records:** the notes in `RD-125`, `RD-204` and `RD-205` agree with each other and with the plan.

## What ran, and what didn't

- **Compared by a script:** each bullet, paragraph and Change record row of the contract is in `CONTRIBUTING.md` word for word. I read the sentences that it changes inside the third and the fourth bullet of _Parent and child components_ by eye.
- **`oxfmt --check`** on the changed files and **`git diff --check`** pass.
- **No test, no mutation and no engine ran:** the unit changes no code. It has no baselines proposal and owes none.
- **`verify` was still running on `711bbc7b8`** when I wrote this. Nothing merges before it passes on the head.
- **Not covered:** the code of units 6 to 8, and whether the decisions themselves are right.

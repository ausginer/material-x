# The rules' text for `CONTRIBUTING.md`

The text of unit 5, a documentation unit with its own branch and pull request, which the owner merges. It states [`repo:RD-204`](../decisions/RD-204.md) to [`repo:RD-208`](../decisions/RD-208.md) for whoever writes a component. Each part below names its place in Part I and gives the new text whole. Read against `CONTRIBUTING.md` at `2174350cd`. The unit checks each part against `main` as it is then, because #897 is open.

## _Shape_: replaces the bullet _Give a value one name_

- **Give a value one name.** A local variable for a value that an expression in scope already names is an alias, such as `const dialog = this.#dialog`, and so is each name in a statement that destructures a parameter. A new variable for such a value is allowed in two cases: its initializer is a function call or a getter, or it keeps the state of something that is written later. For two getters, the shadow root and an event's fields, the rules below apply in place of the first case. A size measurement isn't a reason for an alias. A variable that holds a new value, such as a computed number, an object that the function makes or an arrow function, isn't a second name, and this rule doesn't limit it. Outside `@ydinjs/core` and `@ydinjs/material-x`, the variables from before this rule stay, such as a read that `@ydinjs/drag` takes out of a loop. Record: `repo:RD-206`.
- **Say why a kept variable is kept.** A variable whose initializer is a getter or something that is written later has a comment with the reason. A getter needs it most, because it reads as a plain property.
- **A component uses the shadow root that `useCore` or its core returns,** and doesn't read `shadowRoot` again. An element whose base class's constructor calls `useCore` gets no root back, and reads `this.shadowRoot` where it needs the root, once.
- **Assign a found element straight to its private field,** when it has one, and read the field: `this.#popover = root.querySelector('.host')!`, with no local variable beside it.
- **Destructure an event in the parameter,** `({ key }) => …`, when the function uses only its fields. When the function also uses the event whole, such as for `preventDefault()`, read `event.key` in place.

## _Class encapsulation_: replaces the bullet _A custom element's logic is in its constructor_

- **A custom element's constructor finds its elements and connects hooks.** A behavior that has state of its own, or several listeners, is a hook. The hook takes the behavior whole, with its state in its local variables and its handlers as closures over them. It takes the host and the elements, and returns only what its caller uses. A value that several hooks share stays in the constructor. Record: `repo:RD-205`.
- **A constructor doesn't call `use`,** the function of `@ydinjs/core` that registers lifecycle callbacks. Each lifecycle callback is in a named hook. When the callback is all there is, a hook of `@ydinjs/core` such as `useConnected` or `useFormReset` takes it. An exception states its reason where it is.
- **Each hook that holds a component's behavior is a file of its own** in the `hooks/` folder beside the component, such as `select/hooks/useListbox.ts`. A hook that components of one folder share stays in that folder's `hooks/`, such as `tooltip/hooks/useTooltipBehavior.ts`. One that components of different folders use is in `src/core/`: in the folder of the part that it belongs to, such as `core/animations/ripple/`, and otherwise in `core/utils/`. The two functions of a shared core stay in the core's module, such as `ButtonCore.ts`, and a trait's hook stays in the trait's module. Each hook is a semantic boundary, so §2.1 doesn't inline it, even when it has one call site.
- **A `#private` field, method or accessor exists only for a member outside the constructor that reads it:** a public getter, setter or method, such as `TextFieldCore`'s `value`, or a package-internal accessor in a static block, such as `TextFieldCore`'s `input`. Record: `repo:RD-128`.

## _Component encapsulation_: added at the end of the list

- **A component follows a known attribute of its own host through `observedAttributes` and `useAttributes`,** with a name that no trait gives in its own `observedAttributes`. The next rule names the exceptions.
- **A `MutationObserver` observes a shadow tree only.** A component doesn't observe another component of the package, which reports its own changes to its parent. Another observer is an exception that states its reason where it is, and is allowed only for these, whose changes nothing else reports. Record: `repo:RD-207`.
  - The text of the component's own slot, which can change without a `slotchange`.
  - The host's attributes, where `observedAttributes` isn't enough: an open set of names, as in `useARIA`; a reference whose second write leaves the attribute as it was, as in `useARIAReferences`; and telling the page's writes from the component's own, as in `AttributeClaimer`.
  - An element of the page that no parent–child link covers, such as a sortable item's handle or the results nested in a search view.
- **A component calls `@ydinjs/core`'s `internals` only on its own host,** and a hook only on the host that it was given, which it names `host`. An exception states its reason where it is. A page and another component see a component's states through `:state()`. Record: `repo:RD-204`, `repo:RD-209`.

## _Parent and child components_: replaces the second bullet, the fifth and the sixth, and sentences of the first paragraph, the third bullet, the fourth and the last paragraph

The first paragraph, up to its last sentence, which stays:

A parent component finds its own children among the elements assigned to its slots and gives them values through their link. Every link follows one protocol, `ChildContext`, whose two functions are in `core/utils/`: the child calls `useChildContext`, and the parent calls `useChildren`. A child names no parent, looks up none and asks none for anything, so a `ChildContext` isn't a context in which a child finds its parent. No module maps a child to its parent or a parent to its children.

The second bullet, on the way into a child:

- **A parent reaches a child only through their link,** and never calls `internals` on the child. The child declares the values that it takes and what it does with each, and the child alone writes the states and the ARIA that result. The parent gives a value to all of its children or to one. A question or a command to one child, such as `focusLast()`, is a typed method of the link. Each kind of child has one typed token, a `ChildContext` such as `optionContext`, for every kind of parent. No material-x entry exports a token, and no published declaration of material-x names one. The parent reads what the child shows a page, such as its attributes, its public properties and its custom states through `:state()`, as it reads any element assigned to its slots under _Component encapsulation_. Record: `repo:RD-204`.

The fifth, on what a parent writes:

- A parent writes no attribute, no inline style and no custom state on a child. What only the parent knows, such as which member is a group's first, is a value that it gives. A value with a source of its own in the child, such as `disabled`, goes the same way, and the child combines the two.

The sixth, on what a child tells:

- A child tells its parent something by an event on its own host, or by the link's one callback for a change.

In the third bullet, _"A parent joins a child through the child's accessor and registers its release there, and the accessor first runs the release"_ becomes _"A parent joins a child through their link and registers its release there, and the link first runs the release"_, and _"only that parent writes to the child"_ becomes _"only that parent gives it values"_. In the fourth, _"loses the parent's states, values and registrations"_ becomes _"loses every value that the parent gave and the parent's registrations"_.

The last paragraph, which gains its last two sentences and the record:

The rule covers only that link. A map from an element to its own parts, such as an item's inner control, isn't a parent–child link. Neither is `menuItemLabels`, through which `mx-menu` reads its items' labels: the menu holds no item and gives it no value. A new link is a `ChildContext` from the start. Record: `repo:RD-204`.

## _Shadow tree structure_: added after the bullet _A component's template holds every element_

- **A template includes a shared part with `<!--#include "path"-->`.** The part's markup is a `.tpl.html` file beside its hook and its one source, and the path is relative to the including file. Record: `repo:RD-208`.

## Change record: one row for each section

The date is the day of the unit's commit.

| Section | What the row says |
| --- | --- |
| Part I, Shape | **Changed:** at the owner's direction in his review of 2026-12-21, a second name for a value is allowed only for a call's or a getter's result or for the state of something that is written later, a kept variable has a comment, a found element is assigned straight to its private field, and an event's fields are destructured in the parameter. **From the decision, which doesn't say that they are the owner's:** a variable that holds a new value is outside the rule, a call's result needs no comment, the shadow root and an event's fields have rules of their own in place of the case of a getter, no statement destructures a parameter of any kind, a size measurement isn't a reason for an alias, and outside `@ydinjs/core` and `@ydinjs/material-x` the variables from before the rule stay. The section let a variable stay also when it narrows a type, and asked for no comment. Record: `repo:RD-206` |
| Part I, Class encapsulation | **Changed:** at the owner's direction, a constructor finds its elements and connects hooks, calls no `use`, and each hook is a file of its own in a `hooks/` folder. **From the decision, which doesn't say that they are the owner's:** a hook returns only what its caller uses, a value that several hooks share stays in the constructor, a lifecycle callback that is all there is takes a hook of `@ydinjs/core`, where a hook that several components use is, which hooks stay outside the `hooks/` folders, and §2.1 doesn't inline a hook. The section kept the element's state in the constructor's local variables, with its handlers as closures over them. Record: `repo:RD-205` |
| Part I, Component encapsulation | **Added:** at the owner's direction, a component follows its own known attributes through `observedAttributes`, a `MutationObserver` observes a shadow tree only, with the exceptions that he named, and a component calls `internals` only on its own host. **From the decisions, which don't say that they are the owner's:** a hook names its host `host`, and an exception to the rule on `internals` is possible and states its reason. No document stated them before. Record: `repo:RD-207`, `repo:RD-204`, `repo:RD-209` |
| Part I, Parent and child components | **Changed:** at the owner's direction, a parent gives its children values through one protocol, `ChildContext`, and the child alone writes its states. **From the decision, which doesn't say that they are the owner's:** the protocol's form, which is one token for each kind of child and for every kind of parent, a typed method for each question or command, and one callback for a change; and `menuItemLabels` outside the rule. The section let a parent write a custom state on the child's internals, under a name that the child never writes, through an accessor of its own for each link, and let it observe a child's attributes. It also said that no context links the two, which meant a context in which the child looks its parent up. Record: `repo:RD-204`, `repo:RD-207` |
| Part I, Shadow tree structure | **Added:** a template includes a shared part with an include comment. No document stated how a template takes a part. Record: `repo:RD-208` |

## What changed on 2026-12-22

**By the architect,** on the three places that the implementer returned after he applied this text at `3a706691f`. The parts above are the text as it is now.

- **The first paragraph and the third bullet** weren't in this text, and `main`'s words stayed: _"updates them itself"_, _"No context links them"_ and _"only that parent writes to the child"_. The first two are the owner's rule of 2026-12-05 against a context in which the child looks its parent up ([`repo:RD-125`](../decisions/RD-125.md) property 5). It stands, and the paragraph now says it of `ChildContext` ([`repo:RD-204`](../decisions/RD-204.md) property 5).
- **`menuItemLabels`** wasn't named. `RD-204` property 10 already keeps it, and the last paragraph now says so. At `55f1570bb` it is the only accessor to a child outside a `ChildContext`.
- **The place of a shared hook.** The text said _"A hook that a second component uses is in `core/utils/`. Such a hook is a semantic boundary, so §2.1 doesn't inline it, though it has one call site."_ [`repo:RD-205`](../decisions/RD-205.md) property 4 is amended with it.

Two other places repeated a replaced rule. `.agents/docs/attribute-vs-state-styling.md` changes in this unit. The `describe` title in `parent-child.node.test.ts` changes in [unit 6](owner-review-plan.md#unit-6-the-select-the-dialog-and-the-shared-hooks), because this unit changes documentation alone.

**By the architect,** on the [review](../reviews/owner-review-2026-12-21/feature-proof-unit-5-claude.md) of `711bbc7b8`, eight findings of tier C. The parts above have each change.

| Finding | Ruling |
| --- | --- |
| `reviewer-1` | Right. The list of allowed observers has every one that `RD-207` property 5 keeps, and no other. The decision doesn't change |
| `reviewer-2` | Right. `host.shadowRoot` goes as the example of an alias. The shadow root and an event's fields have rules of their own, which apply in place of the case of a getter (`RD-206` property 1) |
| `reviewer-3` | Right. The rule limits a second name for a value, and not a variable that holds a new one (`RD-206` property 1) |
| `reviewer-4` | Right. The variables that drag has from before the rule stay (`RD-206` property 6). Whether a new read taken out of a loop is a third case is the owner's, as Q1 of `RD-206` |
| `reviewer-5` | Right. The `hooks/` folders are for a component's behavior. The shared cores, the traits' hooks and the hooks of `src/core/`'s folders stay where they are (`RD-205` property 4) |
| `reviewer-6` | Right. The rule is about an event's fields, on which the owner ruled (`RD-206` property 4). No other code changes |
| `reviewer-7` | Right. The text has the exception of `RD-204` property 1 |
| `reviewer-8` | Right. The text says whose `use` and `internals` are, and names `useChildContext` and `useChildren`, with `ChildContext` as the protocol and its token |

**The Change record** said _"at the owner's direction"_ of each section whole. Four rows now separate his direction from what follows from the decisions, by the review's list. Of that list, two sentences changed: the one on every parameter is `reviewer-6`'s, and the one on _"any other question to a child"_ is now `RD-204` property 10's, that a new link is a `ChildContext` from the start. The review also names a place where the text asks for less than the owner did: a call's result needs no comment. That is the architect's reading in `RD-206`, and the row says so.

**By the architect,** on the [recheck](../reviews/owner-review-2026-12-21/feature-proof-unit-5-recheck-claude.md) of `9e291c90d`, two findings of tier C.

- **`recheck-1`** is right. The variables from before the rule stay in every package that units 6 and 7 don't change, and not in drag alone (`RD-206` property 6).
- **`recheck-2`** is right. `RD-206`'s title now limits a second name, as its property 1 does.
- **The Change record** also has the two rules that it left out, on a size measurement (`RD-206` property 5) and on what a hook returns and what stays in the constructor (`RD-205` property 3). The records don't say whose these are, so the second part of each row now says that the decision doesn't call them the owner's, and no longer that they aren't his.
- **_"The rules below apply instead"_** could be read as replacing both cases, and now names the first.
- **The three places for unit 7** are in [its section](owner-review-plan.md#unit-7-the-other-components) of the plan.

## What Q1's answer changes, 2026-12-23

**By the architect,** on the owner's answer to [`repo:RD-206`](../decisions/RD-206.md) Q1, a read taken out of a hot loop. #970 put the parts above into `CONTRIBUTING.md`. The text below is for a pull request of project documents of its own, which the owner merges. From that merge it replaces two bullets of _Shape_ above. Read against `CONTRIBUTING.md` at `be900149d`.

The bullet _Give a value one name_ gets the third case, and its last sentence names `@ydinjs/drag` and another example:

- **Give a value one name.** A local variable for a value that an expression in scope already names is an alias, such as `const dialog = this.#dialog`, and so is each name in a statement that destructures a parameter. A new variable for such a value is allowed in three cases: its initializer is a function call or a getter, it keeps the state of something that is written later, or it holds a read that is taken out of a hot loop, which is a loop in code that runs on each event or frame. For two getters, the shadow root and an event's fields, the rules below apply in place of the first case. A size measurement isn't a reason for an alias. A variable that holds a new value, such as a computed number, an object that the function makes or an arrow function, isn't a second name, and this rule doesn't limit it. Outside `@ydinjs/core`, `@ydinjs/material-x` and `@ydinjs/drag`, the variables from before this rule stay, such as a statement in `packages/macros` that destructures a parameter. Record: `repo:RD-206`.

The bullet _Say why a kept variable is kept_ gets its second sentence:

- **Say why a kept variable is kept.** A variable whose initializer is a getter or something that is written later has a comment with the reason. So does a read that is taken out of a hot loop, and its comment names the loop. A getter needs it most, because it reads as a plain property.

The Change record gets one row at its end:

| Date | Section | Change |
| --- | --- | --- |
| The day of the commit | Part I, Shape | **Changed:** at the owner's direction, a second name for a value is also allowed for a read taken out of a hot loop, with a comment that names the loop. **From the decision:** the variables of `@ydinjs/drag` from before the rule no longer stay. The section had two cases, a call's or a getter's result and the state of something that is written later, and its example of a variable that stays was a read that `@ydinjs/drag` takes out of a loop. Record: `repo:RD-206` Q1 |

No other bullet changes. _Destructure an event in the parameter_ applies in place of the first case alone, so the third is open to an event's field too.

## Not in `CONTRIBUTING.md`

- [`repo:RD-203`](../decisions/RD-203.md): `useCore` does it for every component, so its author has nothing to follow.
- [`repo:RD-209`](../decisions/RD-209.md): `just lint` states each rule in its message.

# The rules' text for `CONTRIBUTING.md`

The text of unit 5, a documentation unit with its own branch and pull request, which the owner merges. It states [`repo:RD-204`](../decisions/RD-204.md) to [`repo:RD-208`](../decisions/RD-208.md) for whoever writes a component. Each part below names its place in Part I and gives the new text whole. Read against `CONTRIBUTING.md` at `2174350cd`. The unit checks each part against `main` as it is then, because #897 is open.

## _Shape_: replaces the bullet _Give a value one name_

- **Give a value one name.** A local variable that holds the same reference as an expression already in scope is an alias, such as `const root = host.shadowRoot!` or `const dialog = this.#dialog`. A new local variable is allowed when its initializer is a function call or a getter, or when it keeps the state of something that is written later. A size measurement isn't a reason for an alias. Record: `repo:RD-206`.
- **Say why a kept variable is kept.** A variable whose initializer is a getter or something that is written later has a comment with the reason. A getter needs it most, because it reads as a plain property.
- **A component uses the shadow root that `useCore` or its core returns,** and doesn't read `shadowRoot` again. An element whose base class's constructor calls `useCore` gets no root back, and reads `this.shadowRoot` where it needs the root, once.
- **Assign a found element straight to its private field,** when it has one, and read the field: `this.#popover = root.querySelector('.host')!`, with no local variable beside it.
- **Destructure a parameter in the parameter,** `({ key }) => …`, when the function uses only its fields. When the function also uses the object whole, such as for `preventDefault()`, read `event.key` in place.

## _Class encapsulation_: replaces the bullet _A custom element's logic is in its constructor_

- **A custom element's constructor finds its elements and connects hooks.** A behavior that has state of its own, or several listeners, is a hook. The hook takes the behavior whole, with its state in its local variables and its handlers as closures over them. It takes the host and the elements, and returns only what its caller uses. A value that several hooks share stays in the constructor. Record: `repo:RD-205`.
- **A constructor doesn't call `use`.** Each lifecycle callback is in a named hook. When the callback is all there is, a hook of `@ydinjs/core` such as `useConnected` or `useFormReset` takes it. An exception states its reason where it is.
- **Each hook is a file of its own** in the `hooks/` folder beside its component, such as `select/hooks/useListbox.ts`. A hook that components of one folder share stays in that folder's `hooks/`, such as `tooltip/hooks/useTooltipBehavior.ts`, and one that components of different folders use is in `core/utils/`. Each hook is a semantic boundary, so §2.1 doesn't inline it, even when it has one call site.
- **A `#private` field, method or accessor exists only for a member outside the constructor that reads it:** a public getter, setter or method, such as `TextFieldCore`'s `value`, or a package-internal accessor in a static block, such as `TextFieldCore`'s `input`. Record: `repo:RD-128`.

## _Component encapsulation_: added at the end of the list

- **A component follows a known attribute of its own host through `observedAttributes` and `useAttributes`,** with a name that no trait gives in its own `observedAttributes`.
- **A `MutationObserver` observes a shadow tree only.** A component doesn't observe another component of the package, which reports its own changes to its parent. Another observer is an exception that states its reason where it is, and is allowed only where nothing on the other side can report: the text of the component's own slot, an open set of the host's attributes, or an element of the page that isn't a component's child. Record: `repo:RD-207`.
- **A component calls `internals` only on its own host,** and a hook only on the host that it was given, which it names `host`. A page and another component see a component's states through `:state()`. Record: `repo:RD-204`.

## _Parent and child components_: replaces the second bullet, the fifth and the sixth, and sentences of the first paragraph, the third bullet, the fourth and the last paragraph

The first paragraph, up to its last sentence, which stays:

A parent component finds its own children among the elements assigned to its slots and gives them values through their link, a `ChildContext`. A child names no parent, looks up none and asks none for anything, so a `ChildContext` isn't a context in which a child finds its parent. No module maps a child to its parent or a parent to its children.

The second bullet, on the way into a child:

- **A parent reaches a child only through their link, a `ChildContext`,** and never calls `internals` on the child. The child declares the values that it takes and what it does with each, and the child alone writes the states and the ARIA that result. The parent gives a value to all of its children or to one. A question or a command to one child, such as `focusLast()`, is a typed method of the link. Each kind of child has one typed token, such as `optionContext`, for every kind of parent. No material-x entry exports a token, and no published declaration of material-x names one. The parent reads what the child shows a page, such as its attributes, its public properties and its custom states through `:state()`, as it reads any element assigned to its slots under _Component encapsulation_. Record: `repo:RD-204`.

The fifth, on what a parent writes:

- A parent writes no attribute, no inline style and no custom state on a child. What only the parent knows, such as which member is a group's first, is a value that it gives. A value with a source of its own in the child, such as `disabled`, goes the same way, and the child combines the two.

The sixth, on what a child tells:

- A child tells its parent something by an event on its own host, or by the link's one callback for a change.

In the third bullet, _"A parent joins a child through the child's accessor and registers its release there, and the accessor first runs the release"_ becomes _"A parent joins a child through their link and registers its release there, and the link first runs the release"_, and _"only that parent writes to the child"_ becomes _"only that parent gives it values"_. In the fourth, _"loses the parent's states, values and registrations"_ becomes _"loses every value that the parent gave and the parent's registrations"_.

The last paragraph, which gains its last two sentences and the record:

The rule covers only that link. A map from an element to its own parts, such as an item's inner control, isn't a parent–child link. Neither is `menuItemLabels`, through which `mx-menu` reads its items' labels: the menu holds no item and gives it no value. It is the only such accessor, and any other question to a child about what it doesn't show a page is a method of the child's `ChildContext`. Record: `repo:RD-204`.

## _Shadow tree structure_: added after the bullet _A component's template holds every element_

- **A template includes a shared part with `<!--#include "path"-->`.** The part's markup is a `.tpl.html` file beside its hook and its one source, and the path is relative to the including file. Record: `repo:RD-208`.

## Change record: one row for each section

The date is the day of the unit's commit.

| Section | What the row says |
| --- | --- |
| Part I, Shape | **Changed:** at the owner's direction in his review of 2026-12-21, a new local variable holds a call's or a getter's result or the state of something that is written later, a kept one of the last two has a comment, a found element is assigned straight to its private field, and a parameter is destructured in the parameter. The section let a variable stay also when it narrows a type, and asked for no comment. Record: `repo:RD-206` |
| Part I, Class encapsulation | **Changed:** at the owner's direction, a constructor finds its elements and connects hooks, calls no `use`, and each hook is a file of its own. The section kept the element's state in the constructor's local variables, with its handlers as closures over them. Record: `repo:RD-205` |
| Part I, Component encapsulation | **Added:** at the owner's direction, a component follows its own known attributes through `observedAttributes`, a `MutationObserver` observes a shadow tree only, with exceptions that state their reasons, and a component calls `internals` only on its own host. No document stated them before. Record: `repo:RD-207`, `repo:RD-204` |
| Part I, Parent and child components | **Changed:** at the owner's direction, a parent gives its children values through one protocol, `ChildContext`, and the child alone writes its states. The section let a parent write a custom state on the child's internals, under a name that the child never writes, through an accessor of its own for each link, and let it observe a child's attributes. It also said that no context links the two, which meant a context in which the child looks its parent up. Record: `repo:RD-204`, `repo:RD-207` |
| Part I, Shadow tree structure | **Added:** a template includes a shared part with an include comment. No document stated how a template takes a part. Record: `repo:RD-208` |

## What changed on 2026-12-22

**By the architect,** on the three places that the implementer returned after he applied this text at `3a706691f`. The parts above are the text as it is now.

- **The first paragraph and the third bullet** weren't in this text, and `main`'s words stayed: _"updates them itself"_, _"No context links them"_ and _"only that parent writes to the child"_. The first two are the owner's rule of 2026-12-05 against a context in which the child looks its parent up ([`repo:RD-125`](../decisions/RD-125.md) property 5). It stands, and the paragraph now says it of `ChildContext` ([`repo:RD-204`](../decisions/RD-204.md) property 5).
- **`menuItemLabels`** wasn't named. `RD-204` property 10 already keeps it, and the last paragraph now says so. At `55f1570bb` it is the only accessor to a child outside a `ChildContext`.
- **The place of a shared hook.** The text said _"A hook that a second component uses is in `core/utils/`. Such a hook is a semantic boundary, so §2.1 doesn't inline it, though it has one call site."_ [`repo:RD-205`](../decisions/RD-205.md) property 4 is amended with it.

Two other places repeated a replaced rule. `.agents/docs/attribute-vs-state-styling.md` changes in this unit. The `describe` title in `parent-child.node.test.ts` changes in [unit 6](owner-review-plan.md#unit-6-the-select-the-dialog-and-the-shared-hooks), because this unit changes documentation alone.

## Not in `CONTRIBUTING.md`

- [`repo:RD-203`](../decisions/RD-203.md): `useCore` does it for every component, so its author has nothing to follow.
- [`repo:RD-209`](../decisions/RD-209.md): `just lint` states each rule in its message.

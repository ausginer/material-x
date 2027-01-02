# Contributing

The single source of truth for **how code is written here**: source conventions in Part I, the size and ownership policy in Part II. Where a document is supposed to live is in [`documentation.md`](.agents/docs/documentation.md).

**Part II's section numbers are permanent.** Records cite them, so they are never reused and never re-sorted, and a section whose rule is withdrawn keeps its number. This document states the rules in force; what it used to say is in the [Change record](#change-record).

**Some rules were measured and some are priors.** Where a rule was tested, this document says so and links the record. A rule with no measurement beside it is a default to be argued with, not a finding.

## Reading one entry of a record

A record under `packages/*/.plan/` states each decision, invariant, measurement, criterion, standing condition and obligation as a `####` entry (`drag2:D-171`, `drag2:D-173`). To read one back:

```sh
.scripts/entry.sh drag:DRD-13
```

**The address is qualified** — `<scope>:<local-id>` — and a bare identifier is refused rather than resolved. A convenience form is what every caller ends up written against, and it cannot answer once a second scope exists, so it would break exactly when it was most used. The scope map in `.scripts/records/entry.ts` lists the scopes this build resolves; a new scope such as `box-quad:BQ-9` is a row there and not a change to the syntax. A retired scope resolves at the commit that its scope row names. Unknown scope, unknown local identifier and a local identifier the record defines twice are three **distinct** failures, because the repairs differ: an address for a package this build cannot see, a citation of something the record never states, and a defect in the record.

**A decision is a file of its own,** `<root>/.plan/decisions/<id>.md`, such as `packages/drag/.plan/decisions/DRD-13.md` for `drag:DRD-13`. The file holds that one entry, so `cat` reads it. To list a scope's decisions by title:

```sh
grep -h '^#### ' packages/drag/.plan/decisions/*.md | sort -V
```

**A finding is an issue,** addressed as `#N` and read with `.scripts/finding.sh <number>`, as [`findings.md`](.agents/docs/findings.md) says. The registers' `RF-`, `DRF-` and `RQ-` entries are frozen, and `entry.sh` prints one with its register's frozen paragraph after it.

The headings themselves stay local, so with no toolchain to hand one entry of an index, such as a frozen finding, extracts standalone:

```sh
awk -v re="^#### DRF-13( —|$)" \
  '$0 ~ re {f=1;print;next} f && /^#{1,4} /{exit} f' \
  packages/drag/.plan/00-index.md
```

Both guards carry weight. `( —|$)` stops `DRF-1` answering for `DRF-13`, and the `#{1,4}` terminator cannot match `#####`, so an entry's own sub-clauses stay inside the extraction. This is an idiom for one file you already know, not a second implementation behind the wrapper: `entry.sh` is what finds the file across the current-state documents and refuses an ambiguous answer.

**Writing one, and the three rules that keep it addressable** (`drag2:D-174`, `drag2:D-175`). A local identifier is `[A-Za-z][A-Za-z0-9]*-\d+` — no letter budget, so `SC-7` and a future `BQ-9` are the same kind of thing.

- A heading **opening** with an identifier claims it: `#### F-2` or `#### F-2 — …`. It sits at `####`, and no identifier is claimed twice anywhere in the tree.
- `##### F-2 §Specification` is a named **sub-clause** of that entry. It goes below `####` and under the entry claiming the same identifier.
- A heading that _mentions_ an identifier does not claim it. A document analysing an entry it does not own names it in a parenthesis — `### Part factory determinism (F-2)` — and opens with **Canonical entry: `F-2` — …**.

**A new entry's number comes from a script,** which the architect who writes the entry runs, in any slot (`repo:RD-76`):

```sh
.scripts/next-id.sh repo:RD
```

It prints one address, such as `repo:RD-78`, and reserves it. The number is one more than the highest in use on any branch, in any worktree on this machine and in the numbers the script has handed out, so two slots never take one number. It writes no file. It hands out the families that a scope row in `.scripts/records/entry.ts` names as `minted`, and refuses a frozen one, such as `repo:RF`, because a new finding is an issue.

**An entry's stable anchor is its qualified address, never a heading fragment.** A GitHub anchor is the slug of the whole rendered heading, so `00-index.md#f-2` addresses nothing on `#### F-2 — Part factories must be…` and breaks again on the next retitling. Link the document, or a section heading carrying no identifier; write `drag2:F-2` for the entry.

---

# Part I — Code style

## Priorities, in order

1. **Performance** — as fast as possible for the end user.
2. **Code size** — load time is part of the user's experience, so a smaller bundle can beat a faster-but-larger one. Keep size minimal unless it costs runtime performance. Private identifiers may have long names; they are mangled in production builds.
3. **Readability** — code must be maintainable. DX does not prevail over UX. A comment is sometimes better than a less performant but cleaner implementation.

Part II is senior to Part I wherever the two meet.

## Language and platform

- **Use web-platform features within the package's Baseline.** Before a package's 1.0.0, that is any feature that is Baseline today, newly or widely available, whatever year it became Baseline. From 1.0.0, it is what the Baseline year its major version pins includes, and a newer feature waits for the next major (`repo:RD-20`, `repo:RD-27`).
- **material-x and every released `@ydinjs` package whose code runs in a browser support a Baseline.** Before the package's 1.0.0 it is current Baseline: the current stable release of each browser in Baseline's core browser set, which is Chrome and Firefox on desktop and Android, Edge, and Safari on macOS and iOS, with no minimum version promised. From 1.0.0, each major version pins the Baseline of a year that has ended and keeps it for the whole major, and raising it is a breaking change. The package states its floor in its manifest's `browserslist` field, without `with downstream`, by its first release: `baseline newly available` before 1.0.0, and `baseline <year>` from 1.0.0. A package that runs only in Node has no browser floor (`repo:RD-20`, `repo:RD-27`).
- Prefer native browser and Node.js APIs wherever the native API covers the use case — `fetch` over axios, `Array.groupBy` over lodash, `#private` over the `private` keyword. This does not apply to libraries providing substantial value beyond a native API, such as TanStack Query or React Router.
- Never use the `sync` variants of `node:fs` unless there is genuinely no async alternative. `registerHooks` from `node:module` requires synchronous hooks and is the only known exception.
- Use `AbortController` and `{ once: true }` instead of `removeEventListener` wherever they apply.
- Treat `Object.assign` as an ordered multi-source assignment primitive. When the sources already exist independently, pass them as separate arguments rather than pre-merging with object spread: pre-merging materialises a combined source, copies later-source properties twice, and can change observable assignment behaviour for setters, proxies, accessors and other non-plain targets.

## TypeScript

- Use `interface` for contracts that other code is expected to implement, through classes or interchangeable objects, and when extending a global interface. Use `type` for the shapes of concrete values the library creates and gives to callers, including objects with function members, as well as data records, unions, function types and type transformations. The presence of methods or the possibility of writing `implements` does not make a value shape an implementation contract. Choose by intended use, not by lint behavior.
- Wrap data records and object-value shapes in `Readonly<>` and mark interface data properties `readonly` unless mutability is required. Declare receiver-dependent interface members as methods; keep detached-safe callback properties as function types. Do not wrap implementation interfaces in `Readonly<>`.
- Prefer a `type-fest` utility over a handwritten type that does the same, such as `Writable<T>` over a `-readonly` mapped type. `type-fest` is a shared project dependency. Write the type by hand only when the utility can't express it where it is used, and say why.

## Nullish checks

The check states what the value's absence _means_. The fourth case is the one a mechanical sweep breaks.

- **Truthiness for reference-or-null values.** Where the non-null side is an object, array, function, DOM node or class instance, no valid value is falsy, so `if (handle)` says everything `!== null` said and reads as _is there one_. This is the common case.
- **`== null` where `null` and `undefined` are deliberately the same answer.** An absent property and an explicitly cleared one are the same absence. `eqeqeq` is configured with `"null": "ignore"`, and this is the only loose equality the repository permits.
- **`=== null` / `!== null` only where the distinction carries information** — `null` and `undefined` are different answers, or `null` is a named sentinel the surrounding code reasons about: a documented _there is no such thing_ against a value that merely has not arrived.
- **Never convert an exact check to truthiness over a domain with a meaningful falsy value.** `number | null` is the trap: `0` is an ordinary member and `if (count)` silently drops it. Likewise `string | null` where `''` is reachable, `boolean | null`, and any union containing a literal `0`, `''` or `false`. **A domain that happens to exclude its falsy values today is still an exact check** — a numeric union starting at 1 is one edit from starting at 0.

The rule is about meaning, not byte count. Where both spellings are correct, the shorter one wins on §Priorities; where they are not, the correct one wins.

## Shape

- Declare top-level functions with `function`. Declare internal functions — those created inside another function — as arrow functions. Object methods stay shorthand.
- Always brace block statements. No one-liners.
- **Give a value one name.** A local variable for a value that an expression in scope already names is an alias, such as `const dialog = this.#dialog`, and so is each name in a statement that destructures a parameter. A new variable for such a value is allowed in three cases: its initializer is a function call or a getter, it keeps the state of something that is written later, or it holds a read that is taken out of a hot loop, which is a loop in code that runs on each event or frame. For two getters, the shadow root and an event's fields, the rules below apply in place of the first case. A size measurement isn't a reason for an alias. A variable that holds a new value, such as a computed number, an object that the function makes or an arrow function, isn't a second name, and this rule doesn't limit it. Outside `@ydinjs/core`, `@ydinjs/material-x` and `@ydinjs/drag`, the variables from before this rule stay, such as a statement in `packages/macros` that destructures a parameter. Record: `repo:RD-206`.
- **Say why a kept variable is kept.** A variable whose initializer is a getter or something that is written later has a comment with the reason. So does a read that is taken out of a hot loop, and its comment names the loop. A getter needs it most, because it reads as a plain property.
- **A component uses the shadow root that `useCore` or its core returns,** and doesn't read `shadowRoot` again. An element whose base class's constructor calls `useCore` gets no root back, and reads `this.shadowRoot` where it needs the root, once.
- **Assign a found element straight to its private field,** when it has one, and read the field: `this.#popover = root.querySelector('.host')!`, with no local variable beside it.
- **Destructure an event in the parameter,** `({ key }) => …`, when the function uses only its fields. When the function also uses the event whole, such as for `preventDefault()`, read `event.key` in place.
- Dispatch an event that carries data of its own as an instance of a named class extending `Event`. Dispatch an event without data as a plain `Event`. State the event's flags where it is dispatched or in its class, with no shared defaults, base class or factory.

## Class encapsulation

- Keep mutable class state in `#private` fields. Public instance and static fields must be `readonly`.
- Expose class-owned state through read-only views, and changes through methods. A `readonly` field or a getter is not a read-only view if callers can still write to the returned array, buffer, collection or record.
- A read-only interface used by some callers does not make writable fields on the implementing class acceptable. The class's own public surface must preserve its ownership boundary.
- **A custom element's constructor finds its elements and connects hooks.** A behavior that has state of its own, or several listeners, is a hook. The hook takes the behavior whole, with its state in its local variables and its handlers as closures over them. It takes the host and the elements, and returns only what its caller uses. A value that several hooks share stays in the constructor. Record: `repo:RD-205`.
- **A constructor doesn't call `use`,** the function of `@ydinjs/core` that registers lifecycle callbacks. Each lifecycle callback is in a named hook. When the callback is all there is, a hook of `@ydinjs/core` such as `useConnected` or `useFormReset` takes it. An exception states its reason where it is.
- **Each hook that holds a component's behavior is a file of its own** in the `hooks/` folder beside the component, such as `select/hooks/useListbox.ts`. A hook that components of one folder share stays in that folder's `hooks/`, such as `tooltip/hooks/useTooltipBehavior.ts`. One that components of different folders use is in `src/core/`: in the folder of the part that it belongs to, such as `core/animations/ripple/`, and otherwise in `core/utils/`. The two functions of a shared core stay in the core's module, such as `ButtonCore.ts`, and a trait's hook stays in the trait's module. Each hook is a semantic boundary, so §2.1 doesn't inline it, even when it has one call site.
- **A `#private` field, method or accessor exists only for a member outside the constructor that reads it:** a public getter, setter or method, such as `TextFieldCore`'s `value`, or a package-internal accessor in a static block, such as `TextFieldCore`'s `input`. Record: `repo:RD-128`.

## Component encapsulation

A component takes account of its host, its own shadow tree and the elements assigned to its slots, through a composing element's slot too, and of nothing else in the tree around it. Its script, its styles and the `@ydinjs/core` controllers that it uses don't read, query, observe or listen to the descendants of an assigned element, the host's parent or any other ancestor, the host's siblings, the document or the window. What the platform gives the host without the component asking for it isn't such a look: an inherited value, an event that reaches the host or its shadow tree, the form that the platform associates with the host, or a media query.

- A component that needs more, such as items nested in its slotted elements, takes it only by a decision that names the exception and the need for it.
- No component offers an attribute or a property that names an element outside the component, by id or by reference, for the component to find or act on, such as `popovertarget`, `commandfor` or `popoverTargetElement`. None forwards one to a native element of its shadow tree.
- A native element of the page keeps its own such API, and a component that is its target does nothing for it: a page's `<button>` opens `mx-menu` with `popovertarget`, and the menu is a popover and nothing more.
- A reference between two elements of the component's own shadow tree, such as an `aria-describedby` id, stays inside the component.
- A global attribute that the page writes on the host, such as `aria-labelledby`, is the host's. The component may give the elements of its host's `ariaLabelledByElements`, `ariaDescribedByElements` and `labels` to an element of its shadow tree, and resolves no id and reads nothing of those elements itself.
- **A component follows a known attribute of its own host through `observedAttributes` and `useAttributes`,** with a name that no trait gives in its own `observedAttributes`. The next rule names the exceptions.
- **A `MutationObserver` observes a shadow tree only.** A component doesn't observe another component of the package, which reports its own changes to its parent. Another observer is an exception that states its reason where it is, and is allowed only for these, whose changes nothing else reports. Record: `repo:RD-207`.
  - The text of the component's own slot, which can change without a `slotchange`.
  - The host's attributes, where `observedAttributes` isn't enough: an open set of names, as in `useARIA`; a reference whose second write leaves the attribute as it was, as in `useARIAReferences`; and telling the page's writes from the component's own, as in `AttributeClaimer`.
  - An element of the page that no parent–child link covers, such as a sortable item's handle or the results nested in a search view.
- **A component calls `@ydinjs/core`'s `internals` only on its own host,** and a hook only on the host that it was given, which it names `host`. An exception states its reason where it is. A page and another component see a component's states through `:state()`. Record: `repo:RD-204`, `repo:RD-209`.

## Component listeners

These rules cover the listeners that a component, with every hook that its constructor calls, adds to its host and to the nodes of its own shadow tree. Record: `repo:RD-176`.

- **Add each listener once, while the host is constructed, and never remove it.** Call `addEventListener` on the host or the node, in the constructor or in a hook that the constructor calls. No connection, disconnection or other lifecycle callback adds or removes a listener. Only a listener that one state of the component needs, such as the `click` listener of a disabled link, is added and removed, with that state.
  - **`mx-sortable-list` is the one exception.** Its `@ydinjs/drag` controller adds a `pointerdown` and a `keydown` listener to the host at each connection and removes them at the disconnection, because only the controller's destruction ends a drag without a landing. The rules below on the order and on a host that is out of the document don't cover these two listeners. Another exception needs a decision.
- **The component's listeners on its host run before every listener that the page adds to the constructed host in the same phase,** whenever the page adds it. A listener that the page added before the host's construction runs first. An element has one only when it exists before its upgrade, which constructs it, as an element of a page's HTML does until its module runs. On each target, the component's listeners run in the order of their calls in the constructor. So a page cancels a component's handling of an event from the event's target, when that is an element below the host, or in the capture phase.
- **When a component reacts to an event of its child, it acts either before the page's listeners or after them.** Record: `repo:RD-281`.
  - **Before,** when everything that it needs is known in advance, or when the page can change it in its listener. The page states an exception in advance, with an attribute. `mx-menu` closes at an item's `click` in this way, and an attribute on the item keeps it open.
  - **After,** when the decision depends on the outcome of the event: whether it was canceled, or where the focus went.
  - With "after", the page's listener finds the component in its old state. Check that the component survives a listener that opens a dialog, removes the element or moves the focus.
- **Run work that stands in for a native control's activation behavior at a native button's `command`, not in a `click` listener.** Such work is firing `input` and `change`, or submitting or resetting a form. Give a native button of the shadow tree a custom command on itself, and do the work in its `command` listener, as `useFormActivation` does. The command runs after the `click`'s dispatch has ended and before `click()` returns, and only if no listener cancelled the `click`. A `click` listener on the host runs too early to see a cancellation by a later listener. An activation leaves no listener on the form once it ends, whether or not the form was submitted.
- **While the host is out of the document, a listener does what it does in the document, with two exceptions.** An event that the page creates and dispatches itself at such a host gets no check for either (§1.1).
  - The work of the previous rule, which stands in for a native control's activation behavior, doesn't run: no `input` or `change` fires, and no form is submitted or reset. The `command` listener that does this work checks `isConnected`. The `click` still reaches every listener.
  - No listener throws for a `click()` on the host or on an element of its light tree, a `<label>`'s activation included. A listener checks `isConnected` before work that throws while the host is out, such as `showPopover()`.
- **`useClickActivation` replaces a `click` aimed at the host with the native button's `click`.** A `click` aimed at the host is one whose target is the host itself: the page's `click()` or `dispatchEvent()`, or a `<label>`'s activation when the host is form-associated. A press's `click` starts inside the shadow tree and isn't replaced.
  - A capture listener that runs before the component's sees the `click` and then its replacement. Such a listener is above the host, or on the host and added before the component calls `useClickActivation`: by the page before the host's construction, or by the component's own constructor. Every other listener outside the shadow tree sees the replacement alone, once. The replacement's `isTrusted` is false, and it has no coordinates, `detail` or modifier keys.
  - A `click` that a listener has cancelled before the component's listener gets it isn't replaced. The later listeners get the same, cancelled `click`, and nothing is activated.
  - While the component is disabled, the replacement does nothing. A capture listener that runs before the component's still sees a `click` that was dispatched at the host. If it doesn't cancel that `click`, no other listener on the host or above it gets one. If it does, the later listeners get the same, cancelled `click`. Nothing is activated in either case.
  - The component's `@event click` documentation states this for the page's author, and names only the sources that can aim a `click` at that element. It names a capture listener above the element as one that sees both clicks, and needn't name one on the element itself.

## Parent and child components

A parent component finds its own children among the elements assigned to its slots and gives them values through their link. Every link follows one protocol, `ChildContext`, whose two functions are in `core/utils/`: the child calls `useChildContext`, and the parent calls `useChildren`. A child names no parent, looks up none and asks none for anything, so a `ChildContext` isn't a context in which a child finds its parent. No module maps a child to its parent or a parent to its children. The link holds in whatever order the two are defined and connected, and for every sequence of moves of the child within a task.

- **A parent's children** are the elements assigned to its slots that are its children's elements from the same copy of the package. Any other assigned element is slotted content, and the parent gives it nothing of the link.
- **A parent reaches a child only through their link,** and never calls `internals` on the child. The child declares the values that it takes and what it does with each, and the child alone writes the states and the ARIA that result. The parent gives a value to all of its children or to one. A question or a command to one child, such as `focusLast()`, is a typed method of the link. Each kind of child has one typed token, a `ChildContext` such as `optionContext`, for every kind of parent. No material-x entry exports a token, and no published declaration of material-x names one. The parent reads what the child shows a page, such as its attributes, its public properties and its custom states through `:state()`, as it reads any element assigned to its slots under _Component encapsulation_. Record: `repo:RD-204`.
- **No child is held by more than one parent at once.** A parent holds a child from its join to its release, and only that parent gives it values. A parent joins a child through their link and registers its release there, and the link first runs the release of the parent that holds the child, if any. The registered release is the only record of the parent that holds a child, and no code asks which parent holds one.
- **A parent reads its slot on each slot change, connection and definition, and each read compares the slot's children with the elements that the parent holds.** The parent releases each element that left the slot and joins each child that it doesn't hold. A released element loses every value that the parent gave and the parent's registrations, and its own attributes govern again.
- A parent writes no attribute, no inline style and no custom state on a child. What only the parent knows, such as which member is a group's first, is a value that it gives. A value with a source of its own in the child, such as `disabled`, goes the same way, and the child combines the two.
- A child tells its parent something by an event on its own host, or by the link's one callback for a change.

The rule covers only that link. A map from an element to its own parts, such as an item's inner control, isn't a parent–child link. Neither is `menuItemLabels`, through which `mx-menu` reads its items' labels: the menu holds no item and gives it no value. A new link is a `ChildContext` from the start. Record: `repo:RD-204`.

## Enumerated attributes

An enumerated attribute of a material-x component is one whose value is one of a set of keywords, each of which selects a state of the component: a look, a size, a layout or a behaviour. The term follows HTML's enumerated attributes. Record: `repo:RD-194`.

- **Each state that the attribute selects has a keyword, the state that its absence selects included.** The keyword is the name that Material's guidance gives the state, such as `filled`, `small` and `round` for `mx-button`'s colour, size and shape. Where Material gives the state no name, the decision or the plan that adds the keyword chooses one. So a page can write every state, as `<input type="text">` and `<form method="get">` write theirs, and can bind one expression to the attribute, such as `color={primary ? 'filled' : 'tonal'}`.
- **The attribute's absence selects its missing value default, and that state's keyword selects the same state.** With no other source of the value, an element whose attribute is that keyword looks and behaves as one without the attribute. Where the value has a second source, as a button's `color`, `size` and `shape` have in a button group, the keyword is a value of the element's own attribute like any other, and the component's rule for the two sources applies to it: the attribute's absence lets the second source's value apply, and the keyword doesn't.
- **The attribute's type, its documentation and its stories name every keyword.** The TypeScript type of the attribute's property, and the `@attr` line of each element that has the attribute, list each keyword, the default's included. The `@attr` line says which keyword the attribute's absence selects, as `mx-button`'s line for `color` does with _Without the attribute, `filled`_. A story's control for the attribute offers its keywords and passes the chosen one to the attribute as it is.
- **A value that isn't a keyword is outside the contract** (Part II §1.1 and §1.2). No component checks a value against its keywords at runtime. What an element does with such a value, alone or with a second source, isn't specified: no documentation states it, and no row reads it. So the attribute has no invalid value default.
- **The rule names no custom state.** Which custom states an attribute's values write, and whether its absence writes one, is each component's own contract.
- **An attribute that a component passes to an attribute of a native element,** such as `mx-text-field`'s `type` and `inputmode`, takes the native attribute's keywords and defaults, and the first three rules don't apply to it.

## Pointer gestures

**A pointer gesture in the monorepo is a behavior on `@ydinjs/drag`'s `draggable`, not pointer tracking written in place.** A pointer gesture is a press whose travel the code follows after a threshold: a drag, a resize, a swipe or a fling. Out of scope: a reaction to a press or a hover with no travel, such as a ripple, a pressed look or a tooltip, and the drag of a native control, such as `mx-slider`'s range. A gesture that `draggable` can't express is a decision in drag's record before it is written anywhere. Record: `repo:RD-210`.

## Naming and self-documentation

Follow the [technical English guide](.agents/docs/technical-english.md). Choose names that describe the operation or value in familiar technical terms. Improve an unclear name before adding a comment to translate it. Preserve the performance priorities above when considering changes to code structure.

- **A kebab-case `.ts` module in a material-x component's directory names an element or a trait.** It is an element's entry, named after the element without `mx-`, such as `menu-item.ts` for `mx-menu-item`, or a trait's module, named after the trait, such as `fab-like.ts` (`repo:RD-79`). Every other module there is named after what it exports: a class or a shared core in PascalCase, such as `ButtonCore.ts`; a module of one hook or one function in camelCase, such as `useSortable.ts`; a set of helpers as `utils.ts`. Templates, sheets, stories and documents are named by their extensions. `src/core/` and the other packages are outside this rule. Record: `repo:RD-131`.
- **A story file's title is a path in sentence case, with no space around `/`.** It is a section and a component, such as `Selection/Checkbox`, or a section, a family and its member, such as `Actions/Button/Link icon`, when the family has several story files. A component's section is its category on the site, and the site's build fails when the two differ. A `LinkTo` in an MDX page names the title in `kind` and a story in `story`, because without `story` it does nothing. Record: `repo:RD-258`.

## CSS

- Prefer CSS classes over inline styles.
- Files with a `.css.ts` extension are compiled to CSS for browser use rather than executed as modules.
- **A component's `:host` styles are defaults that a page rule overrides,** as a native element's user-agent styles are. A page rule is any rule of the document that reaches a component's element or its `::before` or `::after`, a universal reset such as Tailwind's preflight included. A component's stylesheet declares nothing `!important` against one, and it doesn't add an element, a `display: contents` host or a pseudo-element only to keep page rules out. A page undoes its universal reset on the components with the package's restore file. Record: `repo:RD-78`.
- **Nest the rules of a component's sheet under a host selector that they share,** except one whose `:has()` stands on an element of the shadow tree, as the last rule of this section says. Two or more rules that select elements of the shadow tree under the same `:host` or `:host(…)` selector are one rule of that selector with the rules nested in it: `:host(:state(horizontal)) { .indicator::before {…} .indicator:dir(rtl)::before {…} }`. A rule that styles the host itself or its pseudo-elements keeps its own `:host(…)` selector, because a nested `&` can't add a pseudo-class or a pseudo-element to the featureless host. Grouping doesn't change which declaration wins: a rule doesn't move past another rule of equal specificity that sets the same property. Record: `repo:RD-128`.
- **A registered custom property that moves a length holds a `<number>`, and the sheet computes the length from it,** because Firefox applies a CSS `zoom` twice to a registered `<length>` or `<length-percentage>`. Between two states the number goes from 0 to 1: `calc(var(--_from) + (var(--_to) - var(--_from)) * var(--_open))`. Record: `repo:RD-265`.
- **A sheet uses no container unit as it is,** because WebKit applies a CSS `zoom` twice to it. It measures the container by a percentage where each part that needs the size can take one. Where a part can't, because it needs a number for example, the sheet divides the unit by the browser's error, and its other parts may use the same divided width. The error is a registered number: `100cqi` divided by the known width of a container that has no height and stands outside the measured one. Record: `repo:RD-274`.
- **A rule that gives a slot, or a part that holds one, `forced-color-adjust: none` in one state only also gives it `color-interpolation: auto`,** because Chromium doesn't paint the slotted content again when `forced-color-adjust` alone changes. A comment says so beside the declaration. Record: `repo:RD-299`.
- **A rule whose `:has()` stands on an element of the shadow tree has no `:host` in front of it,** neither in its own selector nor by nesting, because Firefox draws such a rule only in an element that is built in the state, and never follows a change of it. `.host:has(> .content:focus-visible) {…}` is right, and `:host([layout='full-screen']) .host:has(> .content:focus-visible) {…}` isn't. Where the rule is for some hosts only, a second rule undoes it for the others, such as `:host(:not([layout='full-screen'])) .host {…}`, and wins over it. A `:has()` on `:host` itself reads `:has-slotted` alone, as in `:host:has(.icon:has-slotted)`: Firefox never matches it, and the build adds the selector of a state for that form only. Record: `repo:RD-298`.

## Shadow tree structure

- **A host is `display: contents` only so that a native element with behavior of its own is the box.** When a component's semantics come from a native element in its shadow tree, such as a `<button>`, an `<a>` or an `<input>`, a `display: contents` host lets that element lay out, take focus and activate as itself, and the component doesn't reimplement its behavior. A plain container such as a `<div>` has no such behavior, so there the host is the component's box and isn't `display: contents`. A `display: contents` host generates no box, so it can't take focus or carry the component's own styling.
- **A shadow tree has as few elements as the component needs.** Don't add an element that CSS can replace, such as a wrapper for layout or a box that a pseudo-element, a border or a background can draw. Some extra CSS is better than extra elements. This is a soft goal, not a ban: an element stays when replacing it would grow the CSS or the JS by much.
- **A component's template holds every element that its shadow tree keeps.** No code moves a node of a shadow tree to another parent. No helper adds a lasting element to a shadow tree or finds one there: the component finds each element in its own root and passes it to the helper as an argument. A helper may adopt its own sheet into the host's shadow root. A shared core has two functions: `use<Name>Core` gives the host its shadow root and returns it, and `use<Name>Behavior` takes the elements that the component found there. Record: `repo:RD-129`.
- **One part of a component is always the same element. A state or an attribute changes how it looks, and never replaces it with another element.** Opening and closing a popover doesn't break the rule, and neither do two icons in one button that change into each other. A component whose part would have to be another element is two components, as `mx-text-field` and `mx-multiline-text-field` are. Record: `repo:RD-259`.
- **A template includes a shared part with `<!--#include "path"-->`.** The part's markup is a `.tpl.html` file beside its hook and its one source, and the path is relative to the including file. Record: `repo:RD-208`.
- **These rules don't change the [categories of material-x components](.agents/docs/architecture.md#components-ydinjsmaterial-x).** A template change that adds or removes the shadow root's root element states the component's category.

## Unit tests

- Use `describe` for the unit under test.
- Each `it` covers one specific piece of that unit's logic; do not combine several. Three unrelated assertions in one bare `it` is three cases, not one.
- An `it` name starts with — or at least contains — the word `should`.

```ts
describe('buildSelector', () => {
  it('should build scoped selector', () => {
    /* one behaviour */
  });
  it('should build built-in state selector', () => {
    /* one behaviour */
  });
});
```

Placement, file suffixes and Vitest project routing for `@ydinjs/material-x` component tests belong to the `test-component` skill; the layering behind them is in [`test-architecture.md`](.agents/docs/test-architecture.md).

## Comments and JSDoc

Governed by [`documentation.md`](.agents/docs/documentation.md) §5. Comments describe **the code that exists now**.

- Present tense, self-contained.
- Remove code narration and duplicated explanations before rewriting comments. There is no quota for comments or their length.
- Explain a non-obvious invariant, ordering constraint, ownership boundary, performance property, or reason for the current implementation.
- Check factual claims against the code. When rewriting a comment, follow the [technical English guide](.agents/docs/technical-english.md#keep-the-comments-a-reader-needs).
- No planning or review bookkeeping — no `D-*`, `F-*`, `I-*`, phase numbers, review names, commit hashes or `.plan` sections. An internal comment may carry one bare decision pointer as an index entry; published JSDoc may not.
- Do not narrate history: no "used to", "was changed", "replaces", "previously", "this was added because". If a past decision holds reasoning still needed to understand the code, restate **the reason**, not its provenance. If removing the historical reference leaves nothing useful, remove the comment.
- A JSDoc has an order, and each fact in it has a place: [`documentation.md` §5.4](.agents/docs/documentation.md#54-how-a-jsdoc-is-built) says which.
- A JSDoc block reaching a published `.d.ts` is consumer documentation: it carries only what a reader outside this repository can act on, and **preconditions the compiler cannot state are load-bearing there** — §1.1 deletes runtime guards on the strength of those sentences existing.

In short: **argue for what is, never about what was.**

---

## Dependencies of a published package

A package's manifest names every package that its published files import. Published files are the JavaScript and the declaration files that the manifest's `files` and `exports` ship. A type-only import in a declaration file counts, because the consumer's TypeScript resolves it. Node's built-in modules are the exception, and they follow the environment rule below.

**Place a package by asking these questions in order:**

1. **Does a published file import it?** If not, it goes in `devDependencies`: building, testing, linting and unpublished files need it, and the consumer doesn't.
2. **Does the consumer supply it, or must the package share the consumer's copy?** If so, it goes in `peerDependencies`. Examples: a framework (`react`), a host whose types the package's public API takes or returns (`vite`, and anything whose types reach the consumer through that host), or an environment (Node).
3. **Otherwise** it goes in `dependencies`. That includes a package that exists only for its types, such as `type-fest`.

**Types go where their package goes.**

- A package that ships its own declarations needs nothing more.
- Otherwise, its `@types/*` package goes in the same field: `@types/react` beside `react` in `peerDependencies`, and the `@types/*` of a dependency in `dependencies`. An environment's types follow the environment: if a published declaration uses Node's types, `@types/node` is a peer.
- A package or `@types/*` package that a published file imports never goes only in `devDependencies`. The consumer doesn't install it. A runtime import then fails, and a declaration's import becomes `any` with no error under `skipLibCheck`.

**Peers.**

- A peer's range names the majors that the workspace builds and tests against.
- When another peer also depends on a peer, as `vite` depends on `rolldown`, the peer's range covers every version that a release inside the other peer's range declares. Its floor is the floor that the other peer's floor declares, and the two floors move in one commit. The consumer then installs one copy, and the two share it. Two copies can fail silently: a build drops a plugin's output with no error ([`repo:RF-55`](.plan/00-index.md)).
- When only an optional entry point imports a peer, `peerDependenciesMeta` marks it optional, and its `@types/*` package too.
- The workspace installs each peer for its own builds and tests, in the package's or the root's `devDependencies`, at a version inside the range. A prerelease is inside a range only when the range names a prerelease of the same version: `8.4.0-beta.1` satisfies `^8.4.0-beta.1` and not `^8.1.4`.

**Why the build depends on this too.** tsdown keeps an import that no manifest names external by its resolved path, so an undeclared import writes the build machine's absolute path into the output ([`repo:RF-51`](.plan/00-index.md)).

**What checks it.** A program that type-checks every published declaration file as a consumer does, with `skipLibCheck` off, finds an import that doesn't resolve (`repo:RF-51`). It doesn't find an import that resolves only because the workspace hoists an undeclared package to the root. That still needs a reader, or a per-package lint rule, which the repository doesn't run today.

## Exact dependency versions

The workspace keeps its dependencies at exact versions, so a version changes only by an edit of a manifest, and a consumer installs the version that the workspace built and tested.

- **The `dependencies`, `devDependencies` and `optionalDependencies` of every workspace manifest, the root's included, are exact versions,** and so are the root's `aube.catalog` entries and `overrides` values. A specifier is written as a version, such as `1.4.5` or `8.4.0-beta.1`, as a `catalog:` reference to an exact catalog entry, or as an `npm:` alias at a version, such as `npm:typescript@7.0.2`.
- **`peerDependencies` and `engines` are ranges,** as the peer rules above set.
- **`aube add` writes an exact version,** because `.npmrc` sets `savePrefix=` (empty). A hand edit of a manifest writes one too.
- **The root `lint` recipe checks it,** with `.scripts/checks/exact-versions.ts`, and names the manifest, the field, the package and the specifier of each one that isn't exact.

# Part II — Code of Size

How we reduce bundle size. The goal is **not code golf**: it is to remove runtime machinery the library does not need, move guarantees to compile time, preserve tree-shaking, and keep the public API and lifecycle semantics clear. A size pass must make the implementation smaller **without making the contract worse**.

## 0. Runtime performance wins

Bundle size is a secondary performance goal. If reducing it would make runtime behaviour meaningfully slower, more allocation-heavy, more layout-heavy or algorithmically worse, **runtime performance wins by default**. Do not trade bytes for extra work on hot paths, forced layout or DOM measurement, allocation in pointer-move or animation paths, worse asymptotic complexity, recomputation that was intentionally cached, or slower admission, movement, settlement or teardown. Such a trade-off is not an automatic optimization: measure it and report it for owner review.

**A byte figure cannot answer a runtime question, and it will look like it did.** Measured in one package: a re-entry latch on a per-sample path cost **~1 ns** — two predictable branches and an assignment — while a shape assertion sitting cold at once per operation cost **~0.5 µs per call and allocated one descriptor object per key**, scaling with the data's width. A size ablation ranks those together and tells you nothing about either. If a candidate's real cost is _when it runs_ or _what it allocates_, measure that.

## 1. Delete runtime policy before compressing code

### 1.1 No nannying — trust the integrator

Do not protect consumers from mistakes that are already their responsibility.

**Correctness has a domain, and the domain is correct use.** The library must be correct under valid use of its public API; under anything the **end user** does — input, timing, ordering, abandonment; under anything the **platform** does — reentrancy, event ordering, scroll, resize, visibility, deferred work; and under any state **the library itself** creates, owns or hands out and later reads back. None of that is negotiable and no size pass touches it (§13). **Outside that domain the library owes nothing at runtime**; it is not a second type-and-semantics checker running in every consumer's bundle, forever.

**The contract does not have to be unconstructible in JavaScript.** It may be stated by TypeScript, by documentation, or by an obvious semantic precondition — _a duration is finite_, _`resolve` returns a position in the list you were handed_, _do not call this after you destroyed it_. An integrator reaching an invalid state through `any`, a cast, a `@ts-expect-error` or plain JavaScript has **left** the contract, not found a hole in it.

**So reachability is a gate, not the first of two questions.**

- **(a) the gate — can the invalid state arise despite correct integration?** The platform did it, a race did it, a reentrant callback did it, the end user did it, or the library minted the value itself and must read it back later. **If none of those: stop.** Nothing considered later reopens the question.
- **(b) the only justification, asked only of what survives (a)** — the library would itself violate an invariant it owns: corrupt its own state and keep operating on it, or publish under its own name a value its contract promises is well-formed.

**Fail (a) and there is nothing further to argue.** _Bad input could make our internals incoherent_ is not a justification: the internals are incoherent **because** something invalid was fed to them. **What happens after invalid input is not a justification for refusing the input** — silent nonsense downstream is _part of_ that undefined behaviour, not a separate harm that converts misuse into the library's responsibility. Ownership is the right second question and the wrong first one; asked first it justifies almost any check, because almost any bad value eventually touches something the library owns.

**Clause (b) is what stops the rule collapsing into _delete every check_** across the states the contract does admit, and its real work is on surfaces with more than two parties. _Let it fail naturally_ assumes the failure lands on whoever caused it, which stops being true the moment the library re-publishes someone else's value to a **third** party under its own name — a plugin's output folded into an application callback, an authoring API's return value handed on as library-computed data. That is what (b) is for, and it is not a way past (a): a check on an authoring API's return value must still establish that a _conforming_ author can produce the state. Multi-party structure decides _who is harmed_; it never decides _whether the input was admitted_. Nor does quietness: a check whose absence leaves a third-party author with a listener that binds and never fires is invisible and still theirs.

**_Naturally_ also assumes there is a failure at all.** It has to mean the existing lifecycle or error path actually runs — a non-function throws where it is called, a `NaN` threshold arms a press that never activates. Where it does not, the code **succeeds and does the wrong thing**: an unbounded animation duration hangs a gate nothing can classify. Run the counterfactual to the end and ask what the library is left _doing_, not only what it stops throwing — then ask (a) about it.

**The gate moves the argument out of the runtime and into the contract, which is the point: you cannot both accept an input in your contract and refuse it at runtime as _not our problem_.** Either the precondition is published and the input is outside the contract, or it is not published, the input is valid, and (b) is live. Which is why the gate is not a rubber stamp — a precondition invented at deletion time to disqualify an inconvenient input is not a contract term, it is the deletion wearing one. A term counts when an integrator can **meet** it and can **find** it: expressed by the type, written where the integrator reads, or genuinely obvious from the operation's own semantics. Where that takes an argument, the argument belongs in the record beside the deletion. Deciding what the contract says is a contract decision with a contract's consequences, not a size finding.

**Verify the failure before you argue about it**, whether deleting a check or defending one — the justification is a claim about what happens without it, and that claim is executable. One audit found a check describing a failure that **cannot occur at all**: it rejected a non-writable key because the composed record "would throw on write", while the composition used `[[Set]]` on a fresh extensible object and produced an ordinary writable property. Only running it finds that.

In particular:

- do not validate inputs merely to provide nicer error messages;
- do not validate values already constrained by the type system;
- do not reject harmless object shapes just because the implementation prefers a narrower one;
- do not normalize consumer data defensively unless the library must take ownership of it;
- do not add checks for unsupported use that would naturally fail through the existing lifecycle/error path.

**This section decides whether a check exists; §1.3 decides whether its message ships.** A check can survive here on (b) and still be gated under §1.3, because the party who can trigger it is outside the library. _Whose state breaks_ selects the check; _who can reach the condition_ selects the payload.

If consumer misuse causes an operation to fail, prefer the package's normal failure path over a synchronous `throw`: `reportError` with a `DragFault` in `@ydinjs/drag`. Ideally, public runtime code contains very few explicit `throw` statements.

### 1.2 Prefer types over runtime guards

If a constraint can be made impossible or visible at compile time, prefer that over a runtime check — reserved kernel keys, callback shapes, discriminated unions, construction-time slot ownership, impossible combinations of public configuration. Do not pay runtime bytes to enforce a rule the compiler already enforces.

**A constraint the compiler cannot state is still a constraint.** The absence of a type-level expression is not an argument for a runtime one. _No duplicates in this array_, _finite_, _still open_, _one of the elements I gave you_ are contract terms whether or not TypeScript can spell them. Write them where the integrator will meet them — and note that under §1.1 writing one down is what puts the input **outside** the contract, so the statement is the alternative to the runtime check, not a companion to it. The compiler is the cheapest place to put a rule, not the only legitimate one.

### 1.3 Do not ship verbose diagnostics by default

Long diagnostic strings are runtime payload, and they are easy to under-rate: in one measured package the diagnostic text was the **single largest attributable class of shipped bytes**, larger than any optional feature the package had.

**Classification is contract; prose is not.** If a failure is already classified by a stable error code, a large explanatory string needs a strong justification — and _the code alone does not say which failure it was_ is not one; that is a fault in the classification. When a sentence is the only thing telling apart several distinct faults sharing one code, the published vocabulary is doing less work than the design claims. Fix the vocabulary, or accept the coarseness deliberately; do not let English carry a discrimination the API refuses to make.

**A shipped message is an identity, not a narrative.** It names the fault and interpolates the offending value. Explanation, remedy, reassurance and restatement of the rule belong in the source and the contract — and where the build ships source maps carrying `sourcesContent`, they are _already_ in the tarball beside the site, in a file a bundling consumer never fetches.

**A development-only diagnostic is not automatically preferable to none.** Gate by **provenance** — what must be true for it to fire — never by who happens to receive it:

- **only this package's own defect can produce it** → gate it. Nobody outside can reach the condition, so nobody outside loses anything;
- **someone outside can trigger it** — a consumer, a third-party author of a _published_ authoring API, or the environment → **ship it**. A gate strips it from precisely the build the person who needs it installs, and hands them an empty stub they cannot fill.

The failure mode is slow and quiet: one package kept its gate for three revisions after publishing its authoring API, because the justification — _authoring is not on the public surface_ — had expired at a named release and nobody noticed.

**And a gate is a boundary decision, not a size one.** Giving a module or tier a build-time flag it does not already have changes what that tier depends on and what its authors must know. A rule that lets bytes buy a new dependency edge will eventually buy one that matters.

## 2. Be suspicious of abstraction that exists once

### 2.1 Single-use functions are inline candidates

If a function has one call site, seriously consider inlining it. The same applies to wrappers, factories, adapters, one-off helper objects, functions that merely rename another call, and functions that construct an object only for the callee to immediately unpack it.

Do **not** inline automatically when the function is a meaningful semantic or invariant boundary. If keeping a single-use abstraction materially improves the design, record it in the size report for owner review.

### 2.2 Do not build a framework to remove duplication

A generic runtime mechanism is not automatically cheaper than two direct paths. Prefer the smallest structure matching the actual extension contract, and be especially suspicious of registries, service locators, dynamic handler maps, generic runtime pipelines, schema walkers, plugin-manager-like infrastructure, and runtime discriminators introduced only to make code look generic.

Static construction-time topology is usually preferable when the set of slots is known.

## 3. Do not pay runtime for type-level architecture

Type-level structure should disappear from the bundle wherever possible. Prefer type-only brands, literal unions over runtime enums when the values are not part of the public runtime vocabulary, type-only extension vocabulary, compile-time closure over runtime adapters, and direct structural typing over identity wrappers.

A public type graph must not accidentally force an equivalent runtime graph.

## 4. Public runtime vocabulary is governed by surface and permanence

Do not export numbered implementation constants merely to give internal values names. Public runtime values should exist only when consumers genuinely need to use them.

**The bundle is not the cost, and that was measured.** Thirteen public numeric failure-stage constants, exported from a package root, cost a bundling consumer **0 minified, 0 Brotli, 0 modules** — byte-identical across fourteen compositions and across a fixture naming all thirteen reachably. A bundler that folds cross-module constants inlines every small-integer `const` at its use site and drops the module: **the symbolic name _is_ the number by the time the minifier finishes.** Record: `packages/drag2/.plan/reviews/phase-23/failure-vocabulary-cost-claude.md` at `0870abd75`.

So there is **no prohibition on exported numeric phase, state or failure constants, and there is a condition**: they must be _part of the supported consumer contract_. Three costs survive, and none is the bundle.

- **(a) Surface.** Every exported value is one more thing a reader of the API may believe they must understand. Paid in documentation, review and consumer questions; invisible to every instrument here, and it does not shrink when the bytes do.
- **(b) Permanence — the sharp one.** _The same inlining that makes the export free makes the value permanent._ A folded constant is copied into consumers' compiled output, so repointing it later changes nothing in their build and everything in yours: their already-compiled `2` keeps arriving, now meaning something else. **An exported number is a wire value from the day it ships**, and unpublishing the name does not retire the number.
- **(c) Install weight, and consumers who do not bundle.** The zero above is a _bundled_ zero. The same publication cost several thousand raw tarball bytes and about a kilobyte of Brotli across one entry's fetch closure, which a native-ESM or CDN consumer fetches and every consumer downloads at install. Most of it was the **doc comment about** the constants: when a vocabulary looks expensive, check whether you are pricing the values or the prose about them.

**The test:**

> Would a consumer, or a third-party author the package supports, have to **write this value** to do something the API supports?

If yes, publish it and accept that it is frozen from that day. If no, keep it internal — not to save bytes, which it will not, but because an exported value is a promise you cannot withdraw. So: prefer local literals or non-exported constants for implementation-only states; do not preserve an export merely because tests or internal code use its symbolic name; write internal discriminants so a minifier can inline or fold them.

**One scenario is unmeasured, and it is the one where the zero fails.** A toolchain preserving ESM without concatenating, or bundling with module wrappers, pays the import binding and the module. If a package's supported consumers include one, the size question reopens on its own terms.

If an exported value is required for public authoring, that is an API decision, not a size trick.

## 5. Do not store what can be derived cheaply

Duplicate state costs code as well as memory. Avoid keeping multiple representations of one fact: `closed`, `alive` and `signal.aborted` where one authoritative source is enough; booleans derivable from an existing phase/progress state; cached aliases of objects already in operation state; duplicate verdict/result representations; counters or flags whose meaning is already encoded structurally.

Prefer one authoritative representation and derive cheap facts from it. Do not replace O(1) state with expensive recomputation to save a few bytes.

## 6. One mechanism, but not one framework

When two paths differ only slightly, prefer one shared mechanism with a small point of variation — but do not introduce generic machinery solely to deduplicate a few statements. The target is **shared semantics without abstract machinery that costs more than the duplication it replaces**. This is a measurement question, not a style rule.

## 7. Preserve tree-shaking aggressively

Local source size is not composition size. A helper can make one module smaller while forcing `minimal` to import code it previously did not need. Therefore:

- optional features should pay for themselves;
- landing code should not leak into a composition that does not use landing;
- layout-animation code should not leak into a composition that does not use layout animation;
- middle-tier or kernel authoring machinery should not leak into the ordinary tier merely because sharing a helper is convenient;
- a shared helper is suspect if it causes a lower tier to retain an otherwise optional module.

Small duplication across optional modules can be preferable to a shared abstraction when it preserves tree-shaking. Measure compositions, not just the complete bundle.

## 8. Do not preserve compatibility for an unreleased API

Before release, obsolete surface is pure cost. Do not keep deprecated aliases, compatibility wrappers, legacy argument forms, retired subpaths, transitional factories, old callback names, or exports kept "just in case". If the API is not yet shipped, delete the obsolete shape completely.

## 9. Copies and intermediate objects need an ownership reason

Do not copy data defensively by default. A copy is justified when the library must take ownership, stabilize a snapshot across consumer mutation, or enforce an actual lifecycle boundary. Otherwise prefer the consumer-owned reference.

Likewise be suspicious of repeated packing and unpacking — `foo({ x, y, item })` followed immediately by `bar(x, y, item)`, or the inverse across several layers. Repeated shape conversion is a size-pass candidate.

## 10. Classes need semantics, not prestige

Use a class when the class itself provides required semantics: public identity, `instanceof`, stable error behaviour, or meaningful lifecycle identity. For internal records, commands, handles and carriers, a plain object or function may be smaller and clearer. Do not replace an accepted public class merely for bundle size.

## 11. Do not write source code like a minifier

Do not manually shorten identifiers or distort clear control flow for a few bytes, and avoid tricks whose only justification is that the minified source might be shorter. Let the minifier handle identifier shortening, constant folding, boolean simplification, dead branches, and local inlining it already does.

A size pass should primarily remove **semantics and machinery the runtime does not need**, not imitate terser output by hand.

## 12. Public API clarity is not a size budget

Do not reduce size by making consumers pay the complexity cost: no shortened public names, no bit flags replacing clear API, no merging semantically distinct callbacks to save bytes, no weakened progressive disclosure, no exposing implementation concepts so internal code can be shorter, and no making a common use case more awkward to save a little in the implementation.

The implementation is the thing being optimized.

## 13. Correctness and lifecycle semantics are fixed during a size pass

A size optimization must preserve the accepted contract. If it requires changing lifecycle ordering, failure semantics, public API, ownership, supported composition behaviour or observable timing, it is no longer a size optimization: stop and report it as a separate design finding. Do not silently trade correctness for bytes.

**This fixes the contract, and behaviour outside the contract is not part of it.** Deleting a nannying check changes what happens on input the contract already forbids, which is not a failure-semantics change here. The exception is where the contract **fixed** the outcome — a documented _this call is ignored_ is a promise, and the check and discard implementing it are contract. Say which of the two you have before deleting: a specified no-op stays; an incidental _we happen to throw here_ was never promised. If you cannot tell, you have found a contract gap — stop and report it.

## 14. Do not trade runtime performance for bundle size

Do not introduce new O(n) work on a hot path, additional layout reads, avoidable allocation, repeated DOM queries or worse asymptotic behaviour for a bundle-size reduction without explicit measurement and owner approval. When the two genuinely conflict, **runtime performance has priority by default**.

## 15. Measure every meaningful change by composition

"This should be smaller" is not evidence. For meaningful changes record before/after measurements for the relevant compositions, including at least: minimal; minimal `xy`; minimal + optional features; complete; feature-matched non-composed baseline. Where possible record the reason for the delta — module removed, branch removed, wrapper inlined, diagnostic string deleted, import edge removed, optional code stopped leaking into minimal, runtime validation removed. The important question is not only **how many bytes changed** but **which consumers pay them**.

**Four ways a size measurement lies, all of them observed:**

- **Do not add ablations.** Compression deltas do not decompose, and the error has a direction: related changes share tokens, so the parts **understate** the whole. One pass measured its parts at −479 B and the joint change at −502 B on the same composition. Rank with separate ablations if that helps you choose; book only a joint measurement of what actually landed.
- **Say which figure governs, because they disagree in direction.** Minified bytes are not a proxy for shipped bytes. Padding two unreachable lookup-table slots with a repeated existing value measured **8 B worse minified and 7 B better after Brotli** — a repeat is cheaper to the compressor than a novel token. Shipped bytes are compressed bytes; record both wherever they disagree.
- **Check that the instrument can see the change.** A composition that never reaches the affected module reports 0 for any change to it — true, and not evidence. One entry-point row was structurally incapable of observing its own failure vocabulary: thirteen constants, none, or thirty all produced the same number, including a change that regressed it. Before reading a 0, confirm the module is in that composition's graph.
- **Do not price a change by reading a file.** Source characters are counted before the compressor and usually before the bundler. Counting rendered source length overstated every candidate in one sweep by three to eight times and mis-ordered them, mostly by counting doc comments. Ablate, build, compress, then read.

## 16. Prefer deleting machinery over rebasing syntax

The highest-value reductions usually come from removing validation, duplicate state, compatibility, wrappers, runtime indirection, shipped diagnostic payload, unnecessary exports, optional feature leakage, and abstractions existing only for internal neatness. Do those before syntax-level micro-optimization.

**Two entries need calibrating, and the measurement is the reason.** **Diagnostic payload belongs here rather than among the syntax work**: where it was measured, the text class outweighed the whole clean-deletion set — dead members, duplicate state, inert checks and unreachable vocabulary together — by roughly two to one. **Removing an unnecessary export usually buys surface, not bytes**: a tree-shaken export costs zero shipped bytes, and two were measured at exactly zero. Still worth doing (§4), but book it as hygiene. An export a consumer _can_ reach is §7's case.

## 17. Questionable optimizations go into the report

Do not automatically apply a change whose size win depends on making the code materially less obvious. Report it for owner review when it involves deliberate duplication, unusual syntax, removing a meaningful semantic boundary, changing a helpful internal abstraction, a performance trade-off, a public API trade-off, or a very small gain relative to readability cost. Include the measured delta and the trade-off.

## 18. A budget is an instrument, and its slack is its sensitivity

A per-composition budget exists to make a change visible. Read as a target instead, it stops doing that.

- **A deliberately tight row is tight on purpose.** Absorbing a small regression into it by re-basing is the single thing it exists to prevent. Where a row's ceiling was sized against a regression it once suffered, a two-byte move is a finding rather than noise.
- **A row that does not move is a result.** When a change should touch nothing in a composition, that unchanged number is the evidence it behaved. Design at least one control row into every pass and say beforehand what it should do.
- **Re-base after a shrink, never during one.** A pass landing well under budget ends in a re-base; a pass landing over it ends in a decision. Re-basing mid-pass turns the instrument into a record of what happened rather than a check on it.
- **State the re-base trigger before you need it**, and prefer a condition an observer meets — _a row goes negative_, _the drift stops being attributable to a named landed change_ — over a schedule. An absorbed number is a number nobody reads again. **A lifecycle boundary somebody performs is not the schedule this rejects** — a phase closing, an arc series ending — and it has to pass **two** tests, because the first alone was shown insufficient by a counterexample inside the series it was written to govern. Its _abandonment_ must be an act too: a boundary that can fail to arrive with nobody deciding it (_at the next measurement phase_, _when the runtime settles_) is a schedule however it is worded. And **one identification of the boundary is stated where the obligation is administered**, so an observer standing at a candidate close can decide whether this is it. The second limb is what the first cannot reach: a boundary nobody is giving up can still stop being identifiable, and then it arrives with nobody deciding anything — the abandonment clause fires on a destination **given up**, not on one whose identity two live statements disagree about. Abandonment is a one-time predicate on a boundary's wording; identifiability is a standing property of the record, and a later decision can break it without touching the row that depends on it.
- **A boundary may restore an instrument and may never spend one.** Returning a suspended row to service carries no evidence, so a boundary is the right trigger for it; a re-base is nothing but evidence, so it is triggered by the reading and never by the boundary that happens to precede the reading. The asymmetry is not a preference: a restored equality has exactly **one** admissible value, because the old one would leave the instrument permanently and uninformatively red, while a ceiling has two — the old one bounds perfectly well and is the default. So the boundary chooses only the moment.
- **A restoration is a reading, and the rule that records a figure names who reads it.** A restoration reads the new figure against **the figure the suspension recorded** and states the interval's drift as attributable to named landed changes or not, in the pass that performs it — the same predicate this section already uses for erosion. **An unattributable interval is a finding before the restoration is a declaration.** What this refuses is a substitute condition standing where the read was not taken: that the rows were _inert across the restoring pass_ is a scope tripwire, true of a restoration nobody could account for and false of one perfectly accounted for. A rule that requires a figure to be written and requires nobody to read it has a write and no read, and the record it produces is consulted by nobody until it is wrong.
- **A suspended row states the capability it withdraws, never the coverage that remains.** Suspending a control names what stops being checked, with **the last figure it produced** — the figure itself, not a delta against a baseline held in another table — and the boundary at which it returns. It does not assert what other rows still cover. That claim is written by the pass with the least interest in falsifying it, no instrument checks it, and from then on it is what every reader consults _instead of_ the instrument — one such sentence stood in three records that agreed with each other, was read by two review lenses without being tested, and named as the surviving detector a row that measures a different package.
- **The withdrawal is stated against what the instrument asserts, and it is stated completely.** _In the instrument's own vocabulary_ presumes there is one; an instrument commonly describes itself more than once — a field's docblock giving the motivating case, the function performing the detection giving the general one — and **the assertion is the authority**, because it is what will and will not fire. Taking the narrower self-description understates the loss. The statement is guarded in **both** directions for the same reason: overstating what remains and understating what went are the identical failure, a reader consulting the sentence instead of the instrument and believing less was lost than was.

---

# Litmus test

For every suspicious piece of runtime code, ask the gate first:

> **Is this state reachable through correct use of the public contract?**

**If it is not, you are finished** — the code is a deletion candidate and the second question is never asked. Only for a state that survives:

> **What library-owned invariant requires this code to exist at runtime?**

Neither of them is _what bad thing could a consumer theoretically do?_ nor _what would we go on to compute if they did?_

The code is a strong deletion candidate if the answer is any of: "the type system already prevents it"; "only an integrator ignoring the documented contract can get here, and the library is left holding nothing"; "the consumer would only break their own code"; "the failure it describes cannot actually happen"; "this was added for a nicer error"; "this string is the only thing telling two same-coded failures apart"; "this mirrors state we already have"; "this supports an API we deleted"; "this only makes the implementation more generic".

**One answer looks like a rebuttal and is not one**: _"an integrator could only reach this by ignoring the contract — but the library would then keep operating on state it owns, or hand a third party a value its own contract calls well-formed."_ The first half has already ended the matter. Clause (b) speaks only about input the contract **admits**. If you want that check, the argument to make is that the input is admitted — and that argument is made in the contract, not here.

# Order of attack

1. remove nannying and redundant runtime validation — **reachability is a gate: unreachable through correct use, stop and delete; ownership is asked only of what survives** (§1.1);
2. remove compatibility and dead public/runtime vocabulary;
3. reduce shipped diagnostic payload to identities, and gate what only your own defect can produce;
4. remove duplicate state and unnecessary carriers;
5. inspect single-use abstractions and wrappers;
6. inspect runtime genericity and indirection;
7. inspect module boundaries and optional-feature leakage;
8. inspect copies, intermediate objects and repeated shape conversions;
9. only then consider local syntax-level simplification;
10. measure every meaningful change by composition;
11. re-base budgets only after the remaining size is understood and accepted.

**Step 3 is placed rather than appended.** Diagnostic payload reads like syntax and behaves like machinery: deleting an explanation changes nothing a program can observe, which is what puts it above step 9 and beside step 1.

# Definition of success

A successful size pass leaves the library:

- behaviorally identical;
- **no slower in latency-sensitive runtime paths unless an explicit measured trade-off was accepted**;
- easier or no harder to understand;
- at least as type-safe;
- **defensive only where the state is reachable through correct use of the contract _and_ the library would otherwise corrupt state it owns or publish a malformed value under its own name** — both, never either;
- with every shipped diagnostic attributable to something outside the library, and every gated one to something inside it;
- no more coupled across optional features;
- smaller in the compositions that actually pay for the removed machinery;
- with every remaining significant byte attributable to an accepted runtime responsibility.

The target is not the smallest code we can write. The target is the **smallest runtime the contract actually requires**.

---

# Change record

What this document used to say, and what changed it, so a measurement already made is not commissioned twice. Evidence lives in the package records. Section numbers are permanent, so every entry names one.

| Date | Section | Change |
| --- | --- | --- |
| 2026-08-24 | §1.3 | **Withdrawn:** _development-only diagnostics are preferable when they can be removed from production output._ False whenever the trigger is outside the library. Replaced by gating on **provenance** rather than audience |
| 2026-08-24 | §4 | **Withdrawn:** _avoid exported numeric phase/state/failure constants **unless** they are part of the supported consumer contract._ The rule was argued on bundle size and the premise was measured false; the `unless` clause becomes the rule, now resting on surface, permanence and install weight. Record: `packages/drag2/.plan/reviews/phase-23/failure-vocabulary-cost-claude.md` at `0870abd75` |
| 2026-08-24 | §16 | **Added:** diagnostic payload as a removal class in its own right, ranked ahead of syntax work |
| 2026-08-25 | §1.1 | **Withdrawn:** _runtime validation is justified only when it protects a library-owned invariant that cannot reasonably be expressed or enforced elsewhere._ Ownership is the right second question and the wrong first one. Replaced by **reachability**, and then by reachability as a **gate**, because merely ordering the two lets ownership rescue a check reachability already rejected |
| 2026-08-25 | §1.2 | **Added:** a constraint the compiler cannot state is still a constraint, and writing it down is what puts the input outside the contract |
| 2026-08-25 | §13 | **Clarified:** deleting a nannying check is not a failure-semantics change; a **documented** no-op is the exception and stays |
| 2026-08-26 | §18 | **Removed** the live byte figures from the worked example; the rule they illustrated is unchanged |
| 2026-08-26 | — | Amendment narrative, dates and struck wording moved into this section; section numbers declared permanent |
| 2026-08-29 | — | `CODE_OF_SIZE.md` and `.agents/docs/code-style.md` merged here as Part II and Part I. Section numbers carried over unchanged; §1.1's worked audit narratives dropped to the records that already hold them |
| 2026-09-08 | §18 | **Added:** a lifecycle boundary somebody performs satisfies the observer preference, tested by whether its abandonment is also an act; and a boundary may restore an instrument but never spend one, so a re-base is triggered by the reading. Record: `drag2:D-187` |
| 2026-09-08 | §18 | **Added:** a suspended row states the capability it withdraws, never the coverage that remains. Record: `drag2:D-187` |
| 2026-09-09 | §18 | **Added:** a restoration reads the new figure against the figure the suspension recorded and states the interval as attributable or not; the restoration rule leaves the re-base bullet, and _the last figure it produced_ means a figure rather than a delta. Record: `drag2:D-192`, `drag2:F-409` |
| 2026-09-09 | §18 | **Added:** the boundary test carries a second limb — one identification of the boundary, stated where the obligation is administered. The abandonment limb is necessary and was shown insufficient. Record: `drag2:D-192`, `drag2:F-410` |
| 2026-09-09 | §18 | **Added:** a withdrawal is stated against what the instrument **asserts** rather than a docblock's motivating case, and guarded in both directions — understated withdrawal is the same failure as overstated residue. Record: `drag2:D-192`, `drag2:F-411` |
| 2026-11-06 | Part I, Naming and self-documentation; Comments and JSDoc | **Added:** the reusable naming and English guide from the owner-directed terminology pass (`packages/drag2/.plan/terminology-ste-brief.md` at `0870abd75`), with comment reduction and preservation of factual meaning. Applies to new work; existing records are not rewritten |
| 2026-11-06 | §1.1 | **Changed:** the failure path is named per package, because `@ydinjs/drag` has no `onError`. It used to say _the normal `onError` path_. Record: [`00-index.md`](packages/drag/.plan/decisions/DRD-3.md) DRD-3 |
| 2026-11-07 | Reading one entry | **Corrected:** the resolvable scopes are named by the script's scope map. The text said _`drag2` is the only scope this build resolves_, which was already false for `repo`. Record: [`00-index.md`](packages/drag/.plan/decisions/DRD-23.md) DRD-23 |
| 2026-11-08 | Part I, TypeScript | **Added:** the preference for `type-fest`'s utilities over equivalent handwritten types, stated by the owner. It corrects a reading of `DRD-27` that took the removal of `type-fest` from `@ydinjs/drag` as a rule. Record: [`00-index.md`](packages/drag/.plan/decisions/DRD-29.md) DRD-29 |
| 2026-11-08 | Part I, TypeScript | **Changed:** at the owner's direction, implementation contracts use interfaces, including contracts currently implemented by object literals. This replaces the preference for `type` except where a class already implements it. The blanket `Readonly<>` guidance now distinguishes data records from implementation interfaces; interface data properties remain `readonly` unless mutation is required |
| 2026-11-08 | Part I, Class encapsulation | **Added:** at the owner's direction, mutable class state is private and public fields are read-only. Read-only interfaces and reference bindings do not permit exposing writable class-owned state |
| 2026-11-09 | Part I, TypeScript | **Clarified:** interfaces describe intended implementation contracts. Library-created object values remain types even when they contain functions. Method presence and lint behavior do not determine the declaration kind |
| 2026-11-15 | Reading one entry of a record; §1.1 | **Changed:** the resolver is `.scripts/entry.sh`, and a retired scope resolves at the commit its scope row names. The examples read drag's record. §1.1 names only drag's failure path. Links into drag2 name its paths at `0870abd75`, or its entries by `drag2:` address. Record: `repo:RD-5` |
| 2026-11-18 | Part I, Dependencies of a published package | **Added:** which manifest field each package goes in, `@types/*` packages included, on the owner's request after `repo:RF-51` (material-x's React typings imported React by an absolute path). Record: `repo:RF-51` |
| 2026-11-18 | Part I, Language and platform | **Added:** material-x's browser floor, the current stable release of each engine, on the owner's answer to the question `repo:RF-43` left open. No document stated a floor before. Record: `repo:RD-20` |
| 2026-11-20 | Part I, Dependencies of a published package | **Added:** a peer that another peer depends on takes a range covering what that peer's range declares, and its floor moves with that peer's floor. Also added: a prerelease is inside a range only when the range names one. Neither was stated before. Record: `repo:RF-55` |
| 2026-11-21 | Part I, Shadow tree structure | **Added:** at the owner's direction of 2026-11-21, relayed by the coordinator, a host is `display: contents` only so that a native element with behavior of its own is the box, and a shadow tree has as few elements as CSS allows, within reason for the CSS and JS size. No document stated either before. `accessibility.md`'s list item lines describe the list's current structure, and `repo:RF-68`'s unit revises them. Record: none yet; a `repo:RD-` entry is proposed for the main slot's architect |
| 2026-11-21 | Part I, Parent and child components | **Added:** at the owner's direction, a parent component and its children are linked through context, not through a registry. A map from an element to its own parts isn't covered. No document stated it before. Record: the owner's direction in [`list-sortable-plan.md`](https://github.com/ausginer/material-x/blob/6214e3b57/.plan/list-sortable-1/list-sortable-plan.md) at `6214e3b57`, and `repo:RF-69` for how a child resolves the context |
| 2026-11-21 | Part I, Language and platform | **Changed:** on the owner's decisions, the floor and the source rule are current Baseline before a package's 1.0.0, whatever year a feature became Baseline. From 1.0.0, each major version pins the Baseline of an ended year, and source uses only what it includes. Each package whose code runs in a browser states this in its manifest's `browserslist` field by its first release. The rule used to say _Use **Baseline-2025** features_, which forbade `field-sizing` (Baseline since June 2026). The floor used to be _the current stable release of Chromium, Firefox and Safari_ for material-x only, and a browserslist was to replace it. Record: `repo:RD-20`, `repo:RD-27` |
| 2026-11-26 | Reading one entry of a record | **Changed:** a decision is a file of its own in its scope's `.plan/decisions/`, read with `cat`, and a scope's decisions are listed by title with `grep`. The `awk` idiom reads an entry of an index, such as a finding. It used to read `drag:DRD-13` from drag's index, which held every decision. Record: `repo:RD-64` |
| 2026-11-26 | Part I, Shape | **Added:** an event with data of its own is a named class extending `Event`, and every other event is a plain `Event`, each with its flags stated where it is dispatched or in its class. `@ydinjs/core`'s `createEventNotifier` and `DEFAULT_EVENT_INIT` were the shared factory and defaults, and they are deleted. No document stated it before. Record: `repo:RD-52`, `repo:RF-117` |
| 2026-11-29 | Reading one entry of a record | **Changed:** a finding is an issue, `#N`, read with `.scripts/finding.ts`, and the registers' findings are frozen. The `awk` idiom reads a frozen finding. The section used to list a finding among a record's `####` entries. Record: `repo:RD-56` |
| 2026-11-29 | Reading one entry of a record | **Added:** a new entry's number comes from `.scripts/next-id.sh`, which any architect runs in any slot. No document named how a number is chosen: the main slot's architect, the only one who minted, read the highest number by hand. Record: `repo:RD-76` |
| 2026-11-30 | Part I, CSS | **Added:** a component's `:host` styles are defaults that a page rule overrides, with no `!important` against the page and no element added only to keep page rules out, and a page undoes its universal reset with the package's restore file. No document stated it before. `mx-divider` and `mx-card` declared `!important` against a page's universal reset (`repo:RD-70`, `repo:RD-53`). Record: `repo:RD-78` |
| 2026-11-30 | Part I, Shadow tree structure | **Changed:** the third bullet names `architecture.md`'s categories of material-x components, which replace the `.host` invariant and its exceptions. It said that these rules don't change the `.host` invariant, and that a template change states which case of the invariant the component is in. Record: `repo:RD-81` |
| 2026-12-05 | Part I, Component encapsulation | **Added:** at the owner's direction, a component takes account of its host, its own shadow tree and the elements assigned to its slots, and of nothing else in the tree around it. An exception is a decision, and no component offers or forwards an API that names another element, such as `popovertarget` or `commandfor`. No document stated it before. Record: `repo:RD-125` |
| 2026-12-05 | Part I, Parent and child components | **Changed:** at the owner's direction, a parent tracks its own children among its slots' elements and updates them through the child's package-internal accessors, with custom states for what only it gives, and no context links them. It said that a parent and its children are linked through context, the parent calling `useProvider` and each child `useContext`, and that a child resolves the context through the DOM tree when it connects, once the parent it names is defined. The ban on a module-level registry stands. Record: `repo:RD-125` Q1, `repo:RD-126` |
| 2026-12-05 | Part I, Component encapsulation | **Clarified:** a global attribute that the page writes on the host, such as `aria-labelledby`, is the host's, and a component may give its host's reflected element references and `labels` to an element of its shadow tree, reading nothing of the referenced elements. The section said nothing of it. Record: `repo:RD-125` |
| 2026-12-05 | Part I, Class encapsulation; Shape; CSS | **Added:** at the owner's direction in his review of 2026-12-05, a custom element's logic is in its constructor, with a `#private` member only for a member outside it that reads one; a value gets one name, and a component uses the shadow root that its core returns; a component's sheet nests its rules under a host selector that they share. No document stated them before. Record: `repo:RD-128` |
| 2026-12-05 | Part I, Naming and self-documentation | **Added:** at the owner's direction in his review of 2026-12-05, a kebab-case module in a material-x component's directory is an element's entry or a trait's module, and every other module there is named after what it exports. No document stated it before. Record: `repo:RD-131` |
| 2026-12-05 | Part I, Shadow tree structure | **Added:** at the owner's direction in his review of 2026-12-05, a component's template holds every element of its shadow tree, no code moves a node to another parent, a helper adds and finds no element and takes each as an argument, and a shared core is split into a function that gives the shadow root and one that takes the elements. No document stated it before. Record: `repo:RD-129` |
| 2026-12-05 | Part I, Shape | **Clarified:** an element whose base class's constructor calls `useCore` gets no root back, and reads `this.shadowRoot` where it needs the root, once. The rule said only that a component uses the shadow root that its core returns rather than reading `shadowRoot` again, and named no case where the core returns none. Record: `repo:RD-128` |
| 2026-12-06 | Part I, Parent and child components; Class encapsulation | **Changed:** a parent finds its children among its slots' elements, no child is held by more than one parent at once, a parent joins a child through the child's accessor, which first runs the release that the holding parent registered, and no published declaration names an accessor. The access rule names a child's internals, and a parent reads and observes a child's attributes, public properties and custom states as it does any assigned element's. The section named `useProvider` and `useContext`, which `@ydinjs/core` no longer has, and said nothing of the hold. Class encapsulation's example of a package-internal accessor is `TextFieldCore`'s `input`, where it was `mx-option`'s `label`, which no longer exists. Record: `repo:RD-126` |
| 2026-12-08 | Part I, Exact dependency versions | **Added:** the `dependencies`, `devDependencies` and `optionalDependencies` of every workspace manifest, and the root's catalog entries and `overrides` values, are exact versions, while `peerDependencies` and `engines` are ranges, and the root `lint` recipe checks it. No document stated the rule before. Record: #648 |
| 2026-12-15 | Part I, Component listeners | **Added:** a component adds its listeners on its own host and shadow tree once, when it is constructed. The section also states their order against the page's listeners, where work in place of a native activation behavior runs, what a listener does while the host is out of the document, and how a `click` aimed at the host is replaced. No document stated it before. Record: `repo:RD-176` |
| 2026-12-20 | Part I, Enumerated attributes | **Added:** each state that an enumerated attribute of a material-x component selects has a keyword, the default included, and with no other source of the value that keyword selects the same state as the attribute's absence. The attribute's type, its `@attr` lines and its stories name every keyword. A value that isn't a keyword is outside the contract, and no component checks it. The rule names no custom state, and an attribute that a component passes to a native element takes the native keywords. No document stated it before. Record: `repo:RD-194` |
| 2026-12-21 | Part I, Pointer gestures | **Added:** at the owner's direction, a pointer gesture in the monorepo is a behavior on `@ydinjs/drag`'s `draggable`, and one that `draggable` can't express is a decision in drag's record first. The section says what counts as a pointer gesture and what is out of scope. No document stated it before. Record: `repo:RD-210` |
| 2026-12-22 | Part I, Shape | **Changed:** at the owner's direction in his review of 2026-12-21, a second name for a value is allowed only for a call's or a getter's result or for the state of something that is written later, a kept variable has a comment, a found element is assigned straight to its private field, and an event's fields are destructured in the parameter. **From the decision, which doesn't say that they are the owner's:** a variable that holds a new value is outside the rule, a call's result needs no comment, the shadow root and an event's fields have rules of their own in place of the case of a getter, no statement destructures a parameter of any kind, a size measurement isn't a reason for an alias, and outside `@ydinjs/core` and `@ydinjs/material-x` the variables from before the rule stay. The section let a variable stay also when it narrows a type, and asked for no comment. Record: `repo:RD-206` |
| 2026-12-22 | Part I, Class encapsulation | **Changed:** at the owner's direction, a constructor finds its elements and connects hooks, calls no `use`, and each hook is a file of its own in a `hooks/` folder. **From the decision, which doesn't say that they are the owner's:** a hook returns only what its caller uses, a value that several hooks share stays in the constructor, a lifecycle callback that is all there is takes a hook of `@ydinjs/core`, where a hook that several components use is, which hooks stay outside the `hooks/` folders, and §2.1 doesn't inline a hook. The section kept the element's state in the constructor's local variables, with its handlers as closures over them. Record: `repo:RD-205` |
| 2026-12-22 | Part I, Component encapsulation | **Added:** at the owner's direction, a component follows its own known attributes through `observedAttributes`, a `MutationObserver` observes a shadow tree only, with the exceptions that he named, and a component calls `internals` only on its own host. **From the decisions, which don't say that they are the owner's:** a hook names its host `host`, and an exception to the rule on `internals` is possible and states its reason. No document stated them before. Record: `repo:RD-207`, `repo:RD-204`, `repo:RD-209` |
| 2026-12-22 | Part I, Parent and child components | **Changed:** at the owner's direction, a parent gives its children values through one protocol, `ChildContext`, and the child alone writes its states. **From the decision, which doesn't say that they are the owner's:** the protocol's form, which is one token for each kind of child and for every kind of parent, a typed method for each question or command, and one callback for a change; and `menuItemLabels` outside the rule. The section let a parent write a custom state on the child's internals, under a name that the child never writes, through an accessor of its own for each link, and let it observe a child's attributes. It also said that no context links the two, which meant a context in which the child looks its parent up. Record: `repo:RD-204`, `repo:RD-207` |
| 2026-12-22 | Part I, Shadow tree structure | **Added:** a template includes a shared part with an include comment. No document stated how a template takes a part. Record: `repo:RD-208` |
| 2026-12-22 | Reading one entry of a record | **Changed:** a finding is read with `.scripts/finding.sh`, which starts the same code. The section named `node .scripts/finding.ts`, and that file moved to `.scripts/records/`. Record: `repo:RD-224` |
| 2026-12-25 | Part I, Shape | **Changed:** at the owner's direction, a second name for a value is also allowed for a read taken out of a hot loop, with a comment that names the loop. **From the decision:** the variables of `@ydinjs/drag` from before the rule no longer stay. The section had two cases, a call's or a getter's result and the state of something that is written later, and its example of a variable that stays was a read that `@ydinjs/drag` takes out of a loop. Record: `repo:RD-206` Q1 |
| 2026-12-26 | Part I, Naming and self-documentation | **Added:** the form of a story file's title, whose section is the component's category on the site, and what a `LinkTo` names. No rule said how a title is written, and the titles had three styles. Record: `repo:RD-258` |
| 2026-12-26 | Part I, Shadow tree structure | **Added:** at the owner's direction, one part of a component is always the same element, and no state or attribute replaces it with another. It is an old decision of his, and the reason that `mx-text-field` and `mx-multiline-text-field` are two components. **From the decision, which doesn't say that it is the owner's:** two icons in one button are what the part shows, and don't break the rule. No document stated it before. Record: `repo:RD-259` |
| 2026-12-26 | Part I, Comments and JSDoc | **Added:** a pointer to the rule for how a JSDoc is built, which `documentation.md` §5.4 owns. No document stated the rule before. Record: `repo:RD-260` |
| 2026-12-28 | Part I, CSS | **Added:** a registered custom property that moves a length holds a number. No document stated a form, and `repo:RD-156`, which has registered lengths, was the pattern that two units copied. Record: `repo:RD-265` |
| 2026-12-28 | Part I, CSS | **Added:** how a sheet takes a size from a container unit. No document stated a form, and the linear progress indicator and the carousel's labels were wrong in WebKit under a `zoom`. Record: `repo:RD-274` |
| 2026-12-30 | Part I, Component listeners | **Added:** at the owner's direction, a component reacts to an event of its child either before the page's listeners or after them, and which of the two follows from what it needs to know. No document said how to choose, and three units repaired one menu that acted after them. Record: `repo:RD-281` |
| 2027-01-01 | Part I, CSS | **Added:** a rule whose `:has()` stands on an element of the shadow tree has no `:host` in front of it, which is also an exception to the rule on nesting. No document named the limit of Firefox, and the repair of #1195 met it. Record: `repo:RD-298` |
| 2027-01-02 | Part I, CSS | **Added:** the declaration beside a `forced-color-adjust` that changes with a state. No document named the limit of Chromium, and seven elements had the fault of #1401. Record: `repo:RD-299` |
| 2027-01-02 | Part I, Component listeners | **Corrected for #813:** a capture listener that the component's own constructor adds before it calls `useClickActivation` also sees both clicks. The section named only the listeners above the host and those from before its construction. Record: `repo:RD-176` property 8.1 |

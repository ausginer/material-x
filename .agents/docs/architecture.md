# Architecture

## Overview

This repository is the `@ydinjs` Web Components system. Its packages are designed together: `@ydinjs/core` supplies the runtime primitives, `@ydinjs/tproc` resolves and emits Material Design tokens, and `@ydinjs/material-x` composes both into Material Design 3 Expressive components.

The workspace also contains build-time packages: the private `@ydinjs/vite-traits-plugin` is the required compiler step that flattens trait compositions, the private `@ydinjs/vite-custom-element-assets` package transforms component CSS and HTML assets, and the private `@ydinjs/macros` expands decorators and calls at build time, in Vite and tsdown. The three work on Windows as on Linux, and the job `windows` of `verify` runs their tests there (`repo:RD-231`).

## Project layout

```
/
├── packages/
│   ├── core/                         # @ydinjs/core runtime primitives
│   │   └── src/
│   │       ├── element.ts            # ControlledElement, use()
│   │       ├── attribute.ts          # Bool, Num, Str converters
│   │       ├── controllers/          # lifecycle and platform behavior
│   │       ├── traits/               # composition, attribute traits, shared traits
│   │       └── utils/
│   ├── tproc/                        # @ydinjs/tproc token processor
│   │   ├── src/                      # token pipeline and store reader
│   │   ├── scripts/                  # token store update script
│   │   └── tokens/                   # committed token store
│   ├── material-x/                   # @ydinjs/material-x components
│   │   ├── src/                      # component source and styles
│   │   └── tests/                    # browser, spec, visual, and Node tests
│   ├── vite-traits-plugin/           # @ydinjs/vite-traits-plugin
│   └── vite-custom-element-assets/   # private Vite asset transforms
├── .scripts/                         # the commands called by their path, with their tests
│   ├── build/                        # Vite and tsdown configuration, package files, CSS tools
│   ├── checks/                       # what CI and the `just` recipes check or measure
│   ├── coordinator/                  # the code of `coordinator.sh`
│   ├── dev/                          # tools for a developer's machine
│   ├── docs/                         # the documentation site and Storybook
│   ├── m3-spec/                      # the Material 3 spec copy's tools
│   ├── records/                      # the code of `entry.sh`, `next-id.sh` and `finding.sh`
│   ├── shared/                       # modules that more than one folder uses
│   └── vitest/                       # the test configuration and what it loads
├── nx.json                           # workspace task orchestration
└── package.json                      # workspaces, installed with aube
```

**The root of `.scripts/` holds only commands, each a script that somebody or an instruction calls by its path.** A command's shell file stays there and its code is in a folder. Every other script goes in the folder of its purpose, with its tests and their fixtures. A module that only the tests of several folders use goes in `vitest/` ([`repo:RD-224`](../../.plan/decisions/RD-224.md)).

## Core runtime: `@ydinjs/core`

**`@ydinjs/core` holds universal utilities, which anyone building a design system can use,** whatever the number of their users in this repository. **material-x's `src/core/` holds the code that material-x's components share and that means nothing without material-x,** such as its styles, its ripple and its token-bound helpers. So _"it has no second user"_ is a reason against `src/core/`, and never against `@ydinjs/core`.

**A workaround with a deletion condition stays where its users are until the condition holds,** and is deleted with it, even when it would be universal. In `@ydinjs/core` it would be a public export, and deleting one breaks the consumers that import it ([`CONTRIBUTING.md` §4](../../CONTRIBUTING.md#4-public-runtime-vocabulary-is-governed-by-surface-and-permanence)). Today these are material-x's `FocusForwarding`, `useHasSlottedPolyfill` and `useAriaNotifyPolyfill`. The components whose shadow root delegates focus and whose host is `display: contents` need `FocusForwarding` until Firefox delegates focus through such a host ([`repo:RF-33`](../../.plan/00-index.md)). `mx-split-button` and `mx-input-chip` use it in every engine, and the unit that deletes the trait gives each a `focus()` of its own.

The owner stated what each package is for on 2026-11-26, and decided the workarounds on 2026-11-27 ([`repo:RD-75`](../../.plan/decisions/RD-75.md)).

### Base element

`ControlledElement` from `@ydinjs/core/element.js` extends `HTMLElement` and provides the small component lifecycle:

- `use(host, controller)` registers lifecycle controllers.
- `internals(host)` exposes `ElementInternals` for ARIA and custom states.

### Traits and attributes

Traits are plain classes in two layers, instead of deep runtime inheritance. [`trait-flattener-plugin.md`](trait-flattener-plugin.md) describes how the build joins them.

- **Layer (a), `@ydinjs/core/traits/composition.js`,** knows nothing of elements. A trait extends a bound, `bound()`, and is decorated `@trait`, which the build compiles. A component names its base and its traits in the annotation of a constant, `const XBase: Composed<typeof Base, [typeof A, typeof B]> = compose(Base)`, which one class extends. The build replaces the constant with the base, copies the traits' members in list order, merges statics by their declared kind and brands the class. Any other key has one source: the component when it defines the key, and otherwise the last trait that supplies it.
- **Layer (b), `@ydinjs/core/traits/attribute-traits.js`,** is optional sugar for elements: `@attribute(Converter) accessor name!: T` in a class whose only decorator is `@trait`, lowered in the trait's own build to a getter and a setter, a static `observedAttributes` and the trait's converter table, which a consumer reads as `converters(Trait)`. It also exports the bounds `AnyElement` and `Controlled`, and `Props`.
- Shared traits include `Disableable`, `Valuable`, `Checkable`, `Linkable`, `Nameable`, `Selectable`, `Typeable` and `Validatable`. `Validatable` gives a form-associated element a native control's validation surface, with validity set only through `setCustomValidity` and the error display only through `error`.
- A material-x component's trait is declared in a module of its own, named after the trait in kebab case beside the component, such as `fab/fab-like.ts`, and not in the component's entry, so the published entry doesn't carry or export the trait class (`repo:RD-79`).

`@ydinjs/core/attribute.js` supplies converters that bind HTML attributes to properties: `Bool`, `Num`, and `Str`.

### Controllers

Controllers from `@ydinjs/core/controllers/*.js` attach behavior without subclassing. Key controllers cover shadow DOM, attributes, ARIA, connection lifecycle, mutation and resize observers, roving tabindex, and CSS property propagation. A component adds its listeners itself, as [`CONTRIBUTING.md`, _Component listeners_](../../CONTRIBUTING.md#component-listeners) says.

## Tokens: `@ydinjs/tproc`

`@ydinjs/tproc` owns the Material token pipeline and its upstream M3 database. Components consume it through package imports such as `@ydinjs/tproc/index.js` and `@ydinjs/tproc/selector.js`.

The pipeline reads tproc's committed token store, resolves aliases for the active theme and tags, constructs token packages, applies explicit state inheritance and adjustments, and emits CSS custom-property declarations. `TokenPackageProcessor` is the main DSL for grouping, extending, filtering, and packing component token sets.

The store is `packages/tproc/tokens/`, converted from Material's design-system database by `packages/tproc/scripts/update-tokens.ts`, which is its only writer. The reader is `packages/tproc/src/store/`. Use the `use-tokens-db` skill for any store or token-source work.

## Components: `@ydinjs/material-x`

Each component combines the core runtime and token processor:

1. Define a `*Core` with `@ydinjs/core` traits.
2. Define the public custom-element class that extends the core.
3. Wire its template, shadow DOM, ARIA, and component behavior with `useCore()` or a component-specific helper.
4. Import `@ydinjs/tproc` token packages from the component's styles.
5. Register the element with `customElements.define('mx-*', Class)`.

**Each component is in one of five categories, chosen by the native element whose behavior it needs.** The category says which element is the component's box, which element takes focus, and whether the component has `.host`. The class `host` is only on an element that stands for the host in the shadow tree: a native container's native element, and the root of a composite whose host is `display: contents`. The visible box of `mx-carousel-item`, a host box, has it too, because the three items of the carousel share a sheet. The shared styles and helpers keyed on `.host` serve native containers and that box only. The button family's focus indicator and focus layer draw on `.host:focus-visible`, and the shared elevation draws its three boxes on `.host`. `mx-card` and `mx-list-item`, which are host boxes, and `mx-input-chip`, a native control whose host is its box too, draw the same three layers on their hosts from a sheet that they share (`packages/material-x/src/core/styles/elevation/host-box.styles.css`). Each native container's constructor finds its native element as `.host`. Delegated and forwarded focus lands on a native container's `.host`, except in `mx-search-view`, where it lands on the search field, and `mx-dialog`, `mx-modal-date-picker`, `mx-bottom-sheet`, `mx-side-sheet` and `mx-snackbar` delegate and forward no focus. A composite's `.host` takes no focus. If a native container's template puts an element of its own beside `.host`, or wraps it in anything but a layer, which the next item describes, these break without an error. The three items of `mx-carousel` are the one exception, which [`repo:RD-159`](../../.plan/decisions/RD-159.md) property 7 states: their `.host` is inside elements that hold it still against the scroll and place it, and the items' sheet is written for that ([`repo:RD-222`](../../.plan/decisions/RD-222.md) property 14). Another component that wants it is a question for the owner. The owner stated the `.host` invariant on 2026-11-17 and decided its exceptions on 2026-11-18 ([`repo:RF-43`](../../.plan/00-index.md)), directed the case of a host that is its own box on 2026-11-21 ([`repo:RF-68`](../../.plan/00-index.md)), replaced them with these categories on 2026-11-30 ([`repo:RD-81`](../../.plan/decisions/RD-81.md)), and decided on 2026-12-11 what a native container's element is and when its host has a box ([`repo:RD-159`](../../.plan/decisions/RD-159.md)), and added the wrapper ([`repo:RD-161`](../../.plan/decisions/RD-161.md)). He widened the composite on 2026-12-22 ([`repo:RD-226`](../../.plan/decisions/RD-226.md)).

- **Native container.** The component's semantics or behavior come from a native element that can hold the component's parts: a `<button>`, an `<a>`, a `<dialog>` or a `<div>` that is a manual popover. That element is the shadow root's first root element, and has the class `host` and the part `impl`. Only slots stand beside it, each for parts of the component that the native element can't hold, as `mx-list-button-item`'s and `mx-list-link-item`'s `actions` slot holds the item's interactive actions ([`repo:RD-146`](../../.plan/decisions/RD-146.md) property 1). One element of the component may be around a `<dialog>` that can be modal, when the component draws its own closing: the layer, a `<div popover="manual">`, which is then the root element. It keeps the dialog's place in the top layer until the closing has been drawn, and its backdrop is the scrim. For the standard side sheet the layer isn't shown and is `display: contents`, so the dialog is a box of the page's layout. The layer takes no press, and the component's sheets give the open dialog no `pointer-events`, so the page's applies. [`repo:RD-159`](../../.plan/decisions/RD-159.md) property 6 names the components that may have it, and another one is a question for the owner. A slotted element of the page takes and draws its own focus, so the rules keyed on `.host` don't apply to it. Because the native element comes first, Tab reaches it before an element in a slot beside it. `focus()` on the host reaches it in any order, because an element in a slot is the host's child and never the shadow root's focus delegate. A component with a slot beside its native element has a host that is a box, so its parts don't become separate items of the page's layout. A slot of an element of the page that the host wraps makes the component a wrapper. Where focus goes depends on the element:
  - **A `<button>` or an `<a>`** is the focus target: the shadow root delegates focus, and `focus()` on the host reaches it.
  - **A `<dialog>`'s** focus target is the element that opening the dialog focuses, which the component's decision names. In `mx-search-view` it is the search field, which `focus()` on the host also reaches ([`repo:RD-113`](../../.plan/decisions/RD-113.md)). In `mx-dialog` it is the element that [`repo:RD-151`](../../.plan/decisions/RD-151.md) property 5 chooses, which `focus()` on the host doesn't reach, because `mx-dialog`'s shadow root delegates no focus. In `mx-modal-date-picker` it is the selected day, else today, else the nearest day that the calendar has, and with `mode="input"` the text field ([`repo:RD-218`](../../.plan/decisions/RD-218.md) properties 9 and 11). Its shadow root delegates no focus either. In `mx-bottom-sheet` it is the element that [`repo:RD-197`](../../.plan/decisions/RD-197.md) property 7 chooses, and its shadow root delegates no focus either. In `mx-side-sheet` it is the element that [`repo:RD-221`](../../.plan/decisions/RD-221.md) property 8 chooses, and its shadow root delegates none either.
  - **`mx-snackbar`'s popover** takes no focus. Its slotted elements take focus in the page's order, and `focus()` on the host reaches none of them, because its shadow root delegates no focus ([`repo:RD-152`](../../.plan/decisions/RD-152.md)).

  The host is `display: contents`, so the native element is the component's box, unless the host carries a role, as the list items and the carousel's items carry `listitem` and `mx-snackbar` carries `status`, or the component promises a layout that the native element can't take by itself, as the interactive cards' hosts are the card's box ([`repo:RD-120`](../../.plan/decisions/RD-120.md)). Today these are `mx-button`, `mx-icon-button`, `mx-link-button`, `mx-link-icon-button`, `mx-switch-button`, `mx-switch-icon-button`, `mx-fab`, `mx-link-fab`, `mx-fab-menu-item`, `mx-button-card`, `mx-link-card`, `mx-carousel-button-item`, `mx-carousel-link-item`, `mx-filter-chip`, `mx-list-button-item`, `mx-list-link-item`, `mx-navigation-item`, `mx-tab`, `mx-link-tab`, `mx-search-bar`, `mx-search-view`, `mx-dialog`, `mx-modal-date-picker`, `mx-bottom-sheet`, `mx-side-sheet` and `mx-snackbar`.

- **Native control.** The component's semantics need a native element that can't hold the component's parts: an `<input>`, a `<textarea>`, or two `<button>`s, which can't hold each other. The host is the component's box, and the control is its focus target and has no class `host`. The control carries the part `impl`, or the part `field` in the text fields. The control's focus draws the focus indicator and the focus layer, through later siblings or the host's `:focus-within`. `mx-input-chip` has two controls, its primary button with the part `impl` and its remove button with the part `remove`, and each draws its own focus indicator ([`repo:RD-154`](../../.plan/decisions/RD-154.md)). With `removeonly`, the primary button is inert, and the remove button's focus draws the indicator along the chip's shape. A container that can give the same semantics, such as a `<button>` with a role, takes precedence, and a component that chooses one is a native container. `mx-scroll-field` has two controls and draws one of them at a time, its range or its text field. The drawn one has the part `impl` ([`repo:RD-225`](../../.plan/decisions/RD-225.md)). Today these are `mx-slider`, `mx-scroll-field`, `mx-text-field`, `mx-multiline-text-field` and `mx-input-chip`.
- **Host box.** The component's semantics need no native element of its shadow tree, or need one only in some of the states in which it draws something itself. It has no part `impl`, and no `.host` but in `mx-carousel-item`. Its host is its box, carries its layout and its styles on `:host` and its role and states through its internals, and is the element that takes focus when the component does. `mx-tabs` has its role `tablist` on its part `bar` instead, because its host holds the panels too ([`repo:RD-160`](../../.plan/decisions/RD-160.md)). `mx-fab-menu`'s host takes no focus: its parts and its items do. Its shadow root delegates focus, so `focus()` on the host reaches its FAB, open or closed, unless focus is in an item ([`repo:RD-196`](../../.plan/decisions/RD-196.md) property 2). A host box's shadow tree holds slots and the parts that the component draws. Today these are `mx-icon`, `mx-badge`, `mx-divider`, `mx-list`, `mx-sortable-list`, `mx-list-item`, `mx-card`, `mx-carousel`, `mx-carousel-item`, `mx-button-group`, `mx-connected-button-group`, `mx-fab-menu`, `mx-chip-set`, `mx-menu`, `mx-menu-item`, `mx-select`, `mx-option`, `mx-checkbox`, `mx-radio`, `mx-switch`, `mx-tabs`, `mx-tab-panel`, `mx-link-tabs`, `mx-navigation-bar`, `mx-navigation-rail`, `mx-docked-toolbar`, `mx-floating-toolbar`, `mx-top-app-bar`, `mx-loading-indicator`, `mx-linear-progress-indicator` and `mx-circular-progress-indicator`.
- **Composite.** No native element gives the meaning of the whole component. At least one of its focus stops is in another material-x component that its shadow tree holds, which is in its own category. Its other focus stops, when it has any, are native controls of its shadow tree. None of its focus stops is an element that the page puts in a slot: a component that holds such elements isn't a composite, also when it draws a material-x component beside them. The box follows from the host's role ([`repo:RD-226`](../../.plan/decisions/RD-226.md)):
  - **When the host carries a role, the host is the box.** No element of the shadow tree stands for the host, so there is no `.host` and no part `impl`. The component's decision says what `focus()` on the host reaches.
  - **Otherwise the shadow root's root element is a nested component that is the box.** It has the class `host` and takes no focus, and the host is `display: contents`.

  Today this is `mx-split-button`, whose host carries no role. Its root is an `mx-connected-button-group`, whose class `host` no shared style or helper reads. Its shadow root doesn't delegate focus, because a click beside its two buttons or between them would then focus the leading one. `focus()` on the host reaches the leading button through `FocusForwarding` (`repo:RD-203` property 3).

- **Wrapper.** The host wraps one element of the page, the first element assigned to its default slot, and is a box that takes that element's box, so the element keeps its place in the page's layout. The host carries no role. The component's own surface is a native element beside that slot, with the part `impl` and no class `host`. The component takes no focus of its own: its shadow root delegates no focus, `focus()` on the host reaches nothing, and focus stays on the wrapped element. Elements slotted into the native element take focus in the page's order after the wrapped element, and the component's decision says where focus goes when the native element closes with focus in it. No shared style or helper keyed on `.host` applies. `mx-tooltip` and `mx-rich-tooltip`, whose native element is a popover, are wrappers.

A new component's record states its category. The questions, in order:

1. Does the component need the behavior of one native element that gives the meaning of the whole component? A native element of its own shadow tree gives it when the element has a meaning of its own, as a button, a field or a `<dialog>` has, and the component's name is the element's name. A popover gives a behavior and no meaning. When another element of the shadow tree, or of a nested component's, has the same name, the outer one gives the meaning if it holds the other, as the `<dialog>` of `mx-search-view` holds its field. If neither holds the other, neither gives it. The component's value and the material-x components that it draws don't matter: a `<dialog>` can hold the field that has the value, and our buttons. If there is such an element, question 5 gives the kind.
2. Is at least one of its focus stops in a material-x component of its own shadow tree, and none of them an element that the page puts in a slot? Then it is a composite.
3. Do its semantics need the behavior of a native element of its own shadow tree whenever it draws anything itself? What the page puts in its slots isn't drawn by it. If not, it is a host box, also when it needs one only in some of its states, such as a popover that opens from a button that the component draws while it is closed.
4. Does its host wrap one element of the page in its default slot and take that element's box, with the native element beside the slot as the component's own surface? Then it is a wrapper.
5. Can the native element, or a container that gives the same semantics, hold the parts that the component draws? Then it is a native container, and otherwise a native control. An element of the page in a slot beside the native element isn't such a part.

A component that fits no category stops for the owner.

**Every component is controlled, except for what the user makes and for a surface that the component opens.** What the user's act can change has one owner ([`repo:RD-228`](../../.plan/decisions/RD-228.md)):

1. **A text, a number, a date or a time that the user makes is the user's.** Typing or dialling changes it, `value` reads it, and the consumer may set it. This is the text of `mx-text-field`, `mx-multiline-text-field` and `mx-search-view`, the number of `mx-slider` and of `mx-scroll-field`, and the date of `mx-modal-date-picker`, which a press or a typed text only selects until the confirm action makes it the `value` ([`repo:RD-218`](../../.plan/decisions/RD-218.md) property 2). A controlled component would have to rewrite its field at every keystroke, or its handle at every move of the pointer.
2. **A choice among elements that the consumer wrote, and each other state that an attribute sets, is the consumer's.** These are `checked`, `indeterminate`, `selected`, the `value` of `mx-select` and of a button group, the navigation rail's `expanded` and the split button's `open`. User interaction fires events, such as `click`, `input` and `change`, and changes none of them. The consumer answers an event by setting the state.
3. **Whether a surface that the component itself opens is open, and how it is shown where the user can change that, is the component's.** `mx-menu`, `mx-fab-menu`, `mx-select`, `mx-search-view`, `mx-dialog`, `mx-modal-date-picker`, `mx-bottom-sheet`, `mx-side-sheet`, `mx-snackbar`, `mx-tooltip` and `mx-rich-tooltip` open one. No attribute opens it. The user's input, a method such as `showModal()`, `show()` or `close()`, or a timer of the component opens and closes it, and each component's record says which of them it has ([`repo:RD-72`](../../.plan/decisions/RD-72.md) property 4, [`repo:RD-91`](../../.plan/decisions/RD-91.md) property 4, [`repo:RD-113`](../../.plan/decisions/RD-113.md) property 3, [`repo:RD-151`](../../.plan/decisions/RD-151.md) property 3, [`repo:RD-152`](../../.plan/decisions/RD-152.md) property 4, [`repo:RD-155`](../../.plan/decisions/RD-155.md) property 6, [`repo:RD-196`](../../.plan/decisions/RD-196.md) property 12, [`repo:RD-197`](../../.plan/decisions/RD-197.md) property 3, [`repo:RD-218`](../../.plan/decisions/RD-218.md) property 9, [`repo:RD-221`](../../.plan/decisions/RD-221.md) property 3). How a surface is shown is, for example, the `expanded` of `mx-bottom-sheet`, a property that its drag handle and the page change and no attribute sets, and the view of `mx-modal-date-picker` that the user switched to. An attribute that chooses the surface's form, such as `layout`, or the view that each opening starts with, such as `mode`, is the consumer's, by point 2.

Everything derived from one of these follows it, and nothing else changes it: custom states, such as a text field's `:state(populated)`, ARIA states, the form value, and the state of any native control inside the shadow tree. `mx-top-app-bar`'s `:state(scrolled)` is the platform's state, as `:hover` is: it follows the document's scroll position, and has none of the three owners ([`repo:RD-54`](../../.plan/decisions/RD-54.md) property 4). Which elements a component holds, and their order, isn't covered by the three points either: the elements are the consumer's, and `mx-input-chip`'s `remove` and `mx-sortable-list`'s `reorder` change none of them.

A new component's record says which of the three points applies to each thing that the user's act can change. A component whose state the points don't cover, or that departs from them, stops for the owner (`repo:RD-228` property 4).

The component package contains badges, bottom sheets, buttons, button groups, cards, carousels, checkboxes, chips, date pickers, dialogs, dividers, FABs, FAB menus, icons, lists, loading and progress indicators, menus, navigation bars and rails, radios, scroll fields, search, selects, side sheets, sliders, snackbars, switches, tabs, text fields, toolbars, tooltips and a top app bar. Its public runtime entrypoints are declared in `packages/material-x/files.json`; add or remove entries with components.

`packages/material-x/tests` mirrors the production tree. It owns browser behavior tests, tproc-backed visual-contract tests, visual-regression tests, and Material-X-specific Node tests. The core and tproc packages own their own test trees.

## Build and tooling

- **aube and NX** coordinate all `@ydinjs` packages: aube installs the `workspaces` and runs their binaries, and NX orchestrates their tasks.
- **tsdown** builds each package's entrypoints into the package root, including declarations. Most packages list them in `files.json`. `macros`, `size-limit-preset-rolldown`, `vite-custom-element-assets` and `vite-traits-plugin` name their entries in `tsdown.config.ts`, and their `files.json` feeds only the clean.
- **Vite** runs development and browser-test transforms.
- **`@ydinjs/vite-traits-plugin`** lowers layer (b) traits and flattens every `@ydinjs/core` trait composition before the remaining transforms. A build without it fails at `compose()`.
- **`@ydinjs/vite-custom-element-assets`** compiles component CSS and HTML assets, on Linux and on Windows. An error names a file as the host writes its path.

When a `@ydinjs/core` change affects Material X, rebuild core before typechecking Material X because the latter resolves built core declarations. Run package recipes from the affected package directory; `packages/core`, `packages/tproc`, and `packages/material-x` each provide `build`, `fmt`, `lint-fix`, and `typecheck` recipes.

## Drag: the consumer commits before it answers

`@ydinjs/drag` distinguishes the **temporary presentation** it owns during an operation (the lifted visual, the placeholder) from the persistent DOM the consumer renders. There is no barrier and no readiness declaration: the verdict is the acknowledgement. A consumer commits its order inside `onReorder` or `onDrop`, and returns or resolves its verdict afterwards:

```ts
async onReorder(request) {
  await commit(request); // A framework's commit, on its own schedule.
  return ReorderResolution.accept();
}
```

The placeholder and the lift hold until the verdict settles. A landing starts after presentation is released and outlives the operation, and no terminal waits for it. `packages/drag/.plan/contract.md` DRI-9 owns the order, and `drag:DRD-1` the single-pass control behind it.

## Extension points

- **Core capability:** a universal controller, trait or utility, by the rule in [_Core runtime_](#core-runtime-ydinjscore). Add it to `@ydinjs/core` and export it through that package's `files.json`. Code that only material-x's components can use goes in `packages/material-x/src/core/`.
- **Token capability:** add or adjust an `@ydinjs/tproc` token-processing primitive or upstream table source.
- **Material component:** create a `packages/material-x/src/<component>/` implementation, consume core and tproc through their `@ydinjs/*` imports, add public entrypoints to `packages/material-x/files.json`, and add mirrored tests under `packages/material-x/tests/<component>/`.
- **Trait lowering:** extend `@ydinjs/vite-traits-plugin`; a composition it can't carry is a build error.

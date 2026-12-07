# Plan: a hook's markup as a part, composed at build with `@withParts` (`RD-136`, #565)

**Written 2026-12-06 by the architect,** on the coordinator's task for #565, after answering `RD-136`'s Q1 to Q6 (properties 6 to 12). **Recipient:** the implementer. **Branch:** `repo/template-parts-1`, at `a6587ab08` with `origin/main` merged at `78e43f05b`, which includes #560. The plan and its implementation share this branch and one pull request. **Governing records:**

- [`RD-136`](../decisions/RD-136.md), which this plan implements: properties 1 to 12;
- [`RD-129`](../decisions/RD-129.md), whose property 3 `RD-136` supersedes in part, from this unit's merge, and whose property 5 stands (`RD-136` property 9);
- [`RD-137`](https://github.com/ausginer/material-x/blob/d889d59ba/.plan/decisions/RD-137.md) property 5, read at `d889d59ba` on `repo/macros-1`: `@withParts` is built on the current plugins, not on `@ydinjs/macros`, until the families move;
- [`trait-flattener-plugin.md`](../../.agents/docs/trait-flattener-plugin.md), for how the traits plugin resolves an identifier in another module, removes what it empties, and keeps a doc in front of decorators;
- `CONTRIBUTING.md` Part I, _Shadow tree structure_.

**Starts on the owner's acceptance of `RD-136`'s answers and this plan.** No prototype stage: the owner set the surface, two functions and a marker, and C1 settles the one host behavior that could change the design. The implementer stops and reports if a row can't hold as written.

## Order against other work

#555 (slot c) and #562 (slot e) start now and change the same constructors and templates: #562 the checkbox's and the radio's, and #555 the parents that find their slotted children. This unit changes each of those files by a marker and a decorator. **It merges `origin/main` when either merges, and before its pull request opens.** A row reads every template and class by the property below, not by its line, so a template that #555 or #562 restructures keeps its marker wherever its part's element now stands. If #562 removes a template's ripple, that template loses its marker and its class its `@withParts`.

## What changes

**`@ydinjs/core`:** `src/parts.ts`, published as `@ydinjs/core/parts.js`, exports `definePart`, `withParts` and the descriptor's type, as `RD-136` property 6 says. Both functions throw when they run, with a message that names `@ydinjs/vite-traits-plugin`, as `trait`'s does. Core declares no part.

**The three hooks' modules in material-x** each declare their part beside the hook, from a `.tpl.html` file beside the module:

| Module | Descriptor | Name | Markup, as #560 put it in the templates |
| --- | --- | --- | --- |
| `core/animations/ripple/ripple.ts` | `$ripple` | `ripple` | `<div class="ripple"></div>` |
| `core/animations/notched-outline/notched-outline.ts` | `$notchedOutline` | `notched-outline` | `<div class="notched-outline">` with its three `<div>`s |
| `core/polyfills/aria-notify/aria-notify.ts` | `$ariaNotify` | `aria-notify` | `<div class="aria-notify" aria-live="polite"></div>` |

**The 21 templates** replace the part's markup with its marker, where the markup stood, and the class of the module that imports each template lists the part. The class is the module's default export. At `78e43f05b` each template is imported by that module alone (`RD-136` C3):

- `<!--#ripple-->`, `@withParts($ripple)`: `button/button`, `button/icon-button`, `button/link-button`, `button/link-icon-button`, `button/switch-button`, `button/switch-icon-button`, `card/button-card`, `card/link-card`, `checkbox/checkbox`, `fab/fab`, `fab/link-fab`, `list/list-button-item`, `list/list-link-item`, `navigation/navigation-item` (inside its `.indicator`), `radio/radio`, `search/search-bar` and `switch/switch`;
- `<!--#notched-outline-->`, `@withParts($notchedOutline)`: `text-field/text-field`, `text-field/multiline-text-field` and `select/select`. The text fields' hook runs in `TextFieldCore`'s constructor, and the class that lists the part is the one whose module imports the template;
- `<!--#aria-notify-->`, `@withParts($ariaNotify)`: `list/sortable-list`, whose hook runs through `useSortable`.

The rule behind the list: **a class lists a part when its constructor, directly or through a core, runs the part's hook on an element of its own template.** Row 9 checks it over the source.

**`@ydinjs/vite-traits-plugin`** reads the JavaScript, as `RD-136` property 10 says: it finds each `@withParts`, resolves each descriptor in the source of the module that declares it, checks property 8, reads each of the module's templates for markers, rewrites each template import that gets parts to its variant's specifier, and removes what property 7 removes. It asks the host to watch each part's module and template, so that an edit to either reaches the component on the dev server. It does this in the plugins that `viteTraitsPlugin()` returns already, and its transform order against the flattening is the implementer's.

**`@ydinjs/vite-custom-element-assets`'s `constructHTMLTemplate()`** loads a variant: it reads the template's source and its parts' sources, replaces markers as property 7 says, compiles the result as today and watches every file that it read. Its minifier configuration doesn't change. The specifier's format is the two plugins' interface, and both read it from one place: a module of the assets plugin that the traits plugin imports, or the reverse, as the implementer chooses. A part's name needs no escaping, by property 6.

**Diagnostic codes,** in the traits plugin's `diagnostics.ts` with the flattener's, one per item of `RD-136` property 8. Their names are the implementer's, in the flattener's style, such as `part-marker`, `part-name`, `part-cycle`, `part-definition`, `parts-decorator`, `part-unresolved` and `part-reference`.

**The lint,** `RD-136` property 11, in material-x's lint configuration.

**The assets plugin gets tests,** which it has none of at `78e43f05b`: a Node test project laid out as the traits plugin's, reached by the root's `test` and by CI.

## Rows

Each row is a property and its witness. "Expected text" means an exact comparison with the whole output. "Runs" means in Chromium, through the plugins, as material-x's browser tests run.

1. **`@ydinjs/core/parts.js`** (`RD-136` properties 6 and 4):
   - `definePart('ripple', t)` has the type `Part<'ripple'>`, and `@withParts` on a class typechecks with descriptors and refuses anything else, in a typecheck fixture with `@ts-expect-error`;
   - `definePart` and `withParts` each throw when they run unbuilt, as `composition.browser.test.ts` witnesses `trait`'s throw;
   - the package's published declarations typecheck as a consumer's, and its `files.json` lists the module.
2. **A variant's text** (property 7), over fixtures through the two plugins:
   - expected text: a template with `<!--#a-->` and a part `a` gives the template with `a`'s markup at the marker, compiled;
   - nesting: a part `a` with a sub-part `b`, whose marker is in `a`'s markup, gives `b` inside `a` inside the template; `b`'s marker in the class's template, outside `a`, is left unfilled;
   - a marker of a part that the class doesn't list, and every other comment, are gone from the compiled template;
   - a part listed in two of the module's templates fills both, and a template with no marker of the module's parts is imported as it is;
   - the variant's specifier and its compiled text are the same from two copies of the fixture at two paths;
   - a shared sub-part (`RD-136` property 8, amended 2026-12-06): parts `a` and `b`, which both list one descriptor `c` as a sub-part, give `c`'s markup inside `a`'s and inside `b`'s. A class that lists `c` and `a` gives `c`'s markup at the template's marker and inside `a`'s. Each builds with no error. _(Added 2026-12-06.)_
3. **The output equals the inlined markup** (property 7, the owner's _"nothing extra runs"_): for each of the 21 templates, the compiled variant is byte for byte the compiled template at `78e43f05b`, where #560 put the markup inline. A template that #555 or #562 changes meanwhile is compared with the same template, with the markup put back at its marker by hand. The check is recorded in the report with its command.
4. **Nothing of a part ships** (property 7):
   - an application build of `mx-button` and of `mx-text-field` has no `definePart`, `withParts`, `$ripple`, `$notchedOutline` or `@withParts`, and no module for `ripple.tpl.html` or `notched-outline.tpl.html`;
   - material-x's library build has, for each of the 21 templates, one module named after the template, with no numbered twin (C1), and no module for any part's template. The hooks' modules export no descriptor;
   - material-x's size figures for the 21 components, from its size bench, against `78e43f05b`, are reported. Row 3 makes them equal; a difference is a finding.
5. **Each misuse fails the build at its place** (property 8), one fixture per item, each with its code and its position in the source:
   - a listed part with no marker in the module's templates; a sub-part with no marker in its parent's markup;
   - two parts named alike, one through a sub-part; a part listed twice;
   - a cycle of two parts, and of one part that lists itself;
   - `definePart` not exported, not at module scope, with a name that isn't a literal or has a capital letter, with a template that is a string, and with sub-parts given as a variable;
   - `withParts` on a method, called outside a decorator, and with an argument that is a local descriptor, a namespace member, a re-exported descriptor, and a call;
   - a descriptor passed to a function;
   - a descriptor from another package's built JavaScript (property 12).
6. **Removing a part removes its element** (properties 1 and 3): a fixture class without `@withParts($ripple)`, over a template with `<!--#ripple-->`, has no `.ripple` in its shadow root, and with it has one. Runs.
7. **The components keep their elements and behavior** (property 9):
   - `tests/core/animations/ripple-wiring.browser.test.ts`, which #560 added, passes for its 17 elements unchanged;
   - the text fields', the select's and the sortable list's existing browser tests pass unchanged, and a new assertion in each finds the notched outline's three `<div>`s, or the live region with `aria-live="polite"`, where the template's marker stands;
   - material-x's visual baselines don't change.
8. **The dev server** (property 10): after `ripple.tpl.html` changes, a page with `mx-button` that the dev server serves gets the new markup without a restart; after `ripple.ts`'s descriptor gains a sub-part, the same holds. The witness is a Node test that drives Vite's dev server, as the traits plugin's tests drive the flattener's.
9. **Every class that runs a hook on its own template lists the part** (the rule in [What changes](#what-changes)): a Node test over material-x's sources finds, for each `.tpl.html` that holds a part's marker, a `@withParts` with that part on the class of the module that imports it, and finds no part markup left inline in a template: no `class="ripple"`, `class="notched-outline"` or `class="aria-notify"` in a `.tpl.html` other than the parts' own.
10. **The lint** (property 11): it passes over material-x's sources, and refuses a fixture under its scope that calls each listed method and assigns `innerHTML`, and doesn't refuse the same calls in a story and in a `styles/**/tokens.ts`.
11. **The documentation's places are unchanged** (`trait-flattener-plugin.md`'s _A `load` stage_): `custom-elements.json` is the same before and after the classes gain `@withParts`, and the built declarations of the 21 components keep each class's JSDoc.

**Mutations,** each named in the report with the row that fails: a variant composed into the template's file, shared by all importers (rows 2 and 6); the variant's identity from an absolute path (row 2); markers left by a minifier that keeps comments (row 2); sub-parts filled anywhere in the composition rather than in their parent (row 2); the descriptors kept in the output (row 4); a part's template left imported by its hook's module (row 4); the marker check skipped (row 5); the cycle check skipped (row 5); the watch of a part's template dropped (row 8); one of the 21 classes' `@withParts` removed (rows 7 and 9).

## Documentation

- **JSDoc** on `definePart`, `withParts` and the descriptor's type, as `CONTRIBUTING.md` _Comments and JSDoc_ says, with an example of a part and its marker.
- **`@ydinjs/core`'s README:** a section on parts: a part's declaration beside its hook, its marker, `@withParts`, nesting, the build that composes them, and property 12's limit.
- **A documentation unit after this unit's feature proof,** with a pull request of its own, as [one pull request per unit](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit) asks of the project's documentation. The architect writes it from the code that this unit merges:
  - `CONTRIBUTING.md` Part I, _Shadow tree structure_: a component's template holds every element that its shadow tree keeps, with the parts that the build composes into it, and a hook's own markup is its part (`RD-136` properties 1 and 7), with the lint as the rule's instrument;
  - `trait-flattener-plugin.md`: a section on `@withParts`, what the plugin reads and removes, and the variant's specifier, or a document of its own beside it, which the architect chooses then.

## The feature proof's findings, ruled 2026-12-06

By the architect, on the coordinator's task, at `834b774d2`. The [feature proof](../reviews/template-parts-1/feature-proof-claude.md) put two questions to the architect and two findings to the implementer.

- **`reviewer-1`, core's documentation requires a private plugin:** a defect, and not this unit's. `RD-136` property 5 puts parts in core for other users, so core's consumers must be able to install both build steps before core publishes `./parts.js`. Property 12 limits where a part comes from, and not where the build comes from, so `RD-136` doesn't change. The README and the JSDoc state that requirement correctly, and they stay as they are. Core isn't published, and nothing in this unit publishes it. Finding #581 holds the defect, with the owner's question about the order of core's release and the assets plugin's, as #508 holds it for the traits plugin.
- **`reviewer-3`, a shared sub-part:** `RD-136` property 8 is amended. One descriptor that several parts list, or that a class and one of its parts list, is one part, and a name in a composition names one descriptor. This unit repairs it: the duplicate check counts descriptors and not the places that the composition reaches, the specifier states a shared sub-part under each parent that lists it, or in another form that keeps property 7, and row 2 has its new item. Row 5's _"two parts named alike, one through a sub-part"_ stays, because those are two descriptors. The README's and the JSDoc's list of misuses say _"two parts with one name"_, which still holds, and they need no change.
- **`reviewer-2`:** property 8 covers both forms as written. A re-export through `export *` is _"a re-export"_, and a namespace object read whole is _"a descriptor read as a value anywhere else"_. The implementer repairs it with no ruling.
- **`reviewer-4`:** the report's, and no ruling.

**Mutation owed for `reviewer-3`,** run in Node: the duplicate check counts each place where the composition reaches a name, as at `2cada6ca1`. It fails row 2's shared sub-part item.

## Not in this unit

- a part from another package (`RD-136` property 12);
- a check that pairs a decorator with its hook (`RD-136` property 4);
- `@withParts` as a macro of `@ydinjs/macros` (`RD-137` property 5).
- the order of core's release and the assets plugin's (#581).

## Evidence

The Explainer's probes and the architect's readings of them are in [`probes/`](probes/) and [`checks/`](checks/), and `RD-136` reads them as A1 to B3. The architect's probe at `f6d6c3520`, [`probes/unbundle-variant.mjs.txt`](probes/unbundle-variant.mjs.txt) with its output in [`checks/unbundle-variant.txt`](checks/unbundle-variant.txt), is C1. C2 and C3 are `grep` readings that `RD-136` states.

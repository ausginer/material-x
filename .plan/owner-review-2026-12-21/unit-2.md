# Unit 2: the includes, implemented

**By the implementer, 2026-12-22, on `repo/template-include-1`,** from `4d61786b8`. It implements [`repo:RD-208`](../decisions/RD-208.md) as the [plan](owner-review-plan.md#unit-2-the-includes) gives it, and repairs #931 r0.

## What changed

- **`@ydinjs/vite-custom-element-assets`** resolves `<!--#include "path"-->` in `src/html.ts`, before it compiles a template. Each error of property 4 names the including file and the path or the comment. The package no longer depends on `@ydinjs/vite-traits-plugin`.
- **material-x:** 26 templates include the ripple's, the notched outline's or the live region's `.tpl.html`. 27 classes lose `@withParts`, and `notched-outline.ts` goes.
- **`@ydinjs/core/parts.js`** goes, with its entries, its part of the README and its tests. So do the parts of the traits plugin, with their diagnostics and tests, and the tests of the parts in material-x.
- **#931:** each error that `normalizeTraitClass` raises about a trait's class carries the trait's module. In another module than the component's, the message ends with the file, line and column as written, and the error has no position. The errors of `@attribute`'s lowering, `attribute-accessor` and `attribute-decorator`, do the same in every module that the flattener reads.
- [`trait-flattener-plugin.md`](../../.agents/docs/trait-flattener-plugin.md) loses the parts and says what such an error names.

## After the feature proof

The [proof](../reviews/owner-review-2026-12-21/feature-proof-unit-2-claude.md) at `207d8616b` found three things.

- **`reviewer-1`, repaired.** The flattener's loader lowers `@attribute` in each module that it reads, and an error of that lowering kept the trait's offset with the component's id. The loader now puts the place into the message, and the error has no position. It covers a composed trait, a `converters` call, a base class and a trait list's tuple alias. The lowering's offsets are in the text before it, so they are mapped through the macros' expansion alone. #931 and `RD-157` need no change.
- **`reviewer-2`,** an error about the kind of a base's static, isn't changed here. The architect rules on it.
- **`reviewer-3`, repaired.** The three row titles say that the template includes the live region or the outline.

## Beyond the plan

- **Three errors had no position at all:** a name that the component can't import, an import that no package specifier reaches, and a static whose kind doesn't merge. They now have the place of the code that reads the name, or of the static. The same errors about a base's static still have none.
- **A place in text that an edit wrote** is the place of the edit in the source, as for a converter that the component can't import, or `super` in a macro's expansion. Before, such a place could be a generated line, or a column past the edit.
- **The row "should be at the place in the file as written"** keeps its title and runs three cases, so the title ends with the case.

## The built package

Property 6 holds at `be13f2334` ([reading](checks/unit-2-final-build.txt)). No entry's `.js` or `.d.ts` differs. 26 templates differ in the comment with the module's id, and 30 source maps in `sourcesContent`, 29 of them in `mappings` too. The plan's reading has 29 maps: the thirtieth is the navigation item's template, which the formatter wrapped.

## Verification

- Node: after the repair, `vite-traits-plugin` 298 rows and `macros` 246. At `be13f2334`, `vite-custom-element-assets` 57 and material-x 601. All pass. The repair changes none of material-x's built files.
- Chromium: the behaviour and spec rows of `core/animations`, `core/polyfills` and the folders of every component whose template or class changed, 96 files with 5489 rows passing and 6 skipped, at `be13f2334`. After the repair, the three files with a new title: 693 rows passing and 5 skipped.
- Mutations: eleven, each failing at least one row ([readings](checks/unit-2-mutations.txt)), and five on the repair of `reviewer-1`, each caught too ([readings](checks/unit-2-attribute-mutations.txt)). The eleven include m1 and m2 of [#592's report](../part-error-place-1/part-error-place-report.md), and leaving out the expansion's mapping.
- Format, lint and typecheck of every changed package. A frozen reinstall after the dependency's removal keeps the workspace links.
- Not run locally: Firefox, WebKit, the visual rows and the documentation site, which CI runs.

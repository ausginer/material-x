# Prototype P2 of `RD-143` (#570): the architect's ruling on three of its points

**Ruled 2026-12-07 by the architect,** on the coordinator's task, on [the report](prerender-links-report.md)'s _Prototype P2_, _For the architect_, points 2, 4 and 5, read at `e01bb024a` with `RD-143` as amended at that commit. The plan's [rows](prerender-links-plan.md#rows) and [design](prerender-links-plan.md#the-design) change with this ruling, and what they said before is recorded there. `RD-143` doesn't change: each ruling refines a row or the design, and no property's text becomes false.

**Not ruled here:** point 1, Q2 and the site's row G3 at 840px with scripts off. Q2 is the owner's at his evaluation of P2, and G3 follows his answer.

## 1. PL-4's "same task": the row reads after the definitions' microtasks and at the first frame

**What P2 read** ([P2-f](prerender-links-report.md#p2-f--the-order), `checks/p2-ef-drawing-a.txt`). Read at once after the last definition, 14 to 18 boxes differ, in each engine and in either order. After the microtasks that the definitions queue, still in that task, in the first frame and once settled, none differs, except Q2's rail.

**The ruling.** PL-4's second row means the layout that a frame can draw. It doesn't mean a read in the middle of the definitions, and P2 holds the row.

- `RD-143` property 4 requires that _"the page draws no frame between that shows the element otherwise."_ The event loop renders only after a task and its microtask checkpoint. So no frame can show the layout that a read at once gives, between `attachShadow`'s removal of the declarative root's children and the microtasks in which the elements write their states.
- A row that required the read at once would require every element to write its states before its constructor or its `connectedCallback` returns. That is a change to material-x's elements that `RD-143` property 5 doesn't allow (_"costs the elements' client modules nothing but property 4's handling"_), and no reader sees the difference.
- **A read at the first frame alone isn't enough.** Another task can run before the first frame or after it. A state written in such a task would make the row pass or fail according to the order of the tasks. So the row also reads at the end of the defining task's microtasks, where the result doesn't depend on that order.

**The row, as the plan now states it.** A layout read before the definitions agrees with one read in the task that defines them, after the microtasks that the definitions queue, and with one read in the animation callbacks of the first frame after that task, with the container defined before its items and with the items defined before their container. Witness: a fixture element whose script writes its custom state in a later task, through `setTimeout`, fails the row's first read after the definitions in each engine. The fixture's element as it is passes.

## 2. A failed serialization writes no page

**What P2 does.** The build fails and names each failure, and it writes each page that passed: `ok.html` is serialized while the fixture's other pages fail (report, _PL-7 — the fixture_ and _Departures and limits_).

**The ruling.** Production writes all the pages or none. A build in which the serialization fails on any page leaves each page in `dist/` byte for byte as the build wrote it before the serialization, and fails with every failure named.

- A failed build that leaves some pages serialized and others not has a `dist/` that no single build would write. In it, the pages that passed draw their elements before the upgrade, and the others draw nothing for them, because `RD-143` property 6 removes the site's `:not(:defined)` rules.
- A failed build is still not deployed. The property is about what a local preview, a cache or a later step reads from `dist/` after the failure.

**The row:** PL-7 gains it. Witness: after the fixture's build fails, `ok.html` is byte for byte the page that the build wrote before the serialization.

## 3. The site's manifest names `playwright` and `parse5`

**What P2 does.** `packages/site/src/snapshot/snapshot.ts` imports `playwright` and `parse5`. The site's `package.json` names neither. Both resolve only because the root's `devDependencies` name them, at 1.65.0 and 8.1.1, and the workspace hoists them.

**The ruling.** The site's `devDependencies` name `playwright` and `parse5`, each at the version that the root names, so that the workspace has one version of each.

- The site's build imports them, and a manifest names every package that its own files import. Without them, the site's build depends on a root manifest that names them for other reasons, and nothing fails when the root stops naming them. CONTRIBUTING's [_Dependencies of a published package_](../../CONTRIBUTING.md) states the rule for a published package, and says that an import that resolves only through the hoist needs a reader. The same reason holds for the site, which is private.
- `devDependencies`, because the site is private and its build alone imports them. The pages ship neither.

**The design** gains it, beside _Where it runs_.

## Also read

- **The five `@typescript-eslint/unbound-method` errors in `packages/site/src/snapshot/page.ts`.** The recorder keeps each native method and calls it with `.call(this, …)` from its wrapper, which binds the receiver. The rule's concern, a method called without its object, doesn't apply. The production site passes `just lint`. Each call takes a disable comment that gives this reason, as the repository's other disable comments give theirs. The calls aren't rewritten to satisfy the rule.
- **The extended FAB's `transition-property`.** In `packages/material-x/src/fab/styles/extended/main.styles.css`, read at `e01bb024a`, the `.host` rule declares `transition-property: grid-template-columns, gap` and then the `transition` shorthand, which resets it to `all` (report, _P2-a_). So the extended FAB's anchor transitions every property that changes on it with the unfold's duration and easing, not only its columns and its gap. The report's _"has no effect"_ is true of the declaration, and the columns and the gap still animate. It is material-x's, from before this unit, and the snapshot neither causes it nor depends on it. The closing message proposes it for registration as a finding. It isn't registered here.

— ARCHITECT

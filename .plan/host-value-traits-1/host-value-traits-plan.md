# Core without `useCheckable` and `useValuable` — plan

**Status: decided as [`repo:RD-297`](../decisions/RD-297.md), with no question open.** Written on 2027-01-01 by the architect, on the coordinator's task for [#1364](https://github.com/ausginer/material-x/issues/1364). The branch is `core/host-value-traits-1`, from `origin/main` at `55b8f56d5`. The finding holds the witnesses. One architect session does the whole unit.

## The existing solution

#755 removed `useKeyboard` from core, for [`repo:RD-176`](../decisions/RD-176.md) property 1: an export without a caller goes whole, with each text that names it, and nothing stands in for it. This unit does the same in the same package, `packages/core`. `useKeyboard` was a module of its own, so its subpath went too. These two functions share their modules with a trait that stays, so the manifest's `exports`, `files.json` and `typedoc.json` don't change.

## What was read, at `55b8f56d5`

- **Callers:** none. Outside `.plan/`, a search of the whole tree finds each of the two names only in the line that declares it. The site, the package's README, the tests and `.agents/docs/` name neither.
- **What they leave behind:** nothing. `transfer`, `via` and `useAttributes`, which they call, have other callers in core and in material-x.
- **`.agents/docs/architecture.md`** lists the shared traits and no `use*` function, so it stays true.
- **`packages/core/README.md`** lists `Checkable` with an `indeterminate` field that it doesn't have.

## The work

1. `packages/core/src/traits/checkable.ts` and `valuable.ts` lose their function, its JSDoc and the imports that only it used.
2. `packages/core/README.md` lists `checked: boolean` alone beside `Checkable`.

No test is added. A row that reads the absence of an export would guard nothing that the type check doesn't, and #755 added none.

## Beside #1362

#1362 rewrites core's long JSDoc, and it changes neither of the two modules nor the README. The two merge in either order with no conflict, and the later one has nothing to do. Its record, `.plan/core-jsdoc-1/core-jsdoc.md`, says that `useCheckable` keeps its text and its code. That is about its own unit, and is true on its date.

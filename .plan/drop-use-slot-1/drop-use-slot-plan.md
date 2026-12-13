# `@ydinjs/core` without `useSlot` — plan

**Status: decided as [`repo:RD-174`](../decisions/RD-174.md), with no question open. Ready for an implementer.** Written by the architect on 2026-12-13, on the coordinator's task for #739, on `core/drop-use-slot-1` from `origin/main` at `ee813207c`. Where `RD-174` and this plan differ, the decision governs. Size: _large_ by the work queue's table, because it spans `@ydinjs/core` and `@ydinjs/material-x` and a decision came first. The work itself is mechanical. The plan and its implementation share this branch.

## Input

- **#739:** core's `useSlot` only adds a permanent `slotchange` listener, though its name suggests that it follows the host's lifecycle, and most of its callers discard the nodes that it reads for them.
- **The proposal** of Mx Architect Explainer, which the owner approved, relayed by the coordinator: delete `useSlot` and its exports, `files.json` entry, README row and two tests; `useRovingTabindex` resolves its slot and listens directly; the material-x callers listen directly and read `assignedNodes()` where they need it. Its witnesses: `RF-131`'s rows unchanged, a mutation of one caller's listener through `useEvents`, the wide suites and a size reading. Considered and not proposed: a lazy `useSlot`, and the owner's `'nodes' | 'elements'` option. `RD-174` adopts the proposal, and rules on both alternatives.
- **#738** (`material-x/use-children-1`) keeps `useChildren`'s plain `slotchange` listener, which never went through `useSlot`. The two units don't depend on each other.

## Readings

All at `ee813207c`.

- **`useSlot`** (`packages/core/src/controllers/useSlot.ts`) resolves a selector in `host.shadowRoot` when it is called, or takes the slot, and adds `slot.addEventListener('slotchange', () => callback(slot, slot.assignedNodes()))`. It calls no `use`, and reads nothing else of `host`.
- **`@ydinjs/core` is unpublished:** `npm view @ydinjs/core version` answers 404, and the manifest is at 0.1.0.
- **The references,** with `rg -n useSlot` outside `node_modules` and `.plan/`:
  - core: `package.json:71–74` (the export), `files.json:19`, `README.md:168`, the two test files, `src/controllers/useRovingTabindex.ts:5` and `:444`;
  - material-x: nine of the ten calls below. The proposal counted ten in material-x; the table has every call that `rg` finds;
  - `.agents/docs/accessibility.md:183` names `packages/core/src/controllers/useSlot.ts` among the text field's sources. It is project documentation, so it isn't in this unit (_Not in this unit_).
- **The calls,** and whether each reads the nodes:

  | Call | Slot | Uses the nodes |
  | --- | --- | --- |
  | `core/src/controllers/useRovingTabindex.ts:444` | its `slot` option, a selector | yes, as `assigned`, and keeps the slot in `slot` |
  | `material-x/src/core/polyfills/has-slotted.ts:30` | each slot given | yes, their count |
  | `material-x/src/select/option.ts:90` | its default slot | yes, it observes each |
  | `material-x/src/list/ListItemCore.ts:107` | `lead` | yes, for `lead-large` |
  | `material-x/src/list/ListItemCore.ts:116`, `:117` | `trail`, `actions` | no |
  | `material-x/src/text-field/TextFieldCore.ts:168` | each slot of each ARIA parameter, in a loop | no |
  | `material-x/src/select/select.ts:377`, `:378` | `label`, `support` | no, `sync` takes no parameter |
  | `material-x/src/slider/slider.ts:321` | `label` | no, `resolveReferences` takes no parameter |

- **The rows that reach a call's listener while the host is out:**
  - core's `useRovingTabindex.browser.test.ts`, _"should choose the tab stop in a host that was built while out"_: the items are appended to a host that is out, so only a listener present then hears the slot;
  - material-x's `tests/slotted-content.browser.test.ts`, `RF-131`'s 29 rows: the text field's label, the support and counter of both text fields, the connected group's buttons, which come through `useRovingTabindex`, and the list item's large leading image. Each failed in each engine with `useSlot`'s listener through `useEvents` ([reading](../slot-listener-1/checks/witnesses.txt), [the large image's](../slot-listener-1/checks/witnesses-large-image.txt)).
  - `mx-select`'s, `mx-slider`'s and `mx-option`'s slots, and `ListItemCore`'s trail and actions, have no such row. `RF-131`'s closing note ruled that none was owed, because the hook's rows in core held them. Those rows go with the hook.

## The work

1. **Core.** Delete `src/controllers/useSlot.ts`, both test files, the export, the `files.json` entry and the README row. In `useRovingTabindex`, the slot is found once, when the hook is called, from its `slot` option in `host.shadowRoot`, and its listener reads `assignedNodes()` into `assigned` and reads. The `let slot!` that the callback filled goes, because the slot is known from the start.
2. **material-x.** Each call in the table becomes a `slotchange` listener added to its slot where the call was. A listener passed by name, such as `sync` or `resolveReferences`, takes no parameter, so the event that it receives changes nothing. The four calls that use the nodes read `slot.assignedNodes()` in the listener. The imports of `useSlot` go.
3. **JSDoc and comments.** Core's README keeps no row for a slot hook. A comment that names `useSlot`, if one is found, names the listener instead. `useRovingTabindex`'s JSDoc says when its slot is read, if it says so through `useSlot` today.
4. **Nothing else changes:** no caller's callback, no other hook, and no behaviour. A caller doesn't gain a check for a missing slot (`CONTRIBUTING.md` §1.1).

## Rows and witnesses

The rows name no engine. W-1 and W-2 are owed in Chromium, Firefox and WebKit: the implementer runs Chromium, and CI's `verify` runs the other two ([rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review)).

| # | Property | Row | Witness |
| --- | --- | --- | --- |
| W-1 | `RD-174` property 2, for the calls that rows reach | `RF-131`'s 29 rows in `tests/slotted-content.browser.test.ts`, and core's `useRovingTabindex.browser.test.ts`, pass with no change to any row | **One mutation per call that a row reaches,** each the call's listener added through `useEvents` on the host instead of on the slot directly: `useRovingTabindex` fails core's _"built while out"_ row and the connected group's rows; `TextFieldCore` fails the label rows and the support and counter description rows; `ListItemCore`'s lead fails the two large-image rows. `useHasSlottedPolyfill` fails the _"content is shown"_ rows in each engine where the polyfill is active, and the report says in which. Each failure is read in each engine |
| W-2 | `RD-174` properties 2 to 4: no behaviour changes | Core's whole suite, and material-x's whole browser suite without the visual project, pass with no change to any row. `useHasSlottedPolyfill` alone is used by seventeen of material-x's modules, so the whole suite is the narrowest one that reaches every changed call | They pass at `ee813207c` |
| W-3 | `RD-174` property 1 | `rg -n useSlot packages --glob '!**/node_modules/**'` finds nothing in source, tests, manifests or READMEs. `aube exec just typecheck`, `typecheck-declarations` and the docs build pass, so nothing imports the removed subpath | A reading in the report |
| W-4 | The size | `aube exec just size` in `packages/core` and in `packages/material-x`, at the head and at its merge base with `origin/main` in one run. The report gives each row that moves, in Brotli bytes, with the reason: `useSlot`'s module gone from an entry, a call site written out, an `assignedNodes()` no longer read | A reading with no ceiling. The joint figure is booked (`CONTRIBUTING.md` §15) |

**No row is owed for the calls that no row reaches,** `mx-select`'s two, `mx-slider`'s, `mx-option`'s and `ListItemCore`'s trail and actions. `RF-131` found nothing observable at them that the hook's rows didn't hold. After this unit each one is a single `addEventListener` at the call, read in review. A row for each would test the platform's listener.

## Stopping boundary

The implementer stops and returns to the architect, with the reading, if:

- a row of W-1 or W-2 that passes at `ee813207c` fails at the head;
- a mutation of W-1 fails none of the rows named for it in an engine where it should, `useHasSlottedPolyfill`'s where the polyfill is inactive excepted;
- a caller of `useSlot` that the table doesn't have is on `main` when the implementation starts, and it needs something other than the listener at its call.

The unit ends when W-1 to W-3 hold at the head in Chromium and in CI's `verify`, W-1's mutations fail their rows, W-4 is in the report, `RD-174`'s status sentence names the pull request, and the pull request is open with `Closes #739`.

## Not in this unit

- **`.agents/docs/accessibility.md:183`,** which lists `packages/core/src/controllers/useSlot.ts` among the text field's sources. After this unit the path names a file that doesn't exist. It is project documentation, which has a unit of its own ([rule](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit)). The fix removes the path from that list, and it is small enough to go with another documentation unit.
- `useChildren`'s listener, which is #738's and never used `useSlot`.
- Any change to `useEvents`, `useConnected` or another hook.

## Not read

- Safari.
- A page's code that calls `useSlot`: the package was never published.
- The size before the implementation. W-4 reads it.

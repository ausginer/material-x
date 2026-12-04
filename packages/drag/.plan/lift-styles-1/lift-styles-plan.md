# The lift writes only what the user agent's `[popover]` style changed, and the list loses its `!important` — plan

**Status: planned on 2026-11-30 by the architect, on `drag/lift-styles-1` from `main` at `bcc15498e`. Unimplemented. The owner answered [Q1](#q1--what-the-lift-copies) (a) and [Q2](#q2--which-transitions-keep-running) (a) the same day (`DRD-73`'s note of that date), so the whole work list is ready for the implementer.** The issue is [#373](https://github.com/ausginer/material-x/issues/373), `repo:RD-78`'s Q3 (a). The decision is [`DRD-73`](../decisions/DRD-73.md), whose reading answers the owner's question. The plan and its implementation share this branch and one pull request (`repo:RD-32`), which `Closes #373`.

## Readings

| Reading | What it establishes |
| --- | --- |
| [`checks/lift-styles.txt`](checks/lift-styles.txt) ([probe](probes/lift-styles.mjs)) | What promotion changes on a `div` with no author style and on an element whose `:host` sets `background` and `color`. For today's copies and for copies of what promotion changed: whether the element takes a state's colors during the lift, and whether a transition of `--_level` runs while a transform transition doesn't |
| `packages/drag/src/lift.ts`, `UA_PROPS`, `LIFTED_PROPS` and the writes of `acquire` | What the lift writes, in what order, and what it restores |
| `packages/material-x/src/list/styles/item/static-box.styles.css`, `.../sortable/main.styles.css`, `.../sortable/tokens.ts` | The static item's `:host` sets `background` and `color` from the same custom properties that the reorder tokens set on the lifted item, so the `!important` rule repeats the item's own declarations |

The probe reproduces the lift's writes on mock elements rather than running `Lifter`. Each reading is the same in Chromium 158, Firefox 159 and WebKit 27.2.

## Design

**What the lift copies (Q1 (a)).** `acquire` reads `UA_PROPS` before its first write, as today. After `showPopover` it reads them again, in one batch, and writes inline the value from before for each property whose value changed. Nothing else changes in the order of `acquire`, and its fault and restore paths stay as they are. `captureInlineStyles` still records every property of `LIFTED_PROPS`, so the release restores exactly what was there. The implementer chooses how the comparison is written, as long as each changed property is written once and each unchanged one not at all.

**Which transitions keep running (Q2 (a)).** Before its first write, the lift reads the visual's computed `transition-property`, `transition-duration`, `transition-timing-function`, `transition-delay` and `transition-behavior`. It writes inline a transition made of the entries whose property begins with `--`, each with its own values. A shorter list repeats, as CSS repeats it. With no such entry, it writes `transition: none`, as today. The longhands are already in `LIFTED_PROPS`.

**In `@ydinjs/material-x`.** Each of the two rules goes with its comment. The `sortable-list.ts` JSDoc's _Lift_ bullet changes:

- _"The lift keeps the item's size, position, padding, border, overflow, color and background color."_ becomes _"The lift keeps the item's size and position, and its padding, border, overflow, color and background color against the user agent's popover style."_
- _"…and they replace a page's `color` and `background-color` on an `mx-list-item`."_ becomes _"A page's `color` and `background-color` on an `mx-list-item` replace them."_

## Rows

The rows name no engine. The implementer runs them, the witnesses included, in Chromium, and CI runs the other two ([rule](../../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review)). **Material X reads `@ydinjs/drag` through its build,** so a witness that mutates drag rebuilds it before Material X's rows run.

### The lift, in `@ydinjs/drag`'s tests

| # | Row | Witness |
| --- | --- | --- |
| L1 | A visual whose own rules set `color` and `background-color`, from a rule that a class changes: the class set during the lift shows in its computed `color` and `background-color` | Fails with every `UA_PROPS` copied, as today |
| L2 | A visual with no author `padding`, `border`, `overflow`, `color` or `background-color`, in a parent with a `color`: during the lift each of them has the computed value it had before | Fails with no copy at all |
| T1 | A visual with a transition on a registered custom property: a change of that property during the lift starts its transition | Fails with `transition: none` back |
| T2 | `drag:DRI-9 authored transitions`, whose rows transition `all`, pass unedited | Fails with the lift keeping the visual's whole transition list |

The release rows of `DRI-9`, which compare the `style` attribute before and after, pass unedited.

### The sortable list, in `@ydinjs/material-x`'s tests

| # | Row | Witness |
| --- | --- | --- |
| M1 | In a pointer drag, a lifted `mx-list-item` that isn't disabled renders the reorder container and label text colors. The existing rows of `sortable-list.spec.browser.test.ts` that read them pass unedited | Fails with drag copying every `UA_PROPS` again |
| M2 | In a pointer drag, the lifted item's `--_level` rises through a running transition | Fails with drag's `transition: none` back |
| M3 | In a pointer drag, a page's `background-color` and `color` on an `mx-list-item` apply to the lifted item | Fails with the deleted rule back, with its `!important` |

_should keep a page's background-color and color on a static item_ and _should keep a static item's own background-color and color with a page rule for popovers_ pass unedited.

## Work

1. **`packages/drag/src/lift.ts`:** the design's two parts. `UA_PROPS`' comment says that a property is written only when promotion changed it, and the transition's comment says why custom properties keep theirs.
2. **`packages/drag/.plan/contract.md`:** in `DRI-9`'s _The lift owns what it writes_, the list reads _"…`transform-origin`, the transitions of every property but custom properties, and padding, border, overflow, `color` and `background-color` where promotion changed them."_. Add a change-record row citing `DRD-73`. Change `packages/drag/README.md` where it says what the lift writes, if it does.
3. **`packages/material-x/src/list/styles/item/main.styles.css`:** delete the `:host(:popover-open)` rule and its comment.
4. **`packages/material-x/src/list/styles/sortable/main.styles.css`:** delete the rule on `::slotted(mx-list-item:state(drag))` and its comment.
5. **`packages/material-x/src/list/sortable-list.ts`:** the JSDoc of the design. Search `packages/material-x/src/list/` and `list.mdx` for _"`!important`"_, _"inline"_ and _"lift"_, and report each remaining hit about the lift's inline styles.
6. **The rows above,** each witness reported as the mutation, the row that failed and the engine.
7. **Size.** Run drag's `just size` before and after, with every row. A row over its ceiling stops the unit for the owner (`CONTRIBUTING.md` §18). Run Material X's size gate for the list's entries and `complete`.
8. **`DRD-73`'s status sentence:** _"**Implemented** by #N"_, in a commit after the pull request opens.
9. **Checks:** `handoff.md`'s `.ts`, `.css` and Markdown checks. Drag's tests and Material X's list tests, in Chromium. Typecheck both packages, with drag built before Material X.

**No visual baseline should change.** The colors and the elevation the item draws while lifted are the ones it drew before, through its own rules. If a baseline changes, stop and return.

**Size:** _large_. It changes two packages. One branch, one pull request.

## Questions for the owner

### Q1 — What the lift copies

Today the lift copies the visual's `padding`, `border`, `overflow`, `color` and `background-color` inline at promotion, whatever promotion changes. This changes `@ydinjs/drag`'s behavior, which isn't released yet.

- **(a) Only what promotion changed. Recommended.** The rendering at promotion is the same. A property that the visual's own rules set stays theirs during the lift, so the list's colors need no `!important`. It costs one more style read at activation.
- (b) Everything, as today. The list keeps its `!important` on the reorder colors.

**Answered 2026-11-30 by the owner: (a),** relayed by the coordinator.

### Q2 — Which transitions keep running

Today the lift writes `transition: none`, so that no transition animates its own writes. That stops the list item's elevation transition too.

- **(a) Custom properties keep their transitions. Recommended.** The lift never writes one, so none of its writes animates, and the test is one prefix per entry. Every other transition stops during the lift, as today.
- (b) Every transition keeps running except those of the properties the lift writes, and `all`. A transition of `opacity` or `box-shadow` would run too. It needs a table of the lift's properties with their shorthands and logical forms, such as `inset-inline-start` and `inline-size`, which costs more code in every composition that lifts.
- (c) `transition: none`, as today. The list item keeps its `!important`.

**Answered 2026-11-30 by the owner: (a),** relayed by the coordinator.

## Dated 2026-12-01 by the architect: rows and text for #387's review

`DRD-73`'s note of this date rules on the [feature proof](../reviews/lift-styles-1/feature-proof-claude.md). This is its work list, after which Q3's answer may add more. The rows name no engine, and observe the transition that runs, not the inline text the lift wrote.

| # | Row, in `@ydinjs/drag`'s tests | Witness |
| --- | --- | --- |
| T3 | A visual at rest at `translate: 1px 0`, so that the lift's `translate: none` is a change, with `transition: --a 1s cubic-bezier(0.2, 0, 0, 1), translate 1s linear` on a registered `--a`. During the lift, a change of `--a` starts a transition whose easing is `cubic-bezier(0.2, 0, 0, 1)`, and the visual has no running `translate` transition | Fails with `LIST_SEPARATOR` splitting on every comma |
| T4 | A visual with `transition-property: --a, --b, opacity` on registered `--a` and `--b`, `transition-duration: 1s` and `transition-delay: 0s, 0.25s`. During the lift, a change of `--b` starts a transition of 1s with a delay of 0.25s, and a change of `--a` one of 1s with none | Fails with `list[i]` in place of `list[i % list.length]` |

**`packages/material-x/src/list/sortable-list.ts`, the _Lift_ bullet:** _"…takes Material's reorder colors. A page's `color` and `background-color` on an `mx-list-item` replace them."_ becomes _"…takes Material's reorder colors. A page's `color` and `background-color` on an `mx-list-item` replace them, and a page's popover rule that sets either keeps that one at the color the item had before the lift."_ The bullet's sentences on `--md-list-item-container-color` and on other popover rules stay. Under Q3 (b), _"sets either keeps that one"_ becomes _"sets `background-color` keeps it"_.

**Checks:** T3 and T4 with their witnesses in Chromium. Drag's `just size` doesn't change, because no source changes.

**Amended 2026-12-01 by the architect.** T3 names its resting `translate: 1px 0`, which the implementer's [report](lift-styles-report.md) adds as a case the row didn't name. The lift writes `translate: none`, so without a resting value the row has no `translate` transition to observe, and its witness passes. The row's text before: _"A visual with `transition: --a 1s …`"_.

**Q3 answered 2026-12-01 by the owner: (a),** with a condition, in `DRD-73`'s note of that date. It adds nothing to this work list: the architect writes the cost and the contract's _Lift_. The Q3 (b) wording of the _Lift_ bullet above doesn't apply.

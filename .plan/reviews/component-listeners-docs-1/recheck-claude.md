# PR #782, the documentation unit of `repo:RD-176`: recheck of reviewer-1 to reviewer-4

**Files were read at:** `cf40f24d5`, the head of `repo/component-listeners-docs-1` and of PR #782, in slot f, clean and equal to `origin`. **Change reviewed:** `e204b8cf7..cf40f24d5`: the architect's third amendment (`31280234c`) and the section _Component listeners_ of `CONTRIBUTING.md` (`cf40f24d5`). `packages/` didn't change.

**Governing records:** [`repo:RD-176`](../../decisions/RD-176.md) as amended the third time; the [plan](../../drop-use-slot-1/drop-use-slot-plan.md#the-third-amendments-work), _The third amendment's work_; the [feature proof](feature-proof-claude.md) at `e204b8cf7`.

**Lens:** feature proof, recheck.

**Verdict: reviewer-1 to reviewer-4 are closed, and the unit is accepted at `cf40f24d5`.** There is no new finding. `verify` passes on the head, run [49547133507](https://github.com/ausginer/material-x/actions/runs/49547133507), with `chromium`, `firefox` and `webkit`.

## The findings

| Finding | What the section says now | Evidence that it is true |
| --- | --- | --- |
| `reviewer-1`, Tier B | The whole of property 8.3: a capture listener that runs before the component's still sees a `click` dispatched at a disabled host. If it cancels that `click`, the later listeners get it, cancelled. If not, no other listener on the host or above it gets one. Nothing is activated in either case | The [probe](checks/recheck-probe.txt), for each of the five components, disabled by its own `disabled` and, for the four buttons, by a group |
| `reviewer-2`, Tier B | Property 3: the order holds for the constructed host, and a listener that the page added before the construction runs first. The items on the replaced, the cancelled and the disabled `click` count a capture listener on the host from before its construction with those above the host | The probe's "early" and "late" lines for the five components. The architect's [reading](../../drop-use-slot-1/checks/listener-order.txt) has `mx-button` in the three engines |
| `reviewer-3`, Tier B | Property 2's exception, by name, with its two listeners, its reason, and the two rules that don't cover it | The controller adds `pointerdown` and `keydown` to the list (`packages/drag/src/kernel/gesture.ts:128` and `:133`), with a signal. The probe has both added at the connection and gone after the disconnection, and no `reorder` for a key while the list is out. During a drag, `@ydinjs/drag` listens on the window only. No other element adds a listener at its connection, by the first proof's [probe](checks/probe.txt) |
| `reviewer-4`, Tier C | _"The work of the previous rule, which stands in for a native control's activation behavior, doesn't run"_ | It names the activations of property 4. The four `command` listeners that do this work check `isConnected` |

## The sentence that the plan's table doesn't list

_"It names a capture listener above the element as one that sees both clicks, and needn't name one on the element from before its construction."_ It is what property 8.4 says, and it is inside the section that the plan lets this unit change. The `@event click` of `mx-button`, `mx-icon-button`, `mx-switch-button`, `mx-switch-icon-button` and `mx-filter-chip` each names a capture listener above the element, and none says that no other listener sees both.

## The decision and the pull request

- **`RD-176`:** the amended properties 2, 3 and 8.1 to 8.4 agree with the code and with the section. The status sentence names #782 for the section and #785 for the JSDoc of `useClickActivation`.
- **The description of #782** agrees with the change: the one exception, the order with a listener from before the construction, the cancelled and the disabled `click`, no source or test change, and #785 as separate work. It closes #749.

## Scope

- **Read:** the whole diff since `e204b8cf7`; `useClickActivation`, `useFormActivation`, `useSortable`, `CheckableCore`, `mx-filter-chip`, and the gesture and the listeners of the session in `packages/drag`; every `addEventListener` call and every `isConnected` check in the three packages, as a search lists them; the `@event click` of the five components.
- **Ran:** the [probe](probes/recheck.browser.test.ts.txt) in Chromium, 84 cases of a `click` dispatched at a host, and the sortable list. The page's early listeners are on elements in its own document, before the modules are imported.
- **Not run:** the probe in Firefox and WebKit, where the architect's reading covers `mx-button` and the sortable list and not the other four components; the test suites, because no source or test changes. The probe doesn't show whether the list's drags started, so what a drag adds is from the source.
- **Not covered:** #785, and the parts of the unit that the first proof accepted and that haven't changed, `architecture.md` and `accessibility.md` among them.
- **Checks:** `oxfmt --check` and `git diff --check` pass on the change. The links that the change adds resolve, checked by hand. Lint doesn't apply to Markdown.
- **Mutations:** none is owed, because no behavior changes. None was repeated in the three engines, and none was read from the implementer's record.
- **Baselines:** none is owed, because the change draws nothing.

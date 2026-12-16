# PR #782, the documentation unit of `repo:RD-176`: feature proof

**Files were read at:** `e204b8cf7`, the head of `repo/component-listeners-docs-1` and of PR #782, in slot f, clean and equal to `origin`. Its `packages/core` and `packages/material-x` are the same as those of `main` at `325b52aae`. **Change reviewed:** `de572801c..e204b8cf7`, four Markdown files.

**Governing records:** [`repo:RD-176`](../../decisions/RD-176.md) properties 2 to 5, 7 and 8; the [plan](../../drop-use-slot-1/drop-use-slot-plan.md#not-in-this-unit)'s documentation unit; #749.

**Lens:** feature proof. Each statement of the new section is read against the decision and against the code.

**Verdict: not accepted yet. There are four findings.** The section is where the plan puts it and covers properties 2 to 5 and 8. Three of its statements don't hold for the code on `main`. `reviewer-1` departs from `RD-176`, and `reviewer-4` is wording, so both are the implementer's. `reviewer-2` and `reviewer-3` repeat what `RD-176` itself says, so they go to the architect.

## Findings

### reviewer-1: a disabled component's host does get a `click`, when a listener above it has cancelled it

**Tier B.** For the implementer.

- **Current text:** _"While the component is disabled, the host and the bubbling listeners above it get no `click`, and nothing is activated."_ It has no exception.
- **Why it is a problem:** property 8.3 ends with _"A `click` that such a listener cancels follows property 8.2"_, and the section leaves that out. The bullet before it says that the later listeners do get a cancelled `click`, so the two bullets disagree for a disabled component.
- **Evidence:** `useClickActivation` returns on `event.defaultPrevented` and doesn't read the disabled state. The recheck's [probe](../drop-use-slot-1/checks/recheck-probe.txt), line 37, for a disabled `mx-button` with a `click` dispatched at it and cancelled above it: `["above detail","host click cancelled detail","bubble cancelled detail"]`. The other four components give the same. The hook's code hasn't changed since that reading, only its JSDoc.
- **Required property:** the section says what property 8.3 says, including a `click` that a capture listener above a disabled host cancels.

### reviewer-2: a page's listener from before the element's definition runs before the component's

**Tier B.** For the architect, because property 3 says the same.

- **Current text:** _"The component's listeners on its host run before every listener that the page adds to the host in the same phase, whenever the page adds it."_
- **Why it is a problem:** an element that the page's HTML holds before its module runs is constructed at its upgrade. A listener that the page added before then is first. So for such a host, a capture listener on the host also sees both clicks, against the section's _"Every other listener outside the shadow tree sees the replacement alone, once"_.
- **Evidence:** the [probe](checks/probe.txt), for `mx-button` and a `click()` of the host. With the page's listeners added before the upgrade, its capture listener on the host runs twice, first for the `click` at the host and then for the button's. With the same listeners added after construction, it runs once. The case is one that the repository tests: `tests/chip/chip.browser.test.ts` has _"mx-input-chip click() with listeners added before the definition"_.
- **Required property:** the order that the section promises is the one that the code gives, for a host that is upgraded after the page adds its listener too. Property 3, property 8.1 and `useClickActivation`'s JSDoc (_"it runs before every listener that the page adds to the host"_) carry the same claim.

### reviewer-3: `mx-sortable-list` gets two listeners on its host at each connection

**Tier B.** For the architect: whether the rule has an exception or the code is wrong is a decision.

- **Current text:** the section covers _"the listeners that a component, with every hook that its constructor calls, adds to its host"_, and says _"No connection, disconnection or other lifecycle callback adds or removes a listener"_.
- **Why it is a problem:** `mx-sortable-list`'s constructor calls `useSortable`, which creates a `@ydinjs/drag` controller at each connection and destroys it at each disconnection. The controller adds `pointerdown` and `keydown` to the list's host (`packages/drag/src/kernel/gesture.ts:128` and `:133`). So the first rule doesn't hold for it, and after a move neither does the order of the second.
- **Evidence:** in the [probe](checks/probe.txt), it is the only one of the 55 elements with a listener added after construction. A page's `keydown` listener on the list reads `defaultPrevented` as true before the list is moved and as false after it, while a listener on the document reads true both times. `RD-176`, its plan and the proofs of #755 don't name this case.
- **Required property:** the section and the code agree about `mx-sortable-list`.

### reviewer-4: _"Such an activation"_ points at the wrong sentence

**Tier C.** For the implementer.

- **Current text:** _"An event that the page creates and dispatches itself at such a host gets no check for either (§1.1)."_, and then _"Such an activation fires no `input` and no `change` …"_.
- **Why it is a problem:** the nearest thing that _such_ can mean is the page's dispatched event, which the sentence before has just excluded. The activation that is meant is in the previous bullet.
- **Required property:** the sentence names the activations of property 4, as property 5.1 does.

## What holds

| Requirement | Reading |
| --- | --- |
| Property 2 | Stated, with the one exception for a state. The disabled link's `click` is the case in `packages/core/src/traits/linkable.ts:92`. It holds for 54 of the 55 elements (`reviewer-3`) |
| Property 3 | Stated, with the order among the component's own listeners and how a page cancels. It is too wide (`reviewer-2`) |
| Property 4 | Holds. `useFormActivation`, `SwitchCore`, `CheckableCore` and `mx-filter-chip` work at `command`, and the form's listener is removed after the request |
| Property 5 | Holds. The four `command` listeners check `isConnected`, and so do the `click` listeners of `mx-select`, the tooltip and the ripple, whose work throws while the host is out |
| Property 8 | The introduction, 8.1, 8.2 and 8.4 are stated, and a `<label>` is a source only for a form-associated host. 8.3 isn't complete (`reviewer-1`). The `@event click` of the five components says what the last item claims |
| The plan's place, record and change record entry | The section follows _Component encapsulation_, names `repo:RD-176`, and has its entry |
| `architecture.md`, _Controllers_ | Names no hook for events, slots or keys, and points to the section. Removing _context_ is right: core has no `useContext` or `useProvider`, and each remaining item has a module |
| `accessibility.md` | No longer lists `useSlot.ts`. Outside the records, no file names a removed hook, except two entries of the change record and a test that `useContext` isn't imported |
| `RD-176`'s status sentence | Names #782 for this unit, and no longer claims that #755 did all of it |

## Scope

- **Read:** the whole diff; a search for every `addEventListener` call in `packages/core/src`, `packages/material-x/src` and `packages/drag/src`; the hooks and components that the section names.
- **Ran:** the [probe](probes/listeners.browser.test.ts.txt) in Chromium. Its elements have no attribute and no child, so a listener that only a state adds is from the reading of the source.
- **Not run:** Firefox and WebKit for the probe, and the test suites, because no source or test changes.
- **Checks:** `oxfmt --check` and `git diff --check` pass on the change. A scratch script found every relative link and anchor of the four files. Lint doesn't apply to Markdown.
- **CI:** `verify` passes on `e204b8cf7`, run [49523239422](https://github.com/ausginer/material-x/actions/runs/49523239422), with `chromium`, `firefox` and `webkit`.
- **Mutations:** none is owed. None was repeated, and none was read from a record.
- **Baselines:** none is owed, because the change draws nothing.

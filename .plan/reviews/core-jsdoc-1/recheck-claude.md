# Recheck: the seven findings on core's JSDoc are repaired, and `useARIA` no longer says when an attribute that the host already has reaches the target

- **Reviewed:** `bdc5ffad7`, on `core/jsdoc-1`, pull request #1362. The repair is `1be8e4f57`, read against `53f5d309a`.
- **Contract:** [`repo:RD-260`](../../decisions/RD-260.md) properties 1 to 6 and 9, and [`documentation.md` §5](../../../.agents/docs/documentation.md#5-source-comments). The findings are in the [feature proof](feature-proof-claude.md), and the answers in [`core-jsdoc.md`](../../core-jsdoc-1/core-jsdoc.md#the-answers-to-the-feature-proof).
- **After the repair:** the unit is accepted at `da540eecb`, as the [second recheck](#second-recheck-at-da540eecb) says, once `verify` passes there. The verdict below is the one on `bdc5ffad7`.
- **Verdict:** the unit isn't accepted yet. `reviewer-1` to `reviewer-7` are closed. One new finding, `reviewer-8`, tier B, comes from the removal of C44, which the feature proof itself had asked for.

## Scope

- **Read:** each text that the repair changes, in seven files, against the code, and the three facts that went. Also the record's changed rows, and the pull request's description.
- **Not read again:** the JSDoc that the repair leaves, the site's expression and the implementer's hover reading.
- **Only comments change.** The 14 sources of core are equal to those of `123f97c75` without comments. The examples type-check.
- **Engines:** the recheck's probe ran in Chromium, Firefox and WebKit, one at a time, with the same [readings](checks/recheck-readings.txt). The existing test files of these sources didn't run locally, because no code changed.
- **Mutations:** none, for the same reason. **Baselines:** nothing that is drawn changes, so there is no proposal.
- **`verify`:** on this head, `static`, `windows`, `docs` and `measurements` pass. `chromium` and `site-chromium` were still running when this was written ([run 53180073414](https://github.com/ausginer/material-x/actions/runs/53180073414)).

## The seven findings

| Finding | Reading |
| --- | --- |
| `reviewer-1` | Closed. Only the default write fills the list of former `tabindex` values, so both new sentences are true. |
| `reviewer-2` | Closed. After the owner removes `role`, a `set` without it leaves it removed, and the next `set` with it writes it again. |
| `reviewer-3` | Closed. Each condition is in its `@param`, with its consequence, and none is lost. The argument on `ActiveDescendant` holds: §5.4 has a constructor link to its class for the conditions. |
| `reviewer-4` | Closed. The sentence says what the feature proof's probe read, and the controllers run in the order of their calls. |
| `reviewer-5` | Closed for C84 and C131. The removal of C44 causes `reviewer-8`. |
| `reviewer-6` | Closed. |
| `reviewer-7` | Closed. The description names the site's line and its fixture. |

**The first sentence of `AttributeClaimer` is true.** _"Only while that owner gives them no value"_ holds before the owner writes, while the owner's value is there, and after the owner removes it. The former words were wrong in the last case.

## The three facts that went

- **C44, each connect copies the host's `aria-*` attributes again:** a caller loses something. See `reviewer-8`.
- **C84, Enter with Shift and with Control:** a caller loses nothing. The first sentence says that the hook submits as the browser does for a native text field, and the component does nothing for either key.
- **C131, a write in the same task or in reaction to the instance's:** a caller loses nothing. _"Until anyone else writes or removes that attribute"_ is true of both, and the text gives no reason to expect a delay.

## The `comments` agent

It read the seven changed sources at the head, and for its claims `useClickActivation.ts`, `useAttributes.ts`, `useConnected.ts`, a part of `element.ts` and excerpts of callers in `material-x`. The [readings](checks/recheck-readings.txt) have the lines of its growth report. It found no false claim and no lost condition. On C44 this review differs, by the probe. It returned two findings, and neither is taken:

- **`RovingTabStopUpdate` repeats what `applyTabStop` says of an element that leaves.** Both sentences are true. An editor shows this JSDoc alone, and the limit is what `reviewer-1` asked for. It links to the option.
- **The class `AttributeClaimer` says to leave a removed attribute out of `set`, and `set` doesn't.** `set` says that a removed attribute is written again, and that an attribute that `values` doesn't name is left as it is. The action is plain from the two.

## Finding

### `reviewer-8` (tier B): `useARIA` speaks only of changes, so a caller isn't told that an attribute that the host already has waits for the connect

- **Finding:** _"A change of the host's attribute is written to `target` in a microtask, or when the host connects if that is first. So read `target` after that. It doesn't matter whether the host is connected."_ (`useARIA.ts`, the first item of the list). The text on `main` and the one before the repair also said that each connect copies the host's attributes. The record lets this go as C44, because _"the caller does nothing differently for it"_.
- **Current behavior:** the observer sees only what changes after the hook is called.
  - **An attribute from before the call waits for the connect.** A host that `document.importNode` makes from `<recheck-host aria-label="Save">` has its `aria-label` when its constructor runs. While the host is disconnected, `target` has no `aria-label` after a task, and still none after a change of another attribute. It gets `Save` at the connect.
  - **A reconnect writes again with no change.** A value written to `target` in another way stays until the host is removed and appended, and is then the host's again.
- **Why it is a problem:** §5.4 has a rewrite keep every condition of the caller's, and the wait for the connect is one.
  - A caller who follows the text reads `target` after a microtask on a disconnected host, and finds nothing. Nothing in the JSDoc says that the connect is what he has to wait for.
  - A component that can't use `setOwnARIA`, because it writes element references, has to write again at each connect. `useTextFieldARIA` in `material-x` does so, and its comment gives this reason: _"This and the observer run after `useARIA`'s, which clear the description."_ The remaining sentence, _"isn't kept: the last write stands"_, doesn't say that a connect is such a write.
- **The feature proof's part:** `reviewer-5` asked for this removal and was wrong on this sentence. The sentence named no action, which is a fault of its wording, and the fact behind it has one.
- **Required property:** the JSDoc says when the attributes that the host already has reach `target`, in a form that tells the caller when to read it or write to it. Its statement that the connection doesn't matter is true of what it is said about.

## Second recheck, at `da540eecb`

Requested by the coordinator on 2027-01-01, after the repair of `reviewer-8`. The repair is read against `813458112`.

**Verdict:** `reviewer-8` is closed, and the unit is accepted at `da540eecb`. One new finding, `reviewer-9`, tier B, doesn't hold it. `verify` was still running there when this was written, and the unit isn't proposed for merging before it passes.

**Scope:** the list in the JSDoc of `useARIA`, the rows C40, C42, C44 and C46 of the record, and its answer. Nothing else was read again.

| Changed text | Reading |
| --- | --- |
| An attribute that the host already has is written when the host connects, so read `target` after the connect | True. The observer sees only later changes, and the connect writes every `aria-*` name of the host. The first recheck's probe read both |
| A later change is written in a microtask, or at the connect if that is first. For a change, the connection doesn't matter | True. A change has reached `target` after one microtask, on a connected host and on a disconnected one |
| Each connect writes the host's attributes again | True. A reconnect with no change takes away element references that were written once |
| Where `setOwnARIA` can't be used, write the value again after each connect and each change | True when "after" means after `useARIA`'s own write. A component that does so keeps its references after a connect, a change, a change while disconnected, a reconnect and the attribute's loss. For the other reading, see `reviewer-9` |

- **No condition is lost.** The old list's conditions are all there: when to read `target`, `setOwnARIA` for the component's own values, and that the last write stands.
- **The record's four rows** quote the new text word for word.
- **Only comments changed:** `useARIA.ts` is equal to the one of `813458112` without comments, and a control differs. The example didn't change.
- **Engines:** the new [probe](probes/recheck-2.browser.test.ts.txt) gives the same 19 lines in Chromium, Firefox and WebKit, one at a time ([readings](checks/recheck-2-readings.txt)). The existing test files of `useARIA` didn't run, because the program is the same.
- **Mutations and baselines:** none is owed.

### `reviewer-9` (tier B): `useARIA` doesn't say that a value written again at a connect has to come after its own write

- **Finding:** _"Where `setOwnARIA` can't be used, as for element references, write the value again after each connect and each change of the host's attribute."_ (`useARIA.ts`, lines 81 to 83).
- **Current behavior:** the value stays only when it is written after `useARIA`'s write.
  - **At a connect,** the callbacks run in the order in which they were registered. Element references that a `useConnected` callback writes are lost when that callback was registered before the call of `useARIA`, and the host has the attribute.
  - **At a change,** references that are written in the task of the change are lost in the microtask.
- **Why it is a problem:** a component whose callback comes first follows the sentence and has no description, with no error. Nothing in the JSDoc gives the order for the connect. For a change, the item above gives the microtask, so a reader can work it out.
- **Evidence:** the probe's lines _"callback registered before useARIA, connect"_ and _"the same, after the microtask"_. Both callers in `material-x` write the order down for themselves: `useARIAReferences` says _"Call after `useARIA`"_, and `useTextFieldARIA` says that its callbacks _"run after `useARIA`'s"_.
- **Why it doesn't hold the unit:** the text on `main` doesn't give the order either, so nothing is lost. The new sentence is right about when a write is needed, and both callers have the right order.
- **Required property:** a reader who writes such a value again knows that his write has to come after `useARIA`'s, at a connect too.

### The `comments` agent of the second recheck

It read the diff from `813458112` to `da540eecb`. It found no lost condition and one finding, which I confirmed by the probe and report as `reviewer-9`.

**Files that it read:**

- **Whole:** `useARIA.ts`, `useConnected.ts`, `useAttributes.ts`, `attribute.ts` and `element.ts` of core, and `useTextFieldARIA.ts` of `material-x`.
- **In part:** `tests/controllers/useARIA.browser.test.ts` of core, the record's diff, and this file.

**Its growth report:**

```text
packages/core/src/controllers/useARIA.ts | useARIA | 196 -> 256 words (+60) | growths in a row on main before it: 2, from 71 words
```

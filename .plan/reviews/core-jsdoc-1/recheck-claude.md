# Recheck: the seven findings on core's JSDoc are repaired, and `useARIA` no longer says when an attribute that the host already has reaches the target

- **Reviewed:** `bdc5ffad7`, on `core/jsdoc-1`, pull request #1362. The repair is `1be8e4f57`, read against `53f5d309a`.
- **Contract:** [`repo:RD-260`](../../decisions/RD-260.md) properties 1 to 6 and 9, and [`documentation.md` §5](../../../.agents/docs/documentation.md#5-source-comments). The findings are in the [feature proof](feature-proof-claude.md), and the answers in [`core-jsdoc.md`](../../core-jsdoc-1/core-jsdoc.md#the-answers-to-the-feature-proof).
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

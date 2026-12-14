# PR #755, a component's listeners on its own tree at construction, and core without `useEvents`, `useSlot` and `useKeyboard`: feature proof

**Files were read at:** `850f1126e`, the head of `core/drop-use-slot-1` and of PR #755, in slot c, clean and equal to `origin`. **Change reviewed:** `origin/main...850f1126e`, against the merge base `e1be99747`. The source is `c9abb435b`, and the later commits change records only.

**Governing records:** [`repo:RD-176`](../../decisions/RD-176.md), which supersedes [`repo:RD-174`](../../decisions/RD-174.md); the [plan](../../drop-use-slot-1/drop-use-slot-plan.md), with its two tables of calls, the order audit and rows W-1 to W-8; its [reading](../../drop-use-slot-1/checks/disconnected.txt) and [probe](../../drop-use-slot-1/probes/disconnected.mjs). The implementer's [report](../../drop-use-slot-1/drop-use-slot-report.md), with its departure for the ripple, which the owner answered, and its [mutation file](../../drop-use-slot-1/witnesses.mutations.ts).

**Lens:** feature proof. Every claim comes from my own reading or from a run that I made, except CI's jobs, which I read.

**Verdict: #755 is not accepted at `850f1126e`.**

- **`verify` fails on the head** (reviewer-1). Its `static` job stops at `fmt-check` on two JSON files of the record. Nothing is accepted until `verify` passes on the head.
- **A click aimed at an `mx-button` or `mx-icon-button` host now reaches a capture listener above the host twice** (reviewer-2, tier A). At the merge base, it reached that listener once. No row reads this. The plan names it in its _Stopping boundary_ as a case for the architect, so it goes to the architect.
- **The same mechanism changes what a disabled `mx-button` does** (reviewer-3, tier A). This is an improvement and not a defect. The record doesn't state the change.
- **Everything else holds.** The code is the plan's _The work_, with the owner's ripple check added. Every mutation fails its rows in each engine where the plan says it should, in Chromium, Firefox and WebKit. The affected files pass in Chromium locally, and in Firefox and WebKit in `verify`. The size reading reproduces byte for byte.

## Scope

- **Read:**
  - the whole source and test diff of `packages/core` and `packages/material-x`, against the plan's two tables, call by call;
  - the four removed modules and their tests, the manifest's `exports`, `files.json` and the README;
  - every `addEventListener` and `AbortController` in both packages' `src` at the head, for a listener that still follows the connection, or that throws at a `click()` while the host is out of the document;
  - `e1be99747..origin/main` (`6459073c5`), for a new caller of a removed hook. There is none, and `git merge-tree` merges it without a conflict.
- **Ran,** in slot c at `850f1126e`, one engine at a time. Other slots' sessions were running.
  - **The affected files, unmutated, in Chromium:** core's whole suite, 34 files and 573 rows, and material-x's browser project without the visual one, 103 files with 4303 rows passing and 16 skipped ([`checks/unmutated-chromium.txt`](checks/unmutated-chromium.txt)). Each passes.
  - **The 14 mutations of the implementer's file, in Chromium, Firefox and WebKit,** with `@ydinjs/mutator` ([summary](checks/mutations.md), [JSON](checks/mutations.json)). The unmutated legs: 571 rows in Chromium, 555 in Firefox, 553 in WebKit, none failing.
  - **A probe** of the clicks that listeners see at an `mx-button`'s `click()`, at the head in the three engines and at the merge base in Chromium ([source](probes/click-dispatch.browser.test.ts.txt), [output](checks/probe.txt)).
  - **W-8:** `just size --json` at the head and at the merge base, in one session ([`checks/size.txt`](checks/size.txt)).
  - **The static steps that CI didn't reach** ([`checks/static.txt`](checks/static.txt)).
- **CI:** `verify` run 49319017517 on `850f1126e` ([`checks/ci.txt`](checks/ci.txt)).
- **Not covered:**
  - Safari and screen readers, as the plan says;
  - property 7's `CONTRIBUTING.md` and `architecture.md` parts, and `.agents/docs/accessibility.md:183`, which still names `useSlot.ts`. They are #749's;
  - a `<label>`'s activation by a real pointer, whose `isTrusted` the replacement click of reviewer-2 changes. The probe reads `click()` only.
- **Baselines:** the unit changes nothing that a visual row draws. The pull request has no `record-baselines` label, and no proposal is recorded. No baselines inspection is owed.

## The change against the plan

| _The work_ | At the head |
| --- | --- |
| 1. Core removes `useEvents`, `useSlot` and `useKeyboard`, with their `exports`, `files.json` entries, README rows and four test files | Done. W-7's search finds no match in `packages` other than `useSlottedStates`, as the report says. `typecheck` and `typecheck-declarations` pass |
| 2. `useClickActivation` listens on the host directly | Done, capture, with its JSDoc |
| 2. `useRovingTabindex` finds its slot when it is called, and adds its `slotchange` listener and its host listeners | Done. `assigned` is read from `slot.assignedNodes()` in the listener |
| 2. `useFormActivation(host, target)` at the button's command, only while connected, with no listener left on the form | Done. The `submit` listener has an `AbortController` that aborts after `requestSubmit()` |
| 3. Each `useEvents` call becomes one `addEventListener` per event on its target, with its options | Done for the 32 calls of the first table. Each `capture` is kept: `useClickActivation`, `useCheckableBehavior`, `mx-input-chip` and `mx-menu-item` |
| 3. Each `useSlot` call becomes a `slotchange` listener, and the four that use the nodes read them in the listener | Done for the 10 calls of the second table |
| 3. The checks of property 5: the checkables' `command`, `mx-select`'s opening, the tooltip's showing | Done. Each is a check of `isConnected` at the decision that it guards |
| 3. `mx-button` and `mx-icon-button` call `useClickActivation` and `useFormActivation` with their `.host` button | Done. See reviewer-2 and reviewer-3 |
| 4. Core's README, and comments that name a removed hook or a connection | Done. No comment in `src` names a removed hook |
| 5. Nothing else changes | Except the owner's ripple check, which the report states as a departure: `ripple.ts`'s `click` listener returns while the host is out. Its other five listeners have no check |

**Every listener on a node of the host's tree is added at construction.** The only listeners that `src` adds after construction are `useDisableableLinkable`'s `click` while disabled, which property 2 keeps, `useFormActivation`'s `submit` on the form during one request, and `usePress`'s listeners on the document during one press. **No other listener that a `click()` reaches while the host is out can throw.** The ripple was the only one that read `useCSSProps`.

## The witnesses

All 14 mutations were repeated in the three engines, so none is read from the implementer's record alone. Each is in one of the rule's groups: each removes the mechanism of a required property (W-1 to W-3, W-5), touches custom element and slot timing (W-1) or forms (W-3, W-4), or is engine-dependent (W-4).

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| W-1: `useRovingTabindex`'s `slotchange` tied to the connection | 11 fail | 11 fail | 11 fail |
| W-1: `TextFieldCore`'s `slotchange` tied to the connection | 11 fail | 11 fail | 11 fail |
| W-1: `ListItemCore`'s `lead` tied to the connection | 2 fail | 2 fail | 2 fail |
| W-1: `useHasSlottedPolyfill`'s `slotchange` tied to the connection | 10 fail | 10 fail | 10 fail |
| W-2: `useCheckableBehavior`'s host listeners tied to the connection | 2 fail | 2 fail | 2 fail |
| W-3: `useFormActivation` submits in a `click` listener on the host | 4 fail | 4 fail | 4 fail |
| W-3: the `submit` listener lives for one `submit` | 1 fails | 1 fails | 1 fails |
| W-4: `useCheckableBehavior`'s check removed | 1 fails | survives | 1 fails |
| W-4: `useSwitchBehavior`'s check removed | 1 fails | survives | 1 fails |
| W-4: `mx-filter-chip`'s check removed | 1 fails | survives | 1 fails |
| W-4: `useFormActivation`'s check removed | 1 fails | survives | 1 fails |
| W-5: `mx-select`'s check removed | 1 fails | 1 fails | 1 fails |
| W-5: the tooltip's check removed | 1 fails | 1 fails | 1 fails |
| W-5: the ripple's check removed | 6 fail | 6 fail | 6 fail |

- **The rows that fail are the ones that the file names,** in each engine. The Chromium counts and rows equal the implementer's record.
- **W-4's four mutations survive in Firefox, and the contract says why.** The plan's W-4 predicts a failure only _"in each engine whose button fires its command while out of the document"_. The [reading](../../drop-use-slot-1/checks/disconnected.txt) finds that Firefox's button doesn't. So in Firefox, property 5.1 holds through the platform, and the four checks have no effect there. The tool reports these as _missed_ and _differs_ because the mutation file has no `byEngine` expectation for Firefox. This isn't a finding.
- **The implementer's two narrowed predictions hold in the three engines.** The `useRovingTabindex` mutation fails one of the connected group's tab-stop rows, not four. `useFormActivation`'s check is seen only by the reset row, because a form that is out of the document isn't submitted.

**W-6** holds in Chromium locally, and in CI's `firefox` and `webkit` jobs. The only rows that change are W-3's core fixture and the rows that the unit adds. **W-8** reproduces: 44 of 56 material-x rows move, each by the report's figures, and core's `element` reads 285 at both.

## Findings

### reviewer-1 — `verify` fails on the head: `fmt-check` rejects two mutator reports in the record

- **Tier:** C. No consumer sees it. It blocks acceptance: nothing is accepted or proposed for merging until `verify` passes on its head (`repo:RD-15`).
- **Current behavior:** `verify` run 49319017517 on `850f1126e` concludes _failure_. Its `static` job's `aube exec just fmt-check` reports _"Format issues found"_ in `.plan/drop-use-slot-1/checks/witness-roving-chromium.json` and `.plan/drop-use-slot-1/checks/witnesses-chromium.json`, and exits 1. The job stops there, so `lint`, `typecheck`, `typecheck-declarations` and `m3-spec-check` didn't run in CI.
- **Evidence:** [`checks/ci.txt`](checks/ci.txt). The same command fails the same way locally ([`checks/static.txt`](checks/static.txt)). Locally, the four steps that CI didn't reach pass, apart from `lint`'s parsing errors in `packages/site`'s ignored build output, which a clean checkout doesn't have.
- **Required property:** `verify` passes on the reviewed head, `static` included. Recipient: the implementer.

### reviewer-2 — a click aimed at an `mx-button` or `mx-icon-button` host now reaches a capture listener above the host twice

- **Tier:** A. A page's capture listener above the host sees a second `click` event.
- **Current behavior:** at the head, `mx-button` and `mx-icon-button` call `useClickActivation`, as plan item 3 says. A `click` whose target is the host, from the page's `click()` or a `<label>`'s activation, is stopped at the host's capture listener and replaced by the native button's `click()`. A capture listener on an ancestor runs before the host's, so it sees the first `click` and then the replacement.

  | At `click()` of the host | `e1be99747` | `850f1126e`, each engine |
  | --- | --- | --- |
  | capture listener on a `<div>` around `mx-button` | 1 | 2 |
  | the same around `mx-icon-button` | 1 | 2 |
  | bubbling listener on the `<div>`; listener on the host | 1; 1 | 1; 1 |
  | capture listener on the document, at a `<label for>`'s `click()` | `label`, `mx-button` | `label`, `mx-button`, `mx-button` |

- **Why it is a problem:** `RD-176` doesn't state this, and neither does the plan's order audit. The audit's row for `useClickActivation` speaks of _"a listener on the host"_. Plan item 5 and W-6 say that nothing else changes. The plan's _Stopping boundary_ names this case: _"A row of `mx-button` or `mx-icon-button` that reads … what a capture listener above the host sees"_ returns to the architect. No row reads it, so the implementation went through the boundary and no row failed. `useCheckableBehavior`'s JSDoc documents the same behavior for the checkables (_"a capture listener above the host sees it and then its replacement"_). `mx-button`'s and `mx-icon-button`'s documentation doesn't.
- **Evidence:** [`checks/probe.txt`](checks/probe.txt), from [the probe](probes/click-dispatch.browser.test.ts.txt), at the merge base in Chromium and at the head in Chromium, Firefox and WebKit. At the merge base, neither element called `useClickActivation` (`git grep useClickActivation e1be99747 -- packages/material-x/src/button` finds only `SwitchCore.ts`).
- **Required property:** what a listener above an `mx-button` or `mx-icon-button` host sees at a `click` aimed at the host is decided, and stated where a consumer reads it. That is either this behavior, as for the checkables, or another one. Recipient: the architect. It is a contract call, under the plan's own stopping boundary.

### reviewer-3 — the same change stops a disabled `mx-button` from firing `click` and submitting its form at `click()`

- **Tier:** A, as a change a consumer observes. It is an improvement, not a defect.
- **Current behavior:** at the merge base, an `mx-button` of type `submit` that its `mx-button-group`'s `disabled` disables, with no `disabled` attribute of its own, fired one `click` at its host's `click()`. `useFormActivation` then submitted the form. At the head, it fires no `click` and submits nothing, in each engine: `useClickActivation` replaces the `click` with the disabled native button's `click()`, which does nothing. A button with its own `disabled` attribute fires nothing at either commit.
- **Why it is reported:** the record names no change for a disabled button. The plan's _Stopping boundary_ names _"A row of `mx-button` or `mx-icon-button` that reads the `click` of a host that is disabled"_, and no row reads one.
- **Evidence:** [`checks/probe.txt`](checks/probe.txt), the _disabled by group_ rows: `{"clicks":1,"submits":1}` at `e1be99747`, `{"clicks":0,"submits":0}` at the head.
- **Required property:** the record states the behavior of a disabled button at a `click` aimed at its host. A row holds it if the architect asks for one. Recipient: the architect, with reviewer-2, since one decision covers both.

## Mutations

- **Repeated in the three engines:** all 14 of [`witnesses.mutations.ts`](../../drop-use-slot-1/witnesses.mutations.ts) at `850f1126e`.
- **Read from the implementer's record alone:** none.

## Records

- `RD-176`'s status sentence reads _"**Unimplemented.** … **Implemented** by #755."_, as [`documentation.md`](../../../.agents/docs/documentation.md#a-decisions-status) asks: the implementing pull request adds its sentence after the old one.
- The pull request's description has `Closes #739`, as the plan's end condition asks.

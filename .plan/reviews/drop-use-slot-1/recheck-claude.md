# PR #755, the amendment of `repo:RD-176` (property 8) and the merge of `main`: recheck of the feature proof

**Files were read at:** `95cc91e8f`, the head of `core/drop-use-slot-1` and of PR #755, in slot c, clean and equal to `origin`. **Change reviewed:** `e8468b3c9..95cc91e8f`: the amendment (`6945e7ae0`), its implementation (`7a3193419`) with its report (`0d12dc5b3`), and the merge of `origin/main` at `e148763e1` (`c29bbc5ae`) with its report.

**Governing records:** [`repo:RD-176`](../../decisions/RD-176.md) property 8; the [plan](../../drop-use-slot-1/drop-use-slot-plan.md#the-amendments-work), _The amendment's work_ and rows W-9 to W-11; the [feature proof](feature-proof-claude.md) at `850f1126e`; the implementer's [report](../../drop-use-slot-1/drop-use-slot-report.md#the-amendment-of-2026-12-15).

**Lens:** feature proof, recheck, under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review).

**Verdict: accepted at `95cc91e8f`, except for one new finding in the documentation, reviewer-4 (tier B).**

- reviewer-1, reviewer-2 and reviewer-3 are closed.
- Property 8's behavior and W-9 to W-11 hold in Chromium, Firefox and WebKit, and their mutations fail their rows in each.
- The merge keeps both sides.
- `verify` passes on the head, run [49496871020](https://github.com/ausginer/material-x/actions/runs/49496871020).
- **reviewer-4:** `mx-filter-chip`'s new `@event click` says that a `<label>` sends the chip a `click`. It doesn't, in any engine.

## Scope

- **Read:** the whole diff of the amendment, in source, rows, mutations and records. For the merge, its difference from Git's own merge, and `main`'s change to `press.ts`.
- **Ran,** in slot c, one engine at a time, while other slots' sessions were running ([`checks/recheck-runs.txt`](checks/recheck-runs.txt)):
  - core's whole suite and material-x's browser project, unmutated, in Chromium. Each passes: 574 rows, and 4334 with 16 skipped;
  - all 17 mutations of [`witnesses.mutations.ts`](../../drop-use-slot-1/witnesses.mutations.ts) in the three engines ([summary](checks/recheck-mutations.md), [JSON](checks/recheck-mutations.json));
  - a probe of 180 cases in the three engines ([source](probes/host-click-recheck.browser.test.ts.txt), [output](checks/recheck-probe.txt)).
- **Read from CI:** the unmutated pass in Firefox and WebKit, and the `static` steps.
- **Not covered:**
  - the size figures of the amendment and the merge. They are the implementer's, and I didn't reproduce them;
  - the source that the merge brings from #735, #750, #752, #756 and #757, which have their own reviews, beyond what the merge could break here;
  - the spec and visual projects locally, which CI's `chromium` job passes; Safari and screen readers.
- **Baselines:** none is owed. The unit changes nothing that a visual row draws, the pull request has no `record-baselines` label, and no proposal exists.

## The earlier findings

| Finding | State | Evidence |
| --- | --- | --- |
| reviewer-1, `verify` fails at `fmt-check` | **Closed** | CI's `static` job passes on the head, with `fmt-check` and the four steps that it didn't reach before |
| reviewer-2, two clicks at a capture listener above the host | **Closed** | Decided: `RD-176` property 8.1. It is stated in the hook's JSDoc and in `mx-button`'s and `mx-icon-button`'s `@event click`, and W-9 holds it |
| reviewer-3, a disabled button fires no `click` at `click()` | **Closed** | Decided: `RD-176` property 8.3. It is stated in the same places, and W-11 holds it |

## Property 8 in the three engines

The probe reads all five components. Its sources are `click()`, `dispatchEvent()`, a `<label for>`'s `click()`, a person's press of the label, a press of the host, and Enter.

| Property | Result in Chromium, Firefox and WebKit |
| --- | --- |
| 8.1 | Holds. A capture listener above the host sees the `click` and its replacement, and the host and a bubbling listener see one each. The replacement isn't trusted and has no `detail`, also at a person's press of the label. A press of the host and Enter give each listener one trusted `click` |
| 8.2 | Holds. After a listener above the host cancels the first `click` only, the host and the bubbling listener see that same `click`, cancelled. Nothing is submitted or reset, and no `input` or `change` fires |
| 8.3 | Holds for the four buttons with their own `disabled`, a fieldset's and a group's, and for the chip with its own. The chip isn't form-associated, so a disabled fieldset doesn't disable it |
| 8.4 | The text is in each of the five components and in the hook. One sentence is wrong for `mx-filter-chip`: reviewer-4 |

The engines differ in one detail only: in WebKit, the `click` that a label's press sends to the host has a `detail` of 0. That is the platform's own `click`, as the architect's [reading](../../drop-use-slot-1/checks/host-click.txt) has it.

## The merge

**Both sides are kept.** The merge commit differs from Git's own merge in `checkbox.browser.test.ts` only, and there only by the removed conflict markers. No line of `main`'s is lost. The eight lines of the branch that are gone are an import and a comment that #750 rewrote. No removed hook is used in `packages`. CI ran the head merged into `main` at `d6ff2dd99`.

## The tooltip row

**_"should close the first tooltip, with one close, when a second shows"_ didn't fail here.** Its file passed in the local run of the whole project, in 8 more local runs alone, and in CI's three engine jobs. So I have no reproduction of the implementer's one failure, and these runs don't show that the row is stable. The row reads the count one frame after the tooltip closes. This unit changes `useTooltipBehavior.ts`, in `c9abb435b`, so the row does test source that the unit changes. The report's statement that the row doesn't reach the change is about the amendment, and is right for it.

## Findings

### reviewer-4 — `mx-filter-chip`'s `@event click` names a `<label>`'s `click`, which the chip never gets

- **Tier:** B. The behavior is right, and the element's public documentation misleads an integrator.
- **Current behavior:** `7a3193419` adds to `filter-chip.ts`: _"A `click` aimed at the element itself, a `<label>`'s or the page's `click()`, is replaced …"_. A `<label for>` that names an `mx-filter-chip` sends it nothing, at the label's `click()` or at a person's press, in each engine. A capture listener above the chip sees no `click` at all.
- **Why it is a problem:** a page's author reads that a label activates the chip, and gets a label that does nothing. A label activates only a labelable element, and the chip isn't one: [`repo:RD-154`](../../decisions/RD-154.md) says _"No chip is form-associated"_, and `filter-chip.mdx` tells the reader the same. The sentence is true for the four buttons, which are form-associated.
- **Where it comes from:** item 2 of the plan's _The amendment's work_ asks for this sentence in all five components, and `RD-176` property 8 counts a `<label>`'s activation as a source for all five. The implementer wrote what the plan says.
- **Evidence:** [`checks/recheck-probe.txt`](checks/recheck-probe.txt), the `mx-filter-chip | label.click()` and `mx-filter-chip | label press` lines, each `[]`. The same lines for the four buttons show the `click` and its replacement.
- **Required property:** `mx-filter-chip`'s documentation names only the sources that can aim a `click` at it. Recipients: the implementer for the JSDoc, and the architect for the plan's item and property 8's wording.

## Mutations

- **Repeated in the three engines:** all 17 at `95cc91e8f`. The recheck owes the three of W-9 to W-11. The other 14 ran again because the merge changes `checkbox.ts`, `press.ts` and the checkbox rows.
- **Read from the implementer's record alone:** none.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| W-9, W-11: `mx-button` doesn't call `useClickActivation` | 6 fail | 6 fail | 6 fail |
| W-9, W-11: `mx-icon-button` doesn't call `useClickActivation` | 2 fail | 2 fail | 2 fail |
| W-10: `useClickActivation` replaces a cancelled `click` | 2 fail | 2 fail | 2 fail |

The 14 earlier mutations give the feature proof's counts in each engine. W-4's four still survive in Firefox, whose button fires no command while it is out of the document, as the plan's W-4 says. That isn't a finding.

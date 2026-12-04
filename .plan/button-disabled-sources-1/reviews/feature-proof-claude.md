# A grouped button's own and group disabled (#404 r0) — feature proof

**Files were read at:** `eb409b156` (`material-x/button-disabled-sources-1`, the head of #412, detached in slot g, equal to `origin`). **Diff reviewed:** `5b151e932`, the merge base with `main`, to `eb409b156`: the owner's patch `7340c3a8e`, the rows `aeedf9ca1` and the repair `eb409b156`.

**Governing records:**

- #404 at revision 0, tier A, read with `node .scripts/finding.ts 404 r0`: properties 1 to 4 and their witnesses. The body names no decision and no plan.
- The unit's record: [`button-disabled-sources-report.md`](../button-disabled-sources-report.md) and its `checks/`.
- The coordinator's scope: the owner's patch is reviewed for correctness and not for its shape, the architect's `useButtonCore<T>` adaptation is in scope, and the other `this.shadowRoot!` uses aren't.

**Lens:** feature proof. I read each claim below myself or ran it, and each run is saved in [`checks/feature-proof-checks.txt`](checks/feature-proof-checks.txt) (§1 to §7). I repaired nothing and amended no record. I reverted each mutation, and the tracked tree was clean after each revert. The test probe was untracked. It is saved as [`probes/review-probe-404.browser.test.ts.txt`](probes/review-probe-404.browser.test.ts.txt), with the mutation script as [`probes/mutate.ts.txt`](probes/mutate.ts.txt), and I removed the probe from the tree.

**Verdict: the implementation meets #404 r0.** Properties 1 to 4 hold in Chromium, Firefox and WebKit. The witness reproduces in the three engines, with the same 36 failing and 8 passing rows. Each mutation that removes a property's mechanism is caught in the three engines, except M5 (see reviewer-2). `verify` run 46684456507 passed on `eb409b156`, a full run. **Three findings:**

- **reviewer-1, Tier A, routed to the architect:** a button moved out of a disabled group now stays disabled after its own `disabled` is set and removed. On `main`, that sequence re-enables it. #404's properties cover only buttons inside a group, so this is not a property that the unit fails. It is a change of behaviour that the repair makes.
- **reviewer-2, Tier B:** property 1's committed rows miss two paths that the property covers. A mutation of one of them survives every committed row in the three engines.
- **reviewer-3, Tier C:** `accessibility.md` still says that `ButtonCore.ts` calls `useDisableable`.

## Scope

**Covered:**

- The diff: `useShadowDOM.ts`, `useCore.ts`, `ButtonCore.ts`, `SwitchCore.ts`, `button.ts`, `link-button.ts`, `split-button.ts`, `linkable.ts`, `list-link-item.ts`, the 44 rows, and core's `linkable.browser.test.ts`.
- The owner's patch, for correctness. `useShadowDOM` returns the root that it attached and filled. `useCore` returns `useShadowDOM`'s result. `useButtonCore` returns `[root, target]`, and each caller reads the right element of the pair: `button.ts` and `SwitchCore.ts` take the target, and `icon-button.ts` and `link-button.ts` take nothing. `split-button.ts` queries the returned root. I found no defect in it.
- The architect's adaptation. `useButtonCore<T extends HTMLElement = HTMLButtonElement>` types the target from the template's `.host` with an unchecked `querySelector<T>`. Only `link-button.ts` passes `T`, as `HTMLAnchorElement`, together with its own treatment. No caller gets the default `disabled` treatment on an `<a>`.
- Property 4 from the source. In `material-x/src/button/` and `src/button-group/`, only `updateDisabled` in `useButtonCore` writes the `disabled` custom state and calls the target's treatment. `useButtonCore` no longer calls `useDisableable`. The split button's `disabled` reaches its parts through its internal group's context, so it uses the same writer.
- The affected files, unmutated, in Chromium: core's `tests/traits/linkable.browser.test.ts` and `tests/controllers/` (262 of 262), and material-x's `tests/button/`, `tests/button-group/`, `tests/list/`, `focus-forwarding.browser.test.ts`, `aria-own-value.browser.test.ts` and the traits baseline (1573 of 1573). One spec row timed out at 85 s while the load average was 28 from other slots, and its file passed alone ([§1](checks/feature-proof-checks.txt)). In Firefox and WebKit, I read them from CI ([§2](checks/feature-proof-checks.txt)).
- The witness in the three engines ([§3](checks/feature-proof-checks.txt)), six mutations in the three engines ([§4](checks/feature-proof-checks.txt)), and a probe of three paths of property 1 that the rows don't take, in the three engines ([§5](checks/feature-proof-checks.txt)).
- The implementer's reading beyond the finding, a button moved out of a disabled group, on the branch and on `main` ([§6](checks/feature-proof-checks.txt)).
- The size reading, against the size comment on #412 ([§7](checks/feature-proof-checks.txt)).

**Not covered:**

- The rest of the suite. That is CI's: run 46684456507 passed on `eb409b156`. `useShadowDOM` and `useCore` are called by every component, so every file tests the owner's patch. I ran the files above and read the rest from that run.
- Format, lint and typecheck: CI's `static` job passed in the same run.
- Real keyboard Tab and real pointer activation. The rows and the probe read `tabindex` and dispatch a synthetic click, as the finding's witnesses say. Whether a pointer press focuses a disabled link button is #166's.
- A link button's own `tabindex` while a source disables it, which #404's _Not read_ excludes.
- The ripple. `ripple.ts` (`isHostDisabled`) and `ripple/styles/main.styles.css` (`:host([disabled])`) read the host's own attribute only, so they don't see the group's `disabled`. This is the same on `main`. I read it in the source only, and it isn't in #404's properties. I name it for the architect, with no tier.
- `mx-split-button`'s parts as a subject of #404. The split button's existing rows pass, and they catch M3 and M6.

## Property by property

| Property | Reading | Evidence |
| --- | --- | --- |
| 1. A disabled `mx-link-button` with an `href` has an anchor with `aria-disabled="true"`, `tabindex="-1"` and no `href`, and a click on the anchor is prevented and doesn't propagate, from either source | **Holds.** The 4 rows of a link button in a disabled group pass, and the 4 anchor sequences read the treatment after each step from either source. The probe also holds when the group is disabled before the link button connects, when both are parsed together, and when the `href` is set while the group disables the link button | Chromium locally ([§1](checks/feature-proof-checks.txt)), Firefox and WebKit from run 46684456507 ([§2](checks/feature-proof-checks.txt)), probe in the three engines ([§5](checks/feature-proof-checks.txt)) |
| 1's witness: a link button connected into a group that has `disabled`, whose anchor's three attributes are read and which is clicked. Today it fails on the `href` | **Reproduces, in the three engines,** in the shape the rows take: the link button connects into an enabled group, and the group then gets `disabled`. The 4 rows fail on all three attributes and on the click. The shape the finding names is taken only by my probe. See reviewer-2 | [§3](checks/feature-proof-checks.txt), [§5](checks/feature-proof-checks.txt) |
| 2. A link button that isn't disabled has an anchor with the host's `href` and `tabindex` and no `aria-disabled` | **Holds.** The 4 anchor sequences pass. The host has no `tabindex` in these rows. Core's _should restore host-provided tabindex when re-enabled_ covers a host `tabindex` through the same function | [§1](checks/feature-proof-checks.txt), [§2](checks/feature-proof-checks.txt) |
| 3. The host has the `disabled` custom state exactly when it is disabled, and the four `<button>` targets are `disabled` exactly then | **Holds.** The 20 state rows and the 16 native rows pass | [§1](checks/feature-proof-checks.txt), [§2](checks/feature-proof-checks.txt) |
| 2 and 3's witness: the two orders, read after each step. Today `mx-button` fails both sequences | **Reproduces, in the three engines.** All state rows fail in both orders. The native rows fail in the own-first order, and the 8 group-first native rows pass, as the implementer's reading says | [§3](checks/feature-proof-checks.txt) |
| 4. One writer of the target's treatment and of the custom state, which reads both sources and applies native `disabled` to a `<button>` and the anchor treatment to an `<a>` | **Holds.** See _Scope_. M2 and M3, which each remove one source from the writer, fail the rows of 2 and 3 in the three engines. The two-writer state before the repair is the witness of §3 | [§3](checks/feature-proof-checks.txt), [§4](checks/feature-proof-checks.txt) |

## Mutations

**Repeated in the three engines.** Each engine has the same result, except for one row noted at M2.

- **M1 (properties 1, 2, 4):** `mx-link-button`'s treatment is a no-op, so its anchor never gets the link treatment. The 8 link-button rows of `button-group-disabled` fail, 5 rows of `button.browser` fail, and 6 of the 8 probe rows fail. With the four files in one process, the run then reports that it can't connect to the test iframe and asks whether the location changed, and the later files don't run. So §4 runs M1 one file at a time.
- **M2 (properties 3, 4):** the writer reads the group's source alone. 40 of the 44 rows fail. `button.browser` fails 10 rows in Chromium and Firefox and 11 in WebKit, all of the own source. I didn't read why WebKit fails one more, because the mutation is caught in each engine.
- **M3 (properties 1, 3, 4):** the writer reads the own source alone. 75 of 138 rows fail, including the 4 link-button rows of property 1, the group sequences, and the split button's disabled rows.
- **M4 (property 1, click; event dispatch differs by engine):** the click handler reads the host's own attribute. The 2 click rows fail, and the 2 probe rows that click. Core's linkable rows pass, because they disable through the own attribute.
- **M5 (property 1, `href`):** the `href` callback reads the host's own attribute. **No committed row fails in any engine.** Only the probe row _href set while the group disables it_ fails. See reviewer-2.
- **M6 (properties 1 and 3, the first context delivery; custom element timing differs by engine):** the context's first delivery to a button skips `disabled`, so a button connected into a disabled group isn't disabled. 13 rows fail: one row of `button.browser`, the split button's 8 _initial attribute_ rows, and the 4 probe rows. **No row of `button-group-disabled` fails,** and no committed link-button row. See reviewer-2.

M3 to M6 ran with the four files in one process, and M1 and M2 one file at a time. The saved script is the second form. No mutation is caught in one engine and missed in another.

**Read from the implementer's record:** none. The report records the witness before and after, and no mutation. I repeated the witness in the three engines (§3).

## The implementer's claims

| Claim (`button-disabled-sources-report.md`, #412) | Reading |
| --- | --- |
| Before the repair, 36 rows fail and 8 pass, and the 8 are the four native buttons in the group-first order | **Confirmed,** in the three engines ([§3](checks/feature-proof-checks.txt)) |
| After the repair, 44 of 44 pass | **Confirmed** in Chromium ([§1](checks/feature-proof-checks.txt)), and in run 46684456507 for Firefox and WebKit ([§2](checks/feature-proof-checks.txt)) |
| Core 477 passed, material-x 3458 passed | **Not repeated.** CI's full run passed on the same head |
| Size: `complete` +19 B, the rows of `size.txt`, no core or drag row moves, no limit | **Confirmed** from the size comment on #412 ([§7](checks/feature-proof-checks.txt)) |
| `list-link-item`'s behaviour doesn't change | **Confirmed** by reading: the function is called from its own `disabled`, as the removed callback was, and its `href` and click callbacks read the state that the function set |
| A button moved out of a disabled group stays disabled, and _`main` behaves the same_ | **True for the move alone, not after it.** See reviewer-1 |

## Findings

### reviewer-1 — Tier A: a button moved out of a disabled group can no longer be re-enabled by its own `disabled`

- **Current behaviour:** an `mx-button` in an `mx-button-group` or `mx-connected-button-group` that has `disabled` is moved to `document.body`. At `eb409b156`, it has the `disabled` state and a disabled native button after the move, after its own `disabled` is set, and after its own `disabled` is removed. At `5b151e932`, it is disabled after the move and after its own `disabled` is set, and is enabled after its own `disabled` is removed. The cause at the head: `useButtonCore` keeps the group's last value in `isGroupDisabled`, and nothing resets it when the button leaves the group's context. The material-x `useContext` calls its effect only when a provider answers. On `main`, the own attribute's writer ignored the group's value, so it re-enabled the button. I read in the source, and didn't run, that the same holds for each element that `useButtonCore` serves, because the writer is shared, and that joining another group that isn't disabled resets the value, because the provider's first delivery sends `false`.
- **Why it is a problem:** outside a group, the button has no group source, and its own `disabled` is removed, so a consumer expects it to be enabled. At the head the button stays disabled until it joins another group, and on `main` it recovered. The implementer's report and #412's description say that `main` behaves the same. That is true only up to the next change of the button's own `disabled`.
- **Is it a gap in #404?** #404's properties name the five elements _each inside an `mx-button-group` or an `mx-connected-button-group`_, so a button outside a group is not covered by them. The repair meets #404 as written. The change of behaviour is consumer-visible, which is Tier A by consequence. Whether #404 is amended to cover a button that leaves a group, or a separate finding covers it, and whether #412 waits for it, is the architect's decision.
- **Evidence:** [§6](checks/feature-proof-checks.txt), the probe row _beyond: moved out of a disabled group, then own on and off_, in Chromium at both commits. `ButtonCore.ts` (`isGroupDisabled`, `updateDisabled`), `src/core/utils/useContext.ts`.
- **Required property:** a button that isn't inside a group is disabled exactly when its own `disabled` is set, including after it leaves a group that had `disabled`.
- **Routing:** the architect.

### reviewer-2 — Tier B: property 1's rows miss two paths that the property covers

- **Current behaviour:** the 4 property-1 rows connect a link button into an enabled group, then set the group's `disabled`. No committed row:
  - connects a link button into a group that already has `disabled`, which is the witness that #404 names for property 1 (_a row per group element that connects a link button with an `href` in a group that has `disabled`_). That path goes through the context's first delivery and not through the emitter. M6 removes `disabled` from the first delivery, and no row of `button-group-disabled` and no link-button row fails. Native-button rows in `button.browser` and `split-button.browser` catch it.
  - sets or changes the `href` while the group disables the link button. M5 makes the `href` callback read the host's own attribute, and no committed row fails in any engine. Core's _should clear href set by useLinkable when href changes while disabled_ disables through the own attribute, which M5 still reads.
- **Why it is a problem:** property 1 says _whichever source disables it_, and a disabled link button with an `href` covers both paths. The implementation is correct today: the probe passes both paths in the three engines ([§5](checks/feature-proof-checks.txt)). But a change that reintroduces either defect passes the suite in every engine, so the rows that #404's acceptance relies on don't witness all of property 1. That is an unsound instrument, which is Tier B. The difference from the named witness's shape is also a departure from the contract that the report doesn't note.
- **Evidence:** M5 and M6 in [§4](checks/feature-proof-checks.txt), the probe in [§5](checks/feature-proof-checks.txt), and the rows in `tests/button-group/button-group-disabled.browser.test.ts` (`createFixture` connects the group before any `disabled`).
- **Required property:** a committed row fails in each engine when a link button connected into a group that already has `disabled` doesn't get the link treatment, and when a link button's `href` set while its group disables it reaches the anchor.
- **Routing:** the implementer, for the rows. The architect, for the departure from the witness's named shape, as `findings.md` (_Writers_) says.

### reviewer-3 — Tier C: `accessibility.md` names `useDisableable` in `ButtonCore.ts`

- **Current behaviour:** `.agents/docs/accessibility.md`, line 10, says that `disabled` _is transferred to the internal button by `useDisableable`_, called from `src/button/ButtonCore.ts`. At the head, `ButtonCore.ts` doesn't call `useDisableable`. `updateDisabled` applies the treatment from the own and the group source.
- **Why it is a problem:** a contributor who reads the document looks for the wrong mechanism, and expects the internal button to follow only the own attribute.
- **Evidence:** `git grep -nw useDisableable eb409b156 -- packages/material-x/src/button` finds nothing. `accessibility.md:10`.
- **Required property:** the document names the mechanism that applies native `disabled` to the button-based variants at the head.
- **Consequence:** none for a consumer.

## Next

The architect: a ruling on reviewer-1 and on the departure that reviewer-2 names, then the acceptance of #404 at `eb409b156`, or at this record's commit, revision 0. `verify` passed on `eb409b156`, and this record's commit is `[noci]`. reviewer-2's rows and reviewer-3 go to the implementer, as the architect rules.

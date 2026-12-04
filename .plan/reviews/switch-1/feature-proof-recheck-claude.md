# `mx-switch` (RD-93, #448) — recheck of the feature proof

**Files were read at:** `e76d09ca4`, the head of #455 (`material-x/switch-1`), in slot `h`. The diff is `b5ddafa51..e76d09ca4`: the architect's ruling `286fc69e6` (`RD-93`'s fifth amendment and the plan's ruling on `reviewer-3` and `reviewer-4`), the implementer's remediation `7182ee982`, and the status line `e76d09ca4`. Browsers: Playwright's Chromium 158, Firefox 159 and WebKit 27.2, headless, on Linux.

**Subject:** the [feature proof](feature-proof-claude.md)'s eight findings against `RD-93` as amended a fifth time, the [plan](../../switch-1/switch-plan.md)'s ruling, the [report](../../switch-1/switch-report.md)'s remediation section and its [witnesses](../../switch-1/checks/witnesses-remediation.txt).

**Verdict: the eight findings are repaired, and the new activation mechanism brings three that the old one didn't have, all tier A.** `input` and `change` now fire at property 2's point, and the other seven repairs hold in the engines that can show them. The activator replays every press as a new, untrusted `click()`, with three effects:

- A capture listener above the host that cancels the press's `click` no longer stops `input` and `change` (`recheck-1`, a regression).
- One that stops the click's propagation stops them, against the amended property 2 (`recheck-2`).
- Every listener after the host's capture phase sees only the replay: untrusted, with no coordinates, no `detail` and no modifier keys (`recheck-3`, routed to the architect).

The visual rows draw what they drew at `c8b66d64c`, so #456's baselines stand.

## `verify`

Run [46978353847](https://github.com/ausginer/material-x/actions/runs/46978353847) on `e76d09ca4`, full mode. **Failure, and only through the 10 switch visual rows.** `chromium` has 10 failures, all of them _No existing reference screenshot found_ in `switch.visual.browser.test.ts`, which #456 records. `preflight-restore.node.test.ts` passes. `firefox`, `webkit`, `static`, `docs` and `measurements` pass. In the Firefox and WebKit jobs, the affected files pass: `switch.browser` (46), `switch-a11y` (14, 10 Chromium-only), `switch-motion` (5) and `switch.spec` (72, 1 skipped in WebKit). My push of this record starts a run on its own commit.

## Scope

**Covered:**

- **The affected files, unmutated, in Chromium:** `tests/switch/`, `axe`, `validatable`, `traits-baseline`, `package-entries`, `manifest-exports` and `preflight-restore`. 10 files, 421 rows, all pass ([`checks/recheck.txt`](checks/recheck.txt)).
- **Mutations of the remediation, in the three engines** ([`checks/recheck.txt`](checks/recheck.txt)): eight, each the mechanism of a repair:
  - In every engine that can show its property, each fails the row named for it.
  - The survivors are the rows' engine conditions. `R1-REST` survives in Firefox, which never drew the wrong size. `R6-RELEASE` survives in Chromium, which blurs a switch disabled while focused. `R4-RING` skips in WebKit, which doesn't emulate forced colours.
  - My readings agree with the implementer's for the five they share.
  - The implementer's first witnesses, read again in Chromium after the activator, are the implementer's record.
- **Property 3, under the activator,** as the ruling asks:
  - **One node:** the Chromium tree rows pass, and the platform rows pass in the three engines. The hidden `<button>` has no node.
  - **The host is the only focus stop:** the `Tab` row passes, and a `hidden` button isn't focusable.
  - **A disabled switch fires nothing:** the rows pass, and the core's listener doesn't replay a click while the host is `:disabled`.
  - **Any press is one `click` at the host:** the host's own listeners see one `click`. It isn't the press's `click` (`recheck-3`).
- **The press's `click`** ([`checks/recheck.txt`](checks/recheck.txt)): a pointer press on `mx-switch`, `mx-checkbox` and a native checkbox, in the three engines, with capture listeners above the host that cancel or stop it, and with `Shift` held. That gives `recheck-1` to `recheck-3`.
- **The visual rows,** read against the diff, below.

**Not covered:** Safari; assistive technology; touch; the visual project, which stays CI's; listeners that a page adds on the host before the element is defined, which run before the core's capture listener.

## The eight findings

| Finding | State | Evidence |
| --- | --- | --- |
| `reviewer-1`, the pressed handle with an icon under `Space` | **Repaired** | The icon's rule sets `--_rest-*`, which no state's rule competes with. The new spec rows fail under `R1-REST` in Chromium and WebKit. |
| `reviewer-2`, `preflight-restore.css` | **Repaired** | `mx-switch` is in the three lists. The row passes. |
| `reviewer-3`, when `input` and `change` fire | **Repaired as ruled**, with `recheck-1` to `recheck-3` | The `click()` and `dispatchEvent()` rows fail under `R3-TASK` in the three engines, and the cancel row fails under `R3-CANCEL` in the three. |
| `reviewer-4`, the ring in forced colours | **Repaired** | `Highlight`. SW-T10 fails under `R4-RING` in Chromium and Firefox. |
| `reviewer-5`, the `Space` row | **Repaired** | The row reads `defaultPrevented` from a window listener. It fails under `R5-SPACE` in the three engines. |
| `reviewer-6`, disabled while `Space` is held | **Repaired** | `formDisabled` releases `Space`. The row fails under `R6-RELEASE` in Firefox and WebKit. |
| `reviewer-7`, the page's press-target sentence | **Repaired** | `switch.mdx` states both cases of property 8.1. |
| `reviewer-8`, the states' precedence | **Repaired** | One specificity for each selection's states. The rows fail under `R8-PRESSED-NOT` and `R8-FOCUS-NOT` in the three engines. |

**`reviewer-6`'s witness.** The row reads `:state(pressed)` and the handle's size after `disabled` is set with `Space` held. In Chromium it can't fail, because Chromium blurs the switch and `blur` already releases the key. So it is a row whose property only Firefox and WebKit show ([the rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review)), and its witness is read there: without the release, it fails in both. The sheet's `:not(:disabled)` on `:state(pressed)` can't be observed by this row while the release holds. `reviewer-8`'s row witnesses it: without it, _the pressed track over the hovered and focused one_ fails in the three engines. Its comment says why Chromium differs, and its title names no engine. That is sound.

## The visual rows and #456

**No visual row draws differently at `e76d09ca4` than at `c8b66d64c`.** Read from the diff against the fixtures of `switch.visual.browser.test.ts`, which this remediation doesn't change. Each change to the sheet and the core alters a computed value only in a state that no fixture reaches, or alters it to the same value:

- **`--_rest-*`:** the unselected handle at rest is 16 without an icon and 24 with one, as before. The selected handle with an icon was 24 from `with-icon.handle.*`, and is now 24 from `selected.handle.*`. A pointer's press, which the pressed rows use, drew 28 before and draws 28 now.
- **`:not(:disabled)` on the focus and pressed rules:** the change applies only to a switch both disabled and focused or `Space`-pressed. No fixture reaches that.
- **Hover, focus and pressed at one specificity:** focus now wins over hover. Each selection's hover and focus values of the track, outline, handle and icon colours are the same tokens, so a fixture that is both hovered and focused draws the same pixels.
- **Forced colours:** `outline-color: CanvasText` on `:host` is gone, and `Highlight` applies to `:focus-visible` only. The forced-colours fixture focuses nothing, and an unfocused host's `outline` is `none`.
- **The activator:** a `hidden` `<button>` has no box. No sheet of the switch sets `display` on a `button` or on `[hidden]`. The pressed rows hold the pointer down, so no `click` is replayed while they capture.

## Findings

### recheck-1

**Tier A, a regression of the remediation.** A capture listener above the host that cancels a press's `click` no longer stops `input` and `change`.

- **Contract:** `RD-93` property 2: they fire "unless a listener cancelled the `click`", where a native checkbox's activation behaviour fires them. `mx-checkbox` and a native checkbox honour it.
- **Observed** ([`checks/recheck.txt`](checks/recheck.txt), the three engines): a `window` capture listener, `once`, calls `preventDefault()` on a pointer press's `click`. `mx-switch` fires `input` and `change`. `mx-checkbox` and the native checkbox fire neither.
- **Cause, read from the code:** the core's capture listener on the host cancels and stops the press's `click` itself, and replays it with `activator.click()` without reading whether a listener before it had cancelled it. The replay is a new event, which that listener no longer cancels. At `c8b66d64c`, the core read `event.defaultPrevented` of the press's own `click`.
- **Rows:** the cancel row cancels from a `document` bubble listener, which sees only the replay, so it passes.
- **Required property:** a press whose `click` any listener cancels fires neither `input` nor `change`, wherever the listener is.

### recheck-2

**Tier A.** A capture listener above the host that stops a press's `click` from propagating, without cancelling it, stops `input` and `change`, and the host's listeners see no `click`.

- **Contract:** `RD-93` property 2 as amended: "A listener that stops the `click`'s propagation without cancelling it doesn't stop them."
- **Observed** ([`checks/recheck.txt`](checks/recheck.txt), the three engines): a `window` capture listener, `once`, calls `stopPropagation()` on a pointer press's `click`. `mx-switch` fires nothing. `mx-checkbox` and the native checkbox fire `input` and `change`.
- **Cause, read from the code:** the replay happens in the host's capture listener, which doesn't run once a listener above the host stops the event. The same was true of `c8b66d64c`'s listener, before the property stated the case.
- **Rows:** _should fire input and change when a listener stops the click_ stops it on the host, after the core's listener has run.
- **Required property:** a listener anywhere in the `click`'s path that stops its propagation without cancelling it doesn't stop `input` and `change`.

### recheck-3

**Tier A, routed to the architect:** does the ruling's "a press on any part of the switch … is one `click` at the host" let that `click` be a replay that isn't the press's own? Each press is now two `click` events for a capture listener above the host. Every other listener sees only the replay, which carries nothing of the press.

- **Contract:** the plan's ruling of 2026-12-02 on `reviewer-3`: "property 3 holds: … a press on any part of the switch, the target of property 8.1 included, is one `click` at the host". `RD-93` property 2 gives the switch the contract of `mx-checkbox` and `mx-switch-button`. The report states the cost as `useClickActivation`'s: "an ancestor's capture listener sees the first `click` and then the replayed one".
- **Observed** ([`checks/recheck.txt`](checks/recheck.txt), the three engines, a pointer press with `Shift` held):
  - **A `window` capture listener** sees two `click` events. The first is trusted, with the press's `clientX` and `detail: 1`. The second is untrusted, with `clientX` 0 and `detail` 0.
  - **A listener on the host and a `document` bubble listener** see one `click`, the replay: `isTrusted` false, `clientX` 0, `detail` 0, `shiftKey` false.
  - **`mx-checkbox` and the native checkbox:** each listener sees one trusted `click`, with the press's coordinates, `detail` and `shiftKey`.
- **Consequence:**
  - A page can't read a modifier key from a switch's `click`, as for a shift-click.
  - A page can't count clicks by `detail`.
  - A page that checks `isTrusted` sees the activation as scripted.
  - A capture listener above the host, such as an analytics or a dismiss-on-outside-click handler, handles each press twice.
  - At `c8b66d64c` the press's own `click` reached every listener once.
  - `mx-checkbox` has the two clicks only for a `click` aimed at the host itself, such as a `<label>`'s, and not for a press on its box, which lands on its `<input>`.
- **Required property:** the architect states whether property 3's one `click` is the press's own `click`, with its fields, and whether a capture listener above the host may see two. `recheck-1` and `recheck-2` come from the same replay, so the answer may decide their repair too.

## Routing

- **Architect:** `recheck-3`. Its answer bears on the mechanism that repairs `recheck-1` and `recheck-2`.
- **Implementer:** `recheck-1` and `recheck-2`, with rows that cancel and stop the press's `click` from a capture listener above the host. Once the architect has answered `recheck-3`, if the mechanism changes.
- **Owner:** #456 can be merged as recorded. Nothing in this remediation changes a visual row.
- **Recheck:** the activation rows and the probe's three readings in the three engines, and `verify` on the new head.

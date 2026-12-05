# `mx-switch` (RD-93, #448) — second recheck of the feature proof

**Files were read at:** `ee92ad12c`, the head of #455 (`material-x/switch-1`), in slot `h`. The diff is `bdc063a06..ee92ad12c`:

- the architect's ruling `1f5d4a93a`: `RD-93`'s sixth amendment, and the plan's [ruling on `recheck-3`](../../switch-1/switch-plan.md#ruling-of-2026-12-02-on-the-rechecks-recheck-3);
- the implementation `da0c7088d`, with the [report](../../switch-1/switch-report.md)'s section _The recheck's ruling on the click_ and its [witnesses](../../switch-1/checks/witnesses-click.txt);
- the status line `ee92ad12c`.

Browsers: Playwright's Chromium 158, Firefox 159 and WebKit 27.2, headless, on Linux. Readings: [`checks/recheck-2.txt`](checks/recheck-2.txt).

**Subject:** `RD-93` properties 2 and 3 as amended a sixth time, and the ruling's list of what still holds. That is SW-T1's `click` rows and their four witnesses; the focus, accessibility and pressed rows; the probe's three readings; and the [first recheck](feature-proof-recheck-claude.md)'s `recheck-1` to `recheck-3`.

**Verdict: `recheck-1` to `recheck-3` are repaired in the three engines, and the visual rows don't change. One new finding of tier A, and three of tier B.**

- **Repaired:** a press is its own `click`, which every listener sees once, trusted, with its coordinates, `detail` and `Shift`. That is what `mx-checkbox` and a native checkbox show. A cancel at the window's capture stops `input` and `change`, and a stop there doesn't. The four witnesses fail their rows in each engine.
- **New, tier A:** a press that focuses the switch fires no `focusin` (`recheck-2-1`). The activator's focus redirect causes it, and it is a regression from `e76d09ca4`.
- **New, tier B:**
  - No row fails when the activator loses `aria-hidden` (`recheck-2-2`) or `tabindex="-1"` (`recheck-2-3`). Without them, Chromium and Firefox show a second node, and `Tab` is trapped on the switch in each engine.
  - A motion row fails intermittently in WebKit (`recheck-2-4`). It predates this head.

## `verify`

**No run exists on `ee92ad12c`.** When this record was committed, GitHub listed no workflow run and no check run for the commit, and its combined status was `pending` with no status. The last run on the branch is [46981250218](https://github.com/ausginer/material-x/actions/runs/46981250218) on `bdc063a06`, which carries `e76d09ca4`'s source and failed:

- `chromium` failed on the 10 switch visual rows, which have no baselines until #456 merges;
- `webkit` failed on `recheck-2-4`'s row.

My push of this record starts a run on its own commit. That run carries this head's source, and the gate reads it. Since CI has no run on the head, I ran the affected switch files unmutated in Firefox and WebKit locally:

- Firefox: 137 pass, 10 skipped;
- WebKit: 136 pass, 11 skipped.

## Scope

**Covered:**

- **The affected files, unmutated, in Chromium:** `tests/switch/` (browser and spec), `axe`, `validatable` and `traits-baseline`, 374 rows; and the node project, 78 rows. All pass. In Firefox and WebKit, `tests/switch/`, as above.
- **The implementer's four witnesses, repeated in the three engines,** because each one's mechanism is event dispatch. Each fails its rows in each engine, as the implementer's record says. One difference: at the head, W3 also fails the `<label>` row. The record's W3 reading predates the label row's change, which the record notes only for W4. The witness is stronger than recorded, so this isn't a finding.
- **Five mutations of mine, in the three engines,** for what the activator must keep ([script](probes/recheck-2-mutations.py.txt)). Each was run on `tests/switch/`'s browser files:

  | Mutation | Chromium | Firefox | WebKit |
  | --- | --- | --- | --- |
  | M5: no focus redirect | Focus row fails | Focus row fails | Focus row fails |
  | M6: the activator stays enabled while the host is disabled | Both disabled press rows fail | Both fail | Both fail |
  | M7: the keys click the host | Both key rows fail | Both fail | Both fail |
  | M8: no `aria-hidden` | **Survives** | **Survives** | **Survives** |
  | M9: no `tabindex="-1"` | **Survives** | **Survives** | Only the flaky motion row fails |

  M8 is `recheck-2-2`, and M9 is `recheck-2-3`.

- **The first recheck's probe, again at the head, in the three engines.** For each of `mx-switch`, `mx-checkbox` and a native checkbox:
  - a `window` capture cancel fires neither `input` nor `change`;
  - a `window` capture stop fires both;
  - every listener sees one trusted `click`, with the press's `clientX`, `detail: 1` and `shiftKey`.

  So `recheck-1`, `recheck-2` and `recheck-3` are repaired.

- **My probe** ([test](probes/recheck-2-probe.browser.test.ts.txt), the three engines):
  - `Tab` and `Shift+Tab` stop at the host once, and leave it.
  - The focus events of a press; that is `recheck-2-1`.
  - A press on a switch inside a wrapping `<label>` gives one trusted `click`, `input` and `change`. A press on the label's text gives one replacement `click`, untrusted, from the activator. That is property 3's case of a `click` aimed at the host.
  - The activator's box equals the host's 52 by 32, with `overflow: visible`. The point 7px above the host hits `.press-target`.
- **The accessibility tree with the activator,** in the three engines. This is the implementer's stand-in probe with the activator added ([probe](probes/recheck-2-tree.ts)). With `aria-hidden`, Chromium and WebKit ignore the activator, and Firefox has no accessible for it. So the switch is one node.
- **The pressed, hover and focus rows:** they pass unmutated in each engine. That includes the spec rows' pointer press on the track and the press target's rows.
- **Console messages of a press** ([probe](probes/recheck-2-console.ts)): none in any engine, for the stand-in with the redirect, without it, and for a native checkbox. Playwright's console event doesn't carry a DevTools issue that isn't a console message.

**Not covered:**

- Safari; assistive technology; touch;
- whether a `focusout` follows a press's focus when the switch later loses it;
- the visual project in Firefox and WebKit, which CI doesn't run either.

## The visual rows and #456

**No visual row changes.**

- **From the diff:** the activator is `all: unset`, absolute at `inset: 0`, with no paint. It wraps the parts, so it becomes their containing block, and its box is the host's. The press-target sheet's change is a comment. The fixtures and the sheet's other rules are unchanged.
- **From the pixels:** in Chromium, locally, I recorded `switch.visual.browser.test.ts` over `e76d09ca4`'s source, and recorded it again into an empty directory over the head's. The 10 images are byte-identical. The run over the head against `e76d09ca4`'s images passes 10 of 10. #456's baselines stand.

## The aria-hidden button inside the host

**Weighed: sound at the head, with two unguarded mechanisms.** The activator is the one focusable element in the shadow tree:

- With `tabindex="-1"`, `Tab` doesn't reach it. A press focuses it in each engine, WebKit included (M5 fails there), and the redirect moves focus to the host.
- With `aria-hidden="true"`, no engine exposes it.
- Script can focus it only through the open shadow root, and the redirect then moves focus to the host.
- A focused `aria-hidden` element gave no console message in my probe.
- axe sees neither the host's role nor the activator's, because the role is the internals', and its rows read `violations` only. So axe isn't a witness here either way.

The two attributes carry property 3's _one node_ and _the host is the only `Tab` stop_, and no row fails without either (`recheck-2-2`, `recheck-2-3`).

**The activator over the target's 48px box:** the target is the activator's descendant and is drawn outside it, 8px above and below. A press there lands on `.press-target`, and the DOM makes the activator its activation target, whatever the geometry. The rows _on the target_ press 7px above the host, outside the activator's box, and pass in each engine.

**The label row's witness fix:** sound. The row's `window` listener now cancels only a `click` whose path starts at the host, so the replacement isn't cancelled by the same listener. W4 fails it in each engine, and so does W3 at the head.

## Findings

### recheck-2-1

**Tier A, a regression of the repair.** A press that focuses the switch fires `focus` and no `focusin`, at the host and at the document, in Chromium, Firefox and WebKit.

- **Contract:** the ruling of `recheck-3`: "a press focuses the switch where a press focuses a native checkbox, and draws no ring". `RD-93` property 3: the host takes focus.
- **Observed** ([`checks/recheck-2.txt`](checks/recheck-2.txt), the three engines; the probe's _focus events on a press_):
  - `mx-switch` at the head: `[doc:focus host:focus]`.
  - A native checkbox: `[doc:focus host:focus doc:focusin host:focusin]`.
  - `mx-switch` with `e76d09ca4`'s source: the same as the native checkbox.
  - In each case, the switch ends focused, with no ring.
- **Cause, read from the code and M5:**
  - The activator's `focus` listener calls `host.focus()` while the activator's `focus` event is dispatched. The engine then fires no `focusin` for the activator, which no longer has focus.
  - The move from the activator to the host fires nothing outside the shadow tree: the host is both the target and the retargeted `relatedTarget` there.
  - Without the redirect (M5), `focusin` reaches the host and the document again in each engine, but focus stays on the activator.
- **Consequence:** a page that tracks focus with `focusin`, such as React's `onFocus` or a delegated listener on a form or dialog, doesn't see the switch take focus on a press. It does see it on `Tab`. No row reads the focus events of a press.
- **Required property:** a press that focuses the switch gives the host and its ancestors the focus events that a press on a native checkbox gives them: `focus` and `focusin` at the host, once each.

### recheck-2-2

**Tier B.** No row fails when the activator loses `aria-hidden="true"`. Without it, Chromium and Firefox expose a second, nameless, focusable `button` node inside the switch.

- **Contract:** `RD-93` property 3: "one node in the accessibility tree". The ruling lists it among what still holds, "with its rows".
- **Observed:**
  - M8 survives in each engine ([`checks/recheck-2.txt`](checks/recheck-2.txt)).
  - The tree probe without `aria-hidden` reads the activator as `role: button`, `name: ""`, `focusable`, child of the switch, in Chromium, and as an accessible `button` child of the switch in Firefox. WebKit ignores it either way.
- **Rows:** the Chromium tree rows count the `switch` nodes, read the path to the switch, and collect the non-empty names under it. A nameless node under the switch passes each of them. The platform rows read the internals, and axe doesn't see the internals' role.
- **Required property:** a row that fails in at least one engine when the switch has a second node in the accessibility tree.

### recheck-2-3

**Tier B.** No row fails when the activator loses `tabindex="-1"`. Without it, `Tab` doesn't leave the switch in Chromium, Firefox and WebKit.

- **Contract:** `RD-93` property 3: the host takes focus. The ruling lists "the host the only `Tab` stop" among what still holds, "with its rows".
- **Observed** ([`checks/recheck-2.txt`](checks/recheck-2.txt)):
  - M9 survives in Chromium and Firefox. In WebKit, only `recheck-2-4`'s flaky row fails.
  - Under M9, three presses of `Tab` from a button before the switch give `sw sw sw`. `Tab` reaches the activator, and the redirect returns focus to the host each time. At the head, they give `sw after body`.
- **Rows:** _should be reached by Tab_ presses `Tab` once and reads that the host has focus. No row presses it again.
- **Required property:** a row that fails when `Tab` from the switch doesn't move focus past it.

### recheck-2-4

**Tier B, before this head.** _should move and resize the handle on the fast spatial duration when checked changes_ fails intermittently in WebKit. It can fail `verify` on any head.

- **Contract:** the row reads the handle's transitions. Its helper's comment says _"The durations of the CSS transitions that run in the switch's shadow tree: the handle's."_
- **Observed** ([`checks/recheck-2.txt`](checks/recheck-2.txt)):
  - Unmutated at the head, in WebKit, the row fails in 2 of 8 runs, with `[350, 350, 350, 15]` for `[350, 350, 350]`.
  - CI's `webkit` job failed the same row on `bdc063a06`, run 46981250218.
  - The 15 is the ripple's `opacity` and `background-color` transition, 15ms, in `src/core/animations/ripple/styles/main.styles.css`. It is a `CSSTransition` in the switch's shadow tree, which the helper's filter keeps.
- **Required property:** the row reads only the handle's transitions, and passes or fails the same way on each run in each engine.

## Routing

- **Implementer:**
  - `recheck-2-1`. If the ruling's "where a press focuses a native checkbox" is read as not covering the focus events, it goes to the architect.
  - `recheck-2-2`, `recheck-2-3` and `recheck-2-4`, each with its row's witness in the engines that show it.
- **Owner:** #456 can be merged as recorded. No visual row changes at this head.
- **Recheck:**
  - the focus events of a press, and the new rows with their witnesses, in the three engines;
  - `verify` on the new head, which has no run yet at `ee92ad12c`.

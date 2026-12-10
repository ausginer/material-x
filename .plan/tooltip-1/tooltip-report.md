# `mx-tooltip` and `mx-rich-tooltip` — implementer's report

**Status: stopped on a contract question, returned to the architect.** Written by the implementer on 2026-12-10, on the coordinator's task for #680, on `material-x/tooltip-1` from `543d7fbc8` with `origin/main` merged in (#693 included), implementing [`repo:RD-155`](../decisions/RD-155.md) as amended three times and [the plan](tooltip-plan.md). The first stop, at `df7285b0d`, on anchors without a box, is ruled by the decision's second and third amendments.

## What stops the unit

**A touch released on the anchor closes the tooltip at once in Chromium,** where `RD-155` property 4 says it hides 1500 ms after the touch ends. T10's row with real touch input fails: the tooltip is open at 500 ms and closed right after the release ([probe](probes/touch-release.browser.test.ts.txt), [readings](checks/touch-release.txt), Chromium 158):

- Playwright's touch through CDP, held 100, 700 or 1200 ms on a page `<button>`, ends in `pointerup`, `touchend` and a `click`, and no `contextmenu`. An open `hint` popover is open in the `pointerup` and `touchend` listeners and closed in the `click` listener: the platform's light dismiss of a press outside the popover, which property 2 names, takes it at the tap.
- `preventDefault()` on `touchstart` or `touchend` cancels the `click` and keeps the popover open. On `pointerdown` or `pointerup` it changes nothing.
- `mx-tooltip` around an `mx-icon-button`, held 700 ms: open before the release, closed 100 ms after it.

Properties 2 and 4 disagree for a touch, and the plan's rows assume property 4. Firefox and WebKit weren't read: Playwright holds touch input only in Chromium, and the HTML standard's light dismiss runs on every press outside a `hint` popover. **The question for the architect, and the owner's if it changes the contract:**

- (a) **A long press that shows the tooltip cancels the touch's default,** by `preventDefault()` on the `touchend` that ends it, from a listener on the host that isn't passive. The platform then neither clicks the anchor nor closes the tooltip, which hides 1500 ms later as property 4 says. A long press then doesn't activate the anchor, as Compose's tooltip on Android doesn't. The probe read it in Chromium only.
- (b) **The platform's behaviour stands:** a tooltip shown by a long press closes when the touch ends, and the anchor gets the touch's `click`. Property 4's hiding after a touch and T10's rows change.

Nothing else of the plan depends on the answer: only the touch path of the shared module and T10's rows.

## What is committed

Provisional, at the source paths, on the plan's work items 1 to 3:

- **The host and the placement** (`RD-155` properties 1 to 3): the host is `display: inline-grid` with `anchor-name: --mx-tooltip`, the popover's `position-anchor` is that name, and `showPopover()` takes no `source`.
- **The native element** (property 15): `src/core/utils/nativeElements.ts`, a `WeakMap` from a host to its native element that imports no element. The button family (through `useButtonBehavior`), the FAB family (through `useFABBehavior`), `mx-navigation-item` and `mx-search-bar` set their entry. The tooltip tests `:focus-visible` on the anchor's entry, or on the anchor without one, and no longer reads the focused element through the event's composed path.
- **Focus** (property 8): at the popover's `beforetoggle` to closed, when one of the tooltip's slotted text or action elements matches `:focus-within`, the tooltip focuses its anchor. A press outside has moved focus before the platform closes the popover, so it leaves focus there.
- **The persistent toggle** (property 5): the open state is read at the anchor's `pointerdown`, before the `auto` popover's light dismiss, and a keyboard's `click` reads it at the click.
- **The entries:** `files.json`, `package.json`'s `files` and the exports that the build writes, `react.ts` and `preflight-restore.css`.
- **Rows:** `tests/tooltip/tooltip.browser.test.ts` (T5, T8, T9, T11, T13, T18, T20 to T22) and `rich-tooltip.browser.test.ts` (T10, T12, T14, T15, T19), with `tooltip.fixtures.ts`. In Chromium, 82 of 83 pass, T10's real touch row failing as above. T19's button-family rows hold with #693 merged. The node suites that list the entries, and the button, FAB, navigation item, search bar and private-property suites, pass. `fmt`, `lint` and the package's `typecheck` pass on the changed files.

## Not done

The spec rows T1 to T4, T6 and T7; T16 in `hidden.browser.test.ts`; T17 and the reduced-motion and other suites that list elements; the visual rows V1 to V8; the documentation pages and stories; the witnesses; the size reading; Firefox's and WebKit's runs. The rich sheet's `:host(:state(has-action))` padding relies on `useHasSlottedPolyfill`'s `has-action` state, which no row reads yet.

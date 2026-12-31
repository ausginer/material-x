# #925, the visible focus: feature proof

**Files read at `cd8ac593c`**, the head of `material-x/owner-review-1` and of #925, in slot d. The code's last commit is `7b28ab3e7`, and the delta is `b284ab5dc..cd8ac593c`. The branch is six commits behind `main`, and I read it without them. Written by the reviewer on 2026-12-22.

**Governing records:** #902 r0, decisions at `cd8ac593c`; [`repo:RD-203`](../../decisions/RD-203.md); the [plan](../../owner-review-2026-12-21/owner-review-plan.md#unit-1-the-visible-focus)'s unit 1; the owner's answer of 2026-12-21 on the split button, as the task and [`unit-1.md`](../../owner-review-2026-12-21/unit-1.md) give it. The implementer's readings are [`checks/unit-1.txt`](../../owner-review-2026-12-21/checks/unit-1.txt).

**Verdict: not accepted at `cd8ac593c`.** The state, the tooltip and the owner's answer hold in Chromium, Firefox and WebKit. Two findings stand in the way:

- `reviewer-1`, tier A: a page's own `pointer-events: none` no longer stops a press on `mx-split-button`. The unit brings this in.
- `reviewer-2`, tier B: the row that #902 names for a click can't fail.

`reviewer-3`, tier C, is a gap in #902's rows. The behavior that it leaves unread holds.

## Scope

- **Read:** the whole delta of `src` and `tests`, #902's required properties, RD-203's seven properties, and the plan's rows for unit 1.
- **Not read:** Safari, a screen reader, touch input, the built package, and the plan's other units. I didn't repeat `just size`. CI's comment on #925 gives the same +43 bytes for `complete` as the record.
- **Baselines:** no proposal exists, and the unit says that none changes. `verify`'s `chromium` job passes the visual rows against the present baselines, so there was nothing to inspect.

## The unmutated pass

- **CI:** `verify`'s run [50891557997](https://github.com/ausginer/material-x/actions/runs/50891557997) on `cd8ac593c` succeeded. `chromium`: 399 files passed. `firefox`: 285 passed and 3 skipped. `webkit`: 284 passed and 4 skipped. The five files that the unit's behavior rests on most, `useFocusVisible`, `split-button`, `tooltip`, `rich-tooltip` and `chip` (`.browser`), pass in each.
- **Locally, Chromium:** the whole material-x suite, 182 files, with 10165 rows passed and 23 skipped.

## The split button, on the owner's answer

**Rows prove both halves in the three engines,** all in `split-button.browser.test.ts`:

| What must hold | Row | Fails when |
| --- | --- | --- |
| A click in the gap or beside the buttons focuses nothing | _"should focus nothing on a click between the parts or beside them"_ | The group takes pointer events (M9): in Chromium and WebKit. Firefox focuses nothing there with or without the rule, as the record says |
| A click on each button focuses it | _"should focus the %s part on a click on it"_ | The buttons take no pointer events (M10): in each engine |
| A click on each button fires | _"should fire the event of a click on the %s button"_ | M10, in each engine |

The rows on firing press a split button that was disabled and is enabled again. My probe presses one that was never disabled: the leading button fires `click`, the trailing one `secondaryaction`, and each takes the focus, in each engine.

## The two departures, for the architect

**Property 1: the state is read again in the `disconnected` callback.** This adds to the decision's text and contradicts none of it. Without it, property 1 doesn't hold.

- **What it does:** when a focused component leaves the document, itself or with an ancestor, its state goes at once. Without the callback, the state stays on in Firefox and WebKit, and all 24 rows _"should go from a focused %s that leaves the document"_ fail there (M3). Chromium fires `focusout` at the removal, so the callback changes nothing in it.
- **What it doesn't change:** a component that comes back has no state until it takes a visible focus again. One moved with `moveBefore()` keeps its focus and its state, in Chromium and Firefox. This WebKit has no `moveBefore()`.

**Property 3: the split button's pointer events.** The group takes none, and the two buttons take them.

- **On the empty space, as the owner answered:** a click there focuses nothing. It is no longer an event of the split button: a `click` listener of the page on the split button doesn't hear it, and the element behind takes the press. In a list item's `actions`, a press in the gap used to fire a `click` that reached the item, with the split button as its target. It now reaches the list behind and fires nothing on the item.
- **On the two buttons, which the answer doesn't cover:** the page's own `pointer-events: none` no longer applies to them. That is `reviewer-1`.
- **A tooltip around the split button** opens on the same hovers as before, over a button, in the gap and beside.

RD-203 property 3 records neither the click that goes through nor the pointer events. No page of the split button mentions them.

## The mutations

**Repeated in the three engines,** each alone. The numbers are the rows that fail. [`checks/mutations.txt`](checks/mutations.txt) lists them.

| Mutation | Property | Chromium | Firefox | WebKit |
| --- | --- | --: | --: | --: |
| M1: the hook tests `:focus-visible` alone | 1, the nested state | 8 | 7 | 7 |
| M2: no `keydown` listener | 1 | 22 | 0 | 0 |
| M3: no `disconnected` callback | 1 | 0 | 24 | 24 |
| M4: the listeners on the host | 1, 6 | 1 | 2 | 1 |
| M5: `useCore` doesn't call the hook | 2 | 148 | 126 | 126 |
| M6: the tooltip tests `:focus-visible` alone | 5 | 54 | 54 | 54 |
| M6b: the tooltip tests the state alone | 5 | 8 | 8 | 8 |
| M7b: the split button without `FocusForwarding` | 3 | 0 | 1 | 0 |
| M8: the split button's root doesn't delegate focus | 1, 3 | 7 | 6 | 6 |
| M9: the group takes pointer events | the owner's answer | 1 | 0 | 1 |
| M10: the two buttons take none | the owner's answer | 12 | 12 | 12 |
| M11: no `focusin` listener | 1 | 98 | 98 | 98 |
| M12: no `focusout` listener | 1 | 44 | 44 | 44 |
| M13: the tooltip opens on any focus | #902 property 1 | 2 | 2 | 2 |

- **The zeros in M2, M3, M7b and M9 have their reasons in the source or the record,** so they aren't findings. After a key that follows a click, only Chromium makes the focus visible. Only Firefox and WebKit fire no `focusout` at a removal. Only Firefox doesn't delegate through a host of `display: contents`. Firefox focuses nothing on the gap.
- **M13's two rows** are the ones of a native button and an icon button that count the openings. The 22 rows that #902 names pass: `reviewer-2`.
- M7, which forwards to a detached element, ran in Chromium alone and fails the `focus()` row. M7b replaces it.

**Read from the implementer's record alone:** none. His seven are among these, with the same outcome where he ran them.

## The other properties

- **RD-203 property 1, beyond the rows:** the state equals the real `:focus-visible` as the focus moves between the split button's buttons by Tab, by a click and by a key, and when `removeonly` is set on a focused input chip, in each engine ([`checks/probes.txt`](checks/probes.txt), D).
- **Property 2:** `useCore` is the hook's only caller. No component keeps a listener of its own for the state.
- **Property 4:** 25 elements have the `@cssstate` line. They are the 24 of `focusable.fixtures.ts` and `mx-search-view`, which are all that delegate focus.
- **Property 7:** `nativeElements` is filled by `ButtonCore` and read by `button-group.ts` alone, as the plan leaves it until unit 4.
- **#902's witness:** after a real Tab, the tooltip opens around each of the 24, plain and rich, in the rows, and around the native button, `mx-checkbox`, `mx-radio`, `mx-switch` and `mx-select` in my probe.
- **#902 property 1:** a real click opens no tooltip around any of the 27 elements where a click gives no visible focus, plain and rich, in each engine. The probe counts `beforetoggle`. The two text fields open one, as the finding says.
- **#902 property 2:** the two JSDocs and the two pages say it, and keep the limit for a page's own element of `display: contents`.
- **The outlined card's outline:** I agree with the implementer's reading. The sheet is `mx-card`'s alone, and its host can match `:focus-visible`.

## Findings

### reviewer-1 — A — A page's own `pointer-events: none` no longer stops a press on `mx-split-button`

- **Current behavior:** with `pointer-events: none` on the split button or on an ancestor, a real press on the leading button focuses it and fires `click`, and one on the trailing button fires `secondaryaction`. `mx-button` and `mx-connected-button-group` in the same place take no press.
- **Why it is a problem:** `pointer-events` is inherited, and a page sets it on a region to stop its presses, for example while the region loads. The split button's sheet now sets `auto` on its two buttons, so the page's value never reaches them. The split button's action then runs where the page has turned presses off. RD-203 property 3 says that the focus that a click gives doesn't change, and here it does. The owner's answer is about the empty space alone.
- **Evidence:** `button/styles/split/main.styles.css:38-41`, and the B lines of [`checks/probes.txt`](checks/probes.txt), alike in the three engines. With that sheet as at `b284ab5dc`, the split button takes no press either. No row covers it.
- **Required property:** a `pointer-events: none` that a page sets on `mx-split-button` or on an ancestor stops a press on both of its buttons, as on `mx-button`, and the owner's answer on the empty space still holds.

### reviewer-2 — B — The rows _"should not show on a real click on %s"_ pass when the click opens the tooltip

- **Current behavior:** with the tooltip opening on any focus (M13), a click opens it at the press, and the click's own light dismiss closes it at the release. The row reads `open` after the release, so its 22 cases pass in each engine. In the same file, the row _"should not show on a real click that focuses %s"_ says this in a comment and counts the openings. It covers a native button and an icon button.
- **Why it is a problem:** #902 names this row as what covers its property 1. A tooltip that flashes at each click on a card, a chip or a tab would pass it. The form of the row is older than the unit, which extends it from 10 elements to 22 and rests #902 on it.
- **Evidence:** `tooltip.browser.test.ts:565`, M13, and the G lines of [`checks/probes.txt`](checks/probes.txt): under M13 each click gives `open` and then `closed`, with `open` false at the end.
- **Required property:** for each element that the row covers, the row fails in each engine when a click's focus opens the tooltip.

### reviewer-3 — C — No tooltip row covers `mx-checkbox`, `mx-radio`, `mx-switch` and `mx-select`

- **Current behavior:** #902's witness asks for the Tab row "for each of the elements above", and its property 1 for the click row on each such element of the same list. The list names these four, and no file of `tests/tooltip/` has them. They take focus on their hosts, so `PRESSABLE` doesn't hold them.
- **Why it is a problem:** the witness is part of the finding's contract. The behavior holds in each engine by my probes, and the native button's rows fail when the tooltip stops testing `:focus-visible` (M6b), so the risk is small.
- **Evidence:** the A and G lines of [`checks/probes.txt`](checks/probes.txt).
- **Required property:** the two rows cover the four elements, or #902 says that they needn't. Which one is the architect's call.

## Outside the unit

**`mx-list-button-item` with `actions` overrides a page's `pointer-events: none` in the same way,** at the base and at the head, in each engine: under such an ancestor, a press on the item and one on its action both fire ([`checks/probes.txt`](checks/probes.txt), B2). The rule is in `list/styles/item/interactive-box.styles.css`, which the unit doesn't touch, and which `mx-list-link-item` wasn't read for. I propose it to the architect as a finding of its own.

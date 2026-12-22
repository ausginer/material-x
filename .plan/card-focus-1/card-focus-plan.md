# The two interactive cards lose the trait `FocusForwarding` — plan

**Planned 2026-12-22 by the architect, on `material-x/card-focus-1`,** for #952 r1, requested by the coordinator. Read at `55f1570bb`. The finding's body is the contract, with [`repo:RD-75`](../decisions/RD-75.md) property 4. This plan holds the readings, the design and the work list. No decision is minted: `RD-75` already says that #952 removes the trait from the two cards.

## Readings

1. **The trait has one place in the cards,** `packages/material-x/src/card/InteractiveCardCore.ts`: the list of the traits that both share, and the call that registers the native element. The core's shadow root delegates focus, and the host is a block (`repo:RD-120` property 2).
2. **`HTMLElement`'s `focus()` does on both cards what the trait's does,** in Chromium, Firefox and WebKit ([readings](checks/card-focus.txt), [probe](probes/card-focus.browser.test.ts.txt)): the same element gets the focus, with the same scroll, the same `:focus-visible` and the same state `focus-visible` on the host, without options and with `preventScroll` and `focusVisible`. On a link card without `href`, neither moves the focus. The [readings of the finding](../elements-record-1/checks/boxed-focus.txt) add a `focus()` while the native element already has the focus.
3. **They differ in one case:** a card that a page's rule makes `display: contents`, in Firefox. There the trait's `focus()` reaches the native element and `HTMLElement`'s does nothing.

## Design

**`InteractiveCardCore.ts` drops the trait from the list and the call from the behavior, and nothing takes their place.** `delegatesFocus` alone then gives `focus()`. A card's class keeps `focus()` as an inherited method with the same signature, so a subclass still calls `super.focus()`.

**Given up: `focus()` on a card that the page makes `display: contents`, in Firefox.** The call does nothing there, while Tab and a press still focus the card. The documentation of both elements says that the element is the card's box, a block, on which the page sets layout declarations, so such a page takes away the box that the documentation promises. No such page is known: the site and the stories have none. The interactive list items have the same limit, since `repo:RF-68`.

**Not adopted:** a `focus()` method on the core for that one case. It would be the workaround again, under another name, with the same deletion condition.

## Witnesses

#952's two properties name them, and no new row is needed.

- **Property 1:** `tests/traits-baseline.browser.test.ts` fails on the change until its snapshot is updated. The snapshot's difference is, for `mx-button-card` and `mx-link-card` alone, `FocusForwarding` in `instanceOf`, which becomes `false`, and two keys that leave the card's own prototype: `focus` and the trait's brand symbol. _(Corrected 2026-12-22: this said that the trait's own prototype level goes. The build flattens a trait into the class that has it, so the trait has no level of its own.)_
- **Property 2:** _should focus the button on focus()_ and _should focus the a on focus()_, in `tests/card/interactive-card.behavior.ts`, unedited. Until this unit the trait hid a loss of `delegatesFocus` from them. After it, each must fail when the core's root doesn't delegate focus. That mutation is run once and recorded.

## Work list

1. The two removals in `InteractiveCardCore.ts`, with the word _focus_ in the JSDoc of `useInteractiveCardBehavior`, which no longer attaches it.
2. The snapshot of the traits baseline.
3. The size of `card/link-card` and `card/button-card` before and after, and the mutation, recorded in [checks](checks).
4. `RD-75`'s bullet on the two cards names the pull request.

**Not in this unit:** [`architecture.md` §Core runtime](../../.agents/docs/architecture.md#core-runtime-ydinjscore) says that the two cards have the trait and don't need it. That is project documentation, which has a pull request of its own ([rule](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit)). The unit's closing message proposes the removal of that sentence.

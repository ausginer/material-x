# The two interactive cards lose the trait `FocusForwarding` — plan

**Planned 2026-12-22 by the architect, on `material-x/card-focus-1`,** for #952 r1, requested by the coordinator. Read at `55f1570bb`. The finding's body is the contract, with [`repo:RD-75`](../decisions/RD-75.md) property 4. This plan holds the readings, the design and the work list. No decision is minted: `RD-75` already says that #952 removes the trait from the two cards.

## Readings

1. **The trait has one place in the cards,** `packages/material-x/src/card/InteractiveCardCore.ts`: the list of the traits that both share, and the call that registers the native element. The core's shadow root delegates focus, and the host is a block (`repo:RD-120` property 2).
2. **`HTMLElement`'s `focus()` does on both cards what the trait's does,** in Chromium, Firefox and WebKit ([readings](checks/card-focus.txt), [probe](probes/card-focus.browser.test.ts.txt)): the same element gets the focus, with the same scroll, the same `:focus-visible` and the same state `focus-visible` on the host, without options and with `preventScroll` and `focusVisible`. On a link card without `href`, neither moves the focus. The [readings of the finding](../elements-record-1/checks/boxed-focus.txt) add a `focus()` while the native element already has the focus.
3. **They differ in two situations,** where the trait's `focus()` reaches the native element and `HTMLElement`'s leaves the focus where it is:
   - The card has no box, because a page's rule makes it `display: contents`, in Firefox. Tab and a press still focus such a card, on both elements and in the three engines ([the feature proof's readings](../reviews/card-focus-1/checks/card-focus.txt)).
   - An element of the card's own content has the focus already, such as a heading with `tabindex="-1"` or a scroll container, in Chromium and Firefox. In WebKit the focus moves to the native element.
4. **No other state that a page can give the card makes them differ,** of those read on the two cards in the three engines ([readings](checks/card-focus-hosts.txt), [probe](probes/card-focus-hosts.browser.test.ts.txt)): a `tabindex` of 0 or -1 on the card, `visibility: hidden`, `display: none`, `display: grid`, `inert`, and content that can take the focus while the focus is outside the card, also with `autofocus`.

## Design

**`InteractiveCardCore.ts` drops the trait from the list and the call from the behavior, and nothing takes their place.** `delegatesFocus` alone then gives `focus()`. A card's class keeps `focus()` as an inherited method with the same signature, so a subclass still calls `super.focus()`.

**A card's `focus()` is `HTMLElement`'s, on a host that has a box and delegates focus.** It focuses the native element while the card is what its documentation says: the element is the card's box, and the native element is the card's only tab stop. The two situations of reading 3 each break one of the two terms, and what the call does there is the platform's. #952's property 2 is read within those terms, as `CONTRIBUTING.md` §1.1 reads any property.

- **Given up: `focus()` on a card without a box, in Firefox.** The documentation of both elements says that the element is the card's box, a block, on which the page sets layout declarations. The interactive list items have the same limit, since `repo:RF-68`.
- **Given up: `focus()` on a card while its own content has the focus, in Chromium and Firefox.** Content that takes the focus isn't correct use of the card, a scroll container included:
  - [`repo:RD-120`](../decisions/RD-120.md) property 3 makes the whole box one target and one tab stop, and property 6 leaves content that is interactive and not `inert` unsupported. Property 9 leaves a card that scrolls its content out of the elements, to be added later.
  - A page's author meets the term in the documentation of both elements: the native element is the card's _"only tab stop"_, and _"Put no interactive content in the card"_. Chromium and Firefox make a scroll container a second tab stop, so it breaks the first sentence with the trait and without it. Neither sentence names a scroll container.
  - `inert` on the content, which the documentation gives for content that is only presentation, keeps the focus out of it.
- **No page with either is known:** the site and the stories have none.

**Not adopted:** a `focus()` method on the core for those two situations. It would be the trait's method again, for pages that the documentation excludes, and the first situation's need ends with the trait's own condition.

## Witnesses

#952's two properties name them, and no new row is needed.

- **Property 1:** `tests/traits-baseline.browser.test.ts` fails on the change until its snapshot is updated. The snapshot's difference is, for `mx-button-card` and `mx-link-card` alone, `FocusForwarding` in `instanceOf`, which becomes `false`, and two keys that leave the card's own prototype: `focus` and the trait's brand symbol. _(Corrected 2026-12-22: this said that the trait's own prototype level goes. The build flattens a trait into the class that has it, so the trait has no level of its own.)_
- **Property 2:** _should focus the button on focus()_ and _should focus the a on focus()_, in `tests/card/interactive-card.behavior.ts`, unedited. Until this unit the trait hid a loss of `delegatesFocus` from them. After it, each must fail when the core's root doesn't delegate focus. That mutation is run once and recorded.

## Work list

1. The two removals in `InteractiveCardCore.ts`, with the word _focus_ in the JSDoc of `useInteractiveCardBehavior`, which no longer attaches it.
2. The snapshot of the traits baseline, and two type assertions in `tests/card/interactive-card.spec.browser.test.ts`, which the change makes unnecessary and lint reports.
3. The size of `card/link-card` and `card/button-card` before and after, and the mutation, recorded in [checks](checks).
4. `RD-75`'s bullet on the two cards names the pull request.

**Not in this unit:** [`architecture.md` §Core runtime](../../.agents/docs/architecture.md#core-runtime-ydinjscore) says that the two cards have the trait and don't need it. That is project documentation, which has a pull request of its own ([rule](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit)). The unit's closing message proposes the removal of that sentence.

## Amendments

- **2026-12-22, on `fp-2` and `fp-3` of the [feature proof](../reviews/card-focus-1/feature-proof-claude.md).** Reading 3 and the design said that the two methods differ in one case, the card without a box. The proof found the second, and the plan now states the rule that both follow from, and reading 4 for what else a page can set. The sentence on Tab and a press had no reading, and names the proof's. The code didn't change.
- **2026-12-22, on `fp-1`.** Work item 2 names the two type assertions.

# #798's recheck: the tooltip's sentences and the rows of a `click()`

The reviewer's recheck of pull request #798, of what changed since its [feature proof](feature-proof-claude.md). It reads branch `material-x/menu-docs-1` at **`5cccabf656c9335aa309bd429d74f12248327280`**, against #428 r7, #771 r2, #772 r2 and #774 r4, with [`repo:RD-179`](../../decisions/RD-179.md) and its limit, and the [plan](../../menu-docs-1/menu-docs-plan.md), _After the feature proof_. The feature proof is another reviewer's, and is read here as a record.

**Verdict: the head is accepted against its contract.** The implementer has nothing to repair. One finding goes to the architect:

| Finding | Tier | Where it is |
| --- | --- | --- |
| recheck-1: the tooltip's page says that only styles on the anchor itself separate it from its tooltip, and in Firefox a transform on an element around the tooltip does too | B | In this unit. The sentence is #772's property 1 |

It is worth a ruling before the merge, because the merge publishes the sentence. It isn't a regression: `main`'s sentence, _"The tooltip is placed at every anchor"_, is false in the same case and in more.

**`verify` run [49745523640](https://github.com/ausginer/material-x/actions/runs/49745523640) on `5cccabf65` passes.** Its `firefox` and `webkit` jobs ran the three affected files, which pass, and the unmutated pass in those engines is theirs.

## Scope

- **Read:** the diff from `9868a57db`; the four findings; `RD-179` with its limit; the plan and the implementer's readings; the merge; the pull request's description.
- **Run, in slot c, one engine at a time:** the three affected files unmutated in Chromium, where 188 rows pass; five mutations and a [probe](probes/recheck-moved-around.browser.test.ts.txt) of the tooltip's place, in the three engines. Other worktrees' processes ran on the machine.
- **Baselines: none owed.** The change draws nothing in a visual row, there is no proposal, and no `baselines` pass was launched.
- **Not covered:** Safari, a touch, a pen and assistive technology; the limit of `RD-179`, which is read as text with its readings; the stories and the snippets, which haven't changed since the feature proof; #799, a unit of its own.

## proof-1: the tooltip's sentences

Read with `mx-tooltip` around a `<button>`, `mx-button`, `mx-icon-button`, `mx-fab` and `mx-split-button`, and with `mx-rich-tooltip` around a `<button>` and `mx-fab` ([readings](checks/recheck-moved-around.txt)):

| Statement | Reading |
| --- | --- |
| A tooltip isn't at an anchor with `position: fixed` or `absolute`, `position: relative` with insets, or a transform | Holds in the three engines. `position: relative` alone moves nothing |
| `position` and its insets, or margins, on the tooltip move the two together | Holds in the three engines |
| In Firefox, a transform on the tooltip moves the anchor and leaves the text behind | Holds, for `transform` and `translate`. Chromium and WebKit keep the two together |
| The tooltip is at its anchor, unless the page moves the anchor with styles on the anchor itself | Holds in Chromium and WebKit. **Doesn't hold in Firefox:** recheck-1 |

## proof-2: the rows of a `click()`

The four rows are as #428 and #774 state them: two presses, then two calls of `click()` on the native button, each read a frame and a task later. They pass in the three engines.

**The mutations,** each repeated in Chromium, Firefox and WebKit, which agree ([readings](checks/recheck-mutations.txt)). None was only read from the implementer's record.

| Mutation | Rows that fail in each engine |
| --- | --- |
| Without the reset of the note | The four new rows, at the first `click()` |
| `showPopover()` in place of `togglePopover()` | The four new rows, at the second `click()` |
| Without the page's rule | The place, for each of the four elements |
| Without the `pointerdown` listener | The second press and the `click()`, for each of the four, and the split button's expanded state |
| Without the `keydown` listener | `Enter` after a press that ends elsewhere, for each of the four |

**The shared helper.** `openAfterPresses` now runs its loop through `openAfterEach`, with the same press, wait and reading. The last three mutations fail every earlier row that they failed at `9868a57db`, so those rows lost nothing.

## The merge and the description

- **The merge of `cb0f253de`,** `92dbbc65d`, has the same tree as git's own merge of its two parents, so it carries no edit by hand. It brings one paragraph of `AGENTS.md`. `origin/main` had nothing newer when it was read.
- **The pull request's description** says what the head does. Its account of which rows fail under which mutation, of Firefox's transform on the tooltip and of `RD-179`'s limit agrees with the readings.

## Findings

### In Firefox, a transform around the tooltip separates it from its anchor: recheck-1, tier B

- **Finding:** `tooltip.mdx`, section _Anchors_, says _"The tooltip is placed at its anchor, unless the page moves the anchor with styles on the anchor itself."_ In Firefox, a transform on an element around the tooltip leaves the tooltip where the anchor would be without it. No style is on the anchor.
- **Contract:** #772's property 1 requires the sentence, so the implementation is right and the contract's text is wrong. _Layout_ names the fault for a transform on the tooltip alone.
- **Why it is a problem:** a page that centres a card with `translate(-50%, -50%)`, a common way to do it, gets each tooltip in the card half a card away in Firefox. The page rules that out, so its author looks for a fault in the anchor's styles.
- **Evidence:** the three engines, with `mx-tooltip`, whose place is 4px above its anchor and centred ([readings](checks/recheck-moved-around.txt)):

  | Around the tooltip | Chromium and WebKit | Firefox |
  | --- | --- | --- |
  | `transform: translate(60px, 40px)` on the parent or the grandparent | At its place | 44px above, 60px off centre |
  | `scale: 0.5` on the parent | At its place | 10px above, 137px off centre |
  | A 400px card centred by `translate(-50%, -50%)`, with a real hover | At its place | 92px below its place, 200px off centre |
  | The same card, centred by `inset: 0` and `margin: auto` | At its place | At its place |
  | `position` with insets, or margins, on the parent, or a scroller | At its place | At its place |

  `mx-rich-tooltip` does the same under a transform on the parent or the grandparent. Its page doesn't have the sentence. Mozilla's [bug 1993692](https://bugzilla.mozilla.org/show_bug.cgi?id=1993692), _Take transform of the anchor element into account_, is open on 2026-12-16. That it is the cause is inferred from its title.

- **The menu has it too.** In the centred card, an `mx-menu` that a native `<button popovertarget>` opens is 93px below the button's edge and 200px to its side in Firefox, and at the button in Chromium and WebKit. `menu.mdx` says that the menu opens below the button. That sentence is on `main` already, and this unit doesn't change it. The package's own buttons weren't read in such a card.
- **Required property:** the page doesn't say that the tooltip is at its anchor in a case where, in a supported engine, it isn't.
- **Whose:** the architect's, as an amendment of #772, and then the implementer's. Whether the menu's page owes the same is the architect's too.

## Next

The architect rules on recheck-1. A change of the page's sentence owes a recheck of that sentence only.

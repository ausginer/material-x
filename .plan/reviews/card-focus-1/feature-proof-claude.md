# The two interactive cards without `FocusForwarding` (#972, #952 r1): feature proof

**Files were read at:** `ff4c2a881`, the head of `material-x/card-focus-1`, in slot `h`. **Diff reviewed:** `55f1570bb...ff4c2a881`. The last commit that changed more than records is `da2860142`.

**Governing records:** #952 r1, read with `.scripts/finding.ts 952 r1`; `repo:RD-75` property 4; `repo:RD-120` property 2; the [plan](../../card-focus-1/card-focus-plan.md). One architect session decided, planned and implemented the unit, so this proof judges the plan too.

**Verdict: not accepted at `ff4c2a881`.** The change is right, and both properties of #952 hold for a card that is used as its documentation says. `fp-1` blocks the merge: `static` fails on this unit's change. `fp-2` and `fp-3` are about the plan and block nothing.

| Finding | Tier | About | Claim |
| --- | --- | --- | --- |
| `fp-1` | C, blocks the merge | the implementation | `verify`'s `static` job fails: two type assertions in the cards' spec file are now unnecessary |
| `fp-2` | C | **the plan**, and the pull request's description | A second case is given up, and both texts say that there is one |
| `fp-3` | C | **the plan** | Two statements about `display: contents` had no reading. This proof read them, and they are true |

## `fp-1`: `static` fails on this unit's change

- **Behavior.** `lint` reports `no-unnecessary-type-assertion` at `tests/card/interactive-card.spec.browser.test.ts` 350:36 and 370:23, on `card as InteractiveCard`. Without the trait, the assertion no longer changes the type.
- **Evidence.** `verify` run 51090700497, job 157759996281, and the same lint locally ([transcript](checks/static.txt)). With `InteractiveCardCore.ts` of `55f1570bb` the lint passes, and `static` passed on `main` at `55f1570bb`. So the unit causes both errors.
- **What it violates.** [`handoff.md`](../../../.agents/docs/handoff.md#a-lint-error-that-the-autofix-leaves): a unit repairs each lint error that it causes. The plan's work list doesn't name the file, and no record of the unit says that lint ran.
- **Whom it reaches by correct use.** No user of the package. It reaches the repository.
- **If it stays.** The pull request can't merge.
- **Required property.** `static` passes on the head. The rest of `static` hasn't been read there, because the job stopped at this step. The typecheck of material-x passes locally.

## `fp-2`: a second case is given up, and the plan says that there is one

- **Behavior.** While an element of the card's own content has the focus, `focus()` on the card now does nothing in Chromium and Firefox. The trait moved the focus to the card's button or link. In WebKit it still moves.
- **Evidence.** The [probe](probes/card-focus.browser.test.ts.txt) and its [readings](checks/card-focus.txt), on both cards, with two contents: a heading with `tabindex="-1"`, and a scroll container with no `tabindex`, which Chromium and Firefox make a tab stop themselves.
- **What it violates.** The plan's reading 3 says _"They differ in one case"_, and the pull request says _"One case is given up"_ and _"nothing changes"_. The contract's property 2, _"`focus()` on either card focuses its native element"_, doesn't hold in this case. Its witness can't show that, because its rows call `focus()` only from outside the card. The finding's own reading _"from inside it"_ is of the native element that has the focus, and not of slotted content.
- **Whom it reaches by correct use.** I know no real case. The documentation says to put no button, link or other control in the card, and HTML allows no descendant with `tabindex` in a `<button>` or an `<a href>`. That excludes the heading. The scroll container isn't clearly excluded: it is no control, and only the statement that the card is one tab stop speaks against it. No card of the site or the stories holds one, and the site's tiles make their previews `inert`.
- **If it stays.** A page with such a card has a `focus()` that does nothing while the focus is in the content, in two engines. It is what `HTMLElement`'s `focus()` does there on a host that delegates focus. The record stays wrong about what was given up.
- **Required property.** The plan and the pull request name each case that is given up. **Routed to the architect:** whether a scroll container in an interactive card is correct use. If it is, this is a Tier A change of behavior against property 2, and not a gap in the record.

## `fp-3`: two statements about `display: contents` had no reading

- **Behavior.** The plan says that in this case _"Tab and a press still focus the card"_, and gives the limit for both cards. Its probe reads neither Tab nor a press, and reads the case on `mx-button-card` alone.
- **Evidence.** The plan's [readings](../../card-focus-1/checks/card-focus.txt) have no such line. This proof's [readings](checks/card-focus.txt) have them: both statements are true, on both cards, in the three engines.
- **Whom it reaches by correct use.** Nobody, because the statements are true.
- **If it stays.** The plan rests on statements that its own evidence doesn't show. This report now holds the evidence, so nothing more is needed.

## The case that the plan gives up on purpose

**In Firefox, `focus()` does nothing on a card that the page makes `display: contents`. I accept it, and it is no finding.**

- **The precondition is published where a page's author reads it.** The JSDoc of both elements and the component page say _"The element is the card's box, a block"_. A page that removes the box leaves that contract (`CONTRIBUTING.md` §1.1). A weak point: the same sentence invites layout declarations on the element and doesn't name `display`.
- **No case is known** in the site or in the stories.
- **The loss is small.** Tab and a press still focus the card, and Chromium and WebKit aren't affected.
- **The alternative** that the plan rejects, a `focus()` on the core, would be the workaround again, which `repo:RD-75` property 4 wants deleted.

## The properties

- **Property 1 holds.** Neither card has the trait. The snapshot differs for `mx-button-card` and `mx-link-card` alone, as the corrected plan says. The witness covers the type too: the build takes a card's traits from its type list, and M1, which changes only that list, fails the baseline.
- **Property 2 holds** from outside the card and while the native element has the focus. In that second state, the scroll and `:focus-visible` are also as before, with each option. The plan didn't read those, and they are the same in the three engines.
- **The plan's claim about its witness is true.** At the base, without `delegatesFocus`, all 52 rows of `tests/card` pass (M4). At the head, the same loss fails both rows for `focus()` (M2).
- **Size:** `card/link-card` 4149, `card/button-card` 4061 and `complete` 56445 at the head, as recorded. The numbers at the base are the author's.
- **`architecture.md`** will still say that the two cards have the trait. The plan leaves that to a documentation unit, as the rule asks, and proposes it in the closing message.

## Runs

- **Chromium, unmutated, locally:** the 13 affected files of the browser project, 832 of 832, and the spec project's `tests/card`, 165 of 165. The affected files are `tests/card`, `traits-baseline`, `focus-forwarding`, `useFocusVisible`, `useARIAReferences`, `ripple-wiring`, `axe`, `default-keywords`, `reduced-motion`, `tooltip` and `rich-tooltip`.
- **Firefox and WebKit, unmutated: pending.** Run 51090700497 on `ff4c2a881` was still in its `chromium`, `firefox` and `webkit` jobs when this report was written. The verdict for the two engines waits for a run on the repaired head.
- **`main` at `55f1570bb` fails `verify`** in `chromium`, on `includes.node.test.ts` of `vite-custom-element-assets` (run 51084133807). It isn't this unit's, and the same row can fail here.
- **Baselines:** there is no proposal, and none is owed: the unit changes no style, template or visual row.

**Mutations, repeated in the three engines** ([transcript](checks/mutations.txt)). Each engine catches each one.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1: the trait back in the type list | the baseline fails | the baseline fails | the baseline fails |
| M2: `delegatesFocus: false` | 5 rows, with both for `focus()` | the same 5 | the same 5 |
| M3: the host is `display: contents` | 2 rows, the box | 7 rows, the box and M2's 5 | 2 rows, the box |

M3's difference is the Firefox behavior that the trait works around, and the row for the box fails in each engine. M4 ran in Chromium alone. No mutation was only read from the author's record.

## Not covered

- Safari itself.
- The neighbours of the change, such as other users of the trait. That is the integrity lens.

## Recheck at `34ae0f680`, 2026-12-22

**Files were read at:** `34ae0f680`, the head of `material-x/card-focus-1`, in slot `h`. **Diff reviewed:** `ff4c2a881..34ae0f680`: the repair of `fp-1` in `34ae0f680` and the plan's texts in `c6446b388`. No file under `src/` changed.

**Verdict: accepted at `34ae0f680` in Chromium.** Firefox and WebKit wait for `verify` run 51096567895, which was still in those jobs when this was written. `fp-1`, `fp-2` and `fp-3` are closed. `fp-4` is new, Tier C, about the plan, and blocks nothing.

- **`fp-1`, closed.** The two assertions are gone. The `static` job of run 51096567895 passes on this head. Locally, the lint and the typecheck of the whole package pass.
- **`fp-2`, closed, Tier C.** The plan and the pull request now name both situations. I agree with the author's argument, for the reason below.
- **`fp-3`, closed.** The plan's sentence on Tab and a press now names this proof's readings.

### The author's argument on `fp-2`

**The argument:** content that takes the focus isn't correct use of an interactive card, a scroll container included, so the finding stays Tier C. **Accepted.** This answers the question that the proof routed.

- **The term is older than this unit.** `repo:RD-120` property 3 made the card _"one target and one tab stop"_ in #547. So it isn't a precondition made up to excuse the removal, which `CONTRIBUTING.md` §1.1 warns of.
- **A page's author can find it and meet it.** The JSDoc of both elements says that the native element is the card's _"only tab stop"_, and the component page says _"The card is one tab stop"_. `inert` content meets it.
- **What decides it: where the scroll container makes a difference, it already breaks that term.** In Chromium and Firefox it is a second tab stop, with the trait and without it. In WebKit it takes no focus, and nothing differs.
- **The weak point is real and doesn't change the answer.** No sentence names a scroll container. The tab stop it adds is visible to its author on the first Tab.
- **Two of the plan's supports carry less than it says.** Property 6 is about interactive content, and a scroll container isn't clearly that. Property 9 leaves out _"a card that scrolls its content"_, which reads as the card itself. Property 3 is enough without them.
- **If it stays:** the focus stays on the content. That differs from `main` only for a page outside the documentation, and I still know no such page.

**The plan's rule is simpler than a list of cases, and I accept it:** a card's `focus()` is `HTMLElement`'s, on a host that has a box and delegates focus. The author proposed it first, in `c6446b388`. This proof had only asked that each case be named. The rule does what #952 asks. Its two terms are tested: M2 removes the delegation and M3 removes the box, and rows fail for each in the three engines.

**Rounds:** one, the author's argument and this answer. No message went to the author's session, because there is no disagreement.

### `fp-4`: the plan's second term doesn't cover its own example of a heading

- **Behavior.** The plan says that the two situations _"each break one of the two terms"_, the second being that the native element is the card's only tab stop. Its reading 3 gives a heading with `tabindex="-1"` as an example. Such a heading is no tab stop, so the card still has one, and the term isn't broken.
- **What excludes the heading** is HTML: a `<button>` and an `<a href>` allow no descendant with a `tabindex` attribute. So the plan's conclusion is right, and its reason is incomplete.
- **Whom it reaches by correct use.** Nobody who uses the package. It can mislead a later reader of the plan.
- **If it stays.** Nothing changes in the package. The repair can wait for the plan's next edit.

### Runs of the recheck

- **Run by me, in Chromium, at `34ae0f680`:** the spec project's `tests/card`, 165 of 165, and the browser project's `tests/card` with the traits baseline, 53 of 53.
- **Read, and not run again:** the author's [probe](../../card-focus-1/probes/card-focus-hosts.browser.test.ts.txt) and its [readings](../../card-focus-1/checks/card-focus-hosts.txt). They agree with this proof's own readings where the two overlap, and the source hasn't changed since. `display: none` and `inert` on the card, and a link card without `href` whose content has the focus, are the author's readings alone.
- **Mutations:** none repeated. The remediation changes no source and no assertion of a test, so M1 to M4 stand.
- **WebKit on the earlier head:** the `webkit` job of run 51090700497 passed on `ff4c2a881`, with the cards' files and the traits baseline. Its `firefox` job was cancelled. The run on this head replaces both.

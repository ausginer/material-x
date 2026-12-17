# PR #810, the doc comment of core's `useClickActivation` (#785): recheck of the feature proof

**Files were read at:** `b87c6506d7d3215ac2d2335af1fb58a7fb0346ae`, the head of `core/click-activation-doc-1` and of PR #810, in slot e, clean and equal to `origin`. **Change reviewed:** `7660570e7..b87c6506d`.

**Governing records:** #785 r1, read with `.scripts/finding.ts`; [`repo:RD-176`](../../decisions/RD-176.md), properties 3, 8.1, 8.2, 8.3 and 8.4, read at `9047002ad`, which has its fourth amendment; the [feature proof](feature-proof-claude.md) at `7660570e7`. The properties are the same at the head, where only the fourth amendment's status sentence is new.

**Lens:** feature proof, recheck, limited to `reviewer-1` and `reviewer-2`.

**Verdict: accepted at `b87c6506d`. #785 r1 is met, `reviewer-1` and `reviewer-2` are closed, and the recheck found nothing new.**

## The earlier findings

| Finding | State | Evidence |
| --- | --- | --- |
| `reviewer-1`, the order sentence covered listeners above the host | **Closed** | The comment says _"every listener that the page adds to the host once the host is constructed"_, as property 3 does. The description of #810 says the same |
| `reviewer-2`, a component's own earlier capture listener sees both clicks | **Closed** in the comment | Ruled by the architect in the fourth amendment. The first item names the third place, _"or by the component's own constructor"_, and the item on a disabled control refers to the places of the first. The same list in `CONTRIBUTING.md` is #813, which is open |

## The text against #785 r1

| Contract | The comment | Reading |
| --- | --- | --- |
| Property 1, the order against the page's listeners | The listeners added to the host once it is constructed run after the hook's, and one added before then, to an element that is upgraded later, runs first | Holds |
| Property 1, which listeners see the `click` aimed at the host | Those above the host, and those on the host from before the hook's call: the page's from before the construction, and the constructor's own | Holds, and the [probe](checks/recheck-own-listener.txt) shows it, also with both on one host |
| Property 1, when the `click` isn't replaced | _"A `click` that a listener has cancelled before the hook's listener gets it"_ | Holds for each of the places. The probe cancels in the constructor's listener: the control's `click()` isn't called, and the later listeners get the cancelled `click` |
| Property 1, a disabled control | A listener _"in any of the places that the first item names"_ sees a dispatched `click`, and no other gets one unless that listener cancels it | Holds for the constructor's listener, with and without the cancellation |
| Property 2, no code and no other doc comment | — | Holds: in `df988287b..b87c6506d`, each changed line under `packages/` is in this one comment |

`RD-176`'s status sentence for the fourth amendment names #810 for the JSDoc part, and leaves the part of `CONTRIBUTING.md` to #813.

## Scope

- **Read:** the whole diff since `7660570e7`; the hook and its comment; #785 r1 and its amendment; #813; the description of #810; the other mentions of the hook in the sources, the READMEs and the agent docs, of which only `CONTRIBUTING.md`'s has the old list.
- **Ran, in Chromium, in slot e:** a probe of the constructor's own listener in five cases ([source](probes/recheck-own-listener.browser.test.ts.txt), [output](checks/recheck-own-listener.txt)), and `tests/controllers/useClickActivation.browser.test.ts`, 5 rows, which pass. The first probe read no cancellation and no disabled control with such a listener.
- **From CI:** `verify` passes on the head, run [49869542533](https://github.com/ausginer/material-x/actions/runs/49869542533). The same file passes there in Firefox and WebKit, 5 rows each.
- **Not run:** the probe in Firefox and WebKit.
- **Not covered:** the rest of the comment, which the feature proof read and this change only wraps differently; the text of #813; the rendered API reference.
- **Mutations:** none is owed, because no behavior changes. None was repeated in the three engines, and none was read from the implementer's record.
- **Baselines:** none is owed, because the change draws nothing.

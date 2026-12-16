# PR #810, the doc comment of core's `useClickActivation` (#785): feature proof

**Files were read at:** `7660570e7a757e474c07494d818bf8cf9377fe19`, the head of `core/click-activation-doc-1` and of PR #810, in slot e, clean and equal to `origin`. **Change reviewed:** `df988287b..7660570e7`.

**Governing records:** #785 r0, read with `.scripts/finding.ts`; [`repo:RD-176`](../../decisions/RD-176.md), properties 3, 8.1, 8.2 and 8.3, as its third amendment of 2026-12-15 states them.

**Lens:** feature proof.

**Verdict: #785 isn't met yet, because of one sentence (`reviewer-1`, Tier B).** The comment states property 3 more broadly than the decision does, and the result is false. The rest of the comment states properties 8.1, 8.2 and 8.3, and the code does what it says. `reviewer-2` (Tier B) is a gap in property 8.1 itself. It is the architect's, and the repair of #785 doesn't depend on it.

## Findings

### The order sentence covers listeners above the host, which run first (`reviewer-1`, Tier B)

- **Current behavior / contract:** the comment says _"So it runs before every listener that the page adds once the host is constructed."_ Property 3 says _"every listener that the page adds to the constructed host in the same phase"_. The comment that this one replaces said _"every listener that the page adds to the host"_, so the change lost _"to the host"_.
- **Why it is a problem:** a capture listener that the page adds above the host runs before the hook's, whenever the page adds it. The sentence is published, and the first item of the list under it says the opposite. An author who reads the order alone expects the hook to stop the `click` before a delegated capture listener on the document gets it.
- **Evidence:** in the [probe](checks/listener-order.txt), _"constructed, click()"_, a capture listener that was added to the host's parent after the construction gets the `click` aimed at the host, and then its replacement. The [source](probes/listener-order.browser.test.ts.txt) adds it after `customElements.define()`, which upgrades the host.
- **Required property:** where the comment gives the order against the page's listeners, it speaks of the listeners that the page adds to the host, as property 3 does.
- **Route:** implementer. The description of #810 has the same sentence, under _The order_.

### A component's own earlier capture listener sees both clicks, and the comment says that it doesn't (`reviewer-2`, Tier B)

- **Current behavior / contract:** the comment says that a capture listener that runs before the hook's _"is one above the host or on the host from before its construction"_, and that _"every other listener outside the shadow tree sees the replacement alone, once"_. Property 8.1 has the same closed list. The comment's item on a disabled control names the same two places.
- **Why it is a problem:** the comment is for a component's author, who can add a capture listener to the host in the constructor before calling the hook. That listener is in neither place and runs before the hook's, as the comment's own sentence on the order of the constructor's calls implies. It sees both clicks.
- **Evidence:** in the [probe](checks/listener-order.txt), _"component own listeners, click()"_, the listener added before the hook gets the `click` aimed at the host and its replacement, and the one added after the hook gets the replacement alone. None of the five components that call the hook adds such a listener, so no element of `@ydinjs/material-x` is affected. The gap is older than this change: the comment on `main` has it too.
- **Required property:** what the comment says of the listeners that see the `click` aimed at the host is true of a capture listener that the component's constructor added before the hook's.
- **Route:** architect, because the text follows property 8.1. `CONTRIBUTING.md`'s _Component listeners_ has the same list.

## The text against the contract

| Contract | The comment | Reading |
| --- | --- | --- |
| Property 3, the page's listeners on the constructed host | _"every listener that the page adds once the host is constructed"_ | Broader than the property: `reviewer-1` |
| Property 3, a listener from before the construction | _"A capture listener that the page added before then, to an element that is upgraded later, runs first"_ | Holds, and the probe shows it |
| Property 3, the order of the constructor's calls | _"run in the order of their calls"_ | Holds, and the probe shows it |
| Property 8.1 | The first item | States the property, with the replacement's `isTrusted`, coordinates, `detail` and modifier keys. The probe shows who sees which `click`. `reviewer-2` is about the property |
| Property 8.2 | The second item | Holds: a listener on the host from before the construction that cancels the `click` leaves it unreplaced, and the later listeners get it, cancelled |
| Property 8.3 | The third item | Holds for a `click` dispatched at the host, with and without the cancellation |
| #785 property 2: no code changes, and no other doc comment | — | Holds: each changed line under `packages/` is in this one comment |

The comment carries no issue number and no decision address, as published JSDoc must. `RD-176`'s status sentence names #810 for the JSDoc part, as `documentation.md` §6 requires.

## Scope

- **Read:** the whole diff; the hook; its five callers in `packages/material-x`, and each capture listener in the sources of both packages; `useFormActivation`'s comment, which names the hook and still holds; `CONTRIBUTING.md`'s _Component listeners_; the description of #810.
- **Ran, in Chromium:** the probe, and `tests/controllers/useClickActivation.browser.test.ts`, 5 rows, which pass. Both ran in slot b, whose `packages/core` differs from the head in this comment only.
- **From CI:** `verify` passes on the head, run [49860606537](https://github.com/ausginer/material-x/actions/runs/49860606537), with `chromium`, `firefox` and `webkit`. The same file passes there in Firefox and WebKit, 5 rows each.
- **Not run:** the probe in Firefox and WebKit. The architect's [reading](../../drop-use-slot-1/checks/listener-order.txt) covers a listener from before the construction there, for `mx-button`. Neither finding has a reading in those engines.
- **Not covered:** a `<label>`'s activation and the replacement's `isTrusted`, coordinates, `detail` and modifier keys, whose text is as it was apart from line breaks, and the rendered API reference.
- **Mutations:** none is owed, because no behavior changes. None was repeated in the three engines, and none was read from the implementer's record.
- **Baselines:** none is owed, because the change draws nothing.

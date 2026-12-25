# PR #1126, a copied button that the tooltip around it describes: feature proof

**Files were read at:** `ddd3ef210`, the head of `material-x/tooltip-copy-1` and of PR #1126. **Change reviewed:** against `a33cc48d2`.

**Governing records:** #1025 r3, #1028 r2, [`repo:RD-155`](../../decisions/RD-155.md) properties 7, 12 and 14, [`repo:RD-249`](../../decisions/RD-249.md), and CC15 and PL-7 of the [site's plan](../../site-components-1/site-components-plan.md). The implementer's [report](../../tooltip-copy-1/tooltip-copy-report.md) was read as a claim.

**Lens:** feature proof.

**Verdict: accepted.** Every required property holds in Chromium, Firefox and WebKit. I found no defect in the tooltips, their pages, the examples or the site. feature-1 is a finding on the text of `RD-249`, for the architect, and holds nothing back.

**`verify` passed on this head:** run 51844396547, in its `chromium`, `firefox` and `webkit` jobs.

## Scope

- **Read:** the whole diff, the hook, `useChildren`, `findChanges`, the two tooltip pages, and every `mx-tooltip` and `mx-rich-tooltip` in the stories, the pages and the site.
- **Ran, one engine at a time:**
  - the affected files unmutated in Chromium: 450 pass and 2 are skipped in the tooltips' behavior files and `axe.browser.test.ts`, 64 pass in their two visual-contract files, and 384 pass in `snapshot.node.test.ts`, `rows/snapshot*` and `rows/components.node.test.ts`;
  - the mutations [below](#the-mutations) ([readings](checks/mutations.txt));
  - my own [probe](probes/copy-orders.browser.test.ts.txt) in the three engines, which print the same lines ([readings](checks/copy-orders.txt)).
- **Read from CI:** the log of the run above has the tooltips' behavior and visual-contract files and the site's `rows/snapshot*` and `rows/components` files passing in the `firefox` and `webkit` jobs. `snapshot.node.test.ts` runs in Chromium alone. The size report has the implementer's numbers: +64 B, +51 B and +174 B.
- **Baselines:** no proposal is recorded, the pull request has no `record-baselines` label, and `verify` passes. No inspection is owed.
- **Not covered:** a screen reader, an accessibility tree, Turbo Drive itself, Safari itself, and a text field or a select that is copied before its element is defined, which the implementer's report names as a limit.
- **Other sessions ran tests in the container at the same time.**

## The properties

| Property | Reading |
| --- | --- |
| #1025, the six witnesses | Hold in the three engines. The first, the second and the fifth fail with the hook of `a33cc48d2`, as the finding says |
| #1025, 1: the two pages on a copy | Holds. The pages were read |
| #1028, 1 and 2: the two pages on an empty `aria-describedby` | Hold. The pages were read |
| #1028, 3: the examples | Holds. See [below](#what-the-coordinator-asked) |
| #1028, 4: the note of the site's Tooltips page | Holds. The entry was read |
| `RD-155` 7: the mark is there exactly while the list is the tooltip's | Holds, also under random writes |
| `RD-155` 14: the tooltip observes the mark | Holds, and its row fails without it |
| `RD-249` 1 and 2: the snapshot | Hold as written. feature-1 is on the text of 1 |
| CC15, as amended | Holds in the three engines, and its witness fails both rows |

The status sentences of `RD-155`'s fourteenth, sixteenth and seventeenth amendments and of `RD-249` name #1126.

## What the coordinator asked

**The exemption accepts a mark only with a real reference.** `findChanges` still names each of these: a mark with no reference, with an empty list, with a reference of another kind, with an id that names nothing, with a value, and a mark of the markup that a script removed.

**It hides no other change.** On a described button, a `title`, a `hidden`, an empty `aria-label` and an empty `data-mx-other` that a script adds are each named, and nothing else is. The one mark that passes without a tooltip's work is feature-1's.

**The two rows of PL-7 fail without their code.** With the exemption removed, the fixture's build fails and names `data-mx-described` on the tooltip's button. With the mark exempted without a reference, _"should name mark/index.html"_ fails, and it alone.

**The examples:**

- **The text is the label, and the button has the empty attribute:** the first example of `tooltip.mdx`, the `Toolbar`, `BelowAnAppBar` and `Playground` stories, and the site's playground.
- **The text says something else, and the button doesn't have it:** the other two examples of `tooltip.mdx`, the `NativeAnchor` story, and each example and story of the rich tooltip.

**What I tried beyond the rows:**

- **15 cases of copying and writing,** for a native button, an `mx-button`, an `mx-icon-button`, an `mx-split-button` and a link, in both tooltips. They include a clone of a clone, the same markup set again, the whole `<body>` cloned, a clone of a tooltip that is out of the document, and a copy that gets its text later. Each copy has the text of the tooltip around it, also on the native or leading button of its shadow tree. An empty `aria-describedby` of the markup stays without a description, on a copy too.
- **1800 tasks of random moves, copies, removals and writes** between tooltips. In 5080 readings, the mark is there exactly when the list is the text of the tooltip around the button, and no button is without a description beside a text. At rest nothing writes, so two tooltips don't answer each other's writes.

## Findings

### feature-1: `RD-249` property 1 also passes a mark that a script writes on an element that the page describes

**Tier C.** A finding on the decision's text. The code does what its three conditions say, no page of the site is affected, and the written page never holds the mark.

- **Current contract.** The property's first sentence is on _"an element that a tooltip describes"_. Its conditions ask only that the element's `ariaDescribedByElements` holds an element, which is also true when the page describes the element itself.
- **Evidence.** For `<button aria-describedby="p">`, with `p` in the page and no tooltip, a script adds `data-mx-described=""`. `findChanges` names nothing ([readings](checks/copy-orders.txt), _"mark, a reference of the page to an id"_).
- **Why it is a problem.** The decision's _Why_ says that the mark _"is there exactly while the list is the tooltip's"_, and _Rejected_ gives a script's own write as what the comparison is there to show. Here such a write passes. A tooltip can't cause it, because it removes the mark from an anchor that the page describes.
- **Required property.** The conditions and the sentence before them name the same elements. Whether the conditions become narrower or the sentence becomes wider is the architect's.

## The mutations

**Repeated in the three engines:** the hook of `a33cc48d2`, M1 to M8, which I wrote again from the implementer's descriptions, M4 and M7 together, and CC15's witness. Every one fails at least one row, and the three engines fail the same rows.

| Mutation | Failed rows, in each engine |
| --- | --- |
| The hook of `a33cc48d2` | 4 |
| M1 the mark alone decides | 3 |
| M2 the value of `aria-describedby` isn't read | 1 |
| M3 the list isn't read | 1 |
| M4 a write of the page's leaves the mark | 2 |
| M5 the mark stays on an anchor that leaves | 1 |
| M6 the mark isn't observed | 1 |
| M7 the mark stays on a copy that the page described | 3 |
| M8 the mark also without a text | 1 |
| M4 and M7 together | 5 |
| CC15: the entry without its empty `aria-describedby` | 2 |

M1 fails one row more than in the implementer's record, which read it before the tenth row was added. M8 fails one row less, because I wrote it in another form.

**Repeated in Chromium, where their rows run:** the two witnesses of PL-7.

**Read from the implementer's record alone:** none.

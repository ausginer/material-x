# PR #971, a tooltip's text describes a text field, a select and a split button: feature proof

**Files were read at:** `be828b75c`, the head of `material-x/tooltip-description-1` and of PR #971, in slot k. **Change reviewed:** against the merge base `55f1570bb`.

**Governing records:** #951 r3, [`repo:RD-223`](../../decisions/RD-223.md), [`repo:RD-155`](../../decisions/RD-155.md) properties 7 and 16, and [`repo:RD-204`](../../decisions/RD-204.md). The implementer's [report](../../tooltip-description-1/tooltip-description-report.md).

**Lens:** feature proof.

**Verdict: #971 is accepted at `be828b75c`.** The six properties of `RD-223` hold, and each has the witnesses that #951 r3 asks for. Two findings, neither of which blocks: one tier A question for the architect about the split button, and one tier C about rows.

## Scope

- **Read:** the whole diff, `useChildren`, `useChildContext`, `Holder`, `useARIAReferences` and core's `useARIA`. For property 6, the changes to the six pages, the JSDoc and `accessibility.md`.
- **CI:** `verify` run `51088328270` on `be828b75c` is a full run and passes. Its `firefox` job has 12048 passed rows, `webkit` 11833 and `chromium`, with the visual rows, 15065. The new file is in all three.
- **Ran, one engine at a time:**
  - the 51 affected files that aren't visual, unmutated, in Chromium: 3547 rows pass and 7 are skipped;
  - eleven mutations in the three engines ([readings](checks/mutations.txt));
  - 28 rows of my own in the three engines and 4 more in Chromium ([probe](probes/description-sequences.browser.test.ts.txt)). They all pass at the head. They replace one page's list by another, move a field between two tooltips in both orders, change the page's attribute while the field is disconnected, remove and return the text, and unwrap the field;
  - the size rows at the head and with two variants ([readings](checks/size.txt)).
- **Baselines:** no proposal is recorded, the pull request has no `record-baselines` label, and CI's visual rows pass. No inspection is owed.
- **Not covered:** the accessibility trees of Firefox and WebKit, Safari and a screen reader, as `RD-223` says. For the select, those two engines were read only for its host's attribute. I didn't repeat the implementer's run of the new rows without the repair.
- **Other sessions ran tests in the container at the same time.** Three rows outside the mutated code failed once each during the mutations. They pass unmutated in the same engines, and in CI.

## The properties

| `RD-223` | Reading |
| --- | --- |
| 1. The page's description stands alone | Holds, by the attribute and by the property, also when one list replaces another |
| 2. The component's own text, then the tooltip's | Holds, with the counter between them in the text fields |
| 3. The tooltip gives a value and writes nothing on the host | Holds for a defined component. Before the definition, see below |
| 4. Any order of the sources | Holds for the text fields and the select. For the split button, see feature-1 |
| 5. The split button's leading button | Holds, in both tooltips. The trailing button has no description |
| 6. The documentation | The six pages and `accessibility.md` say so, and the pages of the text fields and the select show both texts named |

`RD-223` and its part of `RD-155` have their status sentences.

## The mutations

All eleven were repeated in the three engines, and none is read from the implementer's record. The numbers are failed rows, without the three unrelated failures.

| Mutation                                       | Chromium | Firefox | WebKit |
| ---------------------------------------------- | -------- | ------- | ------ |
| 1: the page's ids are copied as text           | 14       | 8       | 8      |
| 1: no observer of the host's attribute         | 8        | 4       | 4      |
| 2: the tooltip's text replaces the field's own | 18       | 2       | 2      |
| 2: the tooltip's text comes first              | 18       | 2       | 2      |
| 2: the select ignores the tooltip's text       | 8        | 0       | 0      |
| 3: the tooltip writes on every host            | 32       | 14      | 14     |
| 4: a change of the tooltip's text is ignored   | 30       | 6       | 6      |
| 4: a second child has the text too             | 3        | 0       | 0      |
| 4: the field doesn't describe on connection    | 2        | 2       | 2      |
| 4: the tooltip has no `append`                 | 0        | 0       | 0      |
| 5: the split button passes nothing on          | 4        | 2       | 2      |

The two mutations that only Chromium catches are read in its accessibility tree, where #951 r3 puts those rows. The one that survives is in feature-2.

## What the implementer named

- **Each tooltip alone grows by about 460 B.** The figures reproduce byte for byte: 459 B for `mx-tooltip`, which is 18% of it, and 462 B for `mx-rich-tooltip`. It isn't a defect. `RD-223` says that the tooltips get a parent's half of a link and asks for the reading.
- **Whether the tooltip needs what it imports.** For what it does, no. For the protocol, yes.
  - The tooltip has one anchor and uses four parts of `useChildren`: the slot's changes, the child that is defined later, the hold when two tooltips take turns, and the withdrawal. It doesn't need the queue and the append in order for many children.
  - A variant that uses the same `descriptionContext` link without `useChildren` passes the same rows ([patch](checks/direct-link.patch.txt)). It takes `mx-tooltip` to 2714 B, 307 B less than the head. `complete` is then 56671 B, 58 B more, because the package has `useChildren` anyway.
  - The variant isn't open to the implementer. `RD-204` property 10 has every new parent use the protocol, which the owner chose even if it costs size, and `Holder` says that only `useChildren` holds and frees a child. So a page that loads a tooltip and no other parent pays about 300 B for the common protocol. The figure is for the architect, if he wants it in `RD-223`.
  - `complete`'s growth of 63 B is no finer than the measure: removing one line from the tooltip moves it by 81 B, upwards.
- **A tooltip writes on a host whose component isn't defined yet.** It isn't a defect. The tooltip can't tell such an element from any other anchor, and an element that isn't defined has no control to describe. When the class is defined, the list goes and the control has both texts, for each of the three components. #951 r3's row for property 4 asks for that end state.
- **Two rows of `text-field.browser.test.ts` asserted the defect.** They did. They expected the page's id as text in the shadow tree, where it resolves to nothing. They now expect the page's element, and their second half, that the field's own text returns, is unchanged. The change makes them stronger: in each engine they catch the first mutation, and the second of them alone catches the missing description on connection.

## Findings

### Finding feature-1: a split button doesn't get the tooltip's text back when the page removes its own description

**Tier A, for the architect to decide. It isn't a defect against the witnesses.**

- **Current behavior:** a split button in a tooltip has the page's `ariaDescribedByElements`, and the page sets it to null. The leading button then has no description until a slot of the tooltip changes or the tooltip connects again. A text field and a select have the tooltip's text again at once.
- **Contract:** `RD-223` property 4 says that the description is right _"after the page adds or removes its own"_, and names no component. Its witnesses are for a text field and the select. `RD-155` property 7, which stands for the split button, has the tooltip set its list again only when its slots change.
- **Why it is a problem:** the two decisions can be read either way, and a page that removes its description leaves the hint unread.
- **Evidence:** the `split` row of the probe, in the three engines. From the code, every other anchor that the tooltip writes on does the same, and did before this unit.
- **Required property:** the decisions say whether an anchor that the tooltip writes on has the tooltip's text again after the page removes its own.

### Finding feature-2: no row holds two moments of property 4

**Tier C.** The behavior is right at the head.

- **A page's description after a text field reconnects.** Without the description on connection, the field loses the page's text when it moves. The rows catch that mutation only through a description that was removed while the field was disconnected.
- **A field that joins a tooltip has the text before the inserting call returns.** Without `append`, the text comes a microtask later, and no row fails in any engine.
- **Evidence:** the last part of the [readings](checks/mutations.txt). The probe's rows fail under each mutation.
- **Required property:** a row fails when a page's description is lost at a reconnection. A row also fails without `append`, or the line isn't needed.

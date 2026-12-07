# CONTRIBUTING's parent and child rules after `RD-126` (#587, #575): review

**Files were read at:** `aecaa1a1f` (`repo/contributing-parent-child-1`, slot `g`, detached, clean). **Diff reviewed:** `d7c9010ae..aecaa1a1f`, one commit, `CONTRIBUTING.md` only.

**Governing records:** #575, the coordinator's work item. It has no tier label, so `.scripts/finding.ts` refuses it, and its body was read with `gh issue view`. Decisions at `d7c9010ae`, as the coordinator pinned them: [`repo:RD-125`](../../decisions/RD-125.md) property 5, [`repo:RD-126`](../../decisions/RD-126.md) properties 2 to 7 and 9, and [`repo:RD-128`](../../decisions/RD-128.md) property 1. [Technical English](../../../.agents/docs/technical-english.md).

**Lens:** the text against the decisions, the code they govern, and technical English. The change is Markdown only, so no row, mutation or engine applies. `CONTRIBUTING.md` is the owner's, and nothing is repaired here.

**Verdict: three findings, all tier C.** The section follows `RD-126`, and the example and the change-record row are correct. `reviewer-1` is a change of meaning that this pull request introduces: the access rule now reads as covering every reach of a parent into a child, which the code and `RD-126` property 9 contradict. Its wording follows `RD-126` property 5 literally, so the architect or the owner chooses the text. `reviewer-2` and `reviewer-3` are wording. `verify` run 47709036340 passes on `aecaa1a1f`.

## Scope

**Covered.**

- Each changed line, against the decisions above:
  - **The opening paragraph:** `RD-125` property 5, and `RD-126` properties 3, 4 (last bullet) and 11.
  - **_A parent's children_:** `RD-126` property 2.
  - **The accessor bullet:** `RD-126` property 5.
  - **The hold and the read:** `RD-126` property 4.
  - **The two unchanged bullets:** `RD-126` properties 5 to 7.
- **#588's `reviewer-1`** (`.plan/reviews/menu-label-accessor-1/feature-proof-claude.md` on `material-x/menu-label-accessor-1`) is confirmed at line 103. It read _"such as `mx-option`'s `label`"_ and now reads _"such as `TextFieldCore`'s `input`"_. `input` is a package-internal accessor set in a static block (`packages/material-x/src/text-field/TextFieldCore.ts:179`). `text-field.ts` reads it. The built `text-field/text-field.js` and `multiline-text-field.js` export `default` alone, and no built `.d.ts` declares `input`. It reads `#input`, a private field, from outside the constructor, so it is the example that `RD-128` property 1 describes.
- **`useProvider`, `useContext` and `EventEmitter`** appear only in the change record's row of 2026-12-05 (line 507) and in the new row (line 513).
- **The new change-record row** (line 513). It says what the section used to say, as the record's preamble asks.
- **CI:** `verify` run 47709036340, on `aecaa1a1f`, concluded success.

**Not covered.** The rest of `CONTRIBUTING.md`. The Markdown links: the diff adds none.

## Findings

### `reviewer-1` — the access rule now covers every reach of a parent into a child (tier C)

- **Finding.** The bullet reads _"**A parent reaches a child only through the child's package-internal accessors**"_. It read _"A parent reaches a child's internals only through package-internal accessors"_.
- **Current behavior and contract.**
  - `RD-125` property 5 states the rule of the section for _"a child's internals"_.
  - `RD-126` property 9 has the connected group observe the `hidden` attribute of its assigned elements, and the select the attributes of its assigned elements. Property 6 has the group find its ends from the children's `hidden`, by its script.
  - The code does this directly. `connected-button-group.ts:146` filters its members by `member.hidden`, and `select.ts` reads its options' public `disabled` (line 108) and `value` (line 265). None of these reads goes through an accessor.
  - The section just above, _Component encapsulation_, lets a component take account of the elements assigned to its slots.
- **Why it is a problem.** With the object _"a child"_ in place of _"a child's internals"_, the bullet forbids those reads. A contributor or a reviewer who applies the section would call the connected group's and the select's code a break of the rule, and would read the two sections as contradicting each other. The old text had neither problem. `RD-126` property 5 words it the same way, but its property 9, in the same decision, limits it. `CONTRIBUTING.md` doesn't carry property 9. Technical English asks a rewrite to keep the original's conditions.
- **Evidence.** `git diff d7c9010ae..aecaa1a1f -- CONTRIBUTING.md`, the accessor bullet. `RD-125` property 5 and `RD-126` properties 5, 6 and 9 at `d7c9010ae`. `packages/material-x/src/button-group/connected-button-group.ts:146`. `packages/material-x/src/select/select.ts:108` and `:265`.
- **Required property.** The section's access rule covers what `RD-125` property 5 covers, a child's internals. It forbids no read that `RD-126` property 9 and _Component encapsulation_ allow, such as a parent reading the attributes and public properties of its assigned elements. Whether the text keeps `RD-125`'s object or names the attribute reads is the architect's or the owner's choice.

### `reviewer-2` — _"Each read"_ uses a term that the section doesn't define (tier C)

- **Finding.** The fourth bullet opens _"**Each read compares the slot's children with the elements that the parent holds.**"_. The section doesn't say what a parent's read is, or when one runs.
- **Contract.** In `RD-126` property 4, a read is the parent's read of its slot. Property 3 and property 4's fifth bullet name its occasions: a slot change, a connection and a definition. Technical English asks for a term to be defined briefly where the concept is introduced.
- **Why it is a problem.** A contributor who doesn't know `RD-126` can't tell what the bullet requires of a new parent, or when the comparison has to run.
- **Required property.** The section says what a parent's read is, or names when the comparison runs.

### `reviewer-3` — _"One parent holds a child at a time"_ can read as _"a child always has a parent"_ (tier C)

- **Finding.** The third bullet opens _"**One parent holds a child at a time**"_.
- **Contract.** `RD-126` property 4 says _"at most one parent of a link holds a child at a time"_. Its fifth bullet says that, once a task has run, one parent holds an element _"or no parent does"_. Technical English asks a rewrite to keep the original's certainty, and to avoid idioms.
- **Why it is a problem.** _"One … at a time"_ is an idiom for _"not two at once"_. A reader who takes the words literally reads that every child is held by exactly one parent, which is false for an element that no parent's slot holds.
- **Required property.** The bullet states the bound as the decision does: no child is held by more than one parent at a time.

## For the coordinator

All three findings are in the text that this pull request adds. The owner merges it, and the repair is on this branch if he wants one. None of them needs an issue unless the pull request merges without the repair. `reviewer-1` needs the architect's or the owner's choice of wording, because the branch's text follows `RD-126` property 5.

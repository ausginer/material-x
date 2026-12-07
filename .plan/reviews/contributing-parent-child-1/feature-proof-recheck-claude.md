# CONTRIBUTING's parent and child rules after `RD-126` (#587, #575): recheck

**Files were read at:** `eb2f34c40` (`repo/contributing-parent-child-1`, slot `e`, detached, clean). **Diff reviewed:** `138e009b5..eb2f34c40`, two commits. `5e1aedac7` holds the architect's [ruling](../../contributing-parent-child-1/contributing-parent-child-ruling.md) and `RD-126`'s amendment of 2026-12-07. `eb2f34c40` holds the implementer's repair in `CONTRIBUTING.md` and `RD-126`'s status. Written by the reviewer on 2026-12-07.

**Governing records:** the [feature proof](feature-proof-claude.md)'s `reviewer-1` to `reviewer-3`, and the ruling. Decisions at `5e1aedac7`, as the coordinator pinned them: [`repo:RD-126`](../../decisions/RD-126.md) properties 3 to 5 and 9, and `repo:RD-125` property 5. [Technical English](../../../.agents/docs/technical-english.md), and [`documentation.md`](../../../.agents/docs/documentation.md) §6, _A decision's status_.

**Lens:** whether the repair meets the ruling's text and each finding's required property, and whether the changed text says anything else wrong. The change is Markdown only, so no row, mutation or engine applies.

**Verdict: `reviewer-1`, `reviewer-2` and `reviewer-3` are resolved. The recheck finds nothing new.** `verify` run [47787014646](https://github.com/ausginer/material-x/actions/runs/47787014646) passed on `eb2f34c40`.

## Readings

1. **`reviewer-1`.** The access bullet in `CONTRIBUTING.md` is the ruling's text, character for character: the quoted bullet is a substring of the file.
   - Its rule covers _"a child's internals"_, as `RD-125` property 5 does and as `RD-126` property 5 now does.
   - Its last sentence lets a parent read and observe a child's attributes, public properties and custom states as any assigned element's, under _Component encapsulation_.
   - The reads that the feature proof cited are now within the section: `connected-button-group.ts:146` (`member.hidden`) and `select.ts:108` and `:265` (`disabled`, `value`). So are the ruling's added examples, `connected-button-group.ts:111` (`:state(focus-visible)`) and `useSortable.ts:47`, reached from `:292` (`:state(disabled)`).
   - _Component encapsulation_ forbids reading an assigned element's descendants, so the sentence gives no reach into a child's shadow tree or internals.
   - The bullet bounds observation by _Component encapsulation_, which is wider than `RD-126` property 9's bound for the four links. Property 9 is within it, so the two don't conflict, and the ruling chose that text.
   - The requirement that _"it forbids no read that `RD-126` property 9 and Component encapsulation allow"_ holds.
2. **`reviewer-2`.** The bullet now opens _"A parent reads its slot on each slot change, connection and definition, and each read compares …"_. So the section names when a read runs, as the required property asks. The occasions are `RD-126` property 3's and property 4's fifth bullet. They match `useChildren.ts`, which reads on each `slotchange` and connection, and once an assigned element that isn't yet defined is defined (lines 32 to 34 and 102).
3. **`reviewer-3`.** The bullet now opens _"No child is held by more than one parent at once."_. That is the bound of `RD-126` property 4, and it no longer implies that every child has a parent. The change record's row says the same thing in the same words.
4. **The change record.** The row of 2026-12-06 (line 513) adds the access rule's change, as the ruling's _The change record_ asks. It names no other change, and its record stays `repo:RD-126`.
5. **`RD-126`'s status.**
   - The amendment of 2026-12-07 has its own status sentence in its own paragraph. _"**Implemented** by #587"_ follows that sentence, which is left as written, as `documentation.md` §6 requires. The pull request names no merge and no branch.
   - The old first paragraph of property 5 is kept at the end, as the record's rule asks.
6. **Nothing else changed.** The diff of `eb2f34c40` touches only the three bullets, the row and the status. `useProvider` and `useContext` still appear only in the change record's rows (lines 507 and 513).

## Findings

None. The recheck finds no surviving finding of the feature proof and no new one.

## Scope

**Covered:** the diff `138e009b5..eb2f34c40`; the ruling's text against `CONTRIBUTING.md`; each finding's required property; `RD-126`'s amendment and status against `documentation.md` §6; the code that the ruling and the review cite; `verify` on the head.

**Not covered:** the ruling's choice of text, which is the architect's, and whether it should mint a new decision rather than amend `RD-126` in place, which is the architect's call under `documentation.md` §6, _A decision is atomic_. The rest of `CONTRIBUTING.md`. Source comments that state the same rules, such as `useChildren.ts`'s; this pull request doesn't change them.

## For the coordinator

All three findings are closed on this branch. Nothing is routed. The owner merges #587.

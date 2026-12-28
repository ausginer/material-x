# The rows that name what moves an extended FAB: the ruling

Written 2026-12-28 by the architect, on `material-x/fab-motion-1` at `708790623`, on the question of the [report](fab-motion-report.md#rows-changed-in-testsfab-for-the-architect-to-rule-on). #1186 r2 and #1177 r1 hold the contract. This file holds the ruling, its reasons and the readings.

**Dated 2026-12-28:** #1177 has one registered number in place of the two registered lengths that this file names, from its revision 2 on, by [`repo:RD-265`](https://github.com/ausginer/material-x/blob/main/.plan/decisions/RD-265.md). The [answers to the feature proof](feature-proof-answers.md) have what follows.

## The ruling

1. **The unit may change the six rows,** as `3010b00bc` does: three for each element in `fab-extended-transition.browser.test.ts`, with the two registered lengths in the place of the padding. #1177 property 1 says it now, and #1186's witness for property 2 is the rows that read a width, a height or a space.
2. **The repair has a defect that no row reads, and the unit repairs it before the feature proof.** A FAB that is drawn and then gets `extended` loses its inline padding at once and gets it back by the spring. A `large` one that becomes a closed one goes from 96px wide to 36px and back to 96px, in the three engines. At `ab464709a` it stays 96px wide ([readings](checks/becoming-extended.txt), [probe](probes/becoming-extended.browser.test.ts.txt)). #1177 takes this as property 3.

## Why the rows may change

- **What moves the padding is the repair.** The six rows name the properties that have a transition, and #1177 needs another one there. Physical padding would keep the rows, and WebKit still steps with it.
- **Leaving the level's transition off the native element isn't a way out.** `repo:RD-168` property 4 puts it there, because Firefox draws it in steps on the host.
- **#1186's witness was too wide.** Its property is about the closed and the open width, and the six rows read neither.

## What the six rows prove now

**Alone they prove less than before.** They show that the two lengths move, and no longer that the padding does: with a padding that doesn't read the lengths, all of them pass. The four rows of #1177 fail then, because they read the padding itself. So the two files together prove what the old rows did, and that the padding is between its values in WebKit too. No further row is owed for opening and closing.

## The defect

The two lengths have a value only under `:host(:state(extended))`. Without `extended` they are at their registered initial value, `0px`, and the FAB draws its padding from another declaration. The change to `extended` then starts their transitions from `0px`, not from the padding that is drawn. The old form moved the padding itself, so it started from what was drawn.

**One form that has the property was tried:** the two lengths have the square's value on every FAB, and the inline padding of every FAB reads them. The readings are then those of `ab464709a`, and the rows of #1186 and #1177 pass in the three engines. Another design that has the property is as good. The plan of the FAB menu met the same thing in its own form: the closed FAB needs the values too, or the opening starts from 0.

## What the implementer does

- **Property 3 of #1177 r1,** with its rows, and the mutation that puts the present form back.
- **The report** says what was changed, and links this ruling in place of the question.
- **With #1157:** its sheet computes the padding of its own FAB, which isn't extended, from registered lengths of its own. When the repair changes how such a FAB gets its padding, whichever of the two merges second reads that the menu's FAB still moves to the close button and back.

## Not read

- A FAB whose elevation moves at the moment when it gets `extended`.
- The form that was tried, against the rows outside `fab-extended-motion`, `fab-extended-transition` and `fab.spec`, and its size in the build.

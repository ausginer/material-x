# When a fling of the scroll field counts as cut short

The architect's ruling of 2027-01-01 on `recheck-1` of the [feature proof](../reviews/scroll-field-rows-1/feature-proof-claude.md) of #1350, at `256a10a2d`. The properties are #1277's, at revision 4, and those of [`RD-225`](../decisions/RD-225.md) that it names. This file has the answer, the readings and the work list.

## The answer

**`recheck-1` is accepted, tier B.** Property 4 of r3 failed a field that is right, and its text was the cause.

**Neither reading is the property.** The `scrollend` can come after the field's 200ms, as the recheck shows. The place where the fling runs out can't be known by a test that makes one fling. The property now asks for what `RD-225` properties 6 and 11 allow: the field begins its own way when a `scrollend` has come, or when it has stood still for 200ms. The order of the two no longer matters. A start at any other time cuts the fling short.

**Each repair failed at random because it read one moment and took another for it.** The first took a second fling for the first one. The second took the `scrollend` for the end. A third time was still in the row: `whenRested` waits for 500ms without a scroll, and on a busy page that ends before the field rests. The property now names that too.

**The witness of property 1 no longer slows the page to a rate.** Whether a rate fails the old test depends on the load, as `reviewer-2` found. Three changes that don't depend on it replace the rate.

## Readings

[The probe](probes/fling-starts.browser.test.ts) applies the new rule, and the [output](checks/fling-starts.txt) has each fling.

| Case | Under the new rule | Before |
| --- | --- | --- |
| No change, load 12 to 67 | 105 of 105 pass | In one, the 200ms came first, and the rule of r3 fails it |
| A task of 200ms, 100ms after the last `scroll` | 20 of 20 pass | The 200ms came first in 19 |
| A task of 250 or 400ms after each `scroll` | 20 of 20 pass | The wait of 500ms was too short in 20, and the row of `8af10b725` fails 5 of 5 |
| A swipe of 180px | 5 of 5 pass | The row of `99a70c674` fails 5 of 5 |
| A rate of 20, and of 40, load 11 to 15 | 60 of 60 pass |  |
| The mutations of properties 2, 3 and 4 | Each fails in each run |  |
| The 200ms aren't started again by a `scroll` | Fails 3 of 3 | New |

**What stays at random** is the known limit of `RD-225`, in which the 200ms end a fling that still runs. With the limit forced, the rule passed 18 of 20 flings when it read the place at the last start, and 5 of 20 at the first. At a rate of 40 and a load of 68 it passed 15 of 20. Without slowing it was in none of the 105, and in none of the 140 that the recheck logged.

**Not read:** the runners of the merge queue, and the rule in the row itself.

## For the implementer

1. Repair the row to #1277 r4. The design is yours. The probe is a reading and no draft.
2. Run the witnesses that r4 names, in Chromium. The row of #1292 and the field's source don't change.
3. Correct the unit's report: its texts on #1277, its table, its rate and its _Limit_. Correct the description of #1350, which says that the row reads the `scrollend` and names r3.

**#1354 changes the same hook, and the answer doesn't depend on it.** At `d0c4c0592` the field begins its own way after a finger for the same two reasons, and the row changes no list. Both branches add a paragraph to `RD-225` in the same place, so the second to merge has a conflict there and keeps both.

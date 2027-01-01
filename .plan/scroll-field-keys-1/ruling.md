# Quick keys that turn back in the scroll field: the ruling

The architect's ruling of 2027-01-01 on the [report](report.md) of #1272, on `material-x/scroll-field-keys-1` at `2f6d59cb1` with #1354's `be4333b19` merged. The property is `repo:RD-225`'s, [property 6](../decisions/RD-225.md), and the witnesses are #1272's. This file has the answers, the readings and the work list.

## The answers

- **The report's way 1 is accepted, and made wider.** After a key, a press or a screen reader's adjustment, the field keeps its destination until the scroll first turns round, and a scroll that rests beyond the destination without a turn is the user's.
- **Wider, because the cause isn't the field's own way alone.** The report left a key that turns back a wheel's glide under _Not read_. On #1354 that has the same fault ([below](#readings)). The trial of way 1 waits only when the replaced scroll is the field's own. The ruling waits after every scroll that still goes on.
- **No wider than keys, presses and adjustments.** The field's own last step after a finger or a wheel stays as it is. There, the scroll position is the only sign of a finger that Firefox doesn't tell of, and the owner saw that case on his phone.
- **The owner isn't asked.** What a user notices changes for the better in the usual cases, and the price has no known user, as the next section says.

## Who meets the price

The price is for a scroll that the engine tells of by no finger and no wheel, that begins after a quick key and before the position has turned round. The number in the middle goes with that scroll as today. The value, its events and what a screen reader says come once it has rested, which is the length of the scroll and up to 200ms. The value then is the same as today.

| Who | Whether they meet it |
| --- | --- |
| A finger, a wheel, a trackpad | No. The engine tells of them, and they win at once |
| A screen reader | No. The rows are hidden from it with `aria-hidden`, and it adjusts the range, which is a key's way |
| A scrollbar | No. The field draws none (`scrollbar-width: none`) |
| The middle button, or a key on the rows | No. A press on the rows is prevented, and they take no focus with Tab |
| A page that scrolls the list | Only one that reaches into the field's shadow root, which isn't supported |
| A wheel with Shift, where the engine scrolls the list by it | Yes, in the moment after a key. The field follows such a scroll by its position alone |
| A pen that an engine scrolls with and tells of by no finger | Not read. Only in the moment after a key |

The table is from the code at `be4333b19`, and no assistive technology was run.

## Readings

[The probe](probes/glide-keys.ts) sends real notches of a wheel 30ms apart and then one key, 20 times for each series. A run is right when nothing follows the key's own `input`. [Every wrong run](checks/glide-readings.txt) is saved. _Wide_ is #1354 with [this trial](probes/any-scroll-on-1354.patch.txt), which is diagnostic and no code to copy. The load was 30 to 54 on 12 cores.

| Series | #1354, Firefox | Wide, Firefox | Wide, Chromium | Wide, WebKit |
| --- | --- | --- | --- | --- |
| 3 notches, ArrowUp | 20 of 20 | 20 of 20 | 20 of 20 | 20 of 20 |
| 3 notches, PageUp | 18 of 20 | 20 of 20 | 20 of 20 | 20 of 20 |
| 8 notches, ArrowUp | 18 of 20 | 20 of 20 | 20 of 20 | 20 of 20 |
| 3 notches, ArrowDown | 20 of 20 | 20 of 20 | 20 of 20 | 20 of 20 |
| The report's arrows | 22 of 40 | 20 of 20 | not read | not read |
| The report's PageUp | 34 of 40 | 20 of 20 | not read | not read |
| The report's unannounced scroll | 20 of 20 | 10 of 10 | not read | not read |

A wrong run goes the old way and comes back, as `i35 c35 i47 i46 … i35 c35`: 10 further `input` events and a second `change`. The value ended right in each. By the code, another key in that time would count from a wrong number, as in #1272.

**The field's scrolling rows with the wide trial** had one failure in Firefox of 117 and one in Chromium of 141:

- Firefox: _should go on with a scroll when the page changes …_, 45 for 44;
- Chromium: _should go as far with a fling as a scroll container without snapping_, 1046 for 1045.

Neither row sends a key or a press, and the trial's variable changes nothing without one. So by the code the trial can't cause them. **That wasn't confirmed by a run:** the repeats on `be4333b19` were stopped, because a mistake of mine started the whole suite 12 times at once. Under that load, _should not move the scroll position when the page changes the step_ failed in 3 of those runs, without the trial.

**Not read:** a fling of a finger that a key or a press turns back, a press in place of a key, a quiet machine, and the merge queue's runners.

## The implementer's list

The work is on `material-x/scroll-field-keys-1`, which has #1354 merged. Its pull request's base is #1354's branch until that one merges.

1. **The rule,** by `RD-225` property 6. Design it from the property, and not from the trial. Three things to decide or to keep:
   - How the field knows that it still scrolls when the key comes. The field's own way, the user's glide and a position that hasn't stood still for 200ms all count in the trial.
   - A `scroll` event without a change of the position says nothing of a turn.
   - A scroll that stops short of the destination was dropped by the engine, as today. Only one that rests beyond it is the user's.
2. **The comments** of `useScrolling.ts` that the repair makes wrong, such as _"goes on for a few pixels first"_.
3. **The rows** that #1272 r2 names. The one that moves the position itself needs no load and no Firefox. It wasn't tried. When it can't be made to fail on the source before the repair, say so in the report, and the probes are then the proof.
4. **The probes** [`quick-keys.ts`](probes/quick-keys.ts) and [`glide-keys.ts`](probes/glide-keys.ts) in Firefox, before and after the repair, as #1272 r2 says. Run one at a time, and add no load to the machine.
5. **The texts:** the report and the status of `RD-225`'s amendment.

To run one file, give `just test` the file alone. `just` splits an argument with spaces, so a `-t` with a title of several words runs many other files.

**Stop and return to the architect if** a scroll without a key or a press before it behaves otherwise than before, or a key ends elsewhere than its number.

**The review** reads the change since #1354's head, the rows with their mutations, and both probes in Firefox.

# #865's feature proof: the architect's ruling on `reviewer-1` and on the two observations, and the closures of #742 and #778

**Ruled 2026-12-19 by the architect,** on the coordinator's task, on the [feature proof](../reviews/entered-value-1/feature-proof-claude.md) committed at `5ee3147ec`, which read the code at `9ae75706b`. The governing texts are #742 r1 and #778 r1, with the decisions at `d62fd5325`. Neither finding is amended. `repo:RD-189` gets a dated note on its cost, which isn't a property, and the [plan](entered-value-plan.md)'s reading 3 gets a dated correction.

## `reviewer-1`: the witness asks for both forms, and the rows are owed

**The reading.** #778's witness of `RD-189` property 3 says that rows for each of the three elements, with and without a `value` attribute, read six things. The sixth is the form state after a navigation away and back. The sentence puts both forms on each item of its list, and nothing in it sets the form state apart. `entered-value.browser.test.ts` reads the first five in both forms. The two #778 rows in `form-state-restore.browser.test.ts` use `VALUE_CASES`, whose elements have no attribute. So at `9ae75706b` that part of the witness is missing.

**Why the form matters.** After a navigation back, the prerendered control of an element with an attribute holds the attribute's value as its default value. At the upgrade, the element then has three values: the attribute's, the restored state and the control's. Without the attribute, the attribute's handler doesn't run at the upgrade, and the control is empty or at the slider's midpoint. No row of the file reads a restore of an element that has a `value` attribute, before the unit or in it. Probe P1 reads that the property holds in that form in the three engines, but a probe isn't a row, and it guards nothing after the merge.

**The ruling.**

- **The witness asks for the form state after a navigation in both forms.** #778 r1 stands as written, and isn't amended to fit the rows.
- **The proof's required property stands** in its first branch: the rows give the witness of `RD-189` property 3 as #778 states it.
- **No source changes.** P1 reads that the code holds the property.

**What the implementer owes on #865:**

1. **For each of the three elements, a row in `form-state-restore.browser.test.ts`,** under _"a restore of a prerendered element (#778)"_, whose prerendered element has a `value` attribute. The cases may be P1's: a text field and a multiline field with `value="Ada"` edited to `Adabc`, and a slider with `value="30"` moved to 32, before the upgrade. After a navigation away and back and the upgrade, `value` and the form value are the edit.
2. **The witnesses, read in Chromium:** the proof's M5, an upgrade that reads no declarative control, fails the three rows. So does an upgrade that counts the prerendered control's value as an edit whenever it isn't empty, and a slider's whenever it isn't 50.
3. **The report** adds the rows to its table, and the two mutations to its list.
4. **Stop and return** if a row fails on the code at `9ae75706b` in an engine.

## The observations

### The plan's reading 3 names the wrong cause

The proof's M12 and the implementer's report agree: an `email` or a `number` field takes its caret at the start when the default value is written before the value, as reading 2 says of every field, and not because of its type. The prototype wrote both before the value. The plan's reading 3 now has a dated correction, and its text stays as written.

`RD-189` and #778 rest on neither reading's cause. Property 5 asks for the caret at the end, and its rows fail under M12 in the three engines. No text of the findings changes: #778's _Evidence_ names _"the caret by the field's type"_ as what the readings of 2026-12-17 read, and that stays true.

### The size is above the cost that `RD-189` stated

`RD-189`'s _Costs_ said _"about 115 to 120 B more in Brotli for each of the three elements, and 144 B for the whole library"_, read on the prototype from `3b6e73927`. At `9ae75706b`, from `7850fc2e6`, the size is `slider/slider` +140 B, `text-field/multiline-text-field` +135 B, `text-field/text-field` +132 B and `complete` +224 B.

- **The base explains most of it.** The prototype patch on `7850fc2e6` reads +199 B for `complete`. A compressed delta depends on the text around it (`CONTRIBUTING.md` §15), so a figure read on one base isn't the cost on another.
- **The rest is 25 B** in `multiline-text-field` and `complete`, from the call that the code leaves out (below).
- **The cost is accepted.** The three elements and the compositions that hold one pay it, and no other row changes. `RD-189`'s reasons stand, and no row has a limit.
- **`RD-189`'s _Costs_ has a dated note** with the measured figures, and its earlier text stays. The note changes nothing that the decision requires of the code, so it mints no decision (`documentation.md` §6).

### The field's type, which the code doesn't write

The implementer's choice stands. At `9ae75706b`, no property needs the type written before the value, in any engine that was read. A call kept because Brotli gives back 25 B on this base is what `CONTRIBUTING.md` §11 rules out: the compressed size is its only reason, and §15 shows that such a delta moves with the base. The report puts it to the owner under §17, and the owner may rule otherwise. The architect's recommendation is that the call stays out.

## The closures

- **#742 r1 is accepted for closure,** in its issue, at the commit that records this ruling. Its witnesses are complete, and the proof read them in the three engines. The rows that #778 still owes change neither #742's body nor a property of a decision that it names, so the acceptance stands at a later head that adds only them.
- **#778 r1 isn't accepted at that commit.** Its witness of `RD-189` property 3 is incomplete (`reviewer-1`). It is accepted once the rows above are on the branch, a recheck of the feature proof has read them and their witnesses, and `verify` has passed on the head. That acceptance names the head.
- **#865 doesn't merge before #778's acceptance,** because it says `Closes #778`.

## Not read

The architect ran no probe. The readings are the proof's, the report's and the plan's.

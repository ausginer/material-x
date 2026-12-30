# A text field's label follows the text that its control shows

#819 r2, on `material-x/prerendered-label-1`, from `main` at `413bec902`. The [plan](prerendered-label-plan.md) has the design, and the code follows it. The rows were read in Chromium, and WebKit read one mutation that Chromium can't show.

**The repair.**

1. `TextFieldCore` writes an empty `placeholder` on its control. Both templates include the outline after the control, and `input.styles.css` paints it first with `order: -1`.
2. **The shared rules are written once,** by two functions in `core/styles/field/utils.ts`. `renderRaisedLabel()` writes the raised label, the prefix and the suffix, and `renderRaisedOutlinedLabel()` the label on the outline and the gap. Each takes the start of a selector that matches a field with a value: `:host(:state(populated))` for the select, `.input:not(:placeholder-shown) ~` for the text fields.
3. **The select's compiled sheets have the same rules** with the same selectors and declarations. The shared ones aren't nested, and come after the rest of the shared sheet. The gap opens on the select's host, as before. In a text field with a text it opens on the outline.

**The rows.**

| Property | Rows |
| --- | --- |
| 1 and 2 | `snapshot-fixture.node.test.ts`, _"#819: the label of a text field whose text changed before the upgrade"_: a typed and a deleted text, in each element, filled and outlined, with scripts off and with the definitions held, 16 rows. The page `typed.astro` also joins PL-2's and PL-3's paths |
| 3 | `text-field.browser.test.ts`, _"mx-text-field of the type number, %s, whose text is not a number (#819)"_: the label's place, and the value, the form value and the state, filled and outlined |
| 4 | The same file, _"%s control over its container (#819)"_ and _"accessible name and description of a control (#819)"_ |

The name rows run in Chromium and WebKit. Firefox exposes no name to a test, and WebKit's inspector gives no description. The row of the outline's three sections finds the outline by its class.

**At the base,** `874bf876e`'s source, the 16 rows of properties 1 and 2 and the 2 rows of the label's place fail. The others pass, as the issue says of the background's.

**The mutations,** read in Chromium unless the line says otherwise, and reverted:

| Mutation | What fails |
| --- | --- |
| No placeholder | The 8 rows of a deleted text |
| The text fields raised by `:state(populated)` alone | The 16 rows of properties 1 and 2, and the 2 of the label's place |
| `:state(populated)` beside the control, in the shared sheet's rules | The 8 rows of a deleted text |
| The gap opened by `:state(populated)` | The 8 outlined rows of properties 1 and 2 |
| The outline before the control | The 4 outlined rows of a typed text |
| The suffix left out of the shown parts | The 8 rows of a typed text |
| `order: 0` | The 2 rows of the background |
| `populated` also for a text that isn't a number | The 2 rows of the value and the state |
| A placeholder of one space, in WebKit | The 2 name rows without a label |

- **The outline before the control passed at first,** because the upgraded page was wrong in the same way. The rows of a typed text now also read that an outlined field's gap is open.
- **A placeholder with a text passes the name rows in Chromium.** There, the control's empty `<label>` comes before the placeholder in the name.

**What ran,** in Chromium: text-field, select, forced-colors, private-properties, entered-value, form-state-restore, first-paint, reduced-motion, axe, custom-states-collected, slotted-content, validatable, aria-own-value and forwarded-slots, 23 files, 2530 passed and 5 skipped, with `--hookTimeout=240000` for the machine's load. Of the site, `rows/snapshot*.node.test.ts` and `snapshot.node.test.ts`: 203 passed and 2 failed. The two, _"should serialize the site to the same bytes a second time"_ and _"… with the network available"_, reached their limit of 240 s at a load of about 60 on 12 cores. Both passed in an earlier run, on the same source and with a load of about 37. In WebKit, the 12 rows of the three groups that this unit adds or changes in `text-field.browser.test.ts` pass.

**Size,** in Brotli bytes, from `size-limit` on the source at `413bec902` and on this branch's:

| Row                               | Before | After | Change |
| --------------------------------- | -----: | ----: | -----: |
| `text-field/text-field`           |   6114 |  6160 |    +46 |
| `text-field/multiline-text-field` |   5903 |  5952 |    +49 |
| `select/select`                   |  10276 | 10298 |    +22 |
| `complete`                        |  68332 | 68416 |    +84 |

Each source was built with `just build` in material-x, and `verify`'s size table gives the same numbers. They replace the first readings, which the [feature proof](../reviews/prerendered-label-1/feature-proof-claude.md) found wrong (proof-3). Its own readings of `complete`, 68094 and 68121, didn't come back in these builds. No other row changes. The select grows by the form of its rules alone.

**Not checked.**

- Firefox, and the site's rows in WebKit. The unit owes a feature proof in the three engines.
- The committed images, which only CI compares. If one changes, the unit stops.
- Safari, a screen reader, and a text that the browser fills in or previews.

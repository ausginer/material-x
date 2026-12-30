# The label of a prerendered text field, raised by what the field shows

For [#819](https://github.com/ausginer/material-x/issues/819), on `material-x/prerendered-label-1`, from `main` at `413bec902`. The issue is the contract, with the properties and their witnesses. This plan has the design, the readings and the work. No decision changes.

## The design

**The text fields' styles read the native control, and no longer `:state(populated)`.** A control with a placeholder matches `:placeholder-shown` exactly while it shows no text. The engine keeps that match, so it holds before the upgrade, with scripts off, and for a `number` field whose text isn't a number.

1. **The control always has an empty `placeholder`.** It draws nothing, takes no room and gives the control no name. `TextFieldCore` writes it when it takes the control from its root, and the snapshot serializes it with the rest of the root. The template can't carry it: `@minify-html/node` removes an empty `placeholder`, and then each empty field draws its label raised.
2. **An empty one is enough at `repo:RD-20`'s floor.** Chromium and Firefox match `:placeholder-shown` for it, and Safari does since 27.0 ([WebKit bug 311002](https://bugs.webkit.org/show_bug.cgi?id=311002)). An older Safari would draw the label of an empty field raised.
3. **The label, the prefix, the suffix and the outline are later siblings of the control,** so that sibling selectors reach them. Only the outline moves: each template includes it after the control. No selector can read backward here, because Firefox has no `:host:has()` and doesn't update a `:has()` on the outline when the control's text changes.
4. **The outline is still painted first,** by `order: -1` in the text fields' own sheet. Without it, the filled container is painted over the control, and hides a background that a page gives `::part(field)`. No row of `main` fails then, so the issue asks for one.
5. **The label is up while the field has the focus or its control shows a text.** No rule of the text fields' built sheets reads `:state(populated)`. A rule that reads it beside the control would keep the label up over an emptied field, because the snapshot's marker stays.
6. **`populated` doesn't change.** `TextFieldCore` still writes it from the control's value, and a page can read it. It isn't written when `type` changes, so it can stay set over a value that the control then drops. That is [#1294](https://github.com/ausginer/material-x/issues/1294), and this unit doesn't repair it.

**The select keeps its rule.** It shares `field.styles.css` and `outlined.styles.css`, its value is a `<span>`, and `:state(populated)` raises its label. What the raised label looks like stays written once, in the shared sheets. What raises it differs: the state for the select, the control for the text fields. `.input:not(:placeholder-shown)` alone also matches the select's `<span>`, so it can't be in the select's sheets as it is. The implementer chooses the form. One that fits is a function in `core/styles/field/` that writes the shared rules for a given condition, called by each component's `main.css.ts`, as `utils.ts` there already does for the tokens.

## What was read

| Record | What it is |
| --- | --- |
| [`drawn.browser.test.ts`](probes/drawn.browser.test.ts.txt) | The boxes, the visibility and the transforms of the fields' parts: 144 upgraded fields and selects, 70 pairs of a type and a condition, and 48 cases, 32 of them with real keys, each before the upgrade and after it |
| [`painted.browser.test.ts`](probes/painted.browser.test.ts.txt) | A hash of the image of 96 fields and selects |
| [`order.browser.test.ts`](probes/order.browser.test.ts.txt) | The color of a filled field's control with a page's background, with the outline painted first and without that |
| [`placeholder-room.ts`](probes/placeholder-room.ts.txt) | The room that the space takes, for eight ways to take it away (for a rejected design) |
| [`blank-placeholder.ts`](probes/blank-placeholder.ts.txt) | The name and the description of a control without a placeholder, with an empty one and with a space, in each engine's own accessibility tree |
| [`2026-12-29`](checks/readings-2026-12-29.txt) | The readings of the five, and the existing tests on the scratch candidate |

The issue's own [probe](../entered-value-1/probes/prerendered-label.browser.test.ts.txt) has the first readings. To run a browser probe, copy it without `.txt` into a directory of its own under `packages/material-x/tests/`, and run Vitest with `--silent=false`: each reading is a line that starts with `@@`. The two that aren't tests run with `node` from a directory in the repository.

The candidate was scratch code, and nobody owes its form. What it showed:

- **Each case before the upgrade draws as the upgraded field does,** in the three engines. On `main`, 20 of the 32 cases with real keys that change the text differ.
- **An upgraded field changes in the `12e` cases, and when a change of `type` empties its value,** as in `<mx-text-field value="abc" type="number">`. On `main`, the label stays up over that empty field, because `:state(populated)` stays set. Here it is at rest, as the empty control asks. The probes of this plan have no such case. The [feature proof](../reviews/prerendered-label-1/feature-proof-claude.md) read it in the three engines (proof-2).
- **The images of the fields and of the select are those of `main`,** in the three engines.
- **The name and the description don't change** with an empty placeholder, in the three engines.

## The work

A commit or more for each step.

1. **The templates and the styles,** as the design says, in `packages/material-x/src/text-field/` and `src/core/styles/field/`. The select's built sheets keep their rules.
2. **The rows of material-x** that the issue's properties 3 and 4 ask for. The row _should hold the notched outline's three sections where the template includes them_ reads the root's first element. It finds the outline by its class instead, and still counts its sections. No other row changes.
3. **The rows of the site,** on a new page of the snapshot's fixture, `packages/site/tests/fixture/pass/pages/`, with the two elements, filled and outlined, each with a label, a prefix and a suffix, without a value and with one. It is a page of its own, because #748's rows count the roots of `fields.astro` and #742's rows list the hosts of `values.astro`. It joins the paths of the PL-2 and PL-3 rows. A row types in the page with scripts off and in the upgraded page, moves the focus away in both, and compares them. It waits for the transitions to end and not for a fixed time: after 400ms, WebKit was still in the last frames of one.
4. **The size** of `text-field/text-field`, `text-field/multiline-text-field`, `select/select` and `complete`, in the report.

**The unit owes a feature proof.** Selectors that follow a control's text, forms and layout are what engines implement differently.

**No committed image changes,** so the pull request needs no `record-baselines` label. If an image changes, stop and report it.

## Other open work on the same files

- **#823,** the outline's gap that opens at once in WebKit, changes `notched-outline.ctr.css`. This unit doesn't, and the gap still opens through `--_notched-outline-notch-open`. Either can merge first.
- **#1294,** the form value and `:state(populated)` that a change of `type` leaves stale, is older than this unit and changes where `text-field.ts` handles `type`. This unit doesn't. The [probe](probes/type-change.browser.test.ts.txt) and its [readings](checks/type-change-2026-12-30.txt) are here because the feature proof of this unit found it. Either can merge first.
- **#1270** changes the site's addresses and its snapshot, and not `snapshot-fixture.node.test.ts` or the fixture's pages.

## Rejected

- **A state for `validity.badInput`,** written by the script. It repairs the `number` field alone, and nothing before the upgrade.
- **An inline script in the prerendered page.** It doesn't run with scripts off.
- **The placeholder written by the site's snapshot.** `repo:RD-143` property 2 serializes what the element built and names no element, and the `number` field needs the placeholder after the upgrade too.
- **`required` on the control, with `:valid`.** It announces each field as required.
- **`.notched-outline:has(~ .input:not(:placeholder-shown))`,** which leaves the outline where it is. In Firefox the gap stays as it was when the field was parsed.
- **A placeholder of one space,** which the issue's probe has and a template can carry. An empty field without a label whose content gives its width gets about 4px wider, unless `::placeholder` collapses the space. Firefox and WebKit give a control without a name the name `" "`, and Firefox exposes the placeholder of one that has a name.
- **The build keeps an empty `placeholder` of a template.** It changes a plugin that each package uses, for one attribute of two templates.
- **The select on the same rule.** Its value isn't a form control's, and only a script changes it.

## Not read

- Safari, and what a screen reader says.
- A text that the browser fills in or previews by itself.
- The candidate on the site's own snapshot. The probe serializes a root in the running page, and step 3's rows read the real one.
- The size.

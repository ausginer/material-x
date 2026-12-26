# `enterkeyhint` on the text fields — report

**Written 2026-12-26 by the architect who did the whole unit, on `material-x/enterkeyhint-1`,** for #1148, by the [plan](enterkeyhint-plan.md) and [`repo:RD-253`](../decisions/RD-253.md). The code follows the plan with no departure.

## Rows and mutations

Chromium only. The merge queue runs Firefox and WebKit too.

- **The rows** E1 and E2 are in `text-field.browser.test.ts` and E3 is in `manifest-exports.node.test.ts`. The suites of the text field, the manifest, the elements' shapes and axe pass: 1123 rows, and 2 skipped.
- **The site's component pages** pass, 224 rows, on a build with this unit.
- **The mutations,** each of which its rows fail:

| Mutation | Rows that fail |
| --- | --- |
| No transfer | E1 and E2, for both elements |
| The name left out of `observedAttributes` | E1 and E2, for both elements |
| The `@attr` line of `mx-text-field` left out | E3, for that element |
| `enterkeyhint` not left out in the site's entry | None run to its end. The site's own function `readControls` then gives the attribute a control with 8 choices, and none with the entry as it is. The row on the page's _Variants_ expects none |

## Readings

By the [probe](probes/enterkeyhint.browser.test.ts.txt), in Chromium ([output](checks/probe-chromium.txt)):

- **React 19 reaches the native field** with `enterKeyHint` in JSX, at the first render and at a change. When a render leaves the prop out again, React writes `undefined` to the property, and the attribute is then the text `undefined`. That isn't a keyword, so the field has no hint. React does so to each such property of every custom element.
- **In a multiline field with `send`,** Enter adds a line. With the page's listener of `multiline-text-field.mdx`, Enter sends and adds none, and Enter with Shift adds one.
- **In a text field with `next`,** Enter leaves the focus where it is. With the page's listener of `text-field.mdx`, the focus goes to the next field, and the text there starts with the next key.

**The types:** `enterKeyHint` in JSX takes the seven keywords on both elements, and TypeScript refuses another text.

## Size

Brotli, read twice in each tree with the same result:

| Entry                             | Before | After | Difference |
| --------------------------------- | ------ | ----- | ---------- |
| `text-field/multiline-text-field` | 5874   | 5880  | +6         |
| `text-field/text-field`           | 12279  | 12365 | +86        |
| `complete`                        | 59546  | 59410 | −136       |

The built `TextFieldCore.js` differs by the two new entries alone. The signs differ because the same few characters move what the compressor finds, so the figures don't add up. No other entry changes.

## Not checked

- **A phone,** in any browser. How the key looks, and that Chrome for Android moves to the next field only without a hint, are read from the browsers' sources.
- Firefox and WebKit, which the merge queue runs.
- The two MDX pages by eye. Storybook builds with them.

## After the feature proof

**2026-12-26, by the same architect,** on the four findings of the [feature proof](../reviews/enterkeyhint-1/feature-proof-claude.md). All four are accepted. The decision and the plan are amended first, and the elements' code doesn't change. Run in Chromium and in WebKit, one at a time ([output](checks/feature-proof-repairs.txt)).

| Finding | Answer | Now |
| --- | --- | --- |
| `reviewer-1` | `RD-253` property 2 and the plan's E2 name the engines without `enterKeyHint`, and the row is skipped where `HTMLElement` doesn't have it | `text-field.browser.test.ts`: 290 pass and 2 are skipped in Chromium, with E2 run. 288 pass and 4 are skipped in WebKit, and two of these are E2's |
| `reviewer-2` | Both examples also check the key code 229, as the site's search does. `RD-253` property 4 asks for it | A [probe](probes/enterkeyhint-pages.browser.test.ts.txt) runs the listener out of each page's file. A plain Enter acts. The Enter of an open composition and the one that Safari sends after it do nothing. Before the repair, the last one acted on both pages |
| `reviewer-3` | The multiline page has no sentence on Chrome for Android, and property 4 asks for none | Read in the page |
| `reviewer-4` | The status leaves property 5 to the pickers' units | Read in the decision |

**Not checked:** Safari itself and a real input method. The probe's events are synthetic, as the feature proof's are.

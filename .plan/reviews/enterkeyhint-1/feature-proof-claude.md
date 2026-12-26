# Feature proof: `enterkeyhint` on the text fields (#1148, #1155)

By the reviewer, on the coordinator's task, 2026-12-26.

- **Read at** `4eaf37ee9`, whose last commit that changed more than records is `fbc923bc8`. The base is `main` at `46b437bc2`.
- **Contract:** [`repo:RD-253`](../../decisions/RD-253.md) and the [plan](../../enterkeyhint-1/enterkeyhint-plan.md).
- **Verdict: the attribute works in the three engines, and the unit can't merge yet.** Two of its rows can't pass in the merge queue's WebKit (`reviewer-1`), and both pages' examples act too early in Safari for a user of an input method (`reviewer-2`). Neither needs a change of the elements' code.

| Finding | Tier |
| --- | --- |
| `reviewer-1`: E2's rows fail in WebKit's Linux build, which has no `enterKeyHint` | B, stops the merge |
| `reviewer-2`: the pages' two listeners act on the Enter that only confirms a word of an input method in Safari | B |
| `reviewer-3`: the multiline page's sentence on Chrome for Android describes a move that this field doesn't have by default | C |
| `reviewer-4`: the decision's status says that all of it is implemented, and property 5 isn't | C |

## Scope

**Covered:** the attribute in both elements, the rows and the plan's mutations, the types, the site's entry, the two new sections and the API rows in the built Storybook, and the statements on Android against the browsers' sources.

**Not covered:** a phone, Safari itself, a real input method and a screen reader. The unit draws nothing new, so it has no baselines proposal. The sizes are CI's: +6 B and +86 B, as the report says. For `complete`, CI reads +7 B on the merge with `main`, where the report has −136 B.

**The plan's scope fits `RD-253`.** It covers properties 1 to 4 and leaves property 5 to the pickers' plans, which carry it. The site's entry isn't in the decision, but the site would otherwise draw a variant for each keyword.

## The runs

**CI:** `verify` [51978952855](https://github.com/ausginer/material-x/actions/runs/51978952855), on the reviewed head. `static`, `docs`, `windows` and `measurements` pass. **`chromium` was pending** when I wrote this. `firefox` and `webkit` don't run on a pull request.

**Local, unmutated, one engine at a time:**

| What | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| the text field's four files, the elements' shapes, axe, and five files on forms, names and validation | 1338 pass, 2 skipped | 1163 pass, 177 skipped | 1161 pass, 177 skipped, **2 fail** |
| the site's component pages | 224 rows in each engine, 672 in all: 668 pass and 4 skipped |  |  |
| the manifest's file, in Node | 66 pass |  |  |

axe runs in Chromium only, which is 166 of the skipped rows.

**My own probes,** in the three engines ([`fields`](probes/fields.browser.test.ts.txt)): the attribute reaches the native field from markup, in a clone, in an element parsed before its definition, and at a change out of the document. An unknown value passes unchanged. React's `enterKeyHint` reaches it. Both pages' listeners do what the pages say with a plain Enter. The saved file reads the native field's attribute. Chromium and Firefox ran an earlier form of it that read the property too.

**Mutations repeated in the three engines** ([readings](checks/readings.txt)):

- **No transfer,** and **the name left out of `observedAttributes`:** E1 fails for both elements in each engine. E2 does too, but in WebKit it fails without a mutation.
- **`enterkeyhint` not left out in the site's entry,** which the implementer didn't run to its end: the row on the text field's _Variants_ fails in the three projects. So the row holds the entry.

**In Node:** the `@attr` entries left out of both elements. E3 fails for each. The implementer ran it for `mx-text-field` alone.

**Read from the implementer's record alone:** none.

## Findings

### `reviewer-1`: E2's rows fail in WebKit's Linux build, which has no `enterKeyHint`

**Tier B,** on the plan's E2 and its rows. The elements are right.

- **Observed:** _should give the native field the hint that a script sets on the host's enterKeyHint_ fails in WebKit for both elements: _expected undefined to be 'send'_.
- **Cause:** WebKit turns the property on for Apple's platforms only (`EnterKeyHintEnabled` in its [preferences](https://github.com/WebKit/WebKit/blob/main/Source/WTF/Scripts/Preferences/UnifiedWebPreferences.yaml)). In Playwright's Linux build a native `<input>` doesn't have it either ([probe](probes/native-property.browser.test.ts.txt)). There a script's write makes a plain property that changes no attribute.
- **Contract:** the plan gives E2 no engine condition, and `RD-253` property 2 says that every `HTMLElement` has the property. By WebKit's source that holds in Safari, and not in the gate's WebKit.
- **Why it matters:** the pull request's `verify` runs Chromium only, so it can pass. The merge queue runs WebKit and would fail on these two rows.
- **Required property:** the rows pass in the gate's three engines, and property 2 stays held in each engine that has the native property. The row or the plan states the engine condition.

### `reviewer-2`: the pages' two listeners act on the Enter that only confirms a word of an input method in Safari

**Tier B,** on `text-field.mdx` and `multiline-text-field.mdx`.

- **Observed:** both examples decline an Enter by `isComposing` alone. Safari on macOS ends the composition before that key, so the key has `isComposing` false and `keyCode` 229. With such an event, the multiline example sends the text, and the text field's example moves the focus, in the three engines ([probe](probes/safari-enter.browser.test.ts.txt)).
- **It is current:** WebKit repaired the order in April 2026 ([311717](https://bugs.webkit.org/show_bug.cgi?id=311717)) and turned the repair off everywhere in June ([317127](https://bugs.webkit.org/show_bug.cgi?id=317127)).
- **The repository knows it:** the site's search had this defect (#1095). #1101 repaired it with a check of `keyCode` 229, in `packages/site/src/search/search-results.ts`.
- **Why it matters:** a page that copies the example sends half a message when a user who writes Japanese or Chinese confirms a word.
- **Not shown:** Safari itself. The event is synthetic, with the fields that WebKit's bug reports.
- **Required property:** the examples do nothing at an Enter that belongs to an input method, in each supported browser.

### `reviewer-3`: the multiline page's sentence on Chrome for Android describes a move that this field doesn't have by default

**Tier C,** on `RD-253` property 4 and the page. For the architect.

- **Observed:** the page says _"With any hint, Chrome for Android doesn't move to another field by itself."_ That is true, but it reads as if the field moved without a hint.
- **Evidence:** without a hint, Chromium gives a multiline field no action (`getImeAction` in [`ImeUtils.java`](https://github.com/chromium/chromium/blob/94b2d1f0dfc335734c073aabcfaf44764b32f07d/content/public/android/java/src/org/chromium/content/browser/input/ImeUtils.java)), so Enter adds a line. It can move the focus only when the field also has an `inputmode` of `tel`, `url`, `email`, `numeric` or `decimal`.
- **Required property:** the decision and the page say of the multiline field only what a hint changes there.

### `reviewer-4`: the decision's status says that all of it is implemented, and property 5 isn't

**Tier C,** on `RD-253`.

- **Observed:** the status is _"**Implemented** by #1155"_. Property 5, `done` in the pickers' dialogs, is implemented by the pickers' units, as the property itself says.
- **Contract:** [documentation.md](../../../.agents/docs/documentation.md#a-decisions-status): the sentence says which part when a pull request implements only part.
- **Required property:** the status leaves property 5 to the pickers.

## The statements on Android

**The text field page's statement holds,** read in Chromium's `main` at `94b2d1f0d`:

- [`performEditorAction`](https://github.com/chromium/chromium/blob/94b2d1f0dfc335734c073aabcfaf44764b32f07d/content/public/android/java/src/org/chromium/content/browser/input/ImeAdapterImpl.java) moves the focus only when the field has no hint. With any of the seven keywords it sends Enter. An unknown value counts as no hint.
- Without a hint, the key's action is _next_ only when another field follows. So the page's _"can move"_ is right.
- Chromium reads the hint from the focused element, which is the native field in the shadow tree, so the transfer is what it needs.

**`RD-253`'s statement on Firefox holds too.** GeckoView turns the key into Tab only for its own hint, `maybenext`, which Gecko never gives to a field with an `enterkeyhint`. It gives it only to a field that is in a form, and the native field in our shadow tree isn't in one.

## The two sections in the built Storybook

I looked at both at 1280 and 390px in the light scheme. The headings, lists, code blocks and the API rows are drawn as on the rest of the page. No page logs an error, in the dark scheme too. At 390px the page scrolls sideways, because its API table is wide. The checkbox's page does so too.

## For the coordinator

`.agents/docs/accessibility.md` lists the attributes that the text fields pass on, without `enterkeyhint`. The plan reports it for a documentation unit, and it has no issue that I know of.

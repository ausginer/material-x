# Feature proof of the focus of a control inside a component of a prerendered element (#1398)

**Verdict at `296c4cbb3`: not accepted. One finding blocks, `reviewer-1`:** when the page moves the focus in the same task as the definitions, the upgrade takes it back. `main` leaves it where the page put it, and property 3 requires that. Everything else that the contract asks of this unit holds in the three engines. `verify` passes on this head (run 53218373903), with its tests in Chromium; Firefox and WebKit are from my runs.

**Contract:** #1398 r0. **Scope:** `useShadowDOM.ts`, its rows, the split button's rows, `serializePrerendered`, and the [report](../../nested-focus-1/report.md). **Readings:** [`readings.txt`](checks/readings.txt), with my probes [`order`](probes/order.browser.test.ts.txt) and [`page`](probes/page.browser.test.ts.txt).

## Findings

### `reviewer-1`, tier A, blocks: a focus that the page moves during the definitions' task is taken back

**Current behavior.** The focus is on the leading button of a prerendered `mx-split-button`. The page's script then runs in one task and calls `focus()` on an `<input>` of the page. The reading is the same in Chromium, Firefox and WebKit:

| The script's imports, in order | `main` | This head |
| --- | --- | --- |
| `button.ts`, a module that focuses the input, `split-button.ts` | The input | The leading button |
| `split-button.ts`, a module that focuses the input | The input | The leading button |

**Contract.** Property 3: _"A focus that has moved to an element outside the outer one before the outer one is defined stays there."_ The first line of the table is that case. The second moves the focus after the outer definition, so the property doesn't name it, but it is the same change from `main`.

**Why it is a problem.** A page that focuses its search field or a dialog in its entry module loses that focus to a control that the visitor had left, and the next key goes to the wrong control. `main` has this today only for a component with the control in its own tree: `mx-button` takes the focus back there too. The unit extends it to each component with another one inside.

**Evidence.** Sections 2 and 3 of the readings. In `placeOf`, a pending focus comes before the root's `activeElement`, and nothing reads whether the document has a focused element by then, neither there nor in the microtask. The row of property 3 moves the focus in a later task, when nothing is pending, so it can't show this.

**Required property.** Property 3 as it is written, also when the definitions and the page's `focus()` are in one task, with a row that reads it. Whether the second case, and `mx-button`'s on `main`, belong to this unit is the architect's call.

### `reviewer-2`, tier B, doesn't block, on the contract: the JSDoc's sentence is wider than what the code does

**Current behavior.** The JSDoc says that the control _"has it again in the new tree, when the new tree has the same elements in the same places"_. When the outer element is defined in an earlier task than the component inside, the trees are the same and nothing gets the focus. The architect's own [readings](../../nested-focus-1/checks/nested-focus.txt) have it, and so have the report's limits. The code shows it: the microtask finds the inner element undefined, with no `shadowRoot`.

**Contract.** Property 4 dictates the sentence, so the implementer followed it. The `comments` pass found it, and I confirmed it in the code.

**Why it is a problem.** An author who uses `@ydinjs/core` decides the order of their own definitions. The sentence promises the focus and doesn't name the condition that they can meet: the components inside are defined by the end of the host's task.

**Required property.** The JSDoc names every condition that its caller has to meet for the promise. The architect amends property 4, or says why the condition is left out.

### `reviewer-3`, tier C, doesn't block: the condition on `styles` isn't in its `@param`

The unit rewrites the JSDoc, and keeps _"It accepts only `CSSStyleSheet` instances"_ in `@remarks`, before the tags. `documentation.md` §5.4 puts a condition on one parameter in its `@param`.

## The questions of the task

**The cost when nothing has the focus** is what the report says:

- **Work.** A host without a declarative root reads `shadowRoot` once, as on `main`. A prerendered one reads the module variable and `activeElement` once each, and returns. It allocates nothing, and `main`'s source allocates an empty array. No microtask is queued in either. The component count changes none of this.
- **Bytes.** I measured the same numbers: 514 to 689 B minified, 338 to 419 B with gzip, 284 to 369 B with brotli. A bundle has the module once.

**No element at the control's place: I see no user of this package who meets it.** The case needs three things together: the inner component is defined in an earlier task, the visitor focuses a control there that its constructor's tree doesn't have, and the outer element is defined later.

- **When the template simply lacks the control,** `main` gives the focus to nothing either, because the inner upgrade has already lost it.
- **The two versions differ only for a control that a component draws after its constructor.** There `main` focuses the component's first control, and the head focuses nothing.
- **No component here does that.** The parts of `mx-split-button`, and `mx-scroll-field` and `mx-time-picker` in #1403, have their controls in a fixed template. An author of `@ydinjs/core` can meet it, and the JSDoc says so.

## The properties

| Property | Result |
| --- | --- |
| 1 | Holds in the three engines, two and three elements deep and in the split button, with real keys. Its rows fail on `main`'s source in each |
| 2 | Holds. The row passes on `main` and fails when the target is found before the microtask |
| 3 | Holds when the focus moves in a later task, and not in the same task: `reviewer-1` |
| 4 | The sentence is there. `reviewer-2` is on its wording |
| 5 | Not owed here. It belongs to the unit that merges second, this one or #1403 |
| No new export, and no code in a component | Holds |

## Mutations

- **Repeated in the three engines:** all eight of the report's, M1 to M8, and `main`'s source for core's rows and the split button's. Each fails the same number of rows in every engine, as many as in the implementer's record.
- **Read from the implementer's record alone:** none.

## Verification

- **Affected files,** one engine at a time: `useShadowDOM.browser.test.ts` has 15 rows that pass in each engine. `split-button`, `entered-value` and `form-state-restore`, which use the changed `serializePrerendered`, have 187 in Chromium, and 181 with 6 skipped in Firefox and in WebKit.
- **The old JSDoc's conditions** are all in the new one: use in the constructor, one use for a host, and `CSSStyleSheet` instances only.
- **Comments:** the `comments` pass read `useShadowDOM.ts`, its test file and `frame-page.ts` whole, and the changed parts of `split-button.browser.test.ts`. Its one finding is `reviewer-2`. Its growth report: _"packages/core/src/controllers/useShadowDOM.ts | useShadowDOM | 81 -> 137 words (+56) | no growth on main before it"_.
- **Baselines:** the unit changes no visual row and has no proposal.

## Not covered

- The built site, Safari and a screen reader.
- The selection in a text field after its focus returns.
- Two copies of `@ydinjs/core` on one page, which have a variable each.

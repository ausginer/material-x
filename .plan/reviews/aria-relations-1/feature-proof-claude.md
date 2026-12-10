# #688's feature proof: the native containers forward the host's element relations

The reviewer's feature proof of pull request #693. It reviews branch `material-x/aria-relations-1` at **`21d8e835b`**, from `main` `341501277`, against `repo:RD-155` property 16 and the plan's [§The description's unit](https://github.com/ausginer/material-x/blob/f27b92400/.plan/tooltip-1/tooltip-plan.md#the-descriptions-unit). Decisions are read at `f27b92400`, on `material-x/tooltip-1`, because `RD-155` isn't on `main`.

**Verdict: accepted at `21d8e835b`.** `verify` 48565233433 passed on that head.

- Each property of the plan's unit holds, in the three engines where the plan asks for every engine, and in Chromium's tree where it asks for the tree.
- Each mechanism has a row that fails without it, in Chromium, Firefox and WebKit alike.
- One finding, `reviewer-1`, tier C, doesn't block.

## Scope

- **Read:**
  - the diff: `src/core/utils/useARIAReferences.ts`, which is `src/search/utils.ts` renamed and extended, and its six call sites: `ButtonCore.ts`, `InteractiveCardCore.ts`, `FABCore.ts`, `ListInteractiveItemCore.ts`, `navigation-item.ts` and `search-bar.ts`. Also `search-view.ts`'s import, and `slider.ts`, where `useSliderReferences` is deleted;
  - `@ydinjs/core`'s `useARIA`, `useMutationObserver` and `setAttribute`, which the order and the removal depend on;
  - `repo:RD-81` property 2, `repo:RD-125` property 3 and `repo:RD-155` property 16;
  - the implementer's [report](../../aria-relations-1/aria-relations-report.md) and the new witness file `tests/core/utils/useARIAReferences.browser.test.ts`.
- **Runs, in slot e at `21d8e835b`, one engine at a time** ([`checks/runs.txt`](checks/runs.txt), [`checks/mutations.txt`](checks/mutations.txt)):
  - the affected files, unmutated, in Chromium: the new file, every file of `tests/button`, `fab`, `card`, `list`, `navigation`, `search`, `slider` and `core` in the `browser` project, and `aria-own-value`, `axe` and `slotted-content`. That is 39 files and 2093 rows, all passing. The implementer's selection was larger, at 48 files and 2284 rows;
  - mutations M1 to M4 in Chromium, Firefox and WebKit, and M5 and M6 in Chromium.
- **From CI,** `verify` 48565233433 on `21d8e835b` passed. The new file passed in each engine's job: 147 rows in `chromium` 149218371332, and 140 rows in `firefox` 149218370924 and in `webkit` 149218371052, with the 7 tree rows skipped. Each job's whole run passed, so the other affected files passed too.
- **Not read:** the visual rows locally. They are CI's.
- **Baselines:** no proposal exists, and the pull request has no `record-baselines` label. The unit changes no style, template or fixture that a visual row reads.

## The properties

**Every native container uses the helper** (`RD-81` property 2). The templates whose `.host` is a `<button>` or an `<a>` are 14 elements: the six of the button family, the two interactive cards, the two FABs, the two interactive list items, `mx-navigation-item` and `mx-search-bar`. The other templates with the part `impl` aren't native containers: `mx-dialog`'s and `mx-search-view`'s `.host` is a `<dialog>`, and `mx-slider`'s part is an `<input>`. Each of the 14 calls `useARIA` with `withoutReferences`, then `useARIAReferences` with its native element in both lists. The witness's `NATIVE_CONTAINERS` names the same 14.

**The native element holds the host's elements, in every engine.** Each element and each relation has five rows: the property set, the attribute by ids, the property set again, the property removed, and the property set before the host connects. All 140 pass in Chromium, Firefox and WebKit.

**Chromium's tree.** On `mx-button`, the `button` node takes:

- its description from `ariaDescribedByElements` and from `aria-describedby` by id;
- its name from `ariaLabelledByElements` and from `aria-labelledby` by id;
- the second description when the list is set again;
- no description, and the name from its content, when a list is removed.

`RD-125` property 3 permits this: the host's own relation goes to its own native element, and no component names another element.

**The copies it replaces are gone.** `src/search/utils.ts` and `useSliderReferences` are deleted. `mx-slider` passes its name's fallbacks as `fallback`, in the same order as before. Its focus listener is still on the input, and `useSlot` still reruns the resolution.

## Mutations

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1: each of the six call sites copies the attributes through `useARIA` and doesn't call the helper, as on `main` | 117 fail: 4 rows × 2 relations × 14 elements, and the 5 tree rows that read a list set | 112 fail, the same 4 × 2 × 14 | 112 fail, the same |
| M2: `ButtonCore` calls the helper before `useARIA` | 53 fail: the six button elements' 48, and the 5 tree rows | 48 fail | 48 fail |
| M3: the helper's `useConnected` removed | 28 fail: each element's _set before the host connects_ rows | 28 fail, the same | 28 fail, the same |
| M4: `withoutReferences` copies every attribute | survives | survives | survives |
| M5: the helper doesn't observe `aria-label` (`tests/slider`) | 3 fail, `mx-slider name` | not run | not run |
| M6: `mx-slider` doesn't resolve again on focus (`tests/slider`) | 1 fails, _reads a label that appears later when it takes focus_ | not run | not run |

- **M1 removes the property's mechanism.** It is the implementer's mutation, extended from `useButtonBehavior` to every call site. Every element's rows catch their own site.
- **M2 and M3 depend on how engines time things:** the order in which mutation observers are notified, element reflection, and custom element connection. So they run in the three engines. The rows catch each one the same way in each engine.
- **Under M1 and M2, the 28 removal rows pass.** `useARIA` removes the target's attribute when the host's goes away, and that also clears the elements. The implementer's report says this.
- **M4 survived in each engine, and I read it as equivalent.** It is the implementation's choice of not copying, which the plan names. When the host is connected, the helper's observer is always notified after `useARIA`'s. It observes the same two names, and the helper's write replaces whatever `useARIA` copied. While the host is disconnected, the copy lands on the target, but the node isn't in any tree, and the helper resolves again at the connect after `useARIA`'s own connect. No state that a consumer can read tells the two apart.
- **M5 and M6 read the slider's behaviour,** which moved into the helper and into another `useEvents` call. The existing slider rows still guard both.

The implementer's record has one Chromium mutation, the copy restored in `useButtonBehavior`, with 53 failing rows. M1 contains it.

## reviewer-1: `mx-slider`'s lint directive no longer precedes its type assertion

- **Tier:** C. Nothing outside the source observes it, and the rule is off.
- **Current behaviour.** At `src/slider/slider.ts:316`, `// oxlint-disable-next-line typescript/no-unsafe-type-assertion` precedes `return this.ariaLabel?.trim()`. The assertion `as HTMLLabelElement[]` is two lines below, at line 319. On `main`, the same directive immediately preceded the line with the assertion.
- **Evidence.** `aube exec oxlint --report-unused-disable-directives src/slider/slider.ts` reports _"Unused oxlint-disable directive"_ at 316:7. The rule is `off` in `.oxlintrc.json` ("The repository's source doesn't meet these two type-aware rules yet"), so the directive suppresses nothing today, on `main` either. Once the rule is turned on, this directive would leave line 319 reported, where the other 25 such directives in `src` would cover their own lines.
- **Required property.** A directive that disables a rule for one line precedes the line that it covers.

## Closing

- **Head:** `21d8e835b`. `verify` 48565233433 passed.
- **Findings:** `reviewer-1`, tier C, doesn't block. Nothing is pending.
- **Decision status:** `RD-155`'s status sentence for property 16 belongs to #680, as the implementer's report says, and isn't this branch's.

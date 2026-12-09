# #655 r3: the reading of WebKit's stale reduced-motion result, and the repair's options

The implementer's reading for [#655](https://github.com/ausginer/material-x/issues/655) revision 3, on `material-x/webkit-reduced-motion-1` from `origin/main` at `833250ec8`, on the coordinator's task. Governing records: [`repo:RD-148`](../decisions/RD-148.md), [`repo:RD-149`](../decisions/RD-149.md) and [`repo:RD-8`](../decisions/RD-8.md).

**Outcome.** Property 1 holds: a sequence reproduces the state in each run in WebKit, with material-x and without it, and the cause is in WebKit's style code. Property 2's check is in place as r3 states it. The repair needs a decision, because each option found is a workaround for WebKit's internals. So this unit stops after the reading, as the task says, and lists the options below without choosing one. Nothing in `packages/` changes.

## Property 1: the sequence

**What WebKit does.** These lines were read in WebKit's source, at the upstream revision `aa697ddd0312` that Playwright's WebKit patches name as their base, and the current `main`, which is the same in each point below.

- **Shadow roots with the same sheets share one style resolver.** `Style::Scope::createOrFindSharedShadowTreeResolver` (`Source/WebCore/style/StyleScope.cpp`) keeps the resolvers in a map of the document's scope. `makeResolverSharingKey` builds the key from the `StyleSheetContents` of the root's active sheets. A new root whose sheets have the same contents takes the resolver from the map, with the media results that the resolver holds.
- **A change of the setting evaluates only the resolvers of connected roots.** Playwright's `emulateMedia({ reducedMotion })` sends `Page.overrideUserPreference`, and `InspectorPageAgent::overridePrefersReducedMotion` calls `Page::accessibilitySettingsDidChange`. That calls `DocumentScope::evaluateMediaQueriesForAccessibilitySettingsChange`, whose `collectResolverScopes` reads the resolvers of `inDocumentShadowRoots()` only. It doesn't clear the map, unlike `appearanceDidChange`.
- **#401's repair reaches only the roots that are alive.** A rule inserted into a constructed sheet and deleted calls `didChangeStyleSheetContents` on the scope of each tree scope that adopts the sheet (`CSSStyleSheet::didMutateRules`, `forEachStyleScope`). `Scope::scheduleUpdate` then removes from the map the entry under that root's current set of sheets (`unshareShadowTreeResolverBeforeMutation`). The set of adopting tree scopes is weak, and nothing removes the entry when a root is destroyed.
- **So the entry keeps its resolver from before the change** when, at the change, no connected root uses it and no live root that adopts the sheet still has that set of sheets. A root connected after the change takes it and doesn't apply the media rule. That is #655's signature: the query matches, the root's sheet holds the rule, and an inserted and deleted rule repairs the root.
- **The first mutation of a sheet hides it.** `replaceSync` on a sheet that no tree scope adopts takes its contents from `StyleSheetContentsCache`. The first `insertRule` then copies them (`CSSStyleSheet::willMutateRules`), so the key changes and no root finds the old entry. Each later mutation changes the contents in place. material-x's host sheet has been mutated at each change of the setting since the first.

**Why the sweep hits it only sometimes.** In `reduced-motion.browser.test.ts`, each row removes its elements, and the garbage collector destroys them at a time that the rows don't control. When every earlier element with an element's set of sheets has been destroyed before a change, and the last of them was drawn under the other setting, the next element with that set is stale. That depends on the rows before, which is why each failing row passed alone. The same model explains #401: with no repair, a live, disconnected root's entry stays too.

**The probe,** [`probes/shared-resolver-probe.browser.test.ts.txt`](probes/shared-resolver-probe.browser.test.ts.txt). Each of 20 iterations per case draws an element without the preference, removes it, and then keeps it alive, collects it, or changes its set of sheets. It then turns the preference on, connects a new element and reads its custom property. The previous iteration's elements are alive at the change back, so each iteration starts with no entry from before. `commands.requestGC()` is Playwright's `page.requestGC()`. Readings: [`checks/shared-resolver-readings.txt`](checks/shared-resolver-readings.txt), once per engine, one engine at a time, no other suite running.

| Case | Sequence after the removal | WebKit, stale | Chromium, stale |
| --- | --- | --- | --- |
| `x-probe`, kept | the earlier element kept alive | 0 of 20 | 0 of 20 |
| `x-probe`, collected | a garbage collection | **20 of 20** | 0 of 20 |
| `x-probe`, sheet disabled | its second sheet disabled, so its set changes; enabled again after the change | **20 of 20** | 0 of 20 |
| `mx-fab`, kept | the earlier FAB kept alive | 0 of 20 | 0 of 20 |
| `mx-fab`, collected | a garbage collection | **19 of 20** | 0 of 20 |

`x-probe` is a page without material-x: an element whose shadow root adopts two constructed sheets, one with `@media (prefers-reduced-motion: reduce) { :host { --m: 0; } }`, and #401's repair on that sheet. The FAB's one iteration that wasn't stale is the one where an earlier FAB survived the collection (_"1 elements alive"_). So the sequence with a collection needs only the collection, and the sequence with a disabled sheet needs neither material-x nor a collection.

**Iterations that found nothing,** on the way to the sequence, all in WebKit: 40 iterations of one FAB collected only by allocation, with no wait after its wrapper died, and 40 of one FAB kept, found no stale reading. 40 iterations of a page without material-x, with a fresh sheet in each iteration and the earlier element collected by `requestGC`, found none either, because of the first mutation's copy. With allocation and a wait after the wrapper died, 6 of 10 FAB iterations were stale. Those probes aren't kept. The table's probe replaces them.

**The page for the owner's report to WebKit,** [`webkit-bug-page.html`](webkit-bug-page.html), has no material-x and uses the sequence with a disabled sheet, so it needs no collection. Its steps use the system's setting. [`probes/page-check.mjs.txt`](probes/page-check.mjs.txt) loads it in Playwright's engines with the setting emulated. In 10 loads, WebKit's new element reads `--m` as `""` each time, and the control, a fresh sheet with the same rule, reads `"0"`. Chromium reads `"0"` both times in each of its 10 loads ([`checks/page-readings.txt`](checks/page-readings.txt)).

## Property 2: the check

At `833250ec8`, `packages/material-x/tests/reduced-motion.browser.test.ts` matches r3's property 2:

- `skipOnStaleMediaResult` returns at once outside WebKit. In WebKit, before each reading under `reduce`, it reads `--_motion` on each material-x host of the element's trees (`hostsOf`: the element, its descendants and those of each shadow tree among them). At the first host that doesn't read `0`, it tests the three conditions in r3's order: the query matches, the host's root adopts the sheet with the `@media (prefers-reduced-motion: reduce)` rule, and the host reads `0` once a rule has been inserted into that sheet and deleted. When all three hold, `context.skip` skips the row at run time, with a note that names `#655` and the host. Otherwise the row goes on to its own expectations. No row is skipped before it runs.
- Every row that reads under `reduce` calls it: the computed and public durations, the started animations, the resting values, property 3's four rows, the two `(#401)` rows among them, the ripple's reduced rows and property 9's row.
- **The `(#401)` paragraph:** the two rows titled `(#401)` call the check, so in WebKit they skip themselves on a regression of #401's repair too. No file outside it calls the check or names #655 (`grep -rn '#655\|skipOnStale' packages/material-x/tests packages/material-x/src`). The select's two `(#401)` rows in `tests/select/select-motion.browser.test.ts` call no check.
- **The header** says that in WebKit a row can skip itself for #655, and why.

The reading adds a fact: the third condition is the same operation as #401's repair. That fits the amendment's ruling, and nothing in the check changes.

## The repair: options, not chosen

`RD-148` property 1 can't hold in WebKit for any sequence while new roots can take a shared resolver from before the change. Each way found to stop that works around WebKit's internals. Under the task, this needs a decision:

1. **A sheet that each change of the setting replaces.** `useCore` adopts, after the host sheet, a small sheet that its listener replaces at each change, built by `insertRule` so that WebKit's cache doesn't share its contents. A root connected after a change then has a set of sheets that no root had before it, so no entry matches. Read in the probe without material-x, in WebKit, with #401's repair kept: 0 of 20 stale after a collection and 0 of 20 with a disabled sheet. Costs: a second adopted sheet for every element, a new sheet and a new shared resolver for each set of sheets after each change, and some bytes in `useCore`. It runs in every engine. Not read: whether #401's insertion and deletion can then go, its size, and the sweep with it.
2. **New contents for the host sheet at each change.** Make WebKit copy the host sheet's contents at the change, for instance by giving the contents a second client so that `willMutateRules` copies them. This depends on WebKit's copy-on-write and its contents cache, which aren't specified. Not read.
3. **No product repair.** Report the fault to WebKit with the page, keep property 2's check, and leave `RD-148` property 1 unmet in WebKit until WebKit repairs it. That is a decision about the finding's required property.

**Ruled out by the probe:** a rule that script writes into the sheet at each change, in place of the media rule. WebKit's shared resolver keeps the rules from before the change too, so it is stale in 20 of 20 iterations after a collection, in WebKit only.

**For the repair unit:** r3's row that runs the sequence can call `commands.requestGC()`, which exists. It isn't added here, because it fails in WebKit until the repair. The witness, 30 of 30 runs of the file in WebKit with the check removed, wasn't run.

## Not read

- Safari on macOS and iOS, and a change of the system's setting. The page is for that.
- Whether a change of the system's setting takes the same path as the inspector's override. `Page::accessibilitySettingsDidChange` is the function both would reach, but this reading didn't follow the system's path.
- Firefox, which the task leaves to CI. The fault is WebKit's code.

## #655 r4: the repair, stopped on the site's snapshot

On the coordinator's task for #655 r4, which chose option 1, the work is committed in slot c and not pushed. `6c755ed61` contains `useCore.ts` and the sweep's row. The merge of `origin/main` at `db64448d8`, `8ec91f93f`, follows it.

- **`useCore.ts`** adopts `changeSheet` after the host sheet in every root, and its listener replaces the sheet at each change of the setting, after #401's insertion and deletion. The sheet is built by `insertRule(':host{}')`, a rule that declares nothing. Its comment names #655 and #661.
- **`reduced-motion.browser.test.ts`** no longer has the run-time check or the header's note. A new row, _"should take no time for an mx-fab connected under reduced motion after an earlier one changed its set of sheets (#655)"_, runs the sequence with a disabled sheet and calls no check.
- **Readings, before the merge, the row alone:**
  - without the repair: fails 10 of 10 in WebKit, reading `--_motion` as `''`; passes in Chromium and in Firefox;
  - with the repair: passes 10 of 10 in WebKit, and passes in Chromium and Firefox;
  - with the listener's replacement removed: fails 3 of 3 in WebKit;
  - with a sheet that has no rule: fails 3 of 3 in WebKit, because WebKit leaves an empty sheet out of a root's set (`filterEnabledNonemptyCSSStyleSheets` in `StyleScope.cpp`).
- **Other readings:**
  - One run of the whole file in WebKit with the repair: 66 passed. The 30 runs weren't completed.
  - Size: `complete` is 45,658 B Brotli at `833250ec8` and 45,648 B with the repair, −10 B. Single entries change by −6 to +73 B.
  - Lint and typecheck are clean.
- **The stop.** `nx run-many -t build` fails in `@ydinjs/site`. The site's snapshot (`packages/site/src/snapshot/page.ts`, `repo:RD-143`) serializes each adopted sheet from the text that `replaceSync` or `replace` gave it. It fails a sheet that has rules and no given text: _"mx-icon: sheet 2 has no given text, and 1 rules"_, for each element. A sheet that passes the snapshot without a given text has no rules, and WebKit leaves such a sheet out. So r4 property 3's construction and the snapshot's rule can't both hold.
- **Read, and not chosen:** the sheet built by `replaceSync` with a text that is unique to each change in the page, `` `:host{}/*${n}*/` ``. The row passes 5 of 5 in WebKit, and the whole build passes, the site included. WebKit's cache shares contents only between sheets with the same text. Within one page, each change's text is new, so no root before the change has its contents. Pages in other documents can share contents, but each document has its own map of resolvers. This departs from r4 property 3's _"built otherwise"_. The other way is to change the snapshot so that it accepts a sheet whose rules declare nothing.

## #655 r5: the repair with `replaceSync`

On the coordinator's task for #655 r5, from `9ecdefbe5` in slot c. Readings: [`checks/r5-readings.txt`](checks/r5-readings.txt).

- **`useCore.ts`** builds the change sheet with ``replaceSync(`:host{}/*${changes}*/`)``, where `changes` counts the sheets that the module has built. Its comment says why the text holds a rule and why it differs at each change.
- **Witnesses that hold:**
  - `nx run-many -t build` passes, `@ydinjs/site`'s snapshot included.
  - `reduced-motion.browser.test.ts` passes in 43 runs out of 43 in WebKit, 66 rows each, with no row skipped. The runner waited before each run until no other vitest ran. In 13 runs, another slot's vitest was running when the run ended, so 30 runs had no other suite at either end.
  - The sequence row fails in 10 runs of 10 in WebKit without the repair, reading `''`, and passes in Chromium, Firefox and WebKit with it, 10 of 10 in WebKit.
  - With the listener's replacement removed, the row fails in 3 runs of 3 in WebKit.
  - The select's two `(#401)` rows pass in WebKit.
  - Lint and typecheck are clean.
- **The reading with the same text at each change**, ``replaceSync(`:host{}`)``: the row fails in 10 runs of 10 in WebKit. WebKit's cache of parsed sheets gives each new sheet the contents of the first, so the new sheet repairs nothing.
- **Size.** `complete` is 45,733 B Brotli. Without the repair it is 45,658 B, the reading at `833250ec8`, so the merge of `db64448d8` adds nothing, and the repair adds 75 B, over r5's 60 B. Two other spellings of the text measure 45,747 B (the comment first) and 45,735 B (a declaration of the count). r4's `insertRule` sheet measured 45,648 B, so the cost is in the counted text given through `replaceSync`, and not in the extra sheet.
- **The owner's approval.** The repair stopped on the 60 B limit, and on 2026-12-09 the owner accepted the repair's +75 B Brotli on `complete` over `833250ec8`, 45,658 B to 45,733 B, relayed by the coordinator. The branch was then pushed, and PR #660 fixes #655.

## #655 r7: the row that connects an element again

On the coordinator's task for #655 r7, from `3a4aceb06` in slot c. Readings: [`checks/r7-readings.txt`](checks/r7-readings.txt).

- **`reduced-motion.browser.test.ts`** has a new row, _"should take no time for an mx-fab removed without reduced motion and connected again under it (#401)"_. It draws an `mx-fab` without the setting, removes it and keeps it, turns the setting on, connects the same element again, and reads `--_motion` on its host. It calls no check. It starts from the feature proof's reconnect probe.
- **`useCore.ts`**'s comment on #401's insertion and deletion now says that they reach a root that is alive and disconnected at the change, which still adopts the change sheet from before it when it is connected again, and names WebKit and Firefox as the engines that keep the stale result. No other source changed, so the size is unchanged: the edit is a comment.
- **Readings, the row alone, 3 runs in each engine:**
  - as committed: passes in WebKit, Firefox and Chromium;
  - with the listener's `insertRule` and `deleteRule` removed and its replacement of the change sheet kept: fails in WebKit and in Firefox, 3 of 3 each, reading `--_motion` as `''`, and passes in Chromium, 3 of 3.
- **Other readings:** the reduced-motion file and the select's motion file pass in Chromium, 71 rows. Lint and typecheck are clean. CI runs the whole files in Firefox and WebKit.

# #962, the place of an error about a base's static (#942 r6): fourth recheck

**Files read at `577e84dd3`,** the head of `repo/base-static-place-1` and of #962, in slot n. The repair is `9409e371e..577e84dd3`. Written by the reviewer on 2026-12-22, on the coordinator's task, after the [third recheck](feature-proof-recheck-3-claude.md) at `e7b27a307` and the discussion at its end.

**Governing records:** #942 r6, and the [plan](../../base-static-place-1/base-static-place-plan.md) as amended at `37aedb540` and `ee5248676`.

**Verdict: accepted at `577e84dd3`, once `verify` passes on it.** `reviewer-10` is repaired, and the rule holds as a whole. There is one new finding, `reviewer-11`, tier C, on one sentence of the document. It doesn't hold the unit. `verify` run 51085812945 was still running when I wrote this: `static` and `docs` had passed, and `measurements` and the three browser jobs were pending.

| Finding | State or tier | About the plan or the contract |
| --- | --- | --- |
| `reviewer-10`: a build takes the module itself for another file, by its id | repaired |  |
| `reviewer-11`: _Diagnostics_ says wrongly when rolldown adds the module's text | new, C, doesn't hold the unit | neither, only the document |

No other finding is open.

## `reviewer-10` and the witnesses of property 5

- **`reviewer-10`.** The 12 forms of an id of my [probe](probes/recheck-3-ids.ts.txt) have the line and the frame, for the error and the warning, in rolldown and in Vite's build.
- **The module's id.** A row has `\0virtual:consumer.ts`, with the offset, line, column and frame.
- **The forms with no position.** Rows have a `load`'s map with no text, `null` for the module's text among two sources, and the place in another source. Each reads the whole message, the file, and that there is no position. Each also has the build with only the warning, which succeeds.
- **A plugin that gives no map.** The row is unchanged and passes.
- **The four checks that the discussion agreed on are done:** the document says that another file isn't named, the rows and the mutations are there, and the dev server's code didn't change.

## The rule as a whole

- **A position is right, or there is none.** I built 3000 modules after one to three plugins with right maps, by [random](probes/recheck-4-right-maps.ts.txt): one or two sources, six ways to name the module, with and without texts. Of these, 1587 have the offset, line and column as written and a frame that marks the code, and 1413 have no position. None is wrong.
- **The exceptions are the ones that property 5 states:** `map: null` after a change, and a `transform`'s map whose only source is another file. My earlier probe of the second gives what property 5 says.
- **No map takes a message or changes whether a build succeeds.** 6000 more random maps, valid and wrong, lose no report against the plugin of `6a73c437c`. The 2381 builds that succeed with only the warning give the same code and the same source map.
- **The other diagnostics are as before:** the 113 failing cases of the diagnostics suite, 18 of the 19 error codes, are at their place with a right frame in rolldown, Vite's build and the dev server. `trait-source-language` isn't read.

## The effect that the author names

**The document and the plan say it truly.** I read each way to name the module, in both hooks, with one source and with two in both orders, and with three states of the texts: 108 cases.

- **After a `transform`'s map of several sources,** a relative name, a `file:` URL and a name under a `sourceRoot` give no position. The id gives it, with a query too.
- **After a `transform`'s map of one source,** each name gives the position.
- **After a `load`,** a relative name and one under a `sourceRoot` give it, and a `file:` URL doesn't.

No row reads the relative name. A mutation that accepts it passes all 370 rows, and it would only add right positions, so I don't count that as a finding.

## New finding

### When rolldown adds the module's text: `reviewer-11`, tier C

- **Current text.** [_Diagnostics_](../../../.agents/docs/trait-flattener-plugin.md#diagnostics), on a map with no text for the module: _"Rolldown adds the module's text only to a `transform`'s map of one source."_
- **Current behavior.** It also adds it to a `transform`'s map of several sources, under the first source that the map uses. When that is the module, the diagnostic has its full position, with no text in the plugin's map. The plan's second amendment says this correctly.
- **Consequence.** A reader expects no position in a case that has one. The rule in the sentence before it is right, and nothing in the code depends on this one.
- **Evidence.** The cases _transform, module first, id, texts none_ and _texts module null_ in section 3 of the [readings](checks/recheck-4-readings.txt).
- **Required property.** The document says of rolldown's texts only what the readings show.

## What is left of the earlier repairs

**I found no code that the rule no longer needs.**

- **Gone:** the function that read names, the type of the host's map, the message with another source's place, and the imports for them.
- **Still needed:** each part of `hostDiagnostic` has a witness of property 5 or a type that asks for it. The query is for a module that Vite imports with one. The checks of the line and the column stop a `TypeError` and a wrong frame after a text without the place. `text == null` changes no result, but the typecheck fails without it (section 2 of the readings).
- **The size** is as the report says: 170 lines added and 178 removed against `6a73c437c`.
- **The tests** have no helper that only a removed row used.

## What else holds

- **370 and 280 rows pass,** and typecheck, lint and format of `@ydinjs/vite-traits-plugin` pass.
- **Core and material-x are unchanged:** no built file differs between the plugin of `6a73c437c` and of this head.

## Scope

- **Read:** the diff of the repair, the plugin's whole diff in `plugin.ts` against `6a73c437c`, #942 r6, the plan's fourth amendment, _Diagnostics_, the report, its readings and the pull request's description.
- **Not run:** the author's mutations, and anything on Windows or macOS.
- **No browser ran,** and nothing in the unit draws, so there is no baselines proposal to inspect.

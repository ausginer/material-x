# #962, the place of an error about a base's static (#942 r3): second recheck

**Files read at `859666eed`,** the head of `repo/base-static-place-1` and of #962, in slot n. The repair is `64e3e8f86..859666eed`. Written by the reviewer on 2026-12-22, on the coordinator's task, after the [recheck](feature-proof-recheck-claude.md) at `475123482`.

**Governing records:** #942 r3, read with `node .scripts/finding.ts 942 r3`, and the [plan](../../base-static-place-1/base-static-place-plan.md) with its second amendment.

**Verdict: not accepted at `859666eed`, because of `reviewer-7`.** `reviewer-4`, `reviewer-5` and `reviewer-6` are repaired, and #942's properties 4 and 5 hold. But after two forms of a valid source map, a build ends with a `TypeError` of the plugin in place of its report. Where the report is only a warning, a build that succeeded before the unit now fails. `verify` was still running on this head when I wrote this: `static`, `docs`, `measurements` and the three browser jobs were pending.

| Finding | State or tier | About the plan or the contract |
| --- | --- | --- |
| `reviewer-4`: the dev server's frame shows unrelated code after a map with no text | repaired |  |
| `reviewer-5`: a build names the component's file for a place in another source | repaired where the host names the other source |  |
| `reviewer-6`: the plan's row 1 names a case that no row has | repaired |  |
| `reviewer-7`: a build fails with a `TypeError` of the plugin after two forms of a valid map | new, A, holds the unit | the code and the plan |
| `reviewer-8`: a build prints no line for a module imported with a query | new, C, doesn't hold the unit | the code |
| `reviewer-9`: the plan says more of the host's map than its reading shows | new, C, doesn't hold the unit | the plan |

## The three findings and the two properties

- **`reviewer-4` and property 4.** In each of the 17 forms of my [first probe](probes/recheck-maps.ts.txt), and in the 16 cases of two sources in the [new one](probes/recheck-2-sources.ts.txt), the dev server's frame marks the static. That includes no map, `map: null` and maps with no text. The line numbers are those of the changed text, as r3 allows.
- **`reviewer-5`.** In a build, the message ends with the other source's file, line and column, and the error has no position. This holds with the text of either source, of both and of none, in either order. The form where rolldown itself renames the source is in `reviewer-7` and `reviewer-9`.
- **`reviewer-6`.** The suite of `@ydinjs/macros` has the macro alone, in the builds and on the dev server.
- **Property 5.** The three statements of [_Diagnostics_](../../../.agents/docs/trait-flattener-plugin.md#diagnostics) are true in my readings: a build has the file and no position after no map, an empty one or a string, also with the text unchanged. It prints 6:17 for a static at 4:17 after `map: null`, and the dev server does so in each of these forms.
- **The rows read the repair.** With `plugin.ts` of `475123482`, 12 of the 360 rows fail. The mutations that bring back `reviewer-3`, `reviewer-4` and `reviewer-5` fail 2, 17 and 2.

## New findings

### A build fails with an error of the plugin's own: `reviewer-7`, tier A

- **Contract.** The plan's design item 5: _"When a build's map has no text for the module's own source, the error has the line and column, and no offset and no frame."_ _Diagnostics_ says the same of a map with several sources. The pull request says that a build that succeeded doesn't change.
- **Current behavior.** Vite's build, after a plugin with one of these maps:

| The map | The error about the static | The conflict warning |
| --- | --- | --- |
| Two sources. The first has its text, and the module's text is `null` | `TypeError: Cannot read properties of null (reading 'split')` | the build **fails** with that `TypeError` |
| One source, which is another file, with no text. The place is on a line that the module doesn't have | `TypeError: Cannot read properties of undefined (reading 'slice')` | the build **fails** with that `TypeError` |

- **Both maps are valid.** A source map may have `null` for a source's text, or no texts.
- **What the reader loses.** The message names the component's file and says nothing of the static, its class or the trait. A build with only the warning should succeed.
- **Where each comes from.** With the plugin of `6a73c437c` and of `4e7c1928b`, neither form has a `TypeError`, and the build with the warning succeeds. The second form came with the first repair, and **I missed it in the recheck at `475123482`**. The first form came with this repair: at `475123482` the error had the right line and column, and the warning was printed.
- **A milder result of the second form.** When the module does have a line of that number, the build prints it with a frame of unrelated code, under the component's file.
- **The reading that I gave before was too narrow.** I didn't count a map whose text is wrong as a finding, and the report's _Limits_ repeats that. After such a map, a build with only the warning also fails now, and at `6a73c437c` it succeeded.
- **How likely it is.** I know no plugin that gives such a map for a module that the flattener reads, and core and material-x aren't affected. I hold the unit because a report about the source shouldn't be able to fail a build, and because the plan states the first form's result.
- **No row reads it.** A mutation that takes `null` as no text passes all 360 rows. In the row for a map with no text, both sources have none.
- **Evidence.** [Probe](probes/recheck-2-builds.ts.txt), and section 5 of the [readings](checks/recheck-2-readings.txt), with the plugin of three commits. Sections 6 and 7 have the same in rolldown.
- **Required property.** Whatever map an earlier plugin gives, a diagnostic of the flattener reaches the user with its message, and a warning doesn't fail the build.

### No line for a module imported with a query: `reviewer-8`, tier C

- **Contract.** _Diagnostics_: in a build, a diagnostic about the module has the line and column, the offset and the frame. The message names a file only for a place in another source than the module.
- **Current behavior.** For `import './consumer.ts?x'`, Vite's build takes the module for another source. The message ends with `, at <dir>/consumer.ts?x:4:3`, and the build prints no line and no frame. At `475123482` it printed `consumer.ts:4:2` and the frame.
- **Consequence.** The place is still right, and the reader has it. Only the frame is lost, and nothing in this repository imports a source module with a query. On the dev server it is as without a query.
- **Evidence.** [Probe](probes/recheck-2-sources.ts.txt), and section 6 of the readings.
- **Required property.** A module's own code is reported as the module's, also when its id has a query, or the document names the exception.

### What the plan says of the host's map: `reviewer-9`, tier C

- **Current text.** The second amendment: _"rolldown gives a map of one source the module's id and its text, whatever the map says. So in a build only a map of several sources can put a place in another one."_
- **Current behavior.** The first sentence is true for a plugin's `transform`. For a `load`, rolldown keeps the source's name, and the plugin then names that file correctly. The second sentence doesn't follow for a `transform` either: the place is still a line of the other file, now under the module's name. After such a map with a text, a build prints `consumer.ts:108:2` for a file of 11 lines.
- **Consequence.** The plan has no case for it, and the second form of `reviewer-7` is that case. The plugin can't see from the map that the host renamed the source, and the report's _Limits_ doesn't name it.
- **Evidence.** [Probe](probes/recheck-2-one-source.ts.txt), and section 7 of the readings.
- **Required property.** The plan says what a build prints after a map whose only source is another file.

## The other diagnostics

I ran the 113 failing cases of `diagnostics.node.test.ts` through rolldown, Vite's build and the dev server again, each after a documented trait, an accessor and two macro calls. They cover 18 of the 19 error codes.

- **Each has its line and column and a frame that marks its code, in all three hosts.** In the two builds the offset agrees. On the dev server I now compare the code at the mark, because the frame's line numbers are those of the changed text.
- **`trait-source-language`** is still the one error code that I didn't read, because its case needs the suite's fixture packages.
- **The conflict warning** is at the composition as written in both hosts, except after the maps of `reviewer-7`.

## What else holds

- **360 and 280 rows pass,** and format, lint and typecheck of both packages pass.
- **Core and material-x are unchanged:** no built file differs between the plugin of `6a73c437c` and of this head.
- **The author's reading of my first probe** agrees with mine line by line.

## Scope

- **Read:** the diff of the repair, #942 r3, the plan's second amendment, _Diagnostics_, the report, the changed readings and the pull request's description.
- **Not read:** a class in a package that Vite's dev server has pre-bundled (#966), and a `.ts` component with two methods of one name (#967).
- **No browser ran,** as the task says, and nothing in the unit draws, so there is no baselines proposal to inspect.

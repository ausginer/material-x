# #962, the place of an error about a base's static (#942 r2): recheck of the repair

**Files read at `475123482`,** the head of `repo/base-static-place-1` and of #962, in slot n. The repair is `ea9cfa733..475123482`. Written by the reviewer on 2026-12-22, on the coordinator's task, after the [feature proof](feature-proof-claude.md) at `4e7c1928b`.

**Governing records:** #942 r2, read with `node .scripts/finding.ts 942 r2`, and the [plan](../../base-static-place-1/base-static-place-plan.md) as amended at `f177745f5`.

**Verdict: not accepted at `475123482`, because of `reviewer-4`.** The three findings are repaired, and the amendment narrows nothing. Each of the plugin's other diagnostics that I could raise is at its place too. But on Vite's dev server the new code shows a frame of unrelated code after a common kind of plugin, where the frame showed the right code before the repair. `verify` was still running on this head when I wrote this: `static` and `docs` had passed, and `measurements` and the three browser jobs were pending.

| Finding | State or tier | About the plan or the contract |
| --- | --- | --- |
| `reviewer-1`: the offset of unrelated code in the component's module | repaired |  |
| `reviewer-2`: a build prints no line for the component's module | repaired |  |
| `reviewer-3`: two statements that their witnesses don't establish | repaired |  |
| `reviewer-4`: the dev server's frame shows unrelated code after a plugin whose map has no text | new, B, holds the unit | the code, and the plan's rows don't read it |
| `reviewer-5`: a build names the component's file for a place in another source | new, B, doesn't hold the unit by itself | the code and the plan |
| `reviewer-6`: the plan's row 1 names a case that no row has | new, C | the plan |

## The three findings

- **`reviewer-1`.** After an accessor, after a macro, after both and after the `load` stage, the build's offset, line and column are the static's in the file as written.
- **`reviewer-2`.** `vite build` and `tsdown` print the file with the line and column, and a frame with the static's line. This is in the implementer's [readings](../../base-static-place-1/checks/repair.txt), from my probe, and the rows in `@ydinjs/macros` read the printed text of both.
- **`reviewer-3`.** I ran my two mutations again, and each now fails two rows.

## The amendment

- **It narrows nothing.** #942 r2's first witness now has the accessor, the macro and the printed line, and property 3's has the `.d.ts` with no type. Every requirement of r1 is still there.
- **Its witnesses establish what they claim,** except for `reviewer-6`. In the first witness, a build is read by its printed text, and not only by the error object.
- **The plan's account of why** is right: #942 owes the place in the component's module whatever `RD-157` property 9 covers.

## New findings

### The dev server's frame shows unrelated code: `reviewer-4`, tier B

- **Contract.** #942 r2: the dev server shows the static's line. The plan's design item 5: on the dev server, the error has _"the frame of the file as written"_. [`trait-flattener-plugin.md`](../../../.agents/docs/trait-flattener-plugin.md#diagnostics): a diagnostic has a code frame of its place as written, also after _"any other plugin that gave a map of its change"_.
- **Current behavior.** A plugin before the flattener adds two lines and gives a map that names the module as its source and has no copy of the text. On the dev server the line and column are right, 4:17, and the frame is wrong:

| Before the flattener | The frame marks                                 |
| -------------------- | ----------------------------------------------- |
| one such plugin      | line 6, `const B: Composed<…> = compose(Base);` |
| two such plugins     | nothing, the frame is empty                     |

- **How common the map is.** It is what `magic-string` gives for `generateMap({ hires: true, source: id })`, because it leaves the text out by default. Storybook's Vite builder, which this repository uses, calls it that way in two places. I didn't find such a plugin that changes a component's module here: the repository's own plugins put the text in their maps.
- **The repair causes it.** At `4e7c1928b` the frame marks the static's line in both cases, with the line number of the transformed text. The change affects every diagnostic in the component's module, not only this error.
- **Where it comes from.** The plugin gives the host no frame when the map has no text. Vite then makes one from the file, at the line and column in the flattener's text.
- **A build isn't affected.** Rolldown fills in the text.
- **Evidence.** [Probe](probes/recheck-maps.ts.txt) and [readings](checks/recheck-readings.txt), with the plugin of both commits. `reviewer-5` and the author's limit are read there too.
- **No row reads it.** Every plugin in the rows puts the text in its map. A mutation that changes what a map without text gives passes all 343 rows.
- **Required property.** On the dev server, a diagnostic's frame shows the code that the diagnostic is about, or there is no frame, also when a map has no text.

### A build names the wrong file for a place in another source: `reviewer-5`, tier B

- **Contract.** `RD-157` property 9 and #942 r2: a diagnostic is at the place in the file as written. The report says that a map with several sources is supported, and a row reads one.
- **Current behavior.** When the map says that the static comes from another source, a build prints the component's file with the other source's line. In my case it prints `consumer.ts:104:17`, and `consumer.ts` has 8 lines. The frame is of the other source. The dev server names the right file, `partial.ts:104:17`.
- **The row doesn't notice.** In it, the static is in the component's own source, and the other source has only a banner. A mutation that names the place's own source passes all 343 rows.
- **How likely it is.** I know no plugin that does this to a module that the flattener reads, so I don't hold the unit for it alone. Before the repair a build printed no line here.
- **Required property.** The file, the line and the frame of a diagnostic are of one source.

### Row 1 names a case that no row has: `reviewer-6`, tier C

- **Current text.** The plan's row 1: _"after an `@attribute` accessor, a call macro and both"_. #942 r2's first witness says _"after a call macro or a trait's `@attribute` accessor"_.
- **Current behavior.** The rows have an accessor alone, and both together. None has a macro alone. My probe reads that case, and it is right.
- **Required property.** The plan lists the cases that the rows have, or a row has the case.

## The other diagnostics

I ran every row of `diagnostics.node.test.ts` that fails a build through a real host, with a documented trait, an accessor and two macro calls written before its code ([probe](probes/recheck-diagnostics.node.test.ts.txt), [readings](checks/recheck-readings.txt)). It covers 113 cases and 18 codes, in rolldown, in Vite's build with the macros after the flattener, and on the dev server.

- **Each of the 113 has the line and column and a frame that marks it, in all three hosts,** and in the two builds the offset agrees with them. Where the suite's row states the place, it is that place.
- **110 rows pass.** The other three fail because of my harness: two need the suite's fixture packages, and one compares the message without the plugin's prefix. So `trait-source-language` is the one code of an error that I didn't read.
- **The conflict warning** is at the composition as written, in a build and on the dev server, and both print the frame.
- **The removed correction for the `load` stage** isn't missed: the suite's six rows on it pass, and so do my cases, which all go through the stage in the builds.

## The author's limit

The statement: _"After a plugin that changes the text and gives no map, a build's diagnostic has the file and no position. Vite's dev server takes such a text as unchanged, so its line is off by what that plugin changed."_ It is true in most forms, and incomplete:

- **In a build it is true** when the plugin returns no `map`, a string, or `mappings: ''`, also when another plugin gives a map before or after it.
- **It is false for `map: null`.** Rolldown takes the text as unchanged, so the build prints 6:17 for a static at 4:17, with a frame of the changed text.
- **It is wider than stated.** A plugin that returns the text unchanged and no map also removes the position. At `4e7c1928b` the error object had the right offset there, though a build didn't print it.
- **On the dev server the line is off, as it says.** The frame is of the file at that line, so it shows unrelated code. At `4e7c1928b` it showed the static's line.

## What else holds

- **343 and 268 rows pass,** and format, lint and typecheck pass.
- **No build that succeeds changes:** core and material-x, 93 and 655 files, have no difference between the plugin of `6a73c437c` and this one.
- **Maps that work in both hosts:** with no source name, with a base name, with a `sourceRoot`, and with the text. A map that isn't `hires` gives the line and column 0, which is all that it has.
- **The document** agrees with the behavior, except for the sentence that `reviewer-4` cites and what the limit leaves out.

## Outside the unit

- **A map whose text doesn't match its places** makes the report fail with a `TypeError` in place of the diagnostic. Such a map is wrong, so I don't report it as a finding.
- **A possible finding for the architect.** Two traits that supply one method, in a `.ts` component, fail a rolldown build with _"Identifier `run` has already been declared"_. The document says that this is a warning and that the last trait's method wins. It is the same with the plugin of `6a73c437c`, so the unit didn't cause it. I found no issue about it.

## Mutations

Run by me in `vite-traits-plugin`'s suite, each alone ([readings](checks/recheck-readings.txt)):

- **Caught:** the two of `reviewer-3`; an error of the `@attribute` lowering without its place; the warning with the offset only.
- **Not caught:** on the dev server, no frame property when the map has no text, which doesn't change what Vite shows; in a build, another frame when the map has no text; the place's own source as the file.

Read from the implementer's [record](../../base-static-place-1/checks/repair.txt) and not repeated: its other mutations, 17 of the 19. No mutation needs a browser, so none ran in the three engines.

## Scope

- **Read:** the whole repair, #942 r2 with both amendments, the plan's amendment, the report and the document.
- **Not covered:** Vite's bundled dev mode, watch mode, and a component whose module only a plugin loads. The unit changes no element, so it has no baselines proposal.

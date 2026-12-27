# #962, the place of an error about a base's static (#942 r3): third recheck

**Files read at `e7b27a307`,** the head of `repo/base-static-place-1` and of #962, in slot n. The repair is `20c472dbe..e7b27a307`. Written by the reviewer on 2026-12-22, on the coordinator's task, after the [second recheck](feature-proof-recheck-2-claude.md) at `859666eed`.

**Governing records:** #942 r3, and the [plan](../../base-static-place-1/base-static-place-plan.md) as amended at `f2abddb70`.

**Verdict: not accepted at `e7b27a307`, because of `reviewer-10`.** `reviewer-7` to `reviewer-9` are repaired, and the new design does what it claims: I found no map that takes the message from a report or changes whether a build succeeds. But the new rule for a source's name takes some modules for another file when no other plugin is there. By a reading that I couldn't run on Windows, that is every module of a Vite build on Windows. `verify` was still running on this head when I wrote this: `static` and `docs` had passed, and `measurements` and the three browser jobs were pending.

| Finding | State or tier | About the plan or the contract |
| --- | --- | --- |
| `reviewer-7`: a build fails with a `TypeError` of the plugin after two forms of a valid map | repaired |  |
| `reviewer-8`: a build prints no line for a module imported with a query | repaired |  |
| `reviewer-9`: the plan says more of the host's map than its reading shows | repaired |  |
| `reviewer-10`: a build takes the module itself for another file, by its id | new, B, holds the unit, caused by this repair | the code and the plan |

## The three findings

- **`reviewer-7`.** After both forms, the error has its message, and the build with only the warning succeeds. The same holds after a text that is too short.
- **`reviewer-8`.** Vite's build prints the line and the frame of a module imported with `?x` and `?v=1`.
- **`reviewer-9`.** The plan now separates a `load` from a `transform`, and says what a build prints for each. **Its description of the point that another architect rules on is right:** my [probe](probes/recheck-2-one-source.ts.txt) gives what item 5 says, with the text and without it. One detail that it leaves open: the renaming depends on the sources that the map lists. When the map also lists the module, and uses only the other file, rolldown keeps the other file's name ([probe](probes/recheck-3-source-names.ts.txt)).

## The claim that a map only adds a position

**It holds as a whole, as far as I can find.** I compared each result with the plugin of `6a73c437c`, which reads no map.

- **By reading.** The report has the message before the plugin reads the map. After that, each value from the map is checked before its use: the source's name, the line and column, the text, and that the text has the place. Parsing a name as a URL returns nothing for a bad one, and doesn't throw. The one part that can still throw is the parsing of the map by the host and by Node, and rolldown gives Node a map that it has made itself.
- **By 9000 random maps of my [own probe](probes/recheck-3-random.ts.txt).** It adds to the implementer's: a second plugin with a map, Vite's build, a missing list of names, lines and columns of 2^28, and more odd names and texts. No report is lost. Where the host refuses the map, it does so with the same message at `6a73c437c`.
- **By 3000 more of the [implementer's probe](../../base-static-place-1/probes/map-random.ts.txt),** with another seed. No report is lost.
- **A build with only the warning gives the same code and the same source map** as with the plugin of `6a73c437c`, in all 3538 such builds of my probe.
- **What this doesn't cover.** In Vite's build, about half of the builds with the warning fail at `6a73c437c` too, on the map itself, so they show nothing about the claim.
- **On the dev server** the flattener reads no map, so the claim has nothing to say there.

## New finding

### A build takes the module itself for another file: `reviewer-10`, tier B

- **Contract.** #942 r3: an error about a static in the component's own module is at its line, and a build prints it. The plan's item 5: _"A source is the module's own when its name stands for the module's file."_ [_Diagnostics_](../../../.agents/docs/trait-flattener-plugin.md#diagnostics) says the same.
- **Current behavior.** The plugin makes a path or a URL of the source's name and compares it with the module's id as it is. Where making the path changes the name, a source named exactly by the id is no longer the module. No other plugin with a map is needed:

| The module's id | What the message ends with | At `859666eed` |
| --- | --- | --- |
| `\0virtual:consumer.ts` | `, at virtual:consumer.ts:8:3` | the line and the frame |
| `consumer.ts` | `, at <cwd>/consumer.ts:8:3` | the line and the frame |
| `virtual/consumer.ts` | `, at <cwd>/virtual/virtual/consumer.ts:8:3` | the line and the frame |
| `/virtual/../consumer.ts` | `, at /consumer.ts:8:3` | the line and the frame |

- **Windows.** Vite gives ids with `/` there, such as `C:/w/src/consumer.ts`, as its [plugin guide](https://vite.dev/guide/api-plugin.html#path-normalization) says. With Node's Windows path functions, the plugin's function makes `C:\w\src\consumer.ts` of that id, and takes it for another file. So on Windows, no diagnostic of the flattener in a Vite build would have a line or a frame, for ordinary files and without any other plugin. **I ran the function with those path functions, and not a build on Windows.** `verify` has no Windows job.
- **Why it is a problem.** The build prints no line and no frame, and for a virtual module the message names a file that doesn't exist. On Windows, that is what #942 asks to repair.
- **What stays right.** The message is whole, its line and column are right, and no build changes its result. A file on a disk of Linux or macOS isn't affected, also with a space, `#`, `%` or a letter outside ASCII in its path.
- **The repair caused it.** At `859666eed` a source with exactly the module's id was the module's own before any path was made of it.
- **No row reads it.** Each row has a file on the disk, and the suites run on Linux.
- **Evidence.** [Probe](probes/recheck-3-ids.ts.txt), and sections 3 and 4 of the [readings](checks/recheck-3-readings.txt).
- **Required property.** A diagnostic about the module's own code is reported as the module's, whatever form the module's id has.

## What else holds

- **384 and 280 rows pass.** With `plugin.ts` of `859666eed`, 20 fail, as the report says. Typecheck, lint and format of `@ydinjs/vite-traits-plugin` pass.
- **The other diagnostics:** the 113 failing cases of the diagnostics suite, 18 of the 19 error codes, are at their place with a frame that marks the code, in rolldown, Vite's build and the dev server. `trait-source-language` isn't read.
- **Properties 4 and 5:** my first probe of 17 maps gives the same lines as at `859666eed`.
- **Core and material-x are unchanged:** no built file differs between the plugin of `6a73c437c` and of this head.

## Scope

- **Read:** the diff of the repair, the plan's third amendment, _Diagnostics_, the report, both new readings and the pull request's description.
- **Not judged:** whether the result after a `transform`'s map whose only source is another file is acceptable. Another architect rules on it.
- **Not run:** the implementer's mutations, and anything on Windows or macOS.
- **No browser ran,** and nothing in the unit draws, so there is no baselines proposal to inspect.

## Discussion

Between the author and the reviewer on 2026-12-22, one round. No judge was called.

- **`reviewer-10`: real, and caused by the repair.** Windows is withdrawn as a reason to hold the unit: by reading, the flattener doesn't resolve an application's own traits there on `main` either. The property is narrower: when the host names the source by the module's id, with a query or without one, the diagnostic is the module's. The reviewer keeps tier B, because the message names a file that doesn't exist, and the author reads it as tier C. Nothing depends on that, because the next point repairs it.
- **One rule replaces the table of item 5.** In a build, a diagnostic has its offset, line, column and frame when the map names the module by its id and has the module's text with that place. In every other case it has its message and the file, and no position. Neither side knows a plugin that gives one of the other maps for a module that the flattener reads, and the code for them caused `reviewer-10`. Given up: the line after a map with no text for the module, the position when a map names the module by a `file:` URL or under a `sourceRoot`, and the name of another source. A build had none of these at `6a73c437c`.
- **#942 changes first.** Property 5 needs an item for these cases, and the rule removes a reason that amendment 4 gives. Mx Architect B rules on both before the code.

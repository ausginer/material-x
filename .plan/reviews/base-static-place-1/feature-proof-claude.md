# #962, the place of an error about a base's static (#942 r1): feature proof

**Files read at `4e7c1928b`,** the head of `repo/base-static-place-1` and of #962, in slot n. The unit's diff is `6a73c437c..4e7c1928b`. Written by the reviewer on 2026-12-22, on the coordinator's task.

**Governing records:** #942 r1, read with `node .scripts/finding.ts 942 r1`, [`repo:RD-157`](../../decisions/RD-157.md) property 9, and the [plan](../../base-static-place-1/base-static-place-plan.md). The [report](../../base-static-place-1/base-static-place-report.md) is the implementer's record. One architect session wrote the plan and the code, so this review also judges the plan and the contract.

**Verdict: not accepted at `4e7c1928b`, because of `reviewer-1` and `reviewer-2`.** Both are about a static in the component's own module, in a build. The code does what the plan says, and every witness that #942 names passes. In those two cases the plan's design doesn't give what #942 requires, so the architect rules first: the property is repaired, or #942 is narrowed. An error about a static in any other file is right in every case that I read, except for a package that Vite's dev server pre-bundles, which #942 lists as not read. `verify` was still running on this head when I wrote this: `static`, `docs` and `measurements` had passed, and the three browser jobs were pending.

| Finding | Tier | About the plan or the contract | Whose |
| --- | --- | --- | --- |
| `reviewer-1`: after an `@attribute` accessor or a call macro in the component's module, a build's error now has the offset of unrelated code | B | yes, and the code | the architect |
| `reviewer-2`: a build prints no line for a static in the component's module, and #942's witness doesn't notice | B | yes | the architect |
| `reviewer-3`: two statements have witnesses that don't establish them | C | yes | the architect |

## Findings

### The offset of unrelated code in the component's module: `reviewer-1`, tier B

- **Contract.** #942's required property: a diagnostic is at the place in the file as written, and _"the place of this error is the static's declaration"_. Its first witness: when the base is in the component's module, _"the error has the static's position there"_.
- **Current behavior.** The error has the offset in the text that the flattener transforms, with the id of the component's file. The text is longer or shorter than the file when the lowering of `@attribute` or the expansion of a macro has changed it. In my two cases, in a rolldown build and in Vite's build:

| Before the static | The static is at | The error's offset is, in the file as written, at |
| --- | --- | --- |
| an `@attribute` accessor | 10:3 | 23:5, in a comment |
| a call macro | 6:3 | 5:17, in the method above |

- **The unit adds this to this error.** At `6a73c437c` the same error has no offset. Now it has a wrong one.
- **The report names the limit, and its account is incomplete.** It says that every error in the component's module does this, which is right: the trait's member in its probe does. It also says that the unit doesn't change it. The unit gives a wrong offset to an error that had none.
- **Who sees it.** The command lines of Vite and tsdown don't print the offset, so only a tool that reads `pos` from the error object is misled. The dev server maps the line and column back, and they are right. Its code frame has the numbers of the transformed text: line 18 for the static at line 12, in the report's own [reading](../../base-static-place-1/checks/after.txt).
- **Judged against the contract.** `RD-157` property 9's last item is about _"a module that the flattener read"_. Whether that includes the component's module, whose text the host gives, isn't clear from its words. #942 says _"also when"_, so it covers the component's module, and its first witness is about it. So the limit violates #942 r1.
- **About the plan.** Design item 3 says that the host gets the offset, and doesn't say that it is an offset in another text. Row 1 has no accessor and no macro in the component's module, so no row reads the case. #942's first witness names neither, and its second one does.
- **Required property.** In a build, the error about a static in the component's module gives no position other than the static's in the file as written, also after an accessor or a macro. If #942 doesn't owe that, #942 says so.

### A build prints no line for a static in the component's module: `reviewer-2`, tier B

- **Contract.** #942's first paragraph: _"When done, the error names the class that declares the static, and the static's file, line and column."_ The fault that it describes is an error that names no line.
- **Current behavior.** With the base in the component's module, the commands `vite build` and `tsdown` print this and no line:

```
[plugin trait-flattener] <dir>/consumer.ts
RolldownError: trait-flattener (static-kind): Base.names is declared as a tuple, which doesn't merge
```

- **Why it is a problem.** The printed text is the same as at `6a73c437c`, so for this case the author of a build sees no change. The same static in another module gets its file, line and column in the message.
- **The witness doesn't establish the statement.** It asks a build for _"the static's position"_, which an offset on the error object satisfies, and only the dev server for a line. The host doesn't turn the offset into a line.
- **Other errors do the same.** Every error that the flattener reports in the component's module prints no line in a build. The unit didn't cause that.
- **The unit's texts are correct as written.** The report and #962 say that the error _"has its position"_ and that Vite's overlay shows the line. Neither says that a build prints none.
- **Required property.** #942's first paragraph and its first witness say the same about a build. Either the build's output names the line, or #942 says that it doesn't.

### Two statements that their witnesses don't establish: `reviewer-3`, tier C

Both statements are true at this head, by my probe. A mutation of each passes all 324 rows of `vite-traits-plugin`.

- **#942 property 3: _"A refused value is at the static in the `.js`."_** Its witness has no `.d.ts`. When a `.d.ts` declares the static with no type, the value is refused too, and the place could be in either file. Mutation: the file of a refused value is the `.d.ts` when there is one.
- **The plan's design item 4: an unreadable class chain _"names the base"_.** In row 5 the base itself is what can't be read, so the base and the class where the reading stops are the same. Mutation: the message names the class where the reading stops.
- **Required property.** A row fails when either statement stops being true, or the statement is limited to what its row reads.

## What holds

- **#942's witnesses,** in a rolldown build and on the dev server, and in `@ydinjs/macros`'s suite also with Vite's build and tsdown, in both orders of the plugins.
- **Property 1.** The message names the class that declares the static, by its name in its module. It also does so when `Root` is in the component's module and `Base`, in another module, extends it. The error then has the position in the component's module.
- **Property 2.** [`trait-flattener-plugin.md`](../../../.agents/docs/trait-flattener-plugin.md#diagnostics) says it, and its row for `static-kind` says where each form is reported. The text agrees with the behavior.
- **Property 3.** Also for a class expression in a bundle, a `.d.mts`, a superclass in built JavaScript of its own, a `.d.ts` that imports `attribute`, and, in a build, a package imported by its name whose `types` condition names another folder.
- **The place as written,** also with CRLF line ends, a byte order mark, characters outside the Basic Multilingual Plane on the static's line, a doc comment before the static, and a macro in the static's own value.
- **The two errors at the composition** are unchanged.
- **The choice of the `.d.ts` for a refused type** is sound. The message is about the declaration, and only that file always has it.
- **No build that succeeded changes.** I built core and material-x with the plugin of `6a73c437c` and with the unit's: 93 and 655 files, no difference. In my probe's 25 cases, the same ones fail and succeed with both plugins.
- **The numbers of the report:** 324 and 256 rows pass, and format, lint and typecheck of the changed files pass.

## A reading outside the contract

#942 and the report list a package imported by its name as not read. In a build it is right. On the dev server, when Vite has pre-bundled the package:

- a refused value is named at `node_modules/.vite/deps/pkg.js:3:2`, the pre-bundled copy, and not at the package's file;
- a type that only the `.d.ts` refuses isn't refused at all, because the pre-bundled copy has no `.d.ts`. The build refuses it. This is the same at `6a73c437c`;
- when the server hasn't written the pre-bundled copy yet, the transform fails with `ENOENT` for that copy. My probe started no server that listens, so a real page may not meet it. This is also the same at `6a73c437c`.

It isn't a finding against the unit. The architect decides whether it is worth an issue.

## Mutations

Run by me in `vite-traits-plugin`'s suite, each alone ([readings](checks/readings.txt)):

- **Caught:** the offset without the file; the file without the offset; the offset of the static's name; the name that the importing module gives the class; `static-kind-mismatch` without its offset.
- **Not caught:** the two of `reviewer-3`. A third also passes: a refused value is read when the `.d.ts` doesn't declare the static. The unit rewrote that condition and kept its behavior, and no statement of the contract is about it.

Read from the implementer's [record](../../base-static-place-1/checks/mutations.txt) and not repeated: the component's module in place of the declaring one, a refused type at the `.js` field or in the `.js` file, and the place without either map. No mutation needs a browser, so none ran in the three engines.

## Scope

- **Read:** the whole diff, the plan, the report, #942 r1 with its amendment, and `RD-157` property 9.
- **Run:** the two suites, [my probe](probes/places.ts.txt) with both plugins, [the command lines and the pre-bundled package](probes/command-lines.ts.txt), the mutations, and the two builds.
- **Not covered:** a base whose module a plugin loads and the disk doesn't have, and watch mode. The unit changes no element, so it has no baselines proposal.

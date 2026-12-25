# The scan for legacy patterns at the end of a unit

The plan of [`repo:RD-247`](../decisions/RD-247.md), from `main` at `8bbc48fc7`. The decision holds the properties. The [readings](checks/readings.txt) were made with the network cut off.

## Who does it

One architect session does the whole unit, as [`agent-workflow.md`](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit) allows:

- **The solution exists.** A tool is an exact dev dependency of the root, a recipe of the root `Justfile` runs it, and `handoff.md` names the recipe. `oxlint-migrate` with `@oxlint/migrate` is the nearest example: `npx` fetched that tool at each run until `repo:RD-16` made it a dependency.
- **It is in one package,** the root. No file under `packages/` changes.

The step in `handoff.md` is in the same pull request as the recipe, as the coordinator's task sets, because each is useless without the other. The owner merges it.

## What the readings say

- **The install needs no permission.** Version 1.0.5 is from 2026-12-14, so it is older than the seven days that `.npmrc` asks for. It has no install script and no dependencies. `aube add` changed one line of `package.json` and 15 of the lockfile.
- **The exit code is 0 with and without findings.** It is 1 when a path doesn't exist, and then no file is read. So a deleted file has to stay out of the list.
- **`.ts`, `.css.ts`, `.css` and `.html` files are all read,** the CSS inside a `.css.ts` module and a template too. `.mdx` isn't.
- **A test file is read when it is named.** In a scan of all of `packages/`, tests are skipped.
- **With no opt-out, each command starts a second `node` process,** which outlives the command and tries to reach the network. With `{ "telemetry": false }` in `.mwgrc` at the root, no such process starts and no internet socket opens, from the root or from a package's directory.
- **78 of the 217 guides print `npx` commands,** 234 in all, and each one reads another guide at `@latest` ([readings](checks/guide-commands.txt)). `aube exec` prints 114 of the 121 guides that they name. For the other 7 it prints a request to opt in to volatile features, with one more `npx` command.

## The work

1. The dependency, with `aube add -D -W`, and the reinstall that `implementer.md` asks for (`repo:RF-48`).
2. `.mwgrc`, with telemetry off and nothing else.
3. The recipe `legacy-scan`, in the root `Justfile` beside the lint recipes. It takes one path or more, so that a call without a path fails and doesn't scan the whole repository.
4. The step, as a short section of `handoff.md` §Verify what you changed.
5. The first scan of all of `packages/`, as property 4 asks when the version changes.

## Witnesses

| Property | Witness |
| --- | --- |
| 1 | `just lint`'s check of exact versions passes. A frozen install leaves the lockfile as it is |
| 2 | The recipe finds a planted pattern in a `.ts`, a `.css.ts`, a `.css` and a `.html` file, and in a directory. It exits with 0 |
| 2, 6 | Under [`telemetry.sh`](probes/telemetry.sh), the recipe and the step's command for a guide start no second `node` process and open no internet socket. **Mutation:** without `.mwgrc`, both do |
| 3, 7 | The step's commands run as they are written |
| 7 | Under [`guide-commands.mjs`](probes/guide-commands.mjs.txt), the step's command prints each guide that an `npx` command in a guide names, or asks to opt in |
| 5 | No workflow and no other recipe names `legacy-scan` |

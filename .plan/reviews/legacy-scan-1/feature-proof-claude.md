# PR #1100, the static scan of Chrome's Modern Web Guidance: feature proof

**Files were read at:** `76ac6661a`, the head of `repo/legacy-scan-1` and of PR #1100, in slot l. **Change reviewed:** against the merge base `8bbc48fc7`.

**Governing records:** [`repo:RD-247`](../../decisions/RD-247.md) and its [plan](../../legacy-scan-1/legacy-scan-plan.md).

**Lens:** feature proof.

**Verdict: one finding, `reviewer-1`, tier B.** It is about one sentence of the step in `handoff.md`. The rest holds: the dependency, the recipe, the telemetry and the step's commands do what the owner approved, and `verify` passes.

## Findings

### The step's ban on `npx` doesn't cover the guides that it sends the agent to (`reviewer-1`, tier B)

- **Current behavior.** The step says to read a guide with `aube exec modern-web-guidance retrieve <guide-id>`, and then: "Don't run the `npx` command that the output gives." RD-247 property 7 shows which command that is: the one line at the end of the scan's output. But the guides print such commands too. 78 of the 217 guide files have at least one, 234 in all, and each is `npx -y modern-web-guidance@latest retrieve "<another guide>"`.
- **Why it is a problem.** The guide gives the command as the way to read the next guide, and the step says nothing about it. An agent can read the sentence as wider than it is, but the sentence names one command, and the agent meets the others later, in another document. `npx` at `@latest` asks the npm registry, and runs a version that nobody pinned. The owner excluded `npx`, and property 1 says that nobody uses it or `@latest`. `.mwgrc` turns the telemetry off for that run too, as long as the later version reads it as 1.0.5 does.
- **Evidence.** [Readings](checks/readings.txt), part 2. It isn't a rare guide: `js` is one of the two guides that the first scan of `packages/` names, and its text has six such commands. `styling-web-components` has one. I didn't run an `npx` command.
- **Required property.** An agent who follows `handoff.md` alone runs no `npx` command that the package prints, in the scan's output or in a guide, and knows how to read a guide that another guide names.

## What holds

- **Nothing leaves the machine in the step's commands.** Under `strace`, the recipe and `retrieve` start no second `node` process and open no internet socket, and `retrieve` doesn't from `packages/site/src` either. **Mutation:** in a directory without `.mwgrc`, both start the sender and open 4 sockets. In the package's code, only that second process sends telemetry, and each command checks the opt-out before it starts one. The package looks for `.mwgrc` upward to the nearest `.git`, so each worktree finds its own.
- **The step runs as it is written.** From the root, two named files are read, and the exit code is 0 with findings. A missing file, no path, and a call from a package's directory each fail with a message, so none of them looks like a clean scan.
- **The dependency** is exact in `package.json` and the lockfile, has no dependencies and no install script, and `.npmrc` doesn't change.
- **The result is advice, and nothing else runs the scan.** No workflow and no other recipe names it. The step has the three outcomes and the one scan of `packages/` when the version changes. The package's skill and its `install` command aren't used.
- **The status sentence** of RD-247 names #1100.

## Scope

- **Read:** the whole diff, and in the package the opt-out, the sender and the file log, which is off by default.
- **Ran:** the step's commands and the mutation, with no network ([readings](checks/readings.txt)).
- **CI:** `verify` run `51799330070` on `76ac6661a` is a full run and passes, in the three engines.
- **Read from the author's record:** the planted patterns in each kind of file, and the scan of all of `packages/`.
- **No browser runs, mutations in the engines or baselines are owed.** The unit changes no code that a browser loads, and no visual row.
- **Not covered:** a later version of the package. The opt-out is that version's own code, and the scan at a version change doesn't check it again.

## Recheck at `aadf42c95`

**Verdict: `reviewer-1` is repaired, and there is no new finding.** The recheck read the diff from `791830f2e` to `aadf42c95`, the head of PR #1100. No `npx` command was run.

- **The ban covers every place.** The step now says never to run an `npx` command that the package prints, in its output or in a guide. That includes the last line of the scan's output, the 234 commands in the guides, and the command in a request to opt in.
- **The step says how to read a guide that another guide names:** with the same `aube exec` command. I repeated the author's probe with no network and got the same result. The guides name 121 others, and all 234 commands have the one form. The step's command prints 114 of those guides, asks to opt in for 7, and fails for none.
- **The added sentence on the opt-in is true and clear.** For `summarizer`, the package prints the request in place of the guide and exits with 1. The request tells the agent to ask the user to run an `npx` command, so without the sentence the agent would have two instructions that disagree. RD-247's reason also holds: the package itself describes these features as shipped in only one engine.
- **One case has no words of its own, and needs none.** Four guides ask for another opt-in, for origin trials: `webmcp`, `agentic-forms`, `agentic-javascript-tools` and `verify-email-ownership`. No `npx` command in a guide names them, and the scan's code doesn't either, so the step doesn't lead there. The ban on `npx` covers that request too.
- **The records agree with the step.** RD-247 property 7 states the property that the finding asked for, and quotes the text that it replaces. The plan's numbers are the probe's.

**Scope:** `oxfmt --check` on the three changed Markdown documents and `git diff --check` pass. The change is only text and records, so nothing else of the first pass was repeated. `verify` on this head, run `51804614154`, wasn't read, and its pass is still owed before the merge.

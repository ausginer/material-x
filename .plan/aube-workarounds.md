# Workarounds for aube

The register that [`repo:RD-100`](decisions/RD-100.md) property 4 keeps: every workaround in force for a defect or gap of aube, so that the owner can see their cost whole. Each entry cites the address that decided it and restates none of it. Where an entry and its address differ, the address governs. Opened 2026-12-04 by the architect, at the pinned aube 2.10.0.

## In force

- **`aube add`, `aube remove` and `aube install --fix-lockfile` drop the workspace links,** and a following `aube install` answers _"Already up to date"_.
  - **Workaround:** after any aube command that writes `package-lock.json`, `aube install --frozen-lockfile --force`, and a check that `node_modules/@ydinjs` holds the workspace packages. The rule is in `.claude/agents/implementer.md`.
  - **Address:** `repo:RF-48`, #49, in [`00-index.md`](00-index.md). Read on 2.10.0, and on 2.10.1 on 2026-11-22.
  - **Removed by:** a pinned aube whose `add` and `remove` keep the links, read as `RF-48` property 3 says.
- **A change to `peerDependencies` or `peerDependenciesMeta` reaches the lockfile only through `aube install --fix-lockfile`.** A plain `aube install` doesn't record it, and a frozen install and `aube ci` pass against a lockfile without it. `peerDependenciesMeta` has no aube command.
  - **Workaround:** the peer fields are edited by hand, recorded with `aube install --fix-lockfile` in the same commit, and reinstalled as above. The rule is in `implementer.md`.
  - **Address:** `repo:RF-48`'s amendment, in [`00-index.md`](00-index.md), with its readings under [`aube-isolated-1/checks/`](aube-isolated-1/checks/).
  - **Removed by:** a pinned aube whose plain install records a peer change, or whose frozen install fails on the drift.
- **`aube exec` reads its own options after the binary's name,** up to the first argument it doesn't own, so `aube exec eslint -c x` loses `-c`.
  - **Workaround:** `aube exec -- <binary> <args>` whenever the binary gets an argument that begins with `-`.
  - **Address:** `repo:RD-16` property 8. Read on 2.10.0.
  - **Removed by:** a pinned aube that stops reading its options after the binary. The `--` stays harmless, so removing the rule is optional.
- **The hoisted layout, not the isolated one.** aube's isolated layout resolves an undeclared import differently with and without its global virtual store.
  - **Workaround:** `node-linker=hoisted` in `.npmrc`.
  - **Address:** `repo:RD-19`, with `repo:RD-16` property 7. Read on 2.10.0.
  - **Removed by:** `RD-19` property 2's conditions, and a decision to adopt the isolated layout.
- **nx runs a `package.json` script as `npm run`.** nx 24 detects no aube, and its `cli.packageManager` allows only `yarn`, `pnpm`, `npm` and `bun`.
  - **Workaround:** npm runs the script line and installs nothing, and aube's settings hold under it.
  - **Address:** `repo:RD-16` property 1, _nx's script runner_, permanent on the owner's decision of 2026-11-17. Read with nx 24.0.6 and npm 11.20.0.
  - **Removed by:** an nx that runs scripts with aube.
- **`package-lock.json` stays the lockfile,** because nx 24 and GitHub's dependency graph read no aube lockfile.
  - **Workaround:** aube reads and writes `package-lock.json`, and `.npmrc` sets `defaultLockfile` to it.
  - **Address:** `repo:RD-16` property 2 and _Why_.
  - **Removed by:** nx and the dependency graph reading aube's lockfile. A move would then be a decision, not a removal.
- **aube doesn't read npm's `save-exact`.**
  - **Workaround:** `savePrefix=` (empty) in `.npmrc`, aube's own key.
  - **Address:** `repo:RD-16`, the note dated 2026-11-17 at `4136c0eea`.
  - **Removed by:** nothing needed. It costs nothing.
- **`concurrently`'s `npm:<script>` shorthand knows no aube.** The gap is `concurrently`'s, listed because the move to aube caused it.
  - **Workaround:** the root scripts run `concurrently "aube run <script>" …`.
  - **Address:** [`ci-speed-handoff.md`](ci-speed-1/ci-speed-handoff.md), under `RD-16`.
  - **Removed by:** nothing needed. It costs nothing.
- **`aube install --fix-lockfile --lockfile-only` does nothing on a fresh lockfile** (_"Lockfile is up to date, resolution step is skipped"_), so the lockfile can't be re-resolved without touching `node_modules`.
  - **Workaround:** `aube install --fix-lockfile`, then the reinstall of the first entry.
  - **Address:** `repo:RD-16`, the note dated 2026-11-17 at `633ef72d8`.
  - **Removed by:** a pinned aube whose `--lockfile-only` re-resolves.

## Covered by npm's scope

Defects and gaps of aube where npm acts under `RD-100` property 2. No workaround is in force for them, and they count toward the owner's view.

- **`aube pack` expands no braces in `files`,** so an entry such as `*.{d.ts,js}` packs nothing. Read on 2.10.0 in #499's [reading](https://github.com/ausginer/material-x/blob/core/pack-files-1/.plan/core-pack-files-1/checks/reading.txt) on `core/pack-files-1`. npm expands them ([reading](aube-workarounds-1/checks/npm-pack-reading.txt), 1).
- **aube implements neither trusted publishing nor staging.** `npm stage publish` stages the tarball (`repo:RD-27` property 6).

## Property 3's cases

None yet. A case is an entry under _In force_, which names its npm command.

## Not workarounds

- **The pin at aube 2.10.0.** The owner deferred the move to 2.10.1 on 2026-11-22, and `RF-48`'s reading gives no reason either way.
- **CI installs aube with `npm install -g`,** outside the checkout (`RD-16` property 9). That is how a package manager arrives on a runner.
- **npm's warning about aube's `.npmrc` keys** under nx (`RD-16` property 1). It is a warning, and `RD-16` property 11 says that a warning isn't a capital problem.

## Removed

None yet.

# Mutations: /tmp/claude-1000/-workspaces-worktrees-b/01fbaeec-f598-4f7f-9334-c253b4322317/scratchpad/review/next-id.mutations.ts

The code at 2be5cc151d8ab1c4254c43aae0041ff74c98b163, the file and the runner at no commit that holds them as they ran, in chromium.

- chromium, unmutated: 19 rows ran, 0 failed, 0 skipped

| Mutation | Group | chromium | Engines |
| --- | --- | --- | --- |
| i1 no-lock the ledger is read and appended without the lock | mechanism | as expected (1) |  |
| i2 no-ledger the ledger is not read | mechanism | as expected (3) |  |
| i3 no-fetch origin is not fetched | mechanism | as expected (2) |  |
| i4 no-refs no ref is read | mechanism | as expected (3) |  |
| i5 no-worktrees no worktree's files are read | mechanism | as expected (1) |  |
| i6 missing-throws a missing worktree stops the run | mechanism | as expected (1) |  |
| i7 rf-handed-out the frozen RF family is handed out | mechanism | as expected (1) |  |
| r1 ledger-per-worktree the ledger is in the running worktree’s own git dir | mechanism | as expected (0) |  |
| r2 dead-run-holds the lock outlives a run that dies holding it | mechanism | as expected (0) |  |
| r3 no-retry a fetch that fails once reserves nothing | doubted | as expected (0) |  |
| r4 ledger-before-lock the ledger is read before the lock is taken | mechanism | as expected (1) |  |
| r5 no-origin-refs origin's branches are not read | mechanism | as expected (1) |  |
| r6 no-index the index is not read on refs | mechanism | as expected (1) |  |

Groups: mechanism 12, engine 0, doubted 1, other 0.

Every outcome is as expected, and no mutation differs between engines.

## Each mutation

### i1 no-lock the ledger is read and appended without the lock, chromium: as expected

- expected fails: .scripts/next-id.node.test.ts > should give ten runs started at once
  - failed: .scripts/next-id.node.test.ts > next-id.sh should give ten runs started at once ten consecutive numbers

### i2 no-ledger the ledger is not read, chromium: as expected

- expected fails: .scripts/next-id.node.test.ts > should read a number that is only in the ledger; .scripts/next-id.node.test.ts > should not hand out a reserved number again; .scripts/next-id.node.test.ts > should give ten runs started at once
  - failed: .scripts/next-id.node.test.ts > next-id.sh should read a number that is only in the ledger
  - failed: .scripts/next-id.node.test.ts > next-id.sh should not hand out a reserved number again when it is never written
  - failed: .scripts/next-id.node.test.ts > next-id.sh should give ten runs started at once ten consecutive numbers

### i3 no-fetch origin is not fetched, chromium: as expected

- expected fails: .scripts/next-id.node.test.ts > should read a number that is only on origin; .scripts/next-id.node.test.ts > should reserve nothing when the fetch fails twice
  - failed: .scripts/next-id.node.test.ts > next-id.sh should read a number that is only on origin
  - failed: .scripts/next-id.node.test.ts > next-id.sh should reserve nothing when the fetch fails twice

### i4 no-refs no ref is read, chromium: as expected

- expected fails: .scripts/next-id.node.test.ts > should read a number that is only on origin; .scripts/next-id.node.test.ts > should read a number that is only on a local branch; .scripts/next-id.node.test.ts > should read a number in an index on a branch from before
  - failed: .scripts/next-id.node.test.ts > next-id.sh should read a number that is only on origin
  - failed: .scripts/next-id.node.test.ts > next-id.sh should read a number that is only on a local branch that is not pushed
  - failed: .scripts/next-id.node.test.ts > next-id.sh should read a number in an index on a branch from before the move

### i5 no-worktrees no worktree's files are read, chromium: as expected

- expected fails: .scripts/next-id.node.test.ts > only in another worktree's untracked file
  - failed: .scripts/next-id.node.test.ts > next-id.sh should read a number that is only in another worktree's untracked file

### i6 missing-throws a missing worktree stops the run, chromium: as expected

- expected fails: .scripts/next-id.node.test.ts > should skip and name a worktree
  - failed: .scripts/next-id.node.test.ts > next-id.sh should skip and name a worktree whose path is missing

### i7 rf-handed-out the frozen RF family is handed out, chromium: as expected

- expected fails: .scripts/next-id.node.test.ts > should refuse a frozen family of the repository
  - failed: .scripts/next-id.node.test.ts > next-id.sh refusals should refuse a frozen family of the repository with exit 64 and say where a finding goes

### r1 ledger-per-worktree the ledger is in the running worktree’s own git dir, chromium: as expected

- expected survives: every row runs the script in the main worktree, whose git dir is the common dir; no row runs it from a second worktree

### r2 dead-run-holds the lock outlives a run that dies holding it, chromium: as expected

- expected survives: every row ends its runs normally, which release the lock; no row ends a run while it holds the lock

### r3 no-retry a fetch that fails once reserves nothing, chromium: as expected

- expected survives: the implementer records no row for a fetch that fails once and then succeeds

### r4 ledger-before-lock the ledger is read before the lock is taken, chromium: as expected

- expected fails: .scripts/next-id.node.test.ts > should give ten runs started at once
  - failed: .scripts/next-id.node.test.ts > next-id.sh should give ten runs started at once ten consecutive numbers

### r5 no-origin-refs origin's branches are not read, chromium: as expected

- expected fails: .scripts/next-id.node.test.ts > should read a number that is only on origin
  - failed: .scripts/next-id.node.test.ts > next-id.sh should read a number that is only on origin

### r6 no-index the index is not read on refs, chromium: as expected

- expected fails: .scripts/next-id.node.test.ts > should read a number in an index on a branch from before
  - failed: .scripts/next-id.node.test.ts > next-id.sh should read a number in an index on a branch from before the move

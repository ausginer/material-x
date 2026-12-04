# Mutations: /tmp/claude-1000/-workspaces-worktrees-b/01fbaeec-f598-4f7f-9334-c253b4322317/scratchpad/review/recheck.mutations.ts

The code at d69faeebc3ab6f10c5b694fe4b179dd4c43b83d9, the file and the runner at no commit that holds them as they ran, in chromium.

- chromium, unmutated: 22 rows ran, 0 failed, 0 skipped

| Mutation | Group | chromium | Engines |
| --- | --- | --- | --- |
| r1 ledger-per-worktree the ledger is in the running worktree’s own git dir | mechanism | as expected (1) |  |
| r2 dead-run-holds the lock outlives a run that dies holding it | mechanism | as expected (1) |  |
| r3 no-retry a fetch that fails once reserves nothing | doubted | as expected (1) |  |

Groups: mechanism 2, engine 0, doubted 1, other 0.

Every outcome is as expected, and no mutation differs between engines.

## Each mutation

### r1 ledger-per-worktree the ledger is in the running worktree’s own git dir, chromium: as expected

- expected fails: .scripts/next-id.node.test.ts > should give a run in another worktree the number after
  - failed: .scripts/next-id.node.test.ts > next-id.sh should give a run in another worktree the number after one that a run in the main worktree reserved

### r2 dead-run-holds the lock outlives a run that dies holding it, chromium: as expected

- expected fails: .scripts/next-id.node.test.ts > should not keep the next run waiting after a run dies
  - failed: .scripts/next-id.node.test.ts > next-id.sh should not keep the next run waiting after a run dies while it holds the lock

### r3 no-retry a fetch that fails once reserves nothing, chromium: as expected

- expected fails: .scripts/next-id.node.test.ts > should reserve a number when the fetch fails once
  - failed: .scripts/next-id.node.test.ts > next-id.sh should reserve a number when the fetch fails once and then succeeds

# Mutations: .plan/record-ids-1/next-id.mutations.ts

The code at bc757042068b20aa39a1bd2912862fe1ff7be774, the file and the runner at no commit that holds them as they ran, in chromium.

- chromium, unmutated: 22 rows ran, 0 failed, 0 skipped

| Mutation | Group | chromium | Engines |
| --- | --- | --- | --- |
| r1 ledger-per-worktree the ledger is in the running worktree’s own git dir | mechanism | as expected (1) |  |
| r2 dead-run-holds the lock outlives a run that dies holding it | mechanism | as expected (1) |  |
| r3 no-retry a fetch that fails once reserves nothing | mechanism | as expected (1) |  |

Groups: mechanism 3, engine 0, doubted 0, other 0.

Every outcome is as expected, and no mutation differs between engines.

## Each mutation

### r1 ledger-per-worktree the ledger is in the running worktree’s own git dir, chromium: as expected

- expected fails: .scripts/next-id.node.test.ts > should give a run in another worktree
  - failed: .scripts/next-id.node.test.ts > next-id.sh should give a run in another worktree the number after one that a run in the main worktree reserved

### r2 dead-run-holds the lock outlives a run that dies holding it, chromium: as expected

- expected fails: .scripts/next-id.node.test.ts > should not keep the next run waiting
  - failed: .scripts/next-id.node.test.ts > next-id.sh should not keep the next run waiting after a run dies while it holds the lock

### r3 no-retry a fetch that fails once reserves nothing, chromium: as expected

- expected fails: .scripts/next-id.node.test.ts > should reserve a number when the fetch fails once
  - failed: .scripts/next-id.node.test.ts > next-id.sh should reserve a number when the fetch fails once and then succeeds

# Mutations: .plan/reviews/findings-on-github-1/stage-4.mutations.ts, run from a scratch path

The code at f89a0e9a61d1bf4fc2e59f9b17b9b331f27cd509, the file and the runner at no commit that holds them as they ran, in chromium.

- chromium, unmutated: 31 rows ran, 0 failed, 0 skipped

| Mutation | Group | chromium | Engines |
| --- | --- | --- | --- |
| k1 the check reads the real registers numbers as constants | mechanism | as expected (2) |  |
| k2 an entry at the frozen number fails | mechanism | as expected (2) |  |
| k3 an entry is checked against the highest number of any series | doubted | as expected (0) |  |
| k4 a paragraph that names another series passes the entry | doubted | as expected (0) |  |
| k5 a frozen entry is printed without the paragraph | mechanism | as expected (2) |  |
| k6 the paragraph is its first line only | other | as expected (1) |  |

Groups: mechanism 3, engine 0, doubted 2, other 1.

Every outcome is as expected, and no mutation differs between engines.

## Each mutation

### k1 the check reads the real registers numbers as constants, chromium: as expected

- expected fails: .scripts/entry.node.test.ts > should name an entry above the frozen number; .scripts/entry.node.test.ts > should refuse a register that claims a frozen series with no frozen paragraph
  - failed: .scripts/entry.node.test.ts > entry.sh --frozen should name an entry above the frozen number
  - failed: .scripts/entry.node.test.ts > entry.sh --frozen should refuse a register that claims a frozen series with no frozen paragraph

### k2 an entry at the frozen number fails, chromium: as expected

- expected fails: .scripts/entry.node.test.ts > should pass a register whose entries reach the frozen numbers
  - failed: .scripts/entry.node.test.ts > entry.sh --frozen should pass a register whose entries reach the frozen numbers
  - failed: .scripts/entry.node.test.ts > entry.sh --frozen should name an entry above the frozen number

### k3 an entry is checked against the highest number of any series, chromium: as expected

- expected survives: no row has an entry above its own series' last number and at or below another series' last number

### k4 a paragraph that names another series passes the entry, chromium: as expected

- expected survives: the only row for an unnamed series has no paragraph at all; none has a paragraph that names other series

### k5 a frozen entry is printed without the paragraph, chromium: as expected

- expected fails: .scripts/entry.node.test.ts > should print a frozen entry with its register’s frozen paragraph after it; .scripts/entry.node.test.ts > should print a frozen entry of the repository record with the paragraph it reads there
  - failed: .scripts/entry.node.test.ts > entry.sh --frozen should print a frozen entry with its register’s frozen paragraph after it
  - failed: .scripts/entry.node.test.ts > entry.sh --frozen should print a frozen entry of the repository record with the paragraph it reads there

### k6 the paragraph is its first line only, chromium: as expected

- expected fails: .scripts/entry.node.test.ts > should print a frozen entry with its register’s frozen paragraph after it
  - failed: .scripts/entry.node.test.ts > entry.sh --frozen should print a frozen entry with its register’s frozen paragraph after it

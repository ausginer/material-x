# The runs of the Windows job

The runs of `.github/workflows/windows-dev.yml` while the unit is developed, as the [plan](windows-plugins-plan.md#the-runs) says. The owner's budget is 10 runs that give a reading. The commit that starts a run adds its row with the question, and the next commit adds what it read.

| Run | Commit | What it asks | Address | What it read | Counts |
| --- | --- | --- | --- | --- | --- |
| 1 | `eb0d69695` | With no repair: do the installation and the recipe work, which paths do the hosts give, and do the rows of #976, #978 and #979 fail? | [51337087705](https://github.com/ausginer/material-x/actions/runs/51337087705) | The installation and the recipe work, and the job takes 2 minutes. Vite gives every path with `/`; rolldown, tsdown, Node and a stylesheet's worker give `\`. The rows of each finding fail for its reason: 130 failed and 23 skipped of 453 in `vite-traits-plugin`, 31 failed of 69 in `vite-custom-element-assets`, 108 failed of 304 in `macros`. [Readings](checks/windows-run-1.txt) | Yes |
| 2 | None | Not needed: run 1 reached the rows of every package |  |  |  |
| 3 | `a7d928606` | With every repair of #976, #977, #978, #979 and #995: which rows still fail? | [51339033234](https://github.com/ausginer/material-x/actions/runs/51339033234) | 2 of 862, both in `macros/tests/plugin.node.test.ts`: the row that asks the dev server for an optimized copy writes the address as `/@fsD:/…`, and Vite's has `/@fs/D:/…`. The test's own path, and no fault of the package. No row is skipped. The job takes 2.5 minutes. [Readings](checks/windows-run-3.txt) | Yes |
| 4 | `b2c40bc74` | With that row's address corrected, and a new row in which two modules of an external package list one trait: does every row pass? | [51340028822](https://github.com/ausginer/material-x/actions/runs/51340028822) | Yes: 491, 75, 304 rows pass in `vite-traits-plugin`, `vite-custom-element-assets` and `macros`, and none is skipped. The job takes 3 minutes. [Readings](checks/windows-run-4.txt) | Yes |

Three runs were started, and each gave a reading, so 7 of the 10 are left. The unit's last commit moves the job into `verify.yml`, and its later runs are `verify`'s.

## The first run in `verify`

The run of #1053 at its opening, [51387599343](https://github.com/ausginer/material-x/actions/runs/51387599343), at `341c622b0`, which merges `main` at `a1e07895d`. By the coordinator's count it is the fourth of the 10, so 6 are left.

- **Every row passes on Windows:** 529, 75 and 304 in `vite-traits-plugin`, `vite-custom-element-assets` and `macros`, and none is skipped. The 38 rows for a trait that comes through an external package's list ran there for the first time.
- **The job takes 2 minutes 57 seconds,** from 16:56:21 to 16:59:18 UTC. `aube ci` takes 93 seconds, because the cache had no packages for Windows, the recipe takes 32, and saving the cache takes 12. A run that finds the cache wasn't read.
- **It doesn't decide `verify`'s time.** It ended 2 seconds before `chromium` started.

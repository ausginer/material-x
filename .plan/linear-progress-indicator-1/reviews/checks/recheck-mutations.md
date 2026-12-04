# Mutations: .plan/linear-progress-indicator-1/reviews/recheck.mutations.ts

The code at 456ce5e9a63e9169ec580d1cd3cb7baf848aa645, the file and the runner at no commit that holds them as they ran, in chromium, firefox, webkit.

- chromium, unmutated: 73 rows ran, 0 failed, 0 skipped
- firefox, unmutated: 73 rows ran, 0 failed, 0 skipped
- webkit, unmutated: 71 rows ran, 0 failed, 2 skipped

| Mutation | Group | chromium | firefox | webkit | Engines |
| --- | --- | --- | --- | --- | --- |
| proof-2: the progress is not clamped | doubted | as expected (2) | as expected (2) | as expected (2) |  |
| proof-2: no clamp at 0 | mechanism | as expected (1) | as expected (1) | as expected (1) |  |
| proof-2: no clamp at 1 | mechanism | as expected (1) | as expected (1) | as expected (1) |  |
| proof-1: a flat indicator transitions its value under reduced motion | doubted | as expected (1) | as expected (1) | as expected (1) |  |
| proof-3: the wavy stop indicator does not shrink | doubted | as expected (1) | as expected (1) | as expected (1) |  |
| proof-3: the stop indicator shrinks about its centre | mechanism | as expected (1) | as expected (1) | as expected (1) |  |

Groups: mechanism 3, engine 0, doubted 3, other 0.

Every outcome is as expected, and no mutation differs between engines.

## Each mutation

### proof-2: the progress is not clamped, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a value over max; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a value under 0
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a value over max
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a value under 0

### proof-2: the progress is not clamped, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a value over max; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a value under 0
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a value over max
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a value under 0

### proof-2: the progress is not clamped, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a value over max; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a value under 0
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a value over max
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a value under 0

### proof-2: no clamp at 0, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a value under 0
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a value under 0

### proof-2: no clamp at 0, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a value under 0
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a value under 0

### proof-2: no clamp at 0, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a value under 0
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a value under 0

### proof-2: no clamp at 1, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a value over max
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a value over max

### proof-2: no clamp at 1, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a value over max
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a value over max

### proof-2: no clamp at 1, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a value over max
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a value over max

### proof-1: a flat indicator transitions its value under reduced motion, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should change a flat indicator's value at once
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should change a flat indicator's value at once

### proof-1: a flat indicator transitions its value under reduced motion, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should change a flat indicator's value at once
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should change a flat indicator's value at once

### proof-1: a flat indicator transitions its value under reduced motion, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should change a flat indicator's value at once
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should change a flat indicator's value at once

### proof-3: the wavy stop indicator does not shrink, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > should shrink the wavy stop indicator toward the end
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract drawn sizes should shrink the wavy stop indicator toward the end to the distance that the progress leaves

### proof-3: the wavy stop indicator does not shrink, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > should shrink the wavy stop indicator toward the end
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract drawn sizes should shrink the wavy stop indicator toward the end to the distance that the progress leaves

### proof-3: the wavy stop indicator does not shrink, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > should shrink the wavy stop indicator toward the end
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract drawn sizes should shrink the wavy stop indicator toward the end to the distance that the progress leaves

### proof-3: the stop indicator shrinks about its centre, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > should shrink the wavy stop indicator toward the end
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract drawn sizes should shrink the wavy stop indicator toward the end to the distance that the progress leaves

### proof-3: the stop indicator shrinks about its centre, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > should shrink the wavy stop indicator toward the end
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract drawn sizes should shrink the wavy stop indicator toward the end to the distance that the progress leaves

### proof-3: the stop indicator shrinks about its centre, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > should shrink the wavy stop indicator toward the end
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract drawn sizes should shrink the wavy stop indicator toward the end to the distance that the progress leaves

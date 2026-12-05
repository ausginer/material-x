# Mutations: .plan/linear-progress-indicator-1/reviews/feature-proof.mutations.ts

The code at 76d86d67e7764af0544b8505ca899d493802c080, the file and the runner at no commit that holds them as they ran, in chromium, firefox, webkit.

- chromium, unmutated: 78 rows ran, 0 failed, 0 skipped
- firefox, unmutated: 76 rows ran, 0 failed, 2 skipped
- webkit, unmutated: 74 rows ran, 0 failed, 4 skipped

| Mutation | Group | chromium | firefox | webkit | Engines |
| --- | --- | --- | --- | --- | --- |
| LP-T1: the progress ignores max | mechanism | as expected (2) | as expected (2) | as expected (2) |  |
| LP-T2: linear timing | engine | as expected (10) | as expected (10) | as expected (10) |  |
| LP-T2: an 1800 ms cycle | engine | as expected (10) | as expected (10) | as expected (10) |  |
| LP-T3: a 2000 ms travel | engine | as expected (4) | as expected (4) | as expected (4) |  |
| LP-T4: standard for both changes of the amplitude | engine | as expected (2) | as expected (2) | as expected (2) |  |
| LP-T5: the travel left running | engine | as expected (2) | as expected (2) | as expected (2) |  |
| LP-T6: no reduced-motion rule | engine | as expected (4) | as expected (4) | as expected (3) |  |
| LP-T7: no transition: none under reduced motion | engine | as expected (2) | as expected (2) | as expected (1) |  |
| LP-T8: no mirroring | engine | as expected (1) | as expected (1) | as expected (1) |  |
| LP-T10: the wavy shape takes the flat spring | engine | as expected (2) | as expected (2) | as expected (2) |  |
| LP-T10: ease for both shapes | engine | as expected (3) | as expected (3) | as expected (3) |  |
| a11y: the value left set when value is removed | engine | as expected (1) | as expected (1) | as expected (1) |  |
| the progress is not registered | engine | as expected (2) | as expected (2) | as expected (2) |  |
| no first update in the constructor | engine | as expected (19) | as expected (19) | as expected (18) | **differs** |
| LP-T9: the drawing is a tab stop | engine | as expected (1) | as expected (1) | as expected (1) |  |
| LP-D6: no forced-colours rule | engine | as expected (2) | as expected (2) | as expected (0) |  |
| a flat wave scales to 0 | engine | as expected (19) | as expected (19) | as expected (19) |  |
| the gap leaves out the caps' stroke | engine | as expected (1) | as expected (1) | as expected (1) |  |
| the stop indicator is drawn while indeterminate | mechanism | as expected (6) | as expected (6) | as expected (6) |  |
| the progress is not clamped | doubted | as expected (0) | as expected (0) | as expected (0) |  |
| a flat indicator transitions its value under reduced motion | doubted | as expected (0) | as expected (0) | as expected (0) |  |
| the wavy stop indicator does not shrink | doubted | as expected (0) | as expected (0) | as expected (0) |  |

Groups: mechanism 2, engine 17, doubted 3, other 0.

An outcome other than _as expected_, or a mutation that differs between engines, is the reviewer’s to judge.

## Each mutation

### LP-T1: the progress ignores max, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a max of 2; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a max of 200
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a max of 2
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a max of 200

### LP-T1: the progress ignores max, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a max of 2; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a max of 200
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a max of 2
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a max of 200

### LP-T1: the progress ignores max, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a max of 2; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the clamped progress for a max of 200
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a max of 2
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a max of 200

### LP-T2: linear timing, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 250 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 650 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should ease the indeterminate lines on emphasized accelerate

### LP-T2: linear timing, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 250 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 650 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should ease the indeterminate lines on emphasized accelerate

### LP-T2: linear timing, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 250 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 650 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should ease the indeterminate lines on emphasized accelerate

### LP-T2: an 1800 ms cycle, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 650 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 900 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 1000 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 1250 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw a 20px wave while indeterminate
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run the indeterminate cycle in 1750 ms

### LP-T2: an 1800 ms cycle, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 650 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 900 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 1000 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 1250 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw a 20px wave while indeterminate
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run the indeterminate cycle in 1750 ms

### LP-T2: an 1800 ms cycle, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 650 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 900 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 1000 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 1250 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw a 20px wave while indeterminate
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run the indeterminate cycle in 1750 ms

### LP-T3: a 2000 ms travel, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the same wave after 1000 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should have moved the wave by 10px after 250 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw a 20px wave while indeterminate
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw the same wave after 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should have moved the wave by 10px after 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw a 20px wave while indeterminate
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should travel the wave once per second

### LP-T3: a 2000 ms travel, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the same wave after 1000 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should have moved the wave by 10px after 250 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw a 20px wave while indeterminate
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw the same wave after 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should have moved the wave by 10px after 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw a 20px wave while indeterminate
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should travel the wave once per second

### LP-T3: a 2000 ms travel, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the same wave after 1000 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should have moved the wave by 10px after 250 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw a 20px wave while indeterminate
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw the same wave after 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should have moved the wave by 10px after 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw a 20px wave while indeterminate
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should travel the wave once per second

### LP-T4: standard for both changes of the amplitude, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should flatten the wave on emphasized accelerate when the progress passes 0.95
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator amplitude's change should flatten the wave on emphasized accelerate when the progress passes 0.95
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should flatten the wave over long2 on 0.05

### LP-T4: standard for both changes of the amplitude, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should flatten the wave on emphasized accelerate when the progress passes 0.95
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator amplitude's change should flatten the wave on emphasized accelerate when the progress passes 0.95
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should flatten the wave over long2 on 0.05

### LP-T4: standard for both changes of the amplitude, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should flatten the wave on emphasized accelerate when the progress passes 0.95
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator amplitude's change should flatten the wave on emphasized accelerate when the progress passes 0.95
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should flatten the wave over long2 on 0.05

### LP-T5: the travel left running, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should run no animation in a wavy indicator after a change to 0.05; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should run no animation in a wavy indicator after a change to 0.97
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator rest should run no animation in a wavy indicator after a change to 0.05
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator rest should run no animation in a wavy indicator after a change to 0.97

### LP-T5: the travel left running, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should run no animation in a wavy indicator after a change to 0.05; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should run no animation in a wavy indicator after a change to 0.97
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator rest should run no animation in a wavy indicator after a change to 0.05
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator rest should run no animation in a wavy indicator after a change to 0.97

### LP-T5: the travel left running, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should run no animation in a wavy indicator after a change to 0.05; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should run no animation in a wavy indicator after a change to 0.97
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator rest should run no animation in a wavy indicator after a change to 0.05
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator rest should run no animation in a wavy indicator after a change to 0.97

### LP-T6: no reduced-motion rule, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should change the value and the amplitude at once; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should not move the wave between 0 and 250 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should run only the lines in an indeterminate indicator connected after reduced motion; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should run no animation in a determinate indicator connected after reduced motion
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should change the value and the amplitude at once
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should not move the wave between 0 and 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should run only the lines in an indeterminate indicator connected after reduced motion was turned on after an indicator was drawn and removed, and no animation once it gets a value (#401)
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should run no animation in a determinate indicator connected after reduced motion was turned on after an indicator was drawn and removed

### LP-T6: no reduced-motion rule, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should change the value and the amplitude at once; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should not move the wave between 0 and 250 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should run only the lines in an indeterminate indicator connected after reduced motion; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should run no animation in a determinate indicator connected after reduced motion
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should change the value and the amplitude at once
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should not move the wave between 0 and 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should run only the lines in an indeterminate indicator connected after reduced motion was turned on after an indicator was drawn and removed, and no animation once it gets a value (#401)
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should run no animation in a determinate indicator connected after reduced motion was turned on after an indicator was drawn and removed

### LP-T6: no reduced-motion rule, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should change the value and the amplitude at once; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should not move the wave between 0 and 250 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should run no animation in a determinate indicator connected after reduced motion (this engine: The #401 row is an expected fail in WebKit: it fails unmutated there, so it has no verdict and a mutation can't make it fail.)
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should change the value and the amplitude at once
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should not move the wave between 0 and 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should run no animation in a determinate indicator connected after reduced motion was turned on after an indicator was drawn and removed

### LP-T7: no transition: none under reduced motion, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should change the value and the amplitude at once; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should run only the lines in an indeterminate indicator connected after reduced motion
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should change the value and the amplitude at once
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should run only the lines in an indeterminate indicator connected after reduced motion was turned on after an indicator was drawn and removed, and no animation once it gets a value (#401)

### LP-T7: no transition: none under reduced motion, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should change the value and the amplitude at once; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should run only the lines in an indeterminate indicator connected after reduced motion
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should change the value and the amplitude at once
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should run only the lines in an indeterminate indicator connected after reduced motion was turned on after an indicator was drawn and removed, and no animation once it gets a value (#401)

### LP-T7: no transition: none under reduced motion, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should change the value and the amplitude at once (this engine: The #401 row is an expected fail in WebKit: it fails unmutated there, so it has no verdict and a mutation can't make it fail.)
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should change the value and the amplitude at once

### LP-T8: no mirroring, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the line from the inline end
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator right to left should draw the line from the inline end

### LP-T8: no mirroring, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the line from the inline end
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator right to left should draw the line from the inline end

### LP-T8: no mirroring, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw the line from the inline end
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator right to left should draw the line from the inline end

### LP-T10: the wavy shape takes the flat spring, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should change a wavy indicator's value linearly over long2

### LP-T10: the wavy shape takes the flat spring, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should change a wavy indicator's value linearly over long2

### LP-T10: the wavy shape takes the flat spring, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should change a wavy indicator's value linearly over long2

### LP-T10: ease for both shapes, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should move a flat line on Compose's spring; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a flat line on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should change a wavy indicator's value linearly over long2

### LP-T10: ease for both shapes, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should move a flat line on Compose's spring; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a flat line on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should change a wavy indicator's value linearly over long2

### LP-T10: ease for both shapes, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should move a flat line on Compose's spring; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a flat line on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should change a wavy indicator's value linearly over long2

### a11y: the value left set when value is removed, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator-a11y.browser.test.ts > should have no value once the value is removed
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator-a11y.browser.test.ts > mx-linear-progress-indicator accessibility internals should have no value once the value is removed

### a11y: the value left set when value is removed, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator-a11y.browser.test.ts > should have no value once the value is removed
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator-a11y.browser.test.ts > mx-linear-progress-indicator accessibility internals should have no value once the value is removed

### a11y: the value left set when value is removed, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator-a11y.browser.test.ts > should have no value once the value is removed
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator-a11y.browser.test.ts > mx-linear-progress-indicator accessibility internals should have no value once the value is removed

### the progress is not registered, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should move a flat line on Compose's spring; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a flat line on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a wavy line linearly over 500 ms

### the progress is not registered, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should move a flat line on Compose's spring; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a flat line on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a wavy line linearly over 500 ms

### the progress is not registered, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should move a flat line on Compose's spring; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a flat line on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a wavy line linearly over 500 ms

### no first update in the constructor, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should match :state(indeterminate) while it has no value; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should match :state(indeterminate) while it has no value
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 0 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw a 20px wave while indeterminate
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should run only the lines in an indeterminate indicator connected after reduced motion was turned on after an indicator was drawn and removed, and no animation once it gets a value (#401)
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run the indeterminate cycle in 1750 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run head1 at Compose's delay and duration
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run tail1 at Compose's delay and duration
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run head2 at Compose's delay and duration
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run tail2 at Compose's delay and duration
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should ease the indeterminate lines on emphasized accelerate

### no first update in the constructor, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should match :state(indeterminate) while it has no value; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should match :state(indeterminate) while it has no value
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 0 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw a 20px wave while indeterminate
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should run only the lines in an indeterminate indicator connected after reduced motion was turned on after an indicator was drawn and removed, and no animation once it gets a value (#401)
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run the indeterminate cycle in 1750 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run head1 at Compose's delay and duration
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run tail1 at Compose's delay and duration
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run head2 at Compose's delay and duration
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run tail2 at Compose's delay and duration
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should ease the indeterminate lines on emphasized accelerate

### no first update in the constructor, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should match :state(indeterminate) while it has no value; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should match :state(indeterminate) while it has no value
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 0 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw a 20px wave while indeterminate
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run the indeterminate cycle in 1750 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run head1 at Compose's delay and duration
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run tail1 at Compose's delay and duration
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run head2 at Compose's delay and duration
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should run tail2 at Compose's delay and duration
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract motion should ease the indeterminate lines on emphasized accelerate

### LP-T9: the drawing is a tab stop, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should not be a tab stop
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator focus should not be a tab stop

### LP-T9: the drawing is a tab stop, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should not be a tab stop
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator focus should not be a tab stop

### LP-T9: the drawing is a tab stop, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should not be a tab stop
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator focus should not be a tab stop

### LP-D6: no forced-colours rule, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > should draw in CanvasText and the track in GrayText
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract forced colors should draw in CanvasText and the track in GrayText when flat
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract forced colors should draw in CanvasText and the track in GrayText when wavy

### LP-D6: no forced-colours rule, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > should draw in CanvasText and the track in GrayText
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract forced colors should draw in CanvasText and the track in GrayText when flat
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract forced colors should draw in CanvasText and the track in GrayText when wavy

### LP-D6: no forced-colours rule, webkit: as expected

- expected survives: Playwright emulates no forced colours in WebKit, and the rows are skipped there. (this engine: The forced-colours rows are skipped in WebKit.)

### a flat wave scales to 0, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw a flat line at 0.05; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw a flat line at 0.97
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a value over max
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a max of 2
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a max of 200
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw a flat line at 0.05
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw a flat line at 0.97
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator right to left should draw the line from the inline end
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a flat line on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract drawn sizes should draw the active indicator in the tokenized thickness
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract drawn sizes should leave the tokenized gap between the active indicator and the track

### a flat wave scales to 0, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw a flat line at 0.05; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw a flat line at 0.97
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a value over max
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a max of 2
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a max of 200
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw a flat line at 0.05
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw a flat line at 0.97
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator right to left should draw the line from the inline end
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a flat line on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract drawn sizes should draw the active indicator in the tokenized thickness
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract drawn sizes should leave the tokenized gap between the active indicator and the track

### a flat wave scales to 0, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw a flat line at 0.05; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw a flat line at 0.97
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a value over max
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a max of 2
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator surface should draw the clamped progress for a max of 200
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw a flat line at 0.05
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator wave should draw a flat line at 0.97
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1000 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator right to left should draw the line from the inline end
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a flat line on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator value's change should move a wavy line linearly over 500 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract drawn sizes should draw the active indicator in the tokenized thickness
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract drawn sizes should leave the tokenized gap between the active indicator and the track

### the gap leaves out the caps' stroke, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > should leave the tokenized gap between the active indicator and the track
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract drawn sizes should leave the tokenized gap between the active indicator and the track

### the gap leaves out the caps' stroke, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > should leave the tokenized gap between the active indicator and the track
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract drawn sizes should leave the tokenized gap between the active indicator and the track

### the gap leaves out the caps' stroke, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > should leave the tokenized gap between the active indicator and the track
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts > mx-linear-progress-indicator visual contract drawn sizes should leave the tokenized gap between the active indicator and the track

### the stop indicator is drawn while indeterminate, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 0 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 0 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 650 ms

### the stop indicator is drawn while indeterminate, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 0 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 0 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 650 ms

### the stop indicator is drawn while indeterminate, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 0 ms; packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 0 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 650 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 900 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator indeterminate timing should draw Compose's lines at 1250 ms
  - failed: packages/material-x/tests/progress-indicator/linear-progress-indicator.browser.test.ts > mx-linear-progress-indicator reduced motion should draw Compose's indeterminate lines at 650 ms

### the progress is not clamped, chromium: as expected

- expected survives: Doubted: the CSS clamps each drawn end, so LP-T1's clamp rows may not see the script's clamp.

### the progress is not clamped, firefox: as expected

- expected survives: Doubted: the CSS clamps each drawn end, so LP-T1's clamp rows may not see the script's clamp.

### the progress is not clamped, webkit: as expected

- expected survives: Doubted: the CSS clamps each drawn end, so LP-T1's clamp rows may not see the script's clamp.

### a flat indicator transitions its value under reduced motion, chromium: as expected

- expected survives: Doubted: LP-T6's instant-change row and LP-T7's rows draw wavy indicators only.

### a flat indicator transitions its value under reduced motion, firefox: as expected

- expected survives: Doubted: LP-T6's instant-change row and LP-T7's rows draw wavy indicators only.

### a flat indicator transitions its value under reduced motion, webkit: as expected

- expected survives: Doubted: LP-T6's instant-change row and LP-T7's rows draw wavy indicators only.

### the wavy stop indicator does not shrink, chromium: as expected

- expected survives: Doubted: no row reads a wavy stop indicator near the end.

### the wavy stop indicator does not shrink, firefox: as expected

- expected survives: Doubted: no row reads a wavy stop indicator near the end.

### the wavy stop indicator does not shrink, webkit: as expected

- expected survives: Doubted: no row reads a wavy stop indicator near the end.

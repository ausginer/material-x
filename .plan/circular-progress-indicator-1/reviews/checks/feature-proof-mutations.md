# Mutations: .plan/circular-progress-indicator-1/witnesses.mutations.ts

The code at 35f905594640f7c89d83598981454fa6a92af636, the file and the runner at 35f905594640f7c89d83598981454fa6a92af636, in chromium.

- chromium, unmutated: 52 rows ran, 0 failed, 0 skipped

| Mutation | Group | chromium | Engines |
| --- | --- | --- | --- |
| CP-T1: the box ignores wavy | mechanism | as expected (14) |  |
| CP-T2: spins of 300 ms linear, Compose's as it runs | mechanism | as expected (1) |  |
| CP-T2: the head on linear | mechanism | as expected (7) |  |
| CP-T3: a travel of 2000 ms | mechanism | as expected (3) |  |
| CP-T3: a travel without the dash's shift | mechanism | as expected (2) |  |
| CP-T4: one easing for both changes | mechanism | as expected (1) |  |
| CP-T4: a change back with a from | mechanism | as expected (1) |  |
| CP-T5: the travel left running in a flat wave | mechanism | as expected (2) |  |
| CP-T5: a grow begun on the first drawing | mechanism | as expected (7) |  |
| CP-T6: no media rule for reduced motion | mechanism | as expected (8) |  |
| CP-T6: the spins kept under reduced motion | mechanism | as expected (4) |  |
| CP-T6: the amplitude's change left at 500 ms under reduced motion | mechanism | as expected (2) |  |
| CP-T8: a mirroring rule | mechanism | as expected (1) |  |
| CP-T10: #383's 500 ms linear spec in the wavy shape | mechanism | as expected (3) |  |
| CP-T10: an ease transition | mechanism | as expected (2) |  |
| CP-T11: a transparent track | mechanism | as expected (1) |  |
| a11y: a value left set after value is removed | mechanism | as expected (1) |  |

Groups: mechanism 17, engine 0, doubted 0, other 0.

Every outcome is as expected, and no mutation differs between engines.

## Each mutation

### CP-T1: the box ignores wavy, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should be a wavy square of 48px
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator surface should be a wavy square of 48px
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw the crests on the 22dp circle and the troughs 3.2dp inside it at 0.5
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw a circle at 0.05
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw a circle at 0.97
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw the same wave after 1000 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should have turned the crests 10° counterclockwise after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should keep the arc where the progress puts it after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should grow the wave on standard when the progress passes 0.1
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should flatten the wave on emphasized accelerate when the progress passes 0.95
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should start a change back from the current wave
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator rest and the first drawing should draw the whole wave of an indicator created at 0.5 in its first frame
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should change the wave at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should flatten the wave at once when an indicator first drawn indeterminate after reduced motion was turned on gets a value
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw the wavy track a gap from each of the arc's ends

### CP-T2: spins of 300 ms linear, Compose's as it runs, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw retreat's arc at 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate timing should draw retreat's arc at 250 ms

### CP-T2: the head on linear, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw retreat's arc at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate timing should draw retreat's arc at 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate timing should draw retreat's arc at 500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate timing should draw retreat's arc at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate timing should draw retreat's arc at 4500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 4000 ms

### CP-T3: a travel of 2000 ms, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should have turned the crests 10° counterclockwise after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw the same wave after 1000 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should have turned the crests 10° counterclockwise after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should keep the arc where the progress puts it after 250 ms

### CP-T3: a travel without the dash's shift, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should keep the arc where the progress puts it after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should keep the arc where the progress puts it after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator value's change should move a wavy arc's head on Compose's spring

### CP-T4: one easing for both changes, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should flatten the wave on emphasized accelerate when the progress passes 0.95
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should flatten the wave on emphasized accelerate when the progress passes 0.95

### CP-T4: a change back with a from, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should start a change back from the current wave
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should start a change back from the current wave

### CP-T5: the travel left running in a flat wave, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should run no animation in a wavy indicator after its change to 0.05; packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should run no animation in a wavy indicator after its change to 0.97
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator rest and the first drawing should run no animation in a wavy indicator after its change to 0.05
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator rest and the first drawing should run no animation in a wavy indicator after its change to 0.97

### CP-T5: a grow begun on the first drawing, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw the whole wave of an indicator created at 0.5 in its first frame
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw the crests on the 22dp circle and the troughs 3.2dp inside it at 0.5
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw the same wave after 1000 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should have turned the crests 10° counterclockwise after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should flatten the wave on emphasized accelerate when the progress passes 0.95
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator rest and the first drawing should run no animation in a flat indicator after its change
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator rest and the first drawing should draw the whole wave of an indicator created at 0.5 in its first frame
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should not move the wave between 0 and 250 ms

### CP-T6: no media rule for reduced motion, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should not move the wave between 0 and 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should change the value at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should change the wave at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should not move the wave between 0 and 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 4000 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should run only the rotation and the arc in an indeterminate indicator connected after reduced motion was turned on after an indicator was drawn and removed, and no animation once it gets a value (#401)
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should run no animation in a determinate indicator connected after reduced motion was turned on after an indicator was drawn and removed

### CP-T6: the spins kept under reduced motion, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw the arc at the rotation alone at 500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 4000 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should run only the rotation and the arc in an indeterminate indicator connected after reduced motion was turned on after an indicator was drawn and removed, and no animation once it gets a value (#401)

### CP-T6: the amplitude's change left at 500 ms under reduced motion, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should change the wave at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should change the wave at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should flatten the wave at once when an indicator first drawn indeterminate after reduced motion was turned on gets a value

### CP-T8: a mirroring rule, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw the arc from 12 to 3 o’clock at 0.25
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator right to left should draw the arc from 12 to 3 o’clock at 0.25

### CP-T10: #383's 500 ms linear spec in the wavy shape, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should move a wavy arc's head on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should change the wave at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should run only the rotation and the arc in an indeterminate indicator connected after reduced motion was turned on after an indicator was drawn and removed, and no animation once it gets a value (#401)
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator value's change should move a wavy arc's head on Compose's spring

### CP-T10: an ease transition, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should move a flat arc's head on Compose's spring; packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should move a wavy arc's head on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator value's change should move a flat arc's head on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator value's change should move a wavy arc's head on Compose's spring

### CP-T11: a transparent track, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw the wavy track a gap from each of the arc's ends
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw the wavy track a gap from each of the arc's ends

### a11y: a value left set after value is removed, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator-a11y.browser.test.ts > should have no value once the value is removed
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator-a11y.browser.test.ts > mx-circular-progress-indicator accessibility internals should have no value once the value is removed

# Mutations: .plan/circular-progress-indicator-1/witnesses.mutations.ts

The code at 35f905594640f7c89d83598981454fa6a92af636, the file and the runner at 35f905594640f7c89d83598981454fa6a92af636, in firefox.

- firefox, unmutated: 50 rows ran, 7 failed, 2 skipped

| Mutation | Group | firefox | Engines |
| --- | --- | --- | --- |
| CP-T1: the box ignores wavy | mechanism | as expected (14) |  |
| CP-T2: spins of 300 ms linear, Compose's as it runs | mechanism | void (0) |  |
| CP-T2: the head on linear | mechanism | void (0) |  |
| CP-T3: a travel of 2000 ms | mechanism | as expected (2) |  |
| CP-T3: a travel without the dash's shift | mechanism | as expected (2) |  |
| CP-T4: one easing for both changes | mechanism | as expected (1) |  |
| CP-T4: a change back with a from | mechanism | as expected (1) |  |
| CP-T5: the travel left running in a flat wave | mechanism | as expected (2) |  |
| CP-T5: a grow begun on the first drawing | mechanism | as expected (7) |  |
| CP-T6: no media rule for reduced motion | mechanism | as expected (5) |  |
| CP-T6: the spins kept under reduced motion | mechanism | void (1) |  |
| CP-T6: the amplitude's change left at 500 ms under reduced motion | mechanism | as expected (2) |  |
| CP-T8: a mirroring rule | mechanism | as expected (1) |  |
| CP-T10: #383's 500 ms linear spec in the wavy shape | mechanism | as expected (3) |  |
| CP-T10: an ease transition | mechanism | as expected (2) |  |
| CP-T11: a transparent track | mechanism | as expected (1) |  |
| a11y: a value left set after value is removed | mechanism | as expected (1) |  |

Groups: mechanism 17, engine 0, doubted 0, other 0.

An outcome other than _as expected_, or a mutation that differs between engines, is the reviewer’s to judge.

## Each mutation

### CP-T1: the box ignores wavy, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should be a wavy square of 48px
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator surface should be a wavy square of 48px
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw the crests on the 22dp circle and the troughs 3.2dp inside it at 0.5
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw a circle at 0.05
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw a circle at 0.97
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw the same wave after 1000 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should have turned the crests 10° counterclockwise after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should keep the arc where the progress puts it after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should grow the wave on standard when the progress passes 0.1
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should flatten the wave on emphasized accelerate when the progress passes 0.95
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should start a change back from the current wave
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator rest and the first drawing should draw the whole wave of an indicator created at 0.5 in its first frame
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should change the wave at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should flatten the wave at once when an indicator first drawn indeterminate after reduced motion was turned on gets a value
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw the wavy track a gap from each of the arc's ends

### CP-T2: spins of 300 ms linear, Compose's as it runs, firefox: void

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw retreat's arc at 250 ms
  - void, fails unmutated: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate timing should draw retreat's arc at 250 ms

### CP-T2: the head on linear, firefox: void

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw retreat's arc at 1500 ms
  - void, fails unmutated: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate timing should draw retreat's arc at 1500 ms

### CP-T3: a travel of 2000 ms, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should have turned the crests 10° counterclockwise after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw the same wave after 1000 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should have turned the crests 10° counterclockwise after 250 ms

### CP-T3: a travel without the dash's shift, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should keep the arc where the progress puts it after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should keep the arc where the progress puts it after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator value's change should move a wavy arc's head on Compose's spring

### CP-T4: one easing for both changes, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should flatten the wave on emphasized accelerate when the progress passes 0.95
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should flatten the wave on emphasized accelerate when the progress passes 0.95

### CP-T4: a change back with a from, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should start a change back from the current wave
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should start a change back from the current wave

### CP-T5: the travel left running in a flat wave, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should run no animation in a wavy indicator after its change to 0.05; packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should run no animation in a wavy indicator after its change to 0.97
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator rest and the first drawing should run no animation in a wavy indicator after its change to 0.05
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator rest and the first drawing should run no animation in a wavy indicator after its change to 0.97

### CP-T5: a grow begun on the first drawing, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw the whole wave of an indicator created at 0.5 in its first frame
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw the crests on the 22dp circle and the troughs 3.2dp inside it at 0.5
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw the same wave after 1000 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should have turned the crests 10° counterclockwise after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should flatten the wave on emphasized accelerate when the progress passes 0.95
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator rest and the first drawing should run no animation in a flat indicator after its change
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator rest and the first drawing should draw the whole wave of an indicator created at 0.5 in its first frame
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should not move the wave between 0 and 250 ms

### CP-T6: no media rule for reduced motion, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should not move the wave between 0 and 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should change the value at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should change the wave at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should not move the wave between 0 and 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should run only the rotation and the arc in an indeterminate indicator connected after reduced motion was turned on after an indicator was drawn and removed, and no animation once it gets a value (#401)
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should run no animation in a determinate indicator connected after reduced motion was turned on after an indicator was drawn and removed

### CP-T6: the spins kept under reduced motion, firefox: void

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw the arc at the rotation alone at 500 ms
  - void, fails unmutated: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should run only the rotation and the arc in an indeterminate indicator connected after reduced motion was turned on after an indicator was drawn and removed, and no animation once it gets a value (#401)

### CP-T6: the amplitude's change left at 500 ms under reduced motion, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should change the wave at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should change the wave at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should flatten the wave at once when an indicator first drawn indeterminate after reduced motion was turned on gets a value

### CP-T8: a mirroring rule, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw the arc from 12 to 3 o’clock at 0.25
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator right to left should draw the arc from 12 to 3 o’clock at 0.25

### CP-T10: #383's 500 ms linear spec in the wavy shape, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should move a wavy arc's head on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should change the wave at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should run only the rotation and the arc in an indeterminate indicator connected after reduced motion was turned on after an indicator was drawn and removed, and no animation once it gets a value (#401)
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator value's change should move a wavy arc's head on Compose's spring

### CP-T10: an ease transition, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should move a flat arc's head on Compose's spring; packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should move a wavy arc's head on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator value's change should move a flat arc's head on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator value's change should move a wavy arc's head on Compose's spring

### CP-T11: a transparent track, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw the wavy track a gap from each of the arc's ends
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw the wavy track a gap from each of the arc's ends

### a11y: a value left set after value is removed, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator-a11y.browser.test.ts > should have no value once the value is removed
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator-a11y.browser.test.ts > mx-circular-progress-indicator accessibility internals should have no value once the value is removed

# Mutations: .plan/circular-progress-indicator-1/witnesses.mutations.ts

The code at 35f905594640f7c89d83598981454fa6a92af636, the file and the runner at 35f905594640f7c89d83598981454fa6a92af636, in webkit.

- webkit, unmutated: 50 rows ran, 0 failed, 2 skipped

| Mutation | Group | webkit | Engines |
| --- | --- | --- | --- |
| CP-T1: the box ignores wavy | mechanism | as expected (14) |  |
| CP-T2: spins of 300 ms linear, Compose's as it runs | mechanism | as expected (1) |  |
| CP-T2: the head on linear | mechanism | as expected (7) |  |
| CP-T3: a travel of 2000 ms | mechanism | as expected (2) |  |
| CP-T3: a travel without the dash's shift | mechanism | as expected (2) |  |
| CP-T4: one easing for both changes | mechanism | as expected (1) |  |
| CP-T4: a change back with a from | mechanism | as expected (1) |  |
| CP-T5: the travel left running in a flat wave | mechanism | as expected (2) |  |
| CP-T5: a grow begun on the first drawing | mechanism | as expected (8) |  |
| CP-T6: no media rule for reduced motion | mechanism | as expected (7) |  |
| CP-T6: the spins kept under reduced motion | mechanism | as expected (3) |  |
| CP-T6: the amplitude's change left at 500 ms under reduced motion | mechanism | as expected (2) |  |
| CP-T6: the amplitude's duration read from the sheet | engine | as expected (1) |  |
| CP-T8: a mirroring rule | mechanism | as expected (1) |  |
| CP-T10: #383's 500 ms linear spec in the wavy shape | mechanism | as expected (2) |  |
| CP-T10: an ease transition | mechanism | as expected (2) |  |
| CP-T11: a transparent track | mechanism | as expected (1) |  |
| a11y: a value left set after value is removed | mechanism | as expected (1) |  |

Groups: mechanism 17, engine 1, doubted 0, other 0.

Every outcome is as expected, and no mutation differs between engines.

## Each mutation

### CP-T1: the box ignores wavy, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should be a wavy square of 48px
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator surface should be a wavy square of 48px
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw the crests on the 22dp circle and the troughs 3.2dp inside it at 0.5
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw a circle at 0.05
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw a circle at 0.97
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw the same wave after 1000 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should have turned the crests 10° counterclockwise after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should keep the arc where the progress puts it after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should grow the wave on standard when the progress passes 0.1
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should flatten the wave on emphasized accelerate when the progress passes 0.95
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should start a change back from the current wave
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator rest and the first drawing should draw the whole wave of an indicator created at 0.5 in its first frame
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should change the wave at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should flatten the wave at once when an indicator first drawn indeterminate after reduced motion was turned on gets a value
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw the wavy track a gap from each of the arc's ends

### CP-T2: spins of 300 ms linear, Compose's as it runs, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw retreat's arc at 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate timing should draw retreat's arc at 250 ms

### CP-T2: the head on linear, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw retreat's arc at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate timing should draw retreat's arc at 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate timing should draw retreat's arc at 500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate timing should draw retreat's arc at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate timing should draw retreat's arc at 4500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 4000 ms

### CP-T3: a travel of 2000 ms, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should have turned the crests 10° counterclockwise after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw the same wave after 1000 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should have turned the crests 10° counterclockwise after 250 ms

### CP-T3: a travel without the dash's shift, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should keep the arc where the progress puts it after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should keep the arc where the progress puts it after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator value's change should move a wavy arc's head on Compose's spring

### CP-T4: one easing for both changes, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should flatten the wave on emphasized accelerate when the progress passes 0.95
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should flatten the wave on emphasized accelerate when the progress passes 0.95

### CP-T4: a change back with a from, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should start a change back from the current wave
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should start a change back from the current wave

### CP-T5: the travel left running in a flat wave, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should run no animation in a wavy indicator after its change to 0.05; packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should run no animation in a wavy indicator after its change to 0.97
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator rest and the first drawing should run no animation in a wavy indicator after its change to 0.05
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator rest and the first drawing should run no animation in a wavy indicator after its change to 0.97

### CP-T5: a grow begun on the first drawing, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw the whole wave of an indicator created at 0.5 in its first frame
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw the crests on the 22dp circle and the troughs 3.2dp inside it at 0.5
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should draw the same wave after 1000 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator wave should have turned the crests 10° counterclockwise after 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should flatten the wave on emphasized accelerate when the progress passes 0.95
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator amplitude's change should start a change back from the current wave
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator rest and the first drawing should run no animation in a flat indicator after its change
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator rest and the first drawing should draw the whole wave of an indicator created at 0.5 in its first frame
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should not move the wave between 0 and 250 ms

### CP-T6: no media rule for reduced motion, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should not move the wave between 0 and 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should change the value at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should change the wave at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should not move the wave between 0 and 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 4000 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should run no animation in a determinate indicator connected after reduced motion was turned on after an indicator was drawn and removed

### CP-T6: the spins kept under reduced motion, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw the arc at the rotation alone at 500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 4000 ms

### CP-T6: the amplitude's change left at 500 ms under reduced motion, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should change the wave at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should change the wave at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should flatten the wave at once when an indicator first drawn indeterminate after reduced motion was turned on gets a value

### CP-T6: the amplitude's duration read from the sheet, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should flatten the wave at once when an indicator first drawn indeterminate
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should flatten the wave at once when an indicator first drawn indeterminate after reduced motion was turned on gets a value

### CP-T8: a mirroring rule, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw the arc from 12 to 3 o’clock at 0.25
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator right to left should draw the arc from 12 to 3 o’clock at 0.25

### CP-T10: #383's 500 ms linear spec in the wavy shape, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should move a wavy arc's head on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should change the wave at once
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator value's change should move a wavy arc's head on Compose's spring

### CP-T10: an ease transition, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should move a flat arc's head on Compose's spring; packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should move a wavy arc's head on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator value's change should move a flat arc's head on Compose's spring
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator value's change should move a wavy arc's head on Compose's spring

### CP-T11: a transparent track, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw the wavy track a gap from each of the arc's ends
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw the wavy track a gap from each of the arc's ends

### a11y: a value left set after value is removed, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator-a11y.browser.test.ts > should have no value once the value is removed
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator-a11y.browser.test.ts > mx-circular-progress-indicator accessibility internals should have no value once the value is removed


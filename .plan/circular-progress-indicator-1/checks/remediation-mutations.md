# Mutations: .plan/circular-progress-indicator-1/remediation.mutations.ts

The code at a0612c80b2c4d8bcc6240bc8b7be20251b4725c3, the file and the runner at a0612c80b2c4d8bcc6240bc8b7be20251b4725c3, in chromium, firefox, webkit.

- chromium, unmutated: 81 rows ran, 0 failed, 0 skipped
- firefox, unmutated: 81 rows ran, 0 failed, 0 skipped
- webkit, unmutated: 79 rows ran, 0 failed, 2 skipped

| Mutation | Group | chromium | firefox | webkit | Engines |
| --- | --- | --- | --- | --- | --- |
| proof-1: the head's keyframes give var() | engine | as expected (0) | as expected (7) | as expected (0) |  |
| proof-2: the path takes the shape only while disconnected | engine | as expected (4) | as expected (4) | — |  |
| proof-4: the ring and the wave as cubics | engine | as expected (2) | as expected (2) | as expected (2) |  |

Groups: mechanism 0, engine 3, doubted 0, other 0.

Every outcome is as expected, and no mutation differs between engines.

## Each mutation

### proof-1: the head's keyframes give var(), chromium: as expected

- expected survives: Chromium and WebKit interpolate a registered number between keyframes that give it a var().

### proof-1: the head's keyframes give var(), firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw retreat's arc at 250 ms; packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw retreat's arc at 500 ms; packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw retreat's arc at 1500 ms; packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw retreat's arc at 4500 ms; packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw the arc at the rotation alone at 500 ms; packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw the arc at the rotation alone at 1500 ms; packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw the arc at the rotation alone at 4000 ms (this engine: Firefox animates a registered number discretely between keyframes that give it a var().)
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate timing should draw retreat's arc at 250 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate timing should draw retreat's arc at 500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate timing should draw retreat's arc at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate timing should draw retreat's arc at 4500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 1500 ms
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator reduced motion should draw the arc at the rotation alone at 4000 ms

### proof-1: the head's keyframes give var(), webkit: as expected

- expected survives: Chromium and WebKit interpolate a registered number between keyframes that give it a var().

### proof-2: the path takes the shape only while disconnected, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > the first drawing of an upgraded indicator
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator the first drawing of an upgraded indicator should keep the whole wave of a wavy determinate at 0.5 indicator inserted as HTML
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator the first drawing of an upgraded indicator should keep the whole wave of a wavy indeterminate indicator inserted as HTML
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator the first drawing of an upgraded indicator should keep the whole wave of a wavy determinate at 0.5 indicator parsed before its module loads
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator the first drawing of an upgraded indicator should keep the whole wave of a wavy indeterminate indicator parsed before its module loads

### proof-2: the path takes the shape only while disconnected, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > the first drawing of an upgraded indicator
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator the first drawing of an upgraded indicator should keep the whole wave of a wavy determinate at 0.5 indicator inserted as HTML
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator the first drawing of an upgraded indicator should keep the whole wave of a wavy indeterminate indicator inserted as HTML
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator the first drawing of an upgraded indicator should keep the whole wave of a wavy determinate at 0.5 indicator parsed before its module loads
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator the first drawing of an upgraded indicator should keep the whole wave of a wavy indeterminate indicator parsed before its module loads

### proof-4: the ring and the wave as cubics, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.spec.browser.test.ts > wavy arc's ends at a size that the page sets
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.spec.browser.test.ts > mx-circular-progress-indicator visual contract wavy arc's ends at a size that the page sets should end the arc on the trough at 6 o’clock
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.spec.browser.test.ts > mx-circular-progress-indicator visual contract wavy arc's ends at a size that the page sets should start the arc on the crest at 12 o’clock

### proof-4: the ring and the wave as cubics, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.spec.browser.test.ts > drawn sizes when wavy should leave the tokenized gap; packages/material-x/tests/progress-indicator/circular-progress-indicator.spec.browser.test.ts > wavy arc's ends at the tokenized size should end the arc on the trough (this engine: Firefox walks the dash past its share at the tokenized size, and measures pathLength as it walks at 480px.)
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.spec.browser.test.ts > mx-circular-progress-indicator visual contract drawn sizes when wavy should leave the tokenized gap between the caps
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.spec.browser.test.ts > mx-circular-progress-indicator visual contract wavy arc's ends at the tokenized size should end the arc on the trough at 6 o’clock

### proof-4: the ring and the wave as cubics, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.spec.browser.test.ts > drawn sizes when wavy should leave the tokenized gap; packages/material-x/tests/progress-indicator/circular-progress-indicator.spec.browser.test.ts > wavy arc's ends at the tokenized size should end the arc on the trough (this engine: WebKit walks the dash past its share at the tokenized size, and measures pathLength as it walks at 480px.)
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.spec.browser.test.ts > mx-circular-progress-indicator visual contract drawn sizes when wavy should leave the tokenized gap between the caps
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.spec.browser.test.ts > mx-circular-progress-indicator visual contract wavy arc's ends at the tokenized size should end the arc on the trough at 6 o’clock

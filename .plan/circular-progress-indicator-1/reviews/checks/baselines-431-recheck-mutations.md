# Mutations: .plan/circular-progress-indicator-1/track-ruling.mutations.ts

The code at 18088fa090bb970bf35a0212945d6b53b937226d, the file and the runner at 18088fa090bb970bf35a0212945d6b53b937226d, in chromium, firefox, webkit.

- chromium, unmutated: 51 rows ran, 0 failed, 0 skipped
- firefox, unmutated: 51 rows ran, 0 failed, 0 skipped
- webkit, unmutated: 50 rows ran, 0 failed, 1 skipped

| Mutation | Group | chromium | firefox | webkit | Engines |
| --- | --- | --- | --- | --- | --- |
| CP-T11: the override draws a flat indeterminate track, as a Compose caller's trackColor does | mechanism | as expected (2) | as expected (2) | as expected (2) |  |
| CP-T11: forced colours draw a flat indeterminate track | mechanism | as expected (1) | as expected (1) | — |  |

Groups: mechanism 2, engine 0, doubted 0, other 0.

Every outcome is as expected, and no mutation differs between engines.

## Each mutation

### CP-T11: the override draws a flat indeterminate track, as a Compose caller's trackColor does, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw no track while flat; packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw no track in --md-progress-indicator-track-color while flat
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw no track while flat
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw no track in --md-progress-indicator-track-color while flat

### CP-T11: the override draws a flat indeterminate track, as a Compose caller's trackColor does, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw no track while flat; packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw no track in --md-progress-indicator-track-color while flat
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw no track while flat
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw no track in --md-progress-indicator-track-color while flat

### CP-T11: the override draws a flat indeterminate track, as a Compose caller's trackColor does, webkit: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw no track while flat; packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw no track in --md-progress-indicator-track-color while flat
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw no track while flat
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw no track in --md-progress-indicator-track-color while flat

### CP-T11: forced colours draw a flat indeterminate track, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw no track in GrayText while flat under forced colors
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw no track in GrayText while flat under forced colors

### CP-T11: forced colours draw a flat indeterminate track, firefox: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw no track in GrayText while flat under forced colors
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw no track in GrayText while flat under forced colors

# Mutations: .plan/circular-progress-indicator-1/track-ruling.mutations.ts

The code at 55aec6ff103d8680d874be5deef4f06b04127161, the file and the runner at no commit that holds them as they ran, in chromium.

- chromium, unmutated: 51 rows ran, 0 failed, 0 skipped

| Mutation | Group | chromium | Engines |
| --- | --- | --- | --- |
| CP-T11: the override draws a flat indeterminate track, as a Compose caller's trackColor does | mechanism | as expected (2) |  |
| CP-T11: forced colours draw a flat indeterminate track | mechanism | as expected (1) |  |

Groups: mechanism 2, engine 0, doubted 0, other 0.

Every outcome is as expected, and no mutation differs between engines.

## Each mutation

### CP-T11: the override draws a flat indeterminate track, as a Compose caller's trackColor does, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw no track while flat; packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw no track in --md-progress-indicator-track-color while flat
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw no track while flat
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw no track in --md-progress-indicator-track-color while flat

### CP-T11: forced colours draw a flat indeterminate track, chromium: as expected

- expected fails: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > should draw no track in GrayText while flat under forced colors
  - failed: packages/material-x/tests/progress-indicator/circular-progress-indicator.browser.test.ts > mx-circular-progress-indicator indeterminate track should draw no track in GrayText while flat under forced colors

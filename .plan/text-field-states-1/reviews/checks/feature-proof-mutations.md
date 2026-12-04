# Mutations: .plan/text-field-states-1/repairs.mutations.ts

The code at 7d8f06a564de35f330da5523eee9ab05b3cc2bd9, the file and the runner at 7d8f06a564de35f330da5523eee9ab05b3cc2bd9, in chromium.

- chromium, unmutated: 412 rows ran, 0 failed, 0 skipped

| Mutation | Group | chromium | Engines |
| --- | --- | --- | --- |
| #165: the error states extend default through the error node | mechanism | as expected (2) |  |
| #164: the resting label takes the placeholder's colour | mechanism | as expected (10) |  |
| #163: no state layer | mechanism | as expected (4) |  |
| #163: a disabled field draws the state layer | mechanism | as expected (4) |  |
| #162: the populated label's earlier translation | mechanism | as expected (2) |  |
| #326: the error blocks apply to a disabled field | mechanism | as expected (44) |  |
| #426: the focus state keeps the height's 2px | mechanism | as expected (4) |  |
| #426: the select's height token no longer reaches its indicator | mechanism | as expected (6) |  |

Groups: mechanism 8, engine 0, doubted 0, other 0.

Every outcome is as expected, and no mutation differs between engines.

## Each mutation

### #165: the error states extend default through the error node, chromium: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-text-field outlined outline at its error focus width; packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-multiline-text-field outlined outline at its error focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-text-field outlined outline at its error focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-multiline-text-field outlined outline at its error focus width

### #164: the resting label takes the placeholder's colour, chromium: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-text-field filled empty label in its error colour (#164); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-text-field outlined empty label in its hover colour (#164); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-multiline-text-field outlined empty label in its error hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-text-field filled empty label in its error colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-text-field filled empty label in its error hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-multiline-text-field filled empty label in its error colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-multiline-text-field filled empty label in its error hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-text-field outlined empty label in its hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-text-field outlined empty label in its error colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-text-field outlined empty label in its error hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-multiline-text-field outlined empty label in its hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-multiline-text-field outlined empty label in its error colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-multiline-text-field outlined empty label in its error hover colour (#164)

### #163: no state layer, chromium: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-text-field filled state layer in its hover colour (#163); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-multiline-text-field filled state layer in its error hover colour (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw the mx-text-field filled state layer in its hover colour (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw the mx-text-field filled state layer in its error hover colour (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw the mx-multiline-text-field filled state layer in its hover colour (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw the mx-multiline-text-field filled state layer in its error hover colour (#163)

### #163: a disabled field draws the state layer, chromium: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw no state layer on the mx-text-field filled field in hover, disabled: true (#163); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw no state layer on the mx-multiline-text-field filled field in error hover, disabled: true (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw no state layer on the mx-text-field filled field in hover, disabled: true (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw no state layer on the mx-text-field filled field in error hover, disabled: true (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw no state layer on the mx-multiline-text-field filled field in hover, disabled: true (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw no state layer on the mx-multiline-text-field filled field in error hover, disabled: true (#163)

### #162: the populated label's earlier translation, chromium: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should centre the populated label in its line below the top padding
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > mx-text-field filled populated label position contract should centre the populated label in its line below the top padding
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > mx-multiline-text-field filled populated label position contract should centre the populated label in its line below the top padding

### #326: the error blocks apply to a disabled field, chromium: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the empty disabled mx-text-field filled supporting text in error as when only disabled (#326); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the populated disabled mx-text-field filled active indicator in error as when only disabled (#326); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the empty disabled mx-multiline-text-field outlined label in error as when only disabled (#326); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the populated disabled mx-text-field outlined outline in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field filled supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field filled supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field filled counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field filled counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field filled leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field filled leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field filled trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field filled trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field filled active indicator in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field filled active indicator in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field filled supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field filled supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field filled counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field filled counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field filled leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field filled leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field filled trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field filled trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field filled active indicator in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field filled active indicator in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined label in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined label in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined outline in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined outline in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined label in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined label in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined outline in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined outline in error as when only disabled (#326)

### #426: the focus state keeps the height's 2px, chromium: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-text-field filled active indicator at its focus width; packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-multiline-text-field filled active indicator at its error focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-text-field filled active indicator at its focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-text-field filled active indicator at its error focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-multiline-text-field filled active indicator at its focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-multiline-text-field filled active indicator at its error focus width

### #426: the select's height token no longer reaches its indicator, chromium: as expected

- expected fails: packages/material-x/tests/select/select.spec.browser.test.ts > should draw the focused active indicator at its set’s height
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select field colour contract should draw the filled active indicator in its rest colour, from the select’s set
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select field colour contract should draw the filled active indicator in its hover colour, from the select’s set
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select field colour contract should draw the filled active indicator in its focus colour, from the select’s set
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select field colour contract should draw the filled active indicator in its error colour, from the select’s set
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select field colour contract should draw the filled active indicator in its disabled colour, from the select’s set
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select filled field focus contract should draw the focused active indicator at its set’s height

# Mutations: .plan/text-field-states-1/repairs.mutations.ts

The code at 7d8f06a564de35f330da5523eee9ab05b3cc2bd9, the file and the runner at 7d8f06a564de35f330da5523eee9ab05b3cc2bd9, in firefox.

- firefox, unmutated: 412 rows ran, 0 failed, 0 skipped

| Mutation | Group | firefox | Engines |
| --- | --- | --- | --- |
| #165: the error states extend default through the error node | mechanism | as expected (2) |  |
| #164: the resting label takes the placeholder's colour | mechanism | as expected (10) |  |
| #163: no state layer | mechanism | as expected (4) |  |
| #163: a disabled field draws the state layer | mechanism | as expected (4) |  |
| #162: the populated label's earlier translation | mechanism | as expected (2) |  |
| #326: the error blocks apply to a disabled field | mechanism | as expected (44) |  |
| #426: the focus state keeps the height's 2px | mechanism | as expected (4) |  |
| #426: the select's height token no longer reaches its indicator | mechanism | as expected (6) |  |

Groups: mechanism 8, engine 0, doubted 0, other 0.

Every outcome is as expected, and no mutation differs between engines.

## Each mutation

### #165: the error states extend default through the error node, firefox: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-text-field outlined outline at its error focus width; packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-multiline-text-field outlined outline at its error focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-text-field outlined outline at its error focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-multiline-text-field outlined outline at its error focus width

### #164: the resting label takes the placeholder's colour, firefox: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-text-field filled empty label in its error colour (#164); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-text-field outlined empty label in its hover colour (#164); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-multiline-text-field outlined empty label in its error hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-text-field filled empty label in its error colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-text-field filled empty label in its error hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-multiline-text-field filled empty label in its error colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-multiline-text-field filled empty label in its error hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-text-field outlined empty label in its hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-text-field outlined empty label in its error colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-text-field outlined empty label in its error hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-multiline-text-field outlined empty label in its hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-multiline-text-field outlined empty label in its error colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-multiline-text-field outlined empty label in its error hover colour (#164)

### #163: no state layer, firefox: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-text-field filled state layer in its hover colour (#163); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-multiline-text-field filled state layer in its error hover colour (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw the mx-text-field filled state layer in its hover colour (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw the mx-text-field filled state layer in its error hover colour (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw the mx-multiline-text-field filled state layer in its hover colour (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw the mx-multiline-text-field filled state layer in its error hover colour (#163)

### #163: a disabled field draws the state layer, firefox: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw no state layer on the mx-text-field filled field in hover, disabled: true (#163); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw no state layer on the mx-multiline-text-field filled field in error hover, disabled: true (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw no state layer on the mx-text-field filled field in hover, disabled: true (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw no state layer on the mx-text-field filled field in error hover, disabled: true (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw no state layer on the mx-multiline-text-field filled field in hover, disabled: true (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw no state layer on the mx-multiline-text-field filled field in error hover, disabled: true (#163)

### #162: the populated label's earlier translation, firefox: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should centre the populated label in its line below the top padding
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > mx-text-field filled populated label position contract should centre the populated label in its line below the top padding
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > mx-multiline-text-field filled populated label position contract should centre the populated label in its line below the top padding

### #326: the error blocks apply to a disabled field, firefox: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the empty disabled mx-text-field filled supporting text in error as when only disabled (#326); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the populated disabled mx-text-field filled active indicator in error as when only disabled (#326); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the empty disabled mx-multiline-text-field outlined label in error as when only disabled (#326); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the populated disabled mx-text-field outlined outline in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field filled supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field filled supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field filled counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field filled counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field filled leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field filled leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field filled trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field filled trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field filled active indicator in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field filled active indicator in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field filled supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field filled supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field filled counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field filled counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field filled leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field filled leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field filled trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field filled trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field filled active indicator in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field filled active indicator in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined label in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined label in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined outline in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined outline in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined label in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined label in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined outline in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined outline in error as when only disabled (#326)

### #426: the focus state keeps the height's 2px, firefox: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-text-field filled active indicator at its focus width; packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-multiline-text-field filled active indicator at its error focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-text-field filled active indicator at its focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-text-field filled active indicator at its error focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-multiline-text-field filled active indicator at its focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-multiline-text-field filled active indicator at its error focus width

### #426: the select's height token no longer reaches its indicator, firefox: as expected

- expected fails: packages/material-x/tests/select/select.spec.browser.test.ts > should draw the focused active indicator at its set’s height
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select field colour contract should draw the filled active indicator in its rest colour, from the select’s set
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select field colour contract should draw the filled active indicator in its hover colour, from the select’s set
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select field colour contract should draw the filled active indicator in its focus colour, from the select’s set
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select field colour contract should draw the filled active indicator in its error colour, from the select’s set
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select field colour contract should draw the filled active indicator in its disabled colour, from the select’s set
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select filled field focus contract should draw the focused active indicator at its set’s height

# Mutations: .plan/text-field-states-1/repairs.mutations.ts

The code at 7d8f06a564de35f330da5523eee9ab05b3cc2bd9, the file and the runner at 7d8f06a564de35f330da5523eee9ab05b3cc2bd9, in webkit.

- webkit, unmutated: 412 rows ran, 0 failed, 0 skipped

| Mutation | Group | webkit | Engines |
| --- | --- | --- | --- |
| #165: the error states extend default through the error node | mechanism | as expected (2) |  |
| #164: the resting label takes the placeholder's colour | mechanism | as expected (10) |  |
| #163: no state layer | mechanism | as expected (4) |  |
| #163: a disabled field draws the state layer | mechanism | as expected (4) |  |
| #162: the populated label's earlier translation | mechanism | as expected (2) |  |
| #326: the error blocks apply to a disabled field | mechanism | as expected (44) |  |
| #426: the focus state keeps the height's 2px | mechanism | as expected (4) |  |
| #426: the select's height token no longer reaches its indicator | mechanism | as expected (6) |  |

Groups: mechanism 8, engine 0, doubted 0, other 0.

Every outcome is as expected, and no mutation differs between engines.

## Each mutation

### #165: the error states extend default through the error node, webkit: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-text-field outlined outline at its error focus width; packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-multiline-text-field outlined outline at its error focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-text-field outlined outline at its error focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-multiline-text-field outlined outline at its error focus width

### #164: the resting label takes the placeholder's colour, webkit: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-text-field filled empty label in its error colour (#164); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-text-field outlined empty label in its hover colour (#164); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-multiline-text-field outlined empty label in its error hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-text-field filled empty label in its error colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-text-field filled empty label in its error hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-multiline-text-field filled empty label in its error colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-multiline-text-field filled empty label in its error hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-text-field outlined empty label in its hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-text-field outlined empty label in its error colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-text-field outlined empty label in its error hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-multiline-text-field outlined empty label in its hover colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-multiline-text-field outlined empty label in its error colour (#164)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field empty label colour contract should draw the mx-multiline-text-field outlined empty label in its error hover colour (#164)

### #163: no state layer, webkit: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-text-field filled state layer in its hover colour (#163); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-multiline-text-field filled state layer in its error hover colour (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw the mx-text-field filled state layer in its hover colour (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw the mx-text-field filled state layer in its error hover colour (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw the mx-multiline-text-field filled state layer in its hover colour (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw the mx-multiline-text-field filled state layer in its error hover colour (#163)

### #163: a disabled field draws the state layer, webkit: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw no state layer on the mx-text-field filled field in hover, disabled: true (#163); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw no state layer on the mx-multiline-text-field filled field in error hover, disabled: true (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw no state layer on the mx-text-field filled field in hover, disabled: true (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw no state layer on the mx-text-field filled field in error hover, disabled: true (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw no state layer on the mx-multiline-text-field filled field in hover, disabled: true (#163)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field state layer contract should draw no state layer on the mx-multiline-text-field filled field in error hover, disabled: true (#163)

### #162: the populated label's earlier translation, webkit: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should centre the populated label in its line below the top padding
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > mx-text-field filled populated label position contract should centre the populated label in its line below the top padding
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > mx-multiline-text-field filled populated label position contract should centre the populated label in its line below the top padding

### #326: the error blocks apply to a disabled field, webkit: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the empty disabled mx-text-field filled supporting text in error as when only disabled (#326); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the populated disabled mx-text-field filled active indicator in error as when only disabled (#326); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the empty disabled mx-multiline-text-field outlined label in error as when only disabled (#326); packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the populated disabled mx-text-field outlined outline in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field filled supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field filled supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field filled counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field filled counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field filled leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field filled leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field filled trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field filled trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field filled active indicator in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field filled active indicator in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field filled supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field filled supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field filled counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field filled counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field filled leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field filled leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field filled trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field filled trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field filled active indicator in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field filled active indicator in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined label in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined label in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-text-field outlined outline in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-text-field outlined outline in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined label in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined label in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined supporting text in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined counter in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined leading icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined trailing icon in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the empty disabled mx-multiline-text-field outlined outline in error as when only disabled (#326)
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field disabled error contract should draw the populated disabled mx-multiline-text-field outlined outline in error as when only disabled (#326)

### #426: the focus state keeps the height's 2px, webkit: as expected

- expected fails: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-text-field filled active indicator at its focus width; packages/material-x/tests/text-field/text-field.spec.browser.test.ts > should draw the mx-multiline-text-field filled active indicator at its error focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-text-field filled active indicator at its focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-text-field filled active indicator at its error focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-multiline-text-field filled active indicator at its focus width
  - failed: packages/material-x/tests/text-field/text-field.spec.browser.test.ts > text field edge contract should draw the mx-multiline-text-field filled active indicator at its error focus width

### #426: the select's height token no longer reaches its indicator, webkit: as expected

- expected fails: packages/material-x/tests/select/select.spec.browser.test.ts > should draw the focused active indicator at its set’s height
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select field colour contract should draw the filled active indicator in its rest colour, from the select’s set
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select field colour contract should draw the filled active indicator in its hover colour, from the select’s set
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select field colour contract should draw the filled active indicator in its focus colour, from the select’s set
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select field colour contract should draw the filled active indicator in its error colour, from the select’s set
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select field colour contract should draw the filled active indicator in its disabled colour, from the select’s set
  - failed: packages/material-x/tests/select/select.spec.browser.test.ts > select filled field focus contract should draw the focused active indicator at its set’s height

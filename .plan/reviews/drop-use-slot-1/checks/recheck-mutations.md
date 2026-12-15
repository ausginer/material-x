# Mutations: .plan/drop-use-slot-1/witnesses.mutations.ts

The code at 95cc91e8fe487c68faf873716fdd25bc994cdb9f, the file and the runner at 95cc91e8fe487c68faf873716fdd25bc994cdb9f, in chromium, firefox, webkit.

- chromium, unmutated: 600 rows ran, 0 failed, 1 skipped
- firefox, unmutated: 584 rows ran, 0 failed, 17 skipped
- webkit, unmutated: 582 rows ran, 0 failed, 19 skipped

| Mutation | Group | chromium | firefox | webkit | Engines |
| --- | --- | --- | --- | --- | --- |
| W-1: useRovingTabindex's slotchange listener tied to the connection | mechanism | as expected (11) | as expected (11) | as expected (11) |  |
| W-1: TextFieldCore's slotchange listeners tied to the connection | mechanism | as expected (11) | as expected (11) | as expected (11) |  |
| W-1: ListItemCore's lead slotchange listener tied to the connection | mechanism | as expected (2) | as expected (2) | as expected (2) |  |
| W-1: useHasSlottedPolyfill's slotchange listeners tied to the connection | mechanism | as expected (10) | as expected (10) | as expected (10) |  |
| W-2: useCheckableBehavior's host listeners tied to the connection | mechanism | as expected (2) | as expected (2) | as expected (2) |  |
| W-3: useFormActivation submits in a click listener on the host, tied to the connection | mechanism | as expected (4) | as expected (4) | as expected (4) |  |
| W-3: useFormActivation's submit listener lives for one submit event | mechanism | as expected (1) | as expected (1) | as expected (1) |  |
| W-4: useCheckableBehavior's command fires input and change while out | engine | as expected (1) | missed (0) | as expected (1) | **differs** |
| W-4: useSwitchBehavior's command fires input and change while out | engine | as expected (1) | missed (0) | as expected (1) | **differs** |
| W-4: mx-filter-chip's command fires input and change while out | engine | as expected (1) | missed (0) | as expected (1) | **differs** |
| W-4: useFormActivation submits and resets while out | engine | as expected (1) | missed (0) | as expected (1) | **differs** |
| W-5: mx-select opens its menu while out | mechanism | as expected (1) | as expected (1) | as expected (1) |  |
| W-5: the tooltip shows while out | mechanism | as expected (1) | as expected (1) | as expected (1) |  |
| W-5: the ripple starts while out | mechanism | as expected (6) | as expected (6) | as expected (6) |  |
| W-9, W-11: mx-button doesn't call useClickActivation | mechanism | as expected (6) | as expected (6) | as expected (6) |  |
| W-9, W-11: mx-icon-button doesn't call useClickActivation | mechanism | as expected (2) | as expected (2) | as expected (2) |  |
| W-10: useClickActivation replaces a cancelled click | mechanism | as expected (2) | as expected (2) | as expected (2) |  |

Groups: mechanism 13, engine 4, doubted 0, other 0.

An outcome other than _as expected_, or a mutation that differs between engines, is the reviewer’s to judge.

## Each mutation

### W-1: useRovingTabindex's slotchange listener tied to the connection, chromium: as expected

- expected fails: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > should choose the tab stop in a host that was built while out; packages/core/tests/controllers/useRovingTabindex.browser.test.ts > cloned before the first connect; packages/core/tests/controllers/useRovingTabindex.browser.test.ts > cloned while the host is out; packages/material-x/tests/slotted-content.browser.test.ts > first button is remo… should have one tab stop when the content changes while it is out of the document
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned before the first connect should manage every clone
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned before the first connect should move between the clones with an arrow key
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned before the first connect should manage a clone after a created item
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned before the first connect should give the tab stop to a clone before a created item
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned while the host is out should manage every clone
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned while the host is out should move between the clones with an arrow key
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned while the host is out should manage a clone after a created item
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned while the host is out should give the tab stop to a clone before a created item
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items that cannot take focus hidden should choose the tab stop in a host that was built while out
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items that cannot take focus disabled should choose the tab stop in a host that was built while out
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-connected-button-group buttons with the rest after the first button is remo… should have one tab stop when the content changes while it is out of the document

### W-1: useRovingTabindex's slotchange listener tied to the connection, firefox: as expected

- expected fails: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > should choose the tab stop in a host that was built while out; packages/core/tests/controllers/useRovingTabindex.browser.test.ts > cloned before the first connect; packages/core/tests/controllers/useRovingTabindex.browser.test.ts > cloned while the host is out; packages/material-x/tests/slotted-content.browser.test.ts > first button is remo… should have one tab stop when the content changes while it is out of the document
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned before the first connect should manage every clone
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned before the first connect should move between the clones with an arrow key
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned before the first connect should manage a clone after a created item
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned before the first connect should give the tab stop to a clone before a created item
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned while the host is out should manage every clone
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned while the host is out should move between the clones with an arrow key
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned while the host is out should manage a clone after a created item
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned while the host is out should give the tab stop to a clone before a created item
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items that cannot take focus hidden should choose the tab stop in a host that was built while out
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items that cannot take focus disabled should choose the tab stop in a host that was built while out
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-connected-button-group buttons with the rest after the first button is remo… should have one tab stop when the content changes while it is out of the document

### W-1: useRovingTabindex's slotchange listener tied to the connection, webkit: as expected

- expected fails: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > should choose the tab stop in a host that was built while out; packages/core/tests/controllers/useRovingTabindex.browser.test.ts > cloned before the first connect; packages/core/tests/controllers/useRovingTabindex.browser.test.ts > cloned while the host is out; packages/material-x/tests/slotted-content.browser.test.ts > first button is remo… should have one tab stop when the content changes while it is out of the document
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned before the first connect should manage every clone
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned before the first connect should move between the clones with an arrow key
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned before the first connect should manage a clone after a created item
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned before the first connect should give the tab stop to a clone before a created item
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned while the host is out should manage every clone
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned while the host is out should move between the clones with an arrow key
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned while the host is out should manage a clone after a created item
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items upgraded after the slot change cloned while the host is out should give the tab stop to a clone before a created item
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items that cannot take focus hidden should choose the tab stop in a host that was built while out
  - failed: packages/core/tests/controllers/useRovingTabindex.browser.test.ts > useRovingTabindex items that cannot take focus disabled should choose the tab stop in a host that was built while out
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-connected-button-group buttons with the rest after the first button is remo… should have one tab stop when the content changes while it is out of the document

### W-1: TextFieldCore's slotchange listeners tied to the connection, chromium: as expected

- expected fails: packages/material-x/tests/slotted-content.browser.test.ts > should name the control when the label; packages/material-x/tests/slotted-content.browser.test.ts > should describe the control when the content
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field label should name the control when the label changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field label should name the control when the label is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field label should not name the control when the label is removed while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the support slot should describe the control when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the support slot should describe the control when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the counter slot should describe the control when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the counter slot should describe the control when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the support slot should describe the control when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the support slot should describe the control when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the counter slot should describe the control when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the counter slot should describe the control when the content is there in a task before its first con…

### W-1: TextFieldCore's slotchange listeners tied to the connection, firefox: as expected

- expected fails: packages/material-x/tests/slotted-content.browser.test.ts > should name the control when the label; packages/material-x/tests/slotted-content.browser.test.ts > should describe the control when the content
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field label should name the control when the label changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field label should name the control when the label is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field label should not name the control when the label is removed while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the support slot should describe the control when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the support slot should describe the control when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the counter slot should describe the control when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the counter slot should describe the control when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the support slot should describe the control when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the support slot should describe the control when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the counter slot should describe the control when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the counter slot should describe the control when the content is there in a task before its first con…

### W-1: TextFieldCore's slotchange listeners tied to the connection, webkit: as expected

- expected fails: packages/material-x/tests/slotted-content.browser.test.ts > should name the control when the label; packages/material-x/tests/slotted-content.browser.test.ts > should describe the control when the content
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field label should name the control when the label changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field label should name the control when the label is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field label should not name the control when the label is removed while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the support slot should describe the control when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the support slot should describe the control when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the counter slot should describe the control when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the counter slot should describe the control when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the support slot should describe the control when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the support slot should describe the control when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the counter slot should describe the control when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the counter slot should describe the control when the content is there in a task before its first con…

### W-1: ListItemCore's lead slotchange listener tied to the connection, chromium: as expected

- expected fails: packages/material-x/tests/slotted-content.browser.test.ts > should give the item its height and no leading space
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-list-item large leading image should give the item its height and no leading space when the image changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-list-item large leading image should give the item its height and no leading space when the image is there in a task before its first con…

### W-1: ListItemCore's lead slotchange listener tied to the connection, firefox: as expected

- expected fails: packages/material-x/tests/slotted-content.browser.test.ts > should give the item its height and no leading space
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-list-item large leading image should give the item its height and no leading space when the image changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-list-item large leading image should give the item its height and no leading space when the image is there in a task before its first con…

### W-1: ListItemCore's lead slotchange listener tied to the connection, webkit: as expected

- expected fails: packages/material-x/tests/slotted-content.browser.test.ts > should give the item its height and no leading space
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-list-item large leading image should give the item its height and no leading space when the image changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-list-item large leading image should give the item its height and no leading space when the image is there in a task before its first con…

### W-1: useHasSlottedPolyfill's slotchange listeners tied to the connection, chromium: as expected

- expected fails: packages/material-x/tests/slotted-content.browser.test.ts > should be shown when the content
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the support slot should be shown when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the support slot should be shown when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the counter slot should be shown when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the counter slot should be shown when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the support slot should be shown when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the support slot should be shown when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the counter slot should be shown when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the counter slot should be shown when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-list-item large leading image should give the item its height and no leading space when the image changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-list-item large leading image should give the item its height and no leading space when the image is there in a task before its first con…

### W-1: useHasSlottedPolyfill's slotchange listeners tied to the connection, firefox: as expected

- expected fails: packages/material-x/tests/slotted-content.browser.test.ts > should be shown when the content
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the support slot should be shown when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the support slot should be shown when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the counter slot should be shown when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the counter slot should be shown when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the support slot should be shown when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the support slot should be shown when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the counter slot should be shown when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the counter slot should be shown when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-list-item large leading image should give the item its height and no leading space when the image changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-list-item large leading image should give the item its height and no leading space when the image is there in a task before its first con…

### W-1: useHasSlottedPolyfill's slotchange listeners tied to the connection, webkit: as expected

- expected fails: packages/material-x/tests/slotted-content.browser.test.ts > should be shown when the content
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the support slot should be shown when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the support slot should be shown when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the counter slot should be shown when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-text-field supporting content in the counter slot should be shown when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the support slot should be shown when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the support slot should be shown when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the counter slot should be shown when the content changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-multiline-text-field supporting content in the counter slot should be shown when the content is there in a task before its first con…
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-list-item large leading image should give the item its height and no leading space when the image changes while it is out of the document
  - failed: packages/material-x/tests/slotted-content.browser.test.ts > mx-list-item large leading image should give the item its height and no leading space when the image is there in a task before its first con…

### W-2: useCheckableBehavior's host listeners tied to the connection, chromium: as expected

- expected fails: packages/material-x/tests/checkbox/checkbox.browser.test.ts > should give a capture listener added before the first connection one click for each click(); packages/material-x/tests/checkbox/checkbox.browser.test.ts > should give a capture listener added before a move one click for each click()
  - failed: packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox's host listeners should give a capture listener added before the first connection one click for each click()
  - failed: packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox's host listeners should give a capture listener added before a move one click for each click()

### W-2: useCheckableBehavior's host listeners tied to the connection, firefox: as expected

- expected fails: packages/material-x/tests/checkbox/checkbox.browser.test.ts > should give a capture listener added before the first connection one click for each click(); packages/material-x/tests/checkbox/checkbox.browser.test.ts > should give a capture listener added before a move one click for each click()
  - failed: packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox's host listeners should give a capture listener added before the first connection one click for each click()
  - failed: packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox's host listeners should give a capture listener added before a move one click for each click()

### W-2: useCheckableBehavior's host listeners tied to the connection, webkit: as expected

- expected fails: packages/material-x/tests/checkbox/checkbox.browser.test.ts > should give a capture listener added before the first connection one click for each click(); packages/material-x/tests/checkbox/checkbox.browser.test.ts > should give a capture listener added before a move one click for each click()
  - failed: packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox's host listeners should give a capture listener added before the first connection one click for each click()
  - failed: packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox's host listeners should give a capture listener added before a move one click for each click()

### W-3: useFormActivation submits in a click listener on the host, tied to the connection, chromium: as expected

- expected fails: packages/core/tests/controllers/useFormActivation.browser.test.ts > should not submit the form for a host's click that a listener added after the connection cancelled; packages/core/tests/controllers/useFormActivation.browser.test.ts > should not submit the form for a button's click that a listener added after the connection cancelled; packages/core/tests/controllers/useFormActivation.browser.test.ts > should not submit the form for a click that a listener added after a move cancelled; packages/material-x/tests/button/button.browser.test.ts > should not submit the form for a click that a listener added after the connection cancelled
  - failed: packages/core/tests/controllers/useFormActivation.browser.test.ts > useFormActivation should not submit the form for a host's click that a listener added after the connection cancelled
  - failed: packages/core/tests/controllers/useFormActivation.browser.test.ts > useFormActivation should not submit the form for a button's click that a listener added after the connection cancelled
  - failed: packages/core/tests/controllers/useFormActivation.browser.test.ts > useFormActivation should not submit the form for a click that a listener added after a move cancelled
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button's form activation should not submit the form for a click that a listener added after the connection cancelled

### W-3: useFormActivation submits in a click listener on the host, tied to the connection, firefox: as expected

- expected fails: packages/core/tests/controllers/useFormActivation.browser.test.ts > should not submit the form for a host's click that a listener added after the connection cancelled; packages/core/tests/controllers/useFormActivation.browser.test.ts > should not submit the form for a button's click that a listener added after the connection cancelled; packages/core/tests/controllers/useFormActivation.browser.test.ts > should not submit the form for a click that a listener added after a move cancelled; packages/material-x/tests/button/button.browser.test.ts > should not submit the form for a click that a listener added after the connection cancelled
  - failed: packages/core/tests/controllers/useFormActivation.browser.test.ts > useFormActivation should not submit the form for a host's click that a listener added after the connection cancelled
  - failed: packages/core/tests/controllers/useFormActivation.browser.test.ts > useFormActivation should not submit the form for a button's click that a listener added after the connection cancelled
  - failed: packages/core/tests/controllers/useFormActivation.browser.test.ts > useFormActivation should not submit the form for a click that a listener added after a move cancelled
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button's form activation should not submit the form for a click that a listener added after the connection cancelled

### W-3: useFormActivation submits in a click listener on the host, tied to the connection, webkit: as expected

- expected fails: packages/core/tests/controllers/useFormActivation.browser.test.ts > should not submit the form for a host's click that a listener added after the connection cancelled; packages/core/tests/controllers/useFormActivation.browser.test.ts > should not submit the form for a button's click that a listener added after the connection cancelled; packages/core/tests/controllers/useFormActivation.browser.test.ts > should not submit the form for a click that a listener added after a move cancelled; packages/material-x/tests/button/button.browser.test.ts > should not submit the form for a click that a listener added after the connection cancelled
  - failed: packages/core/tests/controllers/useFormActivation.browser.test.ts > useFormActivation should not submit the form for a host's click that a listener added after the connection cancelled
  - failed: packages/core/tests/controllers/useFormActivation.browser.test.ts > useFormActivation should not submit the form for a button's click that a listener added after the connection cancelled
  - failed: packages/core/tests/controllers/useFormActivation.browser.test.ts > useFormActivation should not submit the form for a click that a listener added after a move cancelled
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button's form activation should not submit the form for a click that a listener added after the connection cancelled

### W-3: useFormActivation's submit listener lives for one submit event, chromium: as expected

- expected fails: packages/core/tests/controllers/useFormActivation.browser.test.ts > should name another button as the submitter of the form's next submission after a refused one
  - failed: packages/core/tests/controllers/useFormActivation.browser.test.ts > useFormActivation should name another button as the submitter of the form's next submission after a refused one

### W-3: useFormActivation's submit listener lives for one submit event, firefox: as expected

- expected fails: packages/core/tests/controllers/useFormActivation.browser.test.ts > should name another button as the submitter of the form's next submission after a refused one
  - failed: packages/core/tests/controllers/useFormActivation.browser.test.ts > useFormActivation should name another button as the submitter of the form's next submission after a refused one

### W-3: useFormActivation's submit listener lives for one submit event, webkit: as expected

- expected fails: packages/core/tests/controllers/useFormActivation.browser.test.ts > should name another button as the submitter of the form's next submission after a refused one
  - failed: packages/core/tests/controllers/useFormActivation.browser.test.ts > useFormActivation should name another button as the submitter of the form's next submission after a refused one

### W-4: useCheckableBehavior's command fires input and change while out, chromium: as expected

- expected fails: packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox out of the document should fire one click and no input or change
  - failed: packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox out of the document should fire one click and no input or change at a click()

### W-4: useCheckableBehavior's command fires input and change while out, firefox: missed

- expected fails: packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox out of the document should fire one click and no input or change
  - missed: packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox out of the document should fire one click and no input or change at a click()

### W-4: useCheckableBehavior's command fires input and change while out, webkit: as expected

- expected fails: packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox out of the document should fire one click and no input or change
  - failed: packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox out of the document should fire one click and no input or change at a click()

### W-4: useSwitchBehavior's command fires input and change while out, chromium: as expected

- expected fails: packages/material-x/tests/button/SwitchCore.browser.test.ts > mx-switch-button out of the document should fire one click and no input or change
  - failed: packages/material-x/tests/button/SwitchCore.browser.test.ts > mx-switch-button out of the document should fire one click and no input or change at a click()

### W-4: useSwitchBehavior's command fires input and change while out, firefox: missed

- expected fails: packages/material-x/tests/button/SwitchCore.browser.test.ts > mx-switch-button out of the document should fire one click and no input or change
  - missed: packages/material-x/tests/button/SwitchCore.browser.test.ts > mx-switch-button out of the document should fire one click and no input or change at a click()

### W-4: useSwitchBehavior's command fires input and change while out, webkit: as expected

- expected fails: packages/material-x/tests/button/SwitchCore.browser.test.ts > mx-switch-button out of the document should fire one click and no input or change
  - failed: packages/material-x/tests/button/SwitchCore.browser.test.ts > mx-switch-button out of the document should fire one click and no input or change at a click()

### W-4: mx-filter-chip's command fires input and change while out, chromium: as expected

- expected fails: packages/material-x/tests/chip/chip.browser.test.ts > mx-filter-chip out of the document should fire one click and no input or change
  - failed: packages/material-x/tests/chip/chip.browser.test.ts > mx-filter-chip out of the document should fire one click and no input or change at a click()

### W-4: mx-filter-chip's command fires input and change while out, firefox: missed

- expected fails: packages/material-x/tests/chip/chip.browser.test.ts > mx-filter-chip out of the document should fire one click and no input or change
  - missed: packages/material-x/tests/chip/chip.browser.test.ts > mx-filter-chip out of the document should fire one click and no input or change at a click()

### W-4: mx-filter-chip's command fires input and change while out, webkit: as expected

- expected fails: packages/material-x/tests/chip/chip.browser.test.ts > mx-filter-chip out of the document should fire one click and no input or change
  - failed: packages/material-x/tests/chip/chip.browser.test.ts > mx-filter-chip out of the document should fire one click and no input or change at a click()

### W-4: useFormActivation submits and resets while out, chromium: as expected

- expected fails: packages/material-x/tests/button/button.browser.test.ts > should leave the form's values at a click() of type reset while out of the document
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button's form activation should leave the form's values at a click() of type reset while out of the document

### W-4: useFormActivation submits and resets while out, firefox: missed

- expected fails: packages/material-x/tests/button/button.browser.test.ts > should leave the form's values at a click() of type reset while out of the document
  - missed: packages/material-x/tests/button/button.browser.test.ts > mx-button's form activation should leave the form's values at a click() of type reset while out of the document

### W-4: useFormActivation submits and resets while out, webkit: as expected

- expected fails: packages/material-x/tests/button/button.browser.test.ts > should leave the form's values at a click() of type reset while out of the document
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button's form activation should leave the form's values at a click() of type reset while out of the document

### W-5: mx-select opens its menu while out, chromium: as expected

- expected fails: packages/material-x/tests/select/select.browser.test.ts > should report no error at a click() of its label's element
  - failed: packages/material-x/tests/select/select.browser.test.ts > mx-select out of the document should report no error at a click() of its label's element

### W-5: mx-select opens its menu while out, firefox: as expected

- expected fails: packages/material-x/tests/select/select.browser.test.ts > should report no error at a click() of its label's element
  - failed: packages/material-x/tests/select/select.browser.test.ts > mx-select out of the document should report no error at a click() of its label's element

### W-5: mx-select opens its menu while out, webkit: as expected

- expected fails: packages/material-x/tests/select/select.browser.test.ts > should report no error at a click() of its label's element
  - failed: packages/material-x/tests/select/select.browser.test.ts > mx-select out of the document should report no error at a click() of its label's element

### W-5: the tooltip shows while out, chromium: as expected

- expected fails: packages/material-x/tests/tooltip/rich-tooltip.browser.test.ts > should report no error at a click() of its anchor
  - failed: packages/material-x/tests/tooltip/rich-tooltip.browser.test.ts > a persistent rich tooltip out of the document should report no error at a click() of its anchor

### W-5: the tooltip shows while out, firefox: as expected

- expected fails: packages/material-x/tests/tooltip/rich-tooltip.browser.test.ts > should report no error at a click() of its anchor
  - failed: packages/material-x/tests/tooltip/rich-tooltip.browser.test.ts > a persistent rich tooltip out of the document should report no error at a click() of its anchor

### W-5: the tooltip shows while out, webkit: as expected

- expected fails: packages/material-x/tests/tooltip/rich-tooltip.browser.test.ts > should report no error at a click() of its anchor
  - failed: packages/material-x/tests/tooltip/rich-tooltip.browser.test.ts > a persistent rich tooltip out of the document should report no error at a click() of its anchor

### W-5: the ripple starts while out, chromium: as expected

- expected fails: packages/material-x/tests/button/button.browser.test.ts > mx-button out of the document should report no error at a click(); packages/material-x/tests/button/button.browser.test.ts > mx-icon-button out of the document should report no error at a click(); packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox out of the document should report no error at a click(); packages/material-x/tests/button/SwitchCore.browser.test.ts > mx-switch-button out of the document should report no error at a click(); packages/material-x/tests/chip/chip.browser.test.ts > mx-filter-chip out of the document should report no error at a click(); packages/material-x/tests/tooltip/rich-tooltip.browser.test.ts > should report no error at a click() of its anchor
  - failed: packages/material-x/tests/button/SwitchCore.browser.test.ts > mx-switch-button out of the document should report no error at a click()
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button out of the document should report no error at a click()
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-icon-button out of the document should report no error at a click()
  - failed: packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox out of the document should report no error at a click()
  - failed: packages/material-x/tests/chip/chip.browser.test.ts > mx-filter-chip out of the document should report no error at a click()
  - failed: packages/material-x/tests/tooltip/rich-tooltip.browser.test.ts > a persistent rich tooltip out of the document should report no error at a click() of its anchor
  - Vitest printed an error outside the rows:
    - CSSVariableError: Invalid value for --_ripple-duration on element 'mx-checkbox'
    - This error originated in "tests/checkbox/checkbox.browser.test.ts" test file. It doesn't mean the error was thrown inside the file itself, but while it was running.
    - The last test to run before this error was "should fire one click and no input or change at a click()". This means either:
    - - the error was thrown while Vitest was running this test, or
    - - the error was thrown after the test completed, and this was the most recent test at that point.
    - CSSVariableError: Invalid value for --_ripple-duration on element 'mx-filter-chip'
    - This error originated in "tests/chip/chip.browser.test.ts" test file. It doesn't mean the error was thrown inside the file itself, but while it was running.
    - The last test to run before this error was "should fire one click and no input or change at a click()". This means either:

### W-5: the ripple starts while out, firefox: as expected

- expected fails: packages/material-x/tests/button/button.browser.test.ts > mx-button out of the document should report no error at a click(); packages/material-x/tests/button/button.browser.test.ts > mx-icon-button out of the document should report no error at a click(); packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox out of the document should report no error at a click(); packages/material-x/tests/button/SwitchCore.browser.test.ts > mx-switch-button out of the document should report no error at a click(); packages/material-x/tests/chip/chip.browser.test.ts > mx-filter-chip out of the document should report no error at a click(); packages/material-x/tests/tooltip/rich-tooltip.browser.test.ts > should report no error at a click() of its anchor
  - failed: packages/material-x/tests/button/SwitchCore.browser.test.ts > mx-switch-button out of the document should report no error at a click()
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button out of the document should report no error at a click()
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-icon-button out of the document should report no error at a click()
  - failed: packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox out of the document should report no error at a click()
  - failed: packages/material-x/tests/chip/chip.browser.test.ts > mx-filter-chip out of the document should report no error at a click()
  - failed: packages/material-x/tests/tooltip/rich-tooltip.browser.test.ts > a persistent rich tooltip out of the document should report no error at a click() of its anchor
  - Vitest printed an error outside the rows:
    - CSSVariableError: Invalid value for --_ripple-duration on element 'mx-filter-chip'
    - This error originated in "tests/chip/chip.browser.test.ts" test file. It doesn't mean the error was thrown inside the file itself, but while it was running.
    - The last test to run before this error was "should fire one click and no input or change at a click()". This means either:
    - - the error was thrown while Vitest was running this test, or
    - - the error was thrown after the test completed, and this was the most recent test at that point.
    - CSSVariableError: Invalid value for --_ripple-duration on element 'mx-checkbox'
    - This error originated in "tests/checkbox/checkbox.browser.test.ts" test file. It doesn't mean the error was thrown inside the file itself, but while it was running.
    - The last test to run before this error was "should fire one click and no input or change at a click()". This means either:

### W-5: the ripple starts while out, webkit: as expected

- expected fails: packages/material-x/tests/button/button.browser.test.ts > mx-button out of the document should report no error at a click(); packages/material-x/tests/button/button.browser.test.ts > mx-icon-button out of the document should report no error at a click(); packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox out of the document should report no error at a click(); packages/material-x/tests/button/SwitchCore.browser.test.ts > mx-switch-button out of the document should report no error at a click(); packages/material-x/tests/chip/chip.browser.test.ts > mx-filter-chip out of the document should report no error at a click(); packages/material-x/tests/tooltip/rich-tooltip.browser.test.ts > should report no error at a click() of its anchor
  - failed: packages/material-x/tests/button/SwitchCore.browser.test.ts > mx-switch-button out of the document should report no error at a click()
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button out of the document should report no error at a click()
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-icon-button out of the document should report no error at a click()
  - failed: packages/material-x/tests/checkbox/checkbox.browser.test.ts > mx-checkbox out of the document should report no error at a click()
  - failed: packages/material-x/tests/chip/chip.browser.test.ts > mx-filter-chip out of the document should report no error at a click()
  - failed: packages/material-x/tests/tooltip/rich-tooltip.browser.test.ts > a persistent rich tooltip out of the document should report no error at a click() of its anchor
  - Vitest printed an error outside the rows:
    - CSSVariableError: Invalid value for --_ripple-duration on element 'mx-filter-chip'
    - This error originated in "tests/chip/chip.browser.test.ts" test file. It doesn't mean the error was thrown inside the file itself, but while it was running.
    - The last test to run before this error was "should fire one click and no input or change at a click()". This means either:
    - - the error was thrown while Vitest was running this test, or
    - - the error was thrown after the test completed, and this was the most recent test at that point.
    - CSSVariableError: Invalid value for --_ripple-duration on element 'mx-checkbox'
    - This error originated in "tests/checkbox/checkbox.browser.test.ts" test file. It doesn't mean the error was thrown inside the file itself, but while it was running.
    - The last test to run before this error was "should fire one click and no input or change at a click()". This means either:

### W-9, W-11: mx-button doesn't call useClickActivation, chromium: as expected

- expected fails: packages/material-x/tests/button/button.browser.test.ts > mx-button at its host's click() should give a capture listener above the host two clicks; packages/material-x/tests/button/button.browser.test.ts > mx-button at its host's click() should fire no click and submit nothing while its group disables it
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button should submit its associated form when activated
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button should submit its associated form by default when it has no type
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button should attribute the submission to itself as the submitter
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button should reset its associated form when activated with type reset
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button at its host's click() should give a capture listener above the host two clicks and every other listener one
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button at its host's click() should fire no click and submit nothing while its group disables it

### W-9, W-11: mx-button doesn't call useClickActivation, firefox: as expected

- expected fails: packages/material-x/tests/button/button.browser.test.ts > mx-button at its host's click() should give a capture listener above the host two clicks; packages/material-x/tests/button/button.browser.test.ts > mx-button at its host's click() should fire no click and submit nothing while its group disables it
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button should submit its associated form when activated
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button should submit its associated form by default when it has no type
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button should attribute the submission to itself as the submitter
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button should reset its associated form when activated with type reset
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button at its host's click() should give a capture listener above the host two clicks and every other listener one
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button at its host's click() should fire no click and submit nothing while its group disables it

### W-9, W-11: mx-button doesn't call useClickActivation, webkit: as expected

- expected fails: packages/material-x/tests/button/button.browser.test.ts > mx-button at its host's click() should give a capture listener above the host two clicks; packages/material-x/tests/button/button.browser.test.ts > mx-button at its host's click() should fire no click and submit nothing while its group disables it
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button should submit its associated form when activated
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button should submit its associated form by default when it has no type
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button should attribute the submission to itself as the submitter
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button should reset its associated form when activated with type reset
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button at its host's click() should give a capture listener above the host two clicks and every other listener one
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button at its host's click() should fire no click and submit nothing while its group disables it

### W-9, W-11: mx-icon-button doesn't call useClickActivation, chromium: as expected

- expected fails: packages/material-x/tests/button/button.browser.test.ts > mx-icon-button at its host's click() should give a capture listener above the host two clicks; packages/material-x/tests/button/button.browser.test.ts > mx-icon-button at its host's click() should fire no click and submit nothing while its group disables it
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-icon-button at its host's click() should give a capture listener above the host two clicks and every other listener one
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-icon-button at its host's click() should fire no click and submit nothing while its group disables it

### W-9, W-11: mx-icon-button doesn't call useClickActivation, firefox: as expected

- expected fails: packages/material-x/tests/button/button.browser.test.ts > mx-icon-button at its host's click() should give a capture listener above the host two clicks; packages/material-x/tests/button/button.browser.test.ts > mx-icon-button at its host's click() should fire no click and submit nothing while its group disables it
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-icon-button at its host's click() should give a capture listener above the host two clicks and every other listener one
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-icon-button at its host's click() should fire no click and submit nothing while its group disables it

### W-9, W-11: mx-icon-button doesn't call useClickActivation, webkit: as expected

- expected fails: packages/material-x/tests/button/button.browser.test.ts > mx-icon-button at its host's click() should give a capture listener above the host two clicks; packages/material-x/tests/button/button.browser.test.ts > mx-icon-button at its host's click() should fire no click and submit nothing while its group disables it
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-icon-button at its host's click() should give a capture listener above the host two clicks and every other listener one
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-icon-button at its host's click() should fire no click and submit nothing while its group disables it

### W-10: useClickActivation replaces a cancelled click, chromium: as expected

- expected fails: packages/core/tests/controllers/useClickActivation.browser.test.ts > should leave a click on the host that a listener above it cancelled alone; packages/material-x/tests/button/button.browser.test.ts > should not submit the form for a click that a listener above the host cancelled
  - failed: packages/core/tests/controllers/useClickActivation.browser.test.ts > useClickActivation should leave a click on the host that a listener above it cancelled alone
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button's form activation should not submit the form for a click that a listener above the host cancelled

### W-10: useClickActivation replaces a cancelled click, firefox: as expected

- expected fails: packages/core/tests/controllers/useClickActivation.browser.test.ts > should leave a click on the host that a listener above it cancelled alone; packages/material-x/tests/button/button.browser.test.ts > should not submit the form for a click that a listener above the host cancelled
  - failed: packages/core/tests/controllers/useClickActivation.browser.test.ts > useClickActivation should leave a click on the host that a listener above it cancelled alone
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button's form activation should not submit the form for a click that a listener above the host cancelled

### W-10: useClickActivation replaces a cancelled click, webkit: as expected

- expected fails: packages/core/tests/controllers/useClickActivation.browser.test.ts > should leave a click on the host that a listener above it cancelled alone; packages/material-x/tests/button/button.browser.test.ts > should not submit the form for a click that a listener above the host cancelled
  - failed: packages/core/tests/controllers/useClickActivation.browser.test.ts > useClickActivation should leave a click on the host that a listener above it cancelled alone
  - failed: packages/material-x/tests/button/button.browser.test.ts > mx-button's form activation should not submit the form for a click that a listener above the host cancelled

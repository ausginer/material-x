# Mutations: .plan/drop-use-slot-1/witnesses.mutations.ts

The code at b426ea18a056c88e11d480284079ac5812965b6a, the file and the runner at b426ea18a056c88e11d480284079ac5812965b6a, in chromium.

- chromium, unmutated: 571 rows ran, 0 failed, 1 skipped

| Mutation | Group | chromium | Engines |
| --- | --- | --- | --- |
| W-1: useRovingTabindex's slotchange listener tied to the connection | mechanism | as expected (11) |  |

Groups: mechanism 1, engine 0, doubted 0, other 0.

Every outcome is as expected, and no mutation differs between engines.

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

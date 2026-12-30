# The rule for `CONTRIBUTING.md`, _Component listeners_

The owner approved the rule on 2026-12-29, with Mx Architect Explainer. It goes to `main` in a pull request of its own that he merges, because it is project documentation ([one pull request per unit](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit)). That pull request has three files or changes, and all three are below.

## 1. The text

**Its place:** Part I, _Component listeners_, as a new item of the list, after _"**The component's listeners on its host run before every listener that the page adds…**"_ and before _"**Run work that stands in for a native control's activation behavior…**"_. The item before it says how the order comes about, and this one says which order to choose.

```md
- **When a component reacts to an event of its child, it acts either before the page's listeners or after them.** Record: `repo:RD-281`.
  - **Before,** when everything that it needs is known in advance, or when the page can change it in its listener. The page states an exception in advance, with an attribute. `mx-menu` closes at an item's `click` in this way, and an attribute on the item keeps it open.
  - **After,** when the decision depends on the outcome of the event: whether it was canceled, or where the focus went.
  - With "after", the page's listener finds the component in its old state. Check that the component survives a listener that opens a dialog, removes the element or moves the focus.
```

The sentence on `mx-menu` is true once the unit of #1170 has merged. If the rule merges first, it says _"`mx-menu` is to close"_ in place of _"`mx-menu` closes"_, or it waits.

## 2. The row of the change record

At the end of the table:

```md
| 2026-12-29 | Part I, Component listeners | **Added:** at the owner's direction, a component reacts to an event of its child either before the page's listeners or after them, and which of the two follows from what it needs to know. No document said how to choose, and three units repaired one menu that acted after them. Record: `repo:RD-281` |
```

The date is the day of the change.

## 3. The decision, `.plan/decisions/RD-281.md`

```md
#### RD-281 — A component reacts to an event of its child before the page's listeners or after them, and what it needs to know decides which

**Decided 2026-12-29 by the owner,** with Mx Architect Explainer, relayed by the coordinator, after [#1170](https://github.com/ausginer/material-x/issues/1170). Recorded by the architect. `.scripts/next-id.sh` handed out the number. **Holds** in `CONTRIBUTING.md` Part I, [_Component listeners_](../../CONTRIBUTING.md#component-listeners), from the pull request that adds it, for new code and for a change of a mechanism. The rule's text there is the decision.

**Why.** `mx-menu` waited for the outcome of an item's `click`, to learn whether the page had canceled it. The page's listener then ran while the menu was open and the item had the focus. A dialog that it opened noted the item, and the focus was lost when the dialog closed. Three designs repaired what followed, and their reviews found new cases each time. The menu needs nothing from the outcome: the page knows in advance which item keeps the menu open.

**No sweep.** The owner wants no search of the existing code for this. A component that somebody finds acting in the wrong place is a finding of its own.
```

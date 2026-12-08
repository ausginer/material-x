#### DRD-74 — The placeholder stands for the lifted visual: the library gives it the visual's margins as well as its size

**Status:** decided on 2026-12-07 by the owner, on the architect's [plan](../placeholder-footprint-1/placeholder-footprint-plan.md), for [#289](https://github.com/ausginer/material-x/issues/289) (`drag:DRF-57`). **Unimplemented:** #289 is its unit. **Implemented** by #635.

**Dated 2026-12-08 by the architect: property 4 holds when every item has the lifted visual's vertical margins,** for `reviewer-1` of #635's [feature proof](../reviews/placeholder-footprint-1/feature-proof-claude.md), on the coordinator's task. Property 4 said _"`y()`'s term holds for a block column whose vertical margins collapse on both sides of an item, with the library's placeholder and no rule of the consumer's. `DRI-14`'s **Geometry** paragraph says so, and drops "when the placeholder has the items' margins"."_ The edit is in place: it corrects the claim to the condition under which it is true, and changes nothing that the code does, which is property 1's.

- **Why the condition.** Where margins collapse, the space between two neighbors is the larger of the two margins that meet. The placeholder has the visual's margins. When every item has them too, each gap that the placeholder enters or leaves keeps the same spacing, so moving it shifts the crossed items by one distance. When an item's margins differ, the spacing beside the placeholder depends on which item it meets, and items that it didn't cross move.
- **The unit's rows agree.** _"… when the dragged row's margins differ"_ in `tests/y-geometry.browser.test.ts`, and _"… but the dragged one's"_ in `tests/equivalence-check.browser.test.ts`, report a collapsing column whose dragged row has no margins among rows with `6px` and `10px`, and pass in the three engines. Witness 4's column, `margin: 8px 0` on each row, meets the condition. `y()`'s JSDoc already stated it.

**Decided on 2026-12-07 by the owner,** with answer (a) to the plan's Q1. Mx Architect Explainer relayed the answer, the owner confirmed it to the coordinator, and the coordinator relayed it. Recorded by the architect on `drag/placeholder-footprint-1`, from `main` at `614c22266`. `.scripts/next-id.sh` handed out the number. The architect's ruling on a visual that isn't the item, in the plan, was made before the question, holds with either answer, and is property 2.

**The owner's answer,** as the coordinator relayed it: (a). At the grab, the library reads the visual's computed margins and writes them inline on the placeholder, with its size, as the plan states. There is no callback or other API to change the placeholder's inline geometry until a real consumer needs one. The owner's concern was that the library shouldn't nanny the consumer. What settled it, in Mx Architect Explainer's reading:

- rows with margins are valid use;
- the placeholder is state that the library creates (`CONTRIBUTING.md` §1.1);
- the library already copies the visual's size.

The architect's ruling, that the library doesn't repair an item's own footprint when the visual isn't the item, stands.

**The reading,** in the plan's [_Readings_](../placeholder-footprint-1/placeholder-footprint-plan.md), with the source at `614c22266`, in Playwright's Chromium, Firefox and WebKit:

- **In every list read whose rows have margins and whose visual is the item, the bare placeholder jumps and a mirrored one doesn't.** Bare, 20 of 36 cases jump, by the margin, 8 or 16 px, at a lift, a key move, a drop and `Escape`. Mirrored, none of 42 cases jump.
- **Mirrored margins collapse as the item's did.** The bare block column with `margin: 8px 0` fails the suite's geometry oracle at a pointer drop. The mirrored one passes it.
- **The margins to mirror are the visual's.** A visual with margins of its own, in an item with no footprint, jumps when bare and holds when mirrored.
- **A visual that isn't the item leaves the item in the list as a box,** which no form of the placeholder removes. Mirroring doesn't change that.

**Properties.**

1. **At activation, `sortable` reads the lifted visual's four computed margins and writes them inline on the placeholder, with its size.**
   - **Timing.** It reads them before the lift writes its inline geometry on the visual.
   - **Which placeholders.** It writes them on the default placeholder and on a factory's.
   - **What gets replaced.** The written margins replace a margin that the factory's element has inline, and outrank a `[data-drag-placeholder]` rule that isn't `!important`. `DRI-15`'s mechanics of the placeholder gain the margins.
2. **The placeholder stands for the lifted visual, and never for the item.** With a visual that isn't the item, the item stays in the list, holds the visual and keeps its box, its cell and its gaps. The library removes none of that.
   - **Where rows hold.** The rows are drawn without a jump only where the item takes no space without its visual and adds no gap. That means no padding, border or size of its own, in a list with no gap, and not a grid.
   - **Where they jump.** Elsewhere, the rows jump at a lift, a key move, a drop and a release, by the item's footprint, by a gap, or by a grid cell. In a grid, that is a row to the next cell.
   - **What the contract says.** `DRI-22`'s limit states this, with the remedy: make the item the visual, or give the item nothing of its own outside the visual.
3. **No callback, option or other API changes the placeholder's inline geometry,** its size or its margins, until a real consumer needs one. A consumer that wants other margins on the placeholder uses `!important`.
4. **`y()`'s term holds for a block column whose vertical margins collapse on both sides of an item, when every item has the lifted visual's vertical margins,** with the library's placeholder and no rule of the consumer's. A column whose items' margins differ from the visual's stays outside the term. `DRI-14`'s **Geometry** paragraph says so, and replaces _"when the placeholder has the items' margins"_ with that condition.
5. **The cost** is about 34 to 48 B of Brotli in each `sortable` composition, and nothing in `draggable`, the lift, `freeDrag` or the examples. The implementing unit raises those ceilings by what the bench reads.
   - **When it stops.** A rise above 60 B in a composition, or any rise outside `sortable`'s compositions, returns to the architect.
   - **The read.** It is one computed-style read at activation, with no write between it and the lift's own read, and no resolution or sample reads more (`DRI-17` stands).

**Why.** In a list whose rows have margins, the library's default placeholder draws a jump at every operation, and such a list is ordinary.

- **The term is already the library's.** `DRI-14` names the placeholder's margins as what makes a collapsing column meet `y()`'s term.
- **So is the state.** The placeholder is state that the library creates and already sizes from the visual, so its margins are the library's to get right (`CONTRIBUTING.md` §1.1).
- **The price is small.** For about 45 B, the default draws what the consumer's rule drew before.

**Costs.**

- **The bytes and the read** of property 5.
- **The placeholder's margins are no longer the consumer's.** A factory that sets them inline, or a `[data-drag-placeholder]` rule that sets them without `!important`, loses to the library's write. Nothing in the repository sets them, `mx-sortable-list` included, whose rows have no margins. `@ydinjs/drag` is unreleased.
- **The placeholder has the dragged visual's margins,** in a list whose rows' margins differ from one another. That is what the dragged row took with it.

**Not adopted.**

- **(b), the consumer's rule, as before.** It costs 0 B. A list that leaves the rule out jumps 8 to 16 px at every lift, key move, drop and release, and a collapsing column stays outside `y()`'s term. The owner chose (a).
- **Mirroring in the lift,** which the plan's first trial priced. It costs 29 to 33 B in `draggable + lift`, `freeDrag` and the examples that lift, none of which has a placeholder.
- **P1, Mx Architect Explainer's proposal, which the architect ruled on:** a factory's element that arrives with an inline margin would keep it, as `repo:RD-73`'s consumer's value stands.
  - **Its price.** Measured against a write without it, a test of the `margin` shorthand costs 0 to 5 B of Brotli ([reading](../placeholder-footprint-1/checks/size-trials.txt)). Then a factory's element keeps its margins only when all four sides are set. A test of each side costs 18 to 21 B.
  - **Why not.** P1 is a way for the consumer to change the placeholder's inline geometry, which property 3 defers until a real consumer needs one. It is recorded here, with its price, for when one does.
- **Hiding the item, `display: contents` on it, or moving it in place of the placeholder,** for a visual that isn't the item. The plan's [_What the placeholder stands for_](../placeholder-footprint-1/placeholder-footprint-plan.md) says why:
  - hiding the item hides the visual;
  - an element with no box loses its focus and, in some engines, its role (`DRI-12`);
  - the order is the consumer's (`DRI-14`).

**Questions.**

- **Q1, who gives the placeholder the rows' margins?** Answered (a) by the owner on 2026-12-07. The question, its options, their costs and the recommendation are the plan's [Q1](../placeholder-footprint-1/placeholder-footprint-plan.md), which the plan keeps as it was asked.

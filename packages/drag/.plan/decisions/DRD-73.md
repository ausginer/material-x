#### DRD-73 — The lift writes against the user agent's `[popover]` style only what promotion changed, and keeps the visual's custom-property transitions

**Status:** decided on 2026-11-30 by the architect, on `drag/lift-styles-1`, for #373, with the owner's answers to the [plan](../lift-styles-1/lift-styles-plan.md)'s Q1 (a) and Q2 (a) the same day (the note at the end). **Implemented** by [#387](https://github.com/ausginer/material-x/pull/387).

**Decided on 2026-11-30 by the architect, on `drag/lift-styles-1` from `main` at `bcc15498e`, on the owner's answers to Q1 and Q2.** For [#373](https://github.com/ausginer/material-x/issues/373), which is `repo:RD-78`'s Q3 (a): a reading of the three `!important` declarations in `mx-list-item` and `mx-sortable-list`, which outrank the inline styles that the lift writes. The owner, translated, relayed by the coordinator: _"first of all we need to understand whether we're overriding the UA (maybe `all: unset` instead of `!important` would be enough), or aiming at yet another preflight."_ `.scripts/next-id.sh` handed out the number.

**The reading.** The user agent's style for `[popover]` sets `position: fixed`, `inset: 0`, `width` and `height` to `fit-content`, `margin: auto`, `border: solid`, `padding: 0.25em`, `overflow: auto`, `color: CanvasText` and `background-color: Canvas` (HTML's rendering section). The lift writes the geometry inline for its own positioning: position, inset, size, margin and `box-sizing`. Against the other five, `padding`, `border`, `overflow`, `color` and `background-color` (`UA_PROPS`), it copies each one's computed value from before promotion into the visual's inline style.

- **What promotion changes is only what no author rule sets.** A user-agent rule loses to every author declaration, a shadow tree's `:host` rules included. In Chromium, Firefox and WebKit ([reading](../lift-styles-1/checks/lift-styles.txt), [probe](../lift-styles-1/probes/lift-styles.mjs)):
  - On a `div` with no author style, promotion changes all of them.
  - On an element whose `:host` sets `background` and `color`, as a static `mx-list-item`'s does, it changes `padding`, the border's width and style, and `overflow`, and not `color` or `background-color`.
- **The copies target the user agent's style, and they also hit the author's.** An inline declaration outranks every rule that isn't `!important`. So a copy of a property that the visual's own rules set freezes it for the whole lift, and none of the visual's state rules can change it. The sortable list's reorder colors are `!important` for that reason alone. Its rule repeats the item's own `:host` declarations of `background` and `color`, which would follow the reorder tokens' custom properties if nothing were inline.
- **`all: unset` in a stylesheet loses to the inline copies, and no stylesheet can replace them.** An inline `revert` rolls back to the user agent's origin, which is the `[popover]` style itself. An inline `unset` overrides the author's rules as the copies do. A stylesheet that the lift added to the document would outrank the visual's `:host` rules, because for normal declarations the outer tree wins, and so it would be another preflight on the visual. **The one write that reaches only the user agent's rule is a copy of the properties that promotion changed.**
- **`transition: none` isn't about the user agent's style,** because `[popover]` sets no transition. It keeps the visual's transitions from animating the lift's own writes, so that the visual stays under the pointer (`DRI-9`'s row _authored transitions_). It also stops every transition the visual has, among them `mx-list-item`'s `--_level`, which carries its elevation and which the lift never writes. The item's `:host(:popover-open)` transition is `!important` for that reason alone.

**Properties.**

1. **At promotion, the lift copies inline only the `UA_PROPS` whose computed value promotion changed,** with the value from before. It reads them before its first write, as today, and once more after `showPopover`, all in one read. A property that promotion didn't change gets no inline declaration, so the visual's own rules keep it for the whole lift. The rendering at promotion is the same as today's (Q1 (a)).
   - **Cost:** the second read takes one style recalculation at activation, and no sample reads more (`DRI-17` stands).
2. **The lift's inline transition keeps the visual's own transitions of custom properties,** each with its duration, timing function, delay and behavior, and drops every other entry, `all` included. With none left, it is `none`, as today. The lift never writes a custom property, so none of its writes animates (Q2 (a)).
3. **`DRI-9`'s ownership stands:** the lift owns the inline declarations it writes, and the release restores them as today. The contract's list of what it writes changes: padding, border, overflow, `color` and `background-color` only where promotion changed them, and the transitions of everything but custom properties.
4. **The visual's rendering is preserved** (the contract's _Lift_), as today, against the user agent's style and against a page rule that matches only while the visual is a popover, such as `[popover] { background: red }`.

**In `@ydinjs/material-x`, under `repo:RD-78`'s rule** (no `!important` against what isn't the component's own), and minting no decision there:

- `list/styles/item/main.styles.css` loses its `:host(:popover-open)` rule. The `:host` transition on `--_level` runs while the item is lifted.
- `list/styles/sortable/main.styles.css` loses its rule on `::slotted(mx-list-item:state(drag))`. The item's own `:host` `background` and `color` read the custom properties that the reorder tokens set on the lifted item.
- **A page's `background-color` or `color` on an `mx-list-item` applies over the reorder colors,** as `RD-78` has it for every page rule. Today the list's `!important` outranks it, and `sortable-list.ts` documents that.

**Why.** The owner's direction, in `RD-78` and its Q3: no `!important` as a fix for wrong modelling. The modelling error is the lift's: it wrote over the visual's author styles in order to undo a user-agent style that those styles had already undone. Written only where promotion changed something, the copies have exactly the user agent's reach. The lift never writes a custom property, so stopping its transitions protects none of the lift's writes.

**Costs.**

- **A page's rule that matches only popovers and sets `color` or `background-color`** reaches the lifted item, so the lift copies the resting colors inline, and that item shows no reorder colors. Today the `!important` shows them. The row _should keep a static item's own background-color and color with a page rule for popovers_ holds as before.
- **The lift's code grows** by the second read and the filter, in every composition that lifts. The plan's size gate reads it.
- **A transition of a standard property that the lift doesn't write, such as `opacity`, still stops** during the lift, as today.

**Not adopted.**

- **An option of `acquire`, or a mark on the visual, that turns the copies or the transition off.** It adds a member, which `Lifter` may not grow without a decision, and it asks the consumer to know which user-agent style promotion brings.
- **A stylesheet that the lift adds to the document.** It would be another preflight, above the visual's `:host` rules.
- **Inline `unset` or `revert`,** for the reasons in the reading.
- **Keeping the copies and the `!important`,** the state before this decision. The owner ruled against it.
- **Moving the item's elevation transition into its shadow tree.** A static item's host draws its own `box-shadow` (`core/styles/elevation/host-box.styles.css`), so the transition is the host's.

**Dated 2026-11-30 by the architect: the owner answers the plan's Q1 (a) and Q2 (a),** relayed by the coordinator. The questions were this decision's own, so the answers are part of `DRD-73` and mint no id. The decision is amended in place, because it isn't on `main`. The plan's work list is ready.

- **Q1 (a):** the lift copies only the properties that promotion changed.
- **Q2 (a):** the lift keeps the visual's transitions of custom properties and stops every other.
- **What this note changed:** the status sentence said _"proposed … Properties 1 and 2 wait for the owner's answers to the plan's Q1 and Q2."_, and the second paragraph began _"Proposed on 2026-11-30"_. Property 1 ended _"(Q1)"_, and property 2 _"(Q2; the plan has the wider alternative)"_. The third cost began _"Under Q2 (a), a transition"_.
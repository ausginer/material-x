# #279 r2: the layout of `trail` and `actions`, read first, reaches the plan's stopping boundary

The implementer's report on `material-x/list-item-slot-control-1`, at `0935a9eda` (`origin/main` `614c22266` merged, no change), for #279 r2 and `repo:RD-146`. The plan's _The layout_ item says to read the layout of `trail` and `actions` together, in the three engines, before choosing a grid or a flex row. Its stopping boundary applies "when the layout's reading shows that `trail`'s width rules can't be measured over both slots". That is what this reading shows, so no source has changed.

## The reading

[`probes/layout-probe.browser.test.ts.txt`](probes/layout-probe.browser.test.ts.txt) and [`probes/layout-reading.txt`](probes/layout-reading.txt) use a stand-in of an interactive item:

- a flex host;
- a native button holding `lead`, `.content` and `trail`, with the rules of `styles/item/main.styles.css`;
- an `actions` box beside the button, holding one or two 48 px icon buttons;
- a long text in `trail`.

The readings are the same in Chromium 158, Firefox 159 and WebKit 27.2. Widths are in px.

| Layout | Item | `trail` | `actions` | Both | Half of the item |
| --- | --- | --- | --- | --- | --- |
| `trail` at most 50% of the button, today's rule; one icon button | 360 | 128 | 48 | 176 | 180 |
| the same, two icon buttons | 360 | 104 | 96 | **200** | 180 |
| `trail` at most `100% - 50cqi`, the host a size container; one icon button | 360 | 76 | 48 | 124 | 180 |
| the same, two icon buttons | 360 | 28 | 96 | 124 | 180 |
| the size container, the item as wide as its contents | **0** | 9 | 48 | 57 | 0 |

- **A flex row with today's rule** measures `trail` against the button, and not against the item. `trail` and `actions` together stay within half the item only while `actions` is narrower than about the item's spaces, which is the case with one icon button. With two icon buttons they take 200 px of 360.
- **The rule over both slots needs the item's width inside the button.** In CSS, only a container unit gives it, which makes the host an inline-size container. A container's width doesn't depend on its contents, so an item in a list as wide as its contents collapses to 0 in each engine. `list.mdx` describes that list today ("In a list as wide as its contents…").
- A grid gives no other way: no track bounds the sum of two tracks, and `trail` has to stay in the button's track while `actions` stays outside it.

## The options, for the architect

1. **Property 6 measures `trail` against the native element, and bounds `actions` on its own,** for example at most half of the item, with a control in it narrowed as `trail`'s control is. That is CSS alone, and the readings above hold in each engine. Together, the two slots can take more than half of the item.
2. **The host is an inline-size container while `actions` has elements.** The rule then holds exactly, but an item with actions in a list as wide as its contents collapses. `list.mdx` would have to require a width for such a list.
3. **The item measures its `actions` slot,** with a `ResizeObserver` on its own slot, and gives `trail` the difference as a custom property. The rule then holds exactly, with no containment, at the cost of an observer per item with actions and a frame of lag.

## Found while reading, for the same ruling

**The state layer is the ripple's, and it reads the host.** Its hover is `:host(:hover)` (`core/animations/ripple/styles/main.styles.css`). Its `pointerdown`, `pointerup` and `click` listeners are on the host (`ripple.ts`). A pointer over an element of `actions`, a press on it, and Enter on it (the synthesized `click` that bubbles through the host) would draw the item's state layer and ripple. That is against property 5.

A mechanism that keeps property 5 is an optional element for `useRipple`, the native element here, outside whose composed path an event draws nothing. The list item's stylesheet would add a hover rule limited to `.host:hover`. Every other caller of `useRipple` keeps its behaviour. The plan places the state layer on the native element, but doesn't name this change to a shared helper. It is recorded so that the ruling can confirm it, or choose another mechanism.

## #607

The branch `material-x/sortable-handle-1`, read at `019433077`, moves the handle's lookup into the item. `SortableItem.handle()` returns what `sortItem`'s `handleOf` found, and the list's drag configuration asks the item instead of calling `handleOf`. The two units meet in `handleOf`'s selector alone, which this unit makes depend on the item's kind (`RD-146` property 7):

- In `sortItem`, the kind is known: an interactive item's control isn't its host.
- Until #607 lands, the drag configuration needs the kind as well.

Whichever lands second keeps #607's `handle()` route, and this unit's selector per kind inside `sortItem`.

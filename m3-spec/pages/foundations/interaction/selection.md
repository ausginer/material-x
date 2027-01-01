# Selection

This is a copy. The official page wins wherever this copy differs. Official page: <https://m3.material.io/foundations/interaction/selection>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Selection is how people interact with UI elements or choose which items to act on

- Selection is shown through changes to surface color or other visible elements
- An entire component can be selected, or just certain parts in a component
- Selection can be performed via tap, cursor, keyboard, or voice

### Resources

| Type | Link | Status |
| --- | --- | --- |
| Design | [Design Kit (Figma)](https://goo.gle/m3-design-kit) | Available |

### Selection indicators

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Selections are displayed using a check mark icon, a checkbox component, a change in surface color, or a combination.

Selections are inherited by the following components:

- Cards
- Checkboxes
- Chips
- Data tables
- Icon buttons
- List items
- Menu items
- Pickers
- Radio buttons
- Segmented buttons
- Sliders
- Switch

<!-- m3-spec:cell {"share":2} -->

![Seven types of selected components.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx3te90b-01.png?alt=media>) — 2704×1288, `just m3-spec-images foundations/interaction/selection` → `.m3-spec-cache/images/foundations/interaction/selection/tab-1-1.png`

Selected components:

1. Segmented buttons
2. Chips
3. List items
4. Checkboxes
5. Radio buttons
6. Switch
7. Slider

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The following components use an active indicator to represent which item is currently selected:

- Navigation bar
- Navigation drawer
- Navigation rail
- Tabs

The color and shape of the active indicator varies between components. In these components, only one item should be selected at a time.

<!-- m3-spec:cell {"share":2} -->

![Tabs and navigation drawer with one destination item selected. Selection is identified with an active indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx3tfixw-02.png?alt=media>) — 1352×600, `just m3-spec-images foundations/interaction/selection` → `.m3-spec-cache/images/foundations/interaction/selection/tab-1-2.png`

Selected components with active indicators:

1. Tab
2. Expanded navigation rail

<!-- /m3-spec:row -->

### Types of selection

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Touch

On touch devices, select items using:

- Long press touch or two-finger touch
- Selection shortcut, if available, such as tapping an avatar

<!-- m3-spec:cell {"share":2} -->

Video: Touch used to select 3 list items one after another. — 2704×1192, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwvoyebi-GM3-Foundations-Interaction-Selection-Guidelines-1-v01.mp4?alt=media>

Items in a list selected via touch

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Entering & exiting selection mode

To select an item and enter selection mode, long press the item or use a shortcut, such as tapping the item’s avatar. To select additional items, tap each of them.

To exit a selection mode, tap each selected item until they’re unselected, or tap an action on the toolbar.

<!-- m3-spec:cell {"share":2} -->

Video: List items are tapped to select and unselect them. — 1312×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwvozn9v-GM3-Foundations-Interaction-Selection-Guidelines-2-v02.mp4?alt=media>

Entering and exiting selection mode

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Larger selections

To select multiple items simultaneously, long press and drag across items. Don’t use this gesture combination if it's already in use to pick up and move items, like cards.

<!-- m3-spec:cell {"share":1} -->

Video: Long press and drag used to select multiple images in a photo feed. — 1312×1984, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwvp1iai-GM3-Foundations-Interaction-Selection-Guidelines-3-v01.mp4?alt=media>

**Do**

**Long press** and **drag** can be used together to select items in batches

<!-- m3-spec:cell {"share":1} -->

Video: Long press and drag combination used to move cards, but can’t be used to batch select items while in use. — 1312×1984, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwvp2p5n-GM3-Foundations-Interaction-Selection-Guidelines-4-v01.mp4?alt=media>

**Don't**

If the **long press** and **drag** combination is already in use to pick up and move components, like cards, then the combined gesture can’t also be used for selecting items in batches

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Click

On desktop, checkboxes are always visible when selection is the primary activity. When selection is secondary, checkboxes (or other indicators) are displayed:

- As a single checkbox for that item on hover
- For all items after one item is selected

To make a selection, hover over an item to reveal a checkbox. The checkbox can then be clicked.

<!-- m3-spec:cell {"share":2} -->

Video: Checkboxes being selected and unselected. — 2704×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0b935j3-GM3-Foundations-Interaction-Selection-Guidelines-5-v01.mp4?alt=media>

Checkboxes are visible by default in this table because selection is a primary activity

<!-- /m3-spec:row -->

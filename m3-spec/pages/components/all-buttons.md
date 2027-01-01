# All buttons

This is a copy. The official page wins wherever this copy differs. Official page: <https://m3.material.io/components/all-buttons>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

When choosing the right button for an action, consider the level of emphasis each button type provides

###### There are 10 types of buttons in Material 3.

![10 types of buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4kdl8gi-1.png?alt=media>) — 2048×1720, `just m3-spec-images components/all-buttons` → `.m3-spec-cache/images/components/all-buttons/tab-1-1.png`

1. Button
2. Toggle button
3. Icon button
4. Toggle icon button
5. Split button
6. Standard button group
7. Connected button group
8. Floating action button (FAB)
9. Extended FAB
10. FAB menu

### Choosing buttons

| Level of emphasis | Component | Rationale | Example actions |
| --- | --- | --- | --- |
| High emphasis: For the primary, most important, or most common action on a screen | [Extended FAB](extended-fab.md#overview), [FAB](floating-action-button.md#overview), and [FAB menu](fab-menu.md#overview) | The FAB and extended FAB are the largest and most visually prominent buttons. They’re designed for a page’s primary action. The extended FAB is best on large screens. The FAB menu provides multiple options. | Create<br>Compose<br>New thread<br>New file |
| High emphasis: For the primary, most important, or most common action on a screen | [Button (filled)](buttons.md#guidelines) | The filled button’s primary color palette makes it the most prominent button after the FAB. It’s used for final or unblocking actions in a flow. | Save<br>Confirm<br>Done |
| High emphasis: For the primary, most important, or most common action on a screen | [Split button](https://m3.material.io/m3/pages/split-button/overview) | The split button’s primary color palette and menu icon are best used for key actions with multiple options. | Send<br>Add<br>Create |
| High emphasis: For the primary, most important, or most common action on a screen | [Button group](button-groups.md#overview) | The standard button group uses color, motion, and shape to capture attention. Use it to show multiple key actions. | Back, Pause, Next |
| Medium emphasis: For important actions that don’t distract users from the main task | [Button (tonal)](buttons.md#guidelines) | The tonal button has a secondary color palette, making it less visually prominent than a regular, filled button. It can be used for final or unblocking actions, or for supporting actions. | Save<br>Confirm<br>Done |
| Medium emphasis: For important actions that don’t distract users from the main task | [Button (elevated)](buttons.md#guidelines) | The elevated button has a secondary color palette and a shadow. Only use it when a button requires visual separation from a patterned background. | Reply<br>View all<br>Add to cart<br>Take out of trash |
| Medium emphasis: For important actions that don’t distract users from the main task | [Button (outlined)](buttons.md#guidelines) | Use an outlined button for actions that need attention but aren’t the primary action, such as “See all” or “Add to cart.” This is also the button to use for giving someone the opportunity to change their mind or escape a flow. | Reply<br>View all<br>Add to cart<br>Take out of trash |
| Low emphasis: For optional or supplementary actions with the least amount of prominence |   | The connected button group shows multiple related options. Use it for changing the content visible on a page. | Walk, Bike, Drive |
| Low emphasis: For optional or supplementary actions with the least amount of prominence | [Button (text)](buttons.md#guidelines) | The text button has no outline or fill. It should be used for actions not essential to the user journey. | Learn more<br>View all<br>Change account<br>Turn on |
| Low emphasis: For optional or supplementary actions with the least amount of prominence | [Icon button](icon-buttons.md#overview) | The most compact and subtle type of button, icon buttons are used for optional supplementary actions such as “Bookmark” or “Star.” | Add to Favorites Print |

### Hierarchy

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**One high emphasis button**

Each screen should contain a single prominent button for the primary action. This high-emphasis button commands the most attention. The arrangement of on-screen elements should clearly communicate that other buttons are less important.

**Other buttons**

A product can show more than one button at a time in a layout. Use different color styles to create visual hierarchy and indicate the importance of each button.

<!-- m3-spec:cell {"share":2} -->

![3 types of hierarchy: high emphasis, medium emphasis, and low emphasis.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwl8437d-2.png?alt=media>) — 1352×600, `just m3-spec-images components/all-buttons` → `.m3-spec-cache/images/components/all-buttons/tab-1-2.png`

A button’s level of emphasis helps determine its appearance, typography, and placement

<!-- /m3-spec:row -->

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use a combination of button styles on the same screen to focus attention on a primary action, while offering alternatives.

<!-- m3-spec:cell {"share":2} -->

![Newsfeed screen with 3 different types of buttons following the emphasis hierarchy.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4k8798m-3.png?alt=media>) — 1352×1112, `just m3-spec-images components/all-buttons` → `.m3-spec-cache/images/components/all-buttons/tab-1-3.png`

1. A filled button for a high-emphasis action
2. A text button for a low-emphasis action
3. An extended FAB for the highest emphasis action

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Text button to the left of a filled button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4k87hb1-4.png?alt=media>) — 1004×600, `just m3-spec-images components/all-buttons` → `.m3-spec-cache/images/components/all-buttons/tab-1-4.png`

**Do**

For multiple actions, choose a higher-emphasis button for the more important action, such as a filled button next to a text button

<!-- m3-spec:cell {"share":1} -->

![Outlined button to the left of a filled button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4k87km1-5.png?alt=media>) — 1004×600, `just m3-spec-images components/all-buttons` → `.m3-spec-cache/images/components/all-buttons/tab-1-5.png`

**Do**

When using multiple buttons, you can place an outlined button (medium emphasis) next to a filled button (high emphasis)

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Text button to the left of an outlined button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4k87oz2-6.png?alt=media>) — 1004×600, `just m3-spec-images components/all-buttons` → `.m3-spec-cache/images/components/all-buttons/tab-1-6.png`

**Do**

When using multiple buttons, you can place a text button (low emphasis) next to an outlined button (medium emphasis)

<!-- m3-spec:cell {"share":1} -->

![Single filled button at the bottom of a mobile screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4k87stt-7.png?alt=media>) — 1004×600, `just m3-spec-images components/all-buttons` → `.m3-spec-cache/images/components/all-buttons/tab-1-7.png`

**Do**

Use a filled button on its own for a single important action

<!-- /m3-spec:row -->

![Filled button stacked above a text button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4k87x4t-8.png?alt=media>) — 2048×600, `just m3-spec-images components/all-buttons` → `.m3-spec-cache/images/components/all-buttons/tab-1-8.png`

**Don't**

Avoid placing a button below another button if there's space to place them side-by-side

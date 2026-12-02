# Inputs

This is a copy. The official page wins wherever this copy differs. Official page: <https://m3.material.io/foundations/interaction/inputs>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-11-19_06-20-01⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-11-19_06-20-01, pulled on 2026-12-02.

Inputs are devices that provide interactive control of an app. Common inputs include a mouse, keyboard, or touchpad.

- Design for touch, keyboard, and mouse interactions
- Embrace multiple input methods and gestures within your app

![Editing interface on a large screen device. The selected text is highlighted and the text cursor is visible.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwvoasbb-1.png?alt=media>) — 2048×960, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-1.png`

Designing for inputs allows people to use the inputs they prefer, like a mouse to highlight text on a tablet

### External inputs for devices

People can use external inputs like a mouse, keyboard, or stylus with their phone, tablet, foldable, TV, laptop, or desktop computer. When someone connects an external input to their device, they expect it to behave in familiar and useful ways. Designing for different input methods can make a product more usable and accessible on all screen sizes.

#### Common features of external inputs

##### **Mouse**

- Left and right click
- Mouse wheel
- Extra buttons

##### **Trackpad**

- Left and right click
- Gestures
- Haptics

##### **Physical keyboard**

- Replaces virtual keyboard
- Media keys
- Modifier keys

![Image of a mouse.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm4781mpt-2.png?alt=media>) — 656×480, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-2.png`

![Image of a laptop keyboard and trackpad.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwvoce8y-3.png?alt=media>) — 656×480, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-3.png`

![Image of a keyboard.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwvocxli-4.png?alt=media>) — 656×480, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-4.png`

#### Input device behaviors

Depending on the input device, designers and developers can implement behaviors that meet standard conventions and user expectations.

| Input device action | Anticipated behavior |
| --- | --- |
| Mouse and trackpad movement | Show a mouse cursor on the screen |
| Primary click | Treat mouse clicks differently than touch events |
| Secondary click | Activate context menus |
| Hover | Change component states |
| Highlight | Allow text to be selected by the mouse cursor |
| Mouse wheel and trackpad two finger drag | Scroll list vertically and horizontally |
| Trackpad pinch | Zoom an element or page |
| Physical keyboard | Hide and show on screen keyboard |

### Mouse and cursor interactions

When an external mouse input device is used, a mouse cursor should be shown, regardless of the device type.  
A mouse may be connected to tablets, laptops, phones, foldables, and more. On some devices, it's possible to use an external input device simultaneously with touch input.  
On devices that don't specifically recognize mouse or stylus input, the mouse is treated as touch input.

#### Primary click

A mouse click or stylus tap should demonstrate the same feedback as touch input. One example of this is showing the ripple for a pressed state.

![A view of a display with a visible mouse cursor.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm47884lw-Frame%201321316889.png?alt=media>) — 1352×1028, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-5.png`

A visible mouse cursor is seen when the external input is connected

#### Secondary click

##### Context menus

A secondary click (whether using a single button or two fingers on a trackpad) should activate a context menu. The context menu shows additional options for the object that's clicked. See [menus](../../components/menus.md#overview) for more usage and guidelines.

![A context menu pop up from a link with the options: Open link in new window, Save link as, Copy link location, and Inspect.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwvoetuu-6.png?alt=media>) — 2048×1318, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-6.png`

The context menu should appear when right clicking with a mouse or trackpad

#### Hover

When using a mouse cursor, help users discover interactive objects by enabling visual changes. When the mouse rests on an interactive element, the hover state is a valuable cue for interaction. See [states](states.md#applying-states) for styles and guidelines.  
Hovering with a cursor (or stylus) should also invoke tooltips when applicable. See [tooltips](../../components/tooltips.md#overview) for guidance.

![Icon button, floating action button, and menu items in their hovered and not hovered states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwvofwmm-7.png?alt=media>) — 1352×1120, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-7.png`

1. Components without a hover state
2. Components with a hover state change applied

#### Cursors

Cursors appear when using external input devices like a mouse or trackpad. The cursor can change to communicate more information about interactive elements.

##### Pointer

By default, external input control should be rendered as a pointer.

![A cursor rendered as a pointer.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm478zll6-8.png?alt=media>) — 1352×1028, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-8.png`

1. A pointer provides a visible indicator for input controls

##### Hand

The cursor should appear as a hand to indicate links or linked images.

![A link cursor (hand) shown when hovering over a linked image.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwvogkod-8.png?alt=media>) — 1352×1028, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-9.png`

1. The hand cursor is used for links and clickable images

##### Resize arrows

The cursor should change to resize arrows on the boundaries of resizable elements.

![A cursor at the edge of the screen as resize arrows.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm4793i0f-8%20(1).png?alt=media>) — 1352×1028, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-10.png`

1. Resize arrows indicate an element can be resized

##### I-beam

The cursor should appear as an I-beam when hovering on text. When manipulating editable text, the following interactions apply:

- Single click places the cursor
- Double click selects a word
- Triple click selects a paragraph
- Single click deselects text and repositions the cursor

![I-beam cursor hovering over selectable text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm4798kwo-9.png?alt=media>) — 1352×1028, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-11.png`

1. An I-beam cursor indicates selectable text

#### Text selection

When selecting text using a mouse, trackpad, or stylus:

- Highlight the selected area using a single color
- Don’t show touch controls next to the highlighted area

![Highlighted text in a single color.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm479c91z-12%20(1).png?alt=media>) — 1352×1028, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-12.png`

1. Selected text shows a visible highlight

#### Text selection with touch control

When interacting using touch, always show touch controls, even if other inputs are connected.  
When using a mouse, trackpad, or stylus, show the I-beam and context menu, even if it's a touch device.

![Touch controls are produced on selected text, with mouse and trackpad detected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm48p2zdz-13%20(2).png?alt=media>) — 1020×1044, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-13.png`

When using a touchscreen to select text, show touch controls

![Selected text with a context menu, with mouse and trackpad detected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm48p38qk-14%20(2).png?alt=media>) — 1020×1044, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-14.png`

When using a mouse, trackpad, or stylus to select text, use the right-click context menu

#### Stylus input

When using a stylus, cursors are usually not necessary, unless they communicate tool properties such as brush size or shape.

![A cursor rendered as a circle.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm48p68lr-12%20(2).png?alt=media>) — 1352×1028, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-15.png`

1. The circle cursor indicates the selected stylus tool and size

### Mouse wheel and trackpad gestures

When an external mouse or touchpad is used, the mouse wheel and trackpad gesture allow more actions.

#### Vertical scroll

When a cursor is positioned on a list, the mouse wheel and two-finger touchpad gesture should allow vertical scrolling of the list.

Video: Stationary cursor over a scrolling field controlled by a mouse wheel or trackpad. — 1352×1028, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwyimd28-GM3-Foundations-Interaction-Inputs-Guidelines-1-v01.mp4?alt=media>

Scrolling a vertical list using the mouse wheel or trackpad gestures. Note that only the detail panel under the cursor scrolls.

#### Touch scroll & mouse text selection

Upon touch and drag gesture, the text area will scroll. With a mouse interaction, dragging in a text area will select the text.

Video: Animation of a swipe gesture to scroll the screen. — 1352×1028, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwyinkvl-GM3-Foundations-Interaction-Inputs-Guidelines-2-1-v01.mp4?alt=media>

On a touch screen, dragging upward scrolls the field down

Video: Animation showing a dragging gesture with a mouse to select text and image. — 1352×1028, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwyioh3s-GM3-Foundations-Interaction-Inputs-Guidelines-2-2-v01.mp4?alt=media>

When using a mouse, dragging upward selects text and images

#### Horizontal scroll

Mouse users should be able to scroll with a mouse wheel to navigate horizontally scrolling fields. Trackpad users should be able to scroll using a two-finger horizontal gesture.

Video: A news feed of horizontally scrolling cards. — 2048×1312, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwyipb8r-GM3-Foundations-Interaction-Inputs-Guidelines-3-v01.mp4?alt=media>

Carousels can scroll horizontally using a scroll wheel or trackpad

### Physical keyboard

When a physical keyboard is connected to a device, either externally or as a built-in laptop keyboard, users should be able to perform any actions that the virtual keyboard provides, and more.

#### Show and hide virtual keyboard

A virtual keyboard should appear or hide in response to the presence of a physical keyboard.

![Text being entered into a field with no on-screen keyboard displayed.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0b7vzhy-19.png?alt=media>) — 1352×1312, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-16.png`

**Do**

When a physical keyboard is attached, hide the virtual keyboard

![Text being entered into a field with an on-screen keyboard.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0b7w8fa-20.png?alt=media>) — 1352×1312, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-17.png`

**Do**

When a physical keyboard is removed, show the virtual keyboard

#### Common keyboard interactions

##### Enter key

People typically expect the **Enter** key on a physical keyboard to be enabled by developers to allow a common function like sending a message.

Video: A message being typed into a chat, and sent using the Enter key. — 2048×1028, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwyiq9rm-GM3-Foundations-Interaction-Inputs-Guidelines-4-v01.mp4?alt=media>

The **Enter** key typically triggers actions like sending a message

##### Spacebar control

People typically expect the **Spacebar** (or available media keys) to be enabled to play and pause music or video.

Video: A video being paused and resumed by pressing the Spacebar. — 2048×1028, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwyirw27-GM3-Foundations-Interaction-Inputs-Guidelines-5-v01.mp4?alt=media>

Pressing **Space** usually pauses and plays media

##### Tab focus

When keyboard users navigate a page using **Tab**, the focus on interactive items must follow a logical order. On most pages, that means left to right, top to bottom.  
When focused from a keyboard or other input device, the focus state includes a ring-like keyboard focus indicator.

![Tab focus is on “small,” which is one of four size options for sweatshirts at an online store.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0b7yvt7-23.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-18.png`

Tab focus includes a visible keyboard focus indicator

![Tab focus is on “medium,” which is one of four size options for sweatshirts at an online store.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0b7zlqx-24.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/inputs` → `.m3-spec-cache/images/foundations/interaction/inputs/tab-1-19.png`

The focus state moves elements as the user presses **Tab** on their keyboard

##### Escape key

People typically expect the **Escape** key on a physical keyboard to dismiss elements, remove focus, or clear selections.

Video: Escape key dismisses menu. — 1312×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmb9r9yci-G_Foundations_Interaction%2BInputs_1_IA_v04%20(1).mp4?alt=media>

The **Escape** key should dismiss any visible modal elements like menus, dialogs, or bottom sheets

Video: Escape key removes focus indicator from icon. — 1312×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmb9rakzb-G_Foundations_Interaction%2BInputs_2_IA_v02%20(1).mp4?alt=media>

The **Escape** key should remove any visible focus indicators and set the focus order to 0

Video: Escape key dismisses text cursor and leaves text itself unchanged. — 1312×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmb9rbhsj-G_Foundations_Interaction%2BInputs_3%20_IA_v02%20(1).mp4?alt=media>

The **Escape** key should remove the text cursor when typing, but should not remove already-typed text

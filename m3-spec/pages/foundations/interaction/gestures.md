# Gestures

This is a copy. The official page wins wherever this copy differs. Official page: <https://m3.material.io/foundations/interaction/gestures>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-11-19_06-20-01, pulled on 2026-12-02.

Gestures are all the ways people interact with UI elements using touch

- Gestures help people navigate, take action, or transform content
- UI elements should respond to gestures in real time
- Tap, scroll, and swipe are common gestures

### Resources

| Type | Link | Status |
| --- | --- | --- |
| Design | [Design Kit (Figma)](http://goo.gle/m3-design-kit) | Available |

### Types of gestures

#### Tap

People can navigate to destinations and interact with elements through touch.

Video: Mobile UI shows a tap on the 1st of 3 news cards. The card opens to show the full article. — 1352×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx1faal8-1P-Tap%202_NewSize.mp4?alt=media>

Tapping a card opens an article

#### Double tap

Two quick taps allows people to zoom in and out of content.

Video: Mobile UI shows a double tap on a floral photo. The image expands to fill the screen. — 1352×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx1fboct-1P%20-%20Double%20tap_NewSize.mp4?alt=media>

Double tapping on a photo opens it to full screen

#### Long press

People can access additional functionality by pressing on elements for an extended time.

Video: A long press on an email reveals a selection checkmark and a container color change. — 1352×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx1fdbcl-1P-Long%20press_NewSize.mp4?alt=media>

Long pressing a list item selects it

#### Scroll and pan

People can slide surfaces vertically, horizontally, or in any direction to move through content.

Video: Scrolling a feed.Scrolling up and down in a photo feed. — 1352×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx1fely6-1P%20-%20Scroll_NewSize.mp4?alt=media>

Vertical scrolling reveals more content

#### Swipe

People can navigate horizontally to:

- Switch between peer views like tabs
- Complete actions

Video: A swipe right on an email reveals a favorites icon. — 1352×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx1ffjk8-1P%20-%20Swipe_NewSize.mp4?alt=media>

Swiping a list item can reveal additional actions

#### Predictive back

On Android, a person can swipe left or right on certain components as a way to navigate to a previous destination. This gesture is called [predictive back](https://github.com/material-components/material-components-android/blob/master/docs/foundations/PredictiveBack.md).

Before completing the swipe, the person can decide to continue to the previous view or stay in the current view.

Compatible components are:

- [Bottom sheet](../../components/bottom-sheets.md#overview)
- [Navigation bar](../../components/navigation-bar.md#overview)
- [Navigation rail](../../components/navigation-rail.md#overview)
- [Search bar](../../components/search.md#overview)
- [Side sheet](../../components/side-sheets.md#overview)

Video: Back swipe on a bottom sheet takes s person back to the previous screen of a photo feed. — 1352×1984, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx1fhayy-BottomSheet_NewSize.mp4?alt=media>

A predictive back swipe on a bottom sheet goes back to the previous screen

#### Drag

People can move elements around and slide surfaces in and out of view.

Video: A person drags the second email in a mobile inbox to the third position and back to the second position. — 1352×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx1fj7qz-1P-Drag%202_NewSize.mp4?alt=media>

A list can be reordered by dragging a list item

#### Pick up and move

A long press and drag allows people to reorder content.

Video: Picking up and moving a calendar event to a new time. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx1fk8sj-1P-Pick%20up%20and%20move_NewSize.mp4?alt=media>

A calendar event can be picked up and moved to a new time

#### Pinch

People can scale surfaces to navigate between screens.

Video: Dragging two points apart opens photo to full screen, dragging them towards each other collapses the photo. — 1352×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx1fl32l-1P%20-%20Pinch%202_NewSize.mp4?alt=media>

A photo can be pinched outward to a full screen view

#### Compound gestures

Users can fluidly transition between various gestures, like panning and pinching in a map view.

Video: Pan gesture moves map, then pinch gesture is used to zoom out then in. — 1352×1600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx1fm10s-1P%20-%20Compound_NewSize.mp4?alt=media>

A map UI can be navigated through a combination of pan and pinch

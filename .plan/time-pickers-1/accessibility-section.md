# The section _Time Pickers_ of `accessibility.md`

The text for [`.agents/docs/accessibility.md`](../../.agents/docs/accessibility.md), which a unit of project documentation moves there, after _Text Fields_ or where the order of its components puts it. It covers `mx-time-picker`. The modal picker's unit adds its own. A link here is written from this directory, and the one in the section is for the document's directory.

---

## Time Pickers

### Fulfilled requirements

- `mx-time-picker` is a `group`, named by the host's `aria-label` or `aria-labelledby`. The hour and the minute are two `mx-scroll-field` elements, each one slider while the time is scrolled and one text field while it is typed (_Scroll Field_ says how each is reached and announced).
- The names of the hour, the minute and the period selector, and the texts AM and PM, are `Intl`'s in the language of the nearest `lang` (`src/time-picker/getClock.ts`, [`repo:RD-219`](../../.plan/decisions/RD-219.md) property 6).
- AM and PM are native radio buttons in a radio group: one tab stop, and the arrow keys choose.
- The button that switches between scrolling and typing shows only an icon, and `inputlabel` and `pickerlabel` name it. Both are required.
- The text of the slot `support` describes the hour and the minute. `error` gives both fields `aria-invalid="true"`.
- `disabled`, the host's own or a `<fieldset>`'s, disables the fields' controls, both radio buttons and the switch.
- AM, PM and the switch have press targets of 48px.
- With enlarged text, AM, PM and the support text grow to twice their size and stay whole, also in a language whose periods are long words.
- In forced colors, the fields and the periods have an edge, the chosen period is `Highlight`, and the focused one has a `CanvasText` outline.
- With `prefers-reduced-motion`, the numbers and the corners of the periods change at once.
- `tests/time-picker` reads the names, the keys, the focus order and the press targets, and Chromium's own tree through CDP. `tests/axe.browser.test.ts` runs axe on the picker.

### Missing requirements

- **The colon between the hour and the minute doesn't follow the user's text size.** Material asks that text grows to at least 200%, and the owner decided this exception ([`repo:RD-219`](../../.plan/decisions/RD-219.md) property 17).
- While the time is scrolled, `error` draws only the support text in the error's color, and the fields draw nothing. The page writes the message. `[Docs]`
- An optional time needs a control of the page's own, because the picker has no empty state. `[Docs]`
- The picker wasn't read with a screen reader.

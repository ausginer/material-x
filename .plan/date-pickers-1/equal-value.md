# A value that equals the one before — readings and what follows

**Written 2026-12-22 by the architect, on `proto/date-pickers-1`,** for #936 and #939, on the coordinator's question what a picker does when a page sets a new `Temporal` value that equals the one it set before. The answer is [`repo:RD-217`](../decisions/RD-217.md) property 9. Property 10 is the owner's answer to [the question](#the-owners-question) below.

## Readings

The probe is [`probes/p1/equal-value.ts`](probes/p1/equal-value.ts), and its output is `checks/p1-equal-value-*.txt`. It ran on 2026-12-22 in Playwright's Chromium 158, Firefox 159 and WebKit 27.2, one engine at a time, with React 19.3.1. It uses the built date pickers of `09be3bc4c` and the built `mx-time-picker` of `proto/time-pickers-1` in slot c, and changes neither. The other rules are setters that the probe's page puts over the built one.

The four rules: **built** writes always. **Last** ignores a value that equals the page's last write. **Current** ignores a value that equals the current one, and is property 9. **Current, null always** differs from it only for `null`.

| Case | Built | Last | Current | Current, null always |
| --- | --- | --- | --- | --- |
| A new, equal value at each render, after the user's choice. Date and time | The page's | The user's | The page's | The page's (date) |
| A second press on the page's _Today_ or _Now_, which makes a new object. Date and time | Sets it | **Nothing happens** | Sets it | Sets it (date) |
| An undo with the same object | Undone | **Nothing happens** | Undone | Undone |
| React: one date for all renders, and a later render | The user's | The user's | The user's | The user's |
| React: then the page sets an equal copy of its date, to undo | Undone | **Nothing happens** | Undone | Undone |
| The page keeps the date's text from `change` and renders at each `input` | **No date can be typed** | Works | Works | Works |
| The page keeps the date from `change`, and the user types _13/45/2025_ | **The text vanishes** | **The text vanishes** | The text stays | **The text vanishes** |
| An emptied hour in `mode="input"`, and a render with the equal time | **07 comes back** | Stays empty | Stays empty | Not read |
| `null` from the page while the field shows an unreadable text | Cleared | Cleared | **The text stays** | Cleared |

The results are the same in the three engines. Also read, with the same result in each:

- **A dialog that is open:** a render with an equal date leaves the selection in progress, in the one-date and the range dialog, and OK takes it. The next render with a new, equal date writes over it, under _built_ and _current_.
- **A time that the page keeps from `input`:** five quick keys count, and one wheel movement gives one `change`, under each rule. The time picker's field already ignores a time that it has.
- **Hydration with a `PlainDate`:** the server's markup has no `value`. After hydration the picker has no value and no `min`. An effect that sets the value works, and the user's later choice survives a render.
- **Hydration with the ISO text,** by a setter that takes it: the markup has `value="2025-08-17"`, the picker has the date after hydration, and the user's later choice survives a render.
- **`value="2025-08-17"` in JSX:** the built date picker throws, and React removes the tree. With a setter that takes the text it works, and the user's later choice survives a render.

React's own `<input>` writes `value` only where it differs from the current one (`updateInput` in `react-dom-client.development.js`, 19.3.1).

**Not read:** Vue, Lit, Preact and the React Compiler. `isDateDisabled` right after hydration, before a render. The modal time picker's setter, which is the same as the one-date dialog's by its code. The scroll field's element.

## What a page's author sees

- `picker.value = date` always gives a picker with that date.
- A page that writes back what the picker has just told it disturbs nothing.
- In React, a date made in the component's body at each render takes the user's choice back. These two keep it. The probe read the first with one state for the date, and the second with a date made outside the component:

```jsx
const [date, setDate] = useState(() => Temporal.PlainDate.from(user.birthday));

<mx-docked-date-picker
  value={date}
  onchange={(event) => setDate(event.target.value)}
/>;
```

```jsx
const [initial] = useState(() => Temporal.PlainDate.from(user.birthday));

<mx-docked-date-picker value={initial} name="birthday" />;
```

## What stays impossible or surprising

- **A render and an intended write look the same** to the picker, so the first case of the table can only be documented.
- **In React, setting the same object again undoes nothing,** because React doesn't write it. An equal copy does, or a `ref`.
- **`value = null` doesn't clear an unreadable text,** because the value is already `null`. A form reset and the user's own _clear_ action empty the field.
- **A page rendered on the server shows an empty picker** when the page writes a `Temporal` value, until an effect sets it. A page that writes the text has no such gap.

## The owner's question

### May a page also write the date or the time as text?

You said that the pickers work only with `Temporal`. The question is about what a page may write and not about what it gets. In HTML, `value="2025-08-17"` works today. The same line in React sets the property and not the attribute, and the date pickers then break the page.

- **(a) Recommended: yes, the text of the attribute, such as `2025-08-17` or `07:30`.** The page still always gets a `Temporal` value. In React, a page that has its date as text writes it as it is: the user's choice survives each render, and a page rendered on the server shows the date at once. The cost is a second way to write the same date, and a property that takes more types than it gives.
- **(b) No, `Temporal` alone.** One type everywhere. A React page must make its date once, and a page rendered on the server needs an effect. Who forgets the first loses the user's choice with no error.

Property 9 holds with either answer, and the prototypes don't wait for it. Production does, because the answer changes the properties' types.

**Answer, 2026-12-22: (a),** relayed by the coordinator. `RD-217` property 10 has it, and no question is open.

## To take over

After the owner's evaluation of the prototypes:

- **`repo:RD-218`:** property 2 or 4 refers to `RD-217` property 9. The docked picker's setter leaves the field's text alone when the date is equal, which the prototype doesn't do. Property 4 names what clears an unreadable text. Recommended: `text` stays read-only, and the documentation names the form reset and the `clear` slot.
- **`repo:RD-219`:** property 3's _Left open_ sentence goes, and refers to property 9. A `null` counts as 00:00 there, so an equal write is one that gives the same minute. That a text written by JSX works is `RD-217` property 10's rule now, and the prototype's declared type doesn't say it yet.
- **Both plans:** a row for each element that an equal write leaves a half-typed text, a selection in progress and a movement alone, whose witness is the setter without the comparison. A row that a different write replaces the user's value also when the page wrote it before, whose witness is a comparison with the last write. The components' pages get the two React forms and the note on server rendering. By property 10, a row for the written text, an unreadable one and `min` and `max` too, and one for the declarations.
- **The scroll field (`repo:RD-225`, #956):** a number has no defect in a render that repeats it. A page that keeps the number from `input` writes the current number back, so the same rule should hold there. Its hook already ignores that write during a movement. During typing its setter drops the typed text's state, and what the user then sees isn't read. The time pickers write through this element, so they need it.

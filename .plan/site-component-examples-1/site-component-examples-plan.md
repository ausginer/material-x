# The examples, the links and one control of the site's component pages: plan

**Written 2026-12-24 by the architect, on `repo/site-component-examples-1`,** from `main` at `3ba4feb34`, for [#1086](https://github.com/ausginer/material-x/issues/1086), from the owner's review of the published site. The issue has the properties and their witnesses. This plan has the readings, the approach and the order with the other units. No decision changes: `repo:RD-172` property 5 already asks for live material-x elements in a tile, and property 7 lets an entry leave out an attribute.

## The four notes and their causes

| The owner's note | The cause | Whose it is |
| --- | --- | --- |
| 1. The menu's example has no label ([screenshot](screenshots/owner-menu.png)) | The tile's example is a select with an `aria-label` and nothing in its `label` slot (`content/menus.ts`) | The site's |
| 1. Its text isn't in the middle | A filled field keeps the room of its label when it has none | The component's: [#1087](https://github.com/ausginer/material-x/issues/1087) |
| 2. The snackbar's example has lost its padding ([screenshot](screenshots/owner-snackbar.png)) | The tile doesn't draw a snackbar. It draws an `mx-card` with the same words, and that card inherits the tile's own `--md-card-padding-inline: 8px` (`content/snackbar.ts`, `tile.styles.css`) | The site's |
| 3. The previous and the next link take a row each ([screenshot](screenshots/owner-previous-next.png)) | Their columns are at least 200px wide, so two need 412px, and a phone has about 312px (`components.styles.css`) | The site's |
| 4. _Error_ on the switch's page gives no error ([screenshot](screenshots/owner-switch-error.png)) | `error` draws nothing on a switch, by decision (`repo:RD-46`, `repo:RD-93`): Material gives a switch no error look. The page offers the control and doesn't say so | The site's |

**`mx-snackbar` has no such defect.** Opened on its own page, its text is 16px from the start and in the middle, in Chromium, Firefox and WebKit ([reading](checks/snackbar.txt)). A user of the component doesn't meet the owner's second note.

**Two causes reach further than the notes:**

- The tiles of Cards and Dialogs draw a card too, with the same 8px and with the tile's color in place of the card's own.
- The pages of Radio button and Sliders have the same _Error_ control that draws nothing.

## Readings

On the published site, on 2026-12-24.

- **[Tiles](checks/tiles.txt)** ([probe](probes/tiles.ts.txt)), in Chromium and Firefox at five widths from 320px. With the tile's values kept from the preview, the three cards have their own 16px and their own color. The dialog's example then doesn't fit its area at 600px, 840px and 1280px, where the column is about 200px wide and its text takes two lines.
- **[The snackbar](checks/snackbar.txt)** ([probe](probes/snackbar.ts.txt)), in the three engines. A closed `mx-snackbar` can be drawn in the tile by the site's CSS alone. It is whole at each width from 360px: one line on a [phone](pictures/snackbar-phone.png), and the component's own two-line form in a [narrow column](pictures/snackbar-desktop.png).
- **[Previous and next](checks/neighbours.txt)** ([probe](probes/neighbours.ts.txt)), on the 28 component pages, in Chromium and Firefox at seven widths. Today no page has them in one row at 412px and below. With two equal columns all have, but at 360px the title _All components_ runs into the card's padding, and the longest titles make the row up to 168px high. With the title at Material's title medium size under 600px, every title fits at 360px, and the row is 80px to 104px high, where the two rows of today take 180px to 208px.
- **[Controls](checks/controls.txt)** ([probe](probes/controls.ts.txt)), in Chromium, on each page whose instance is drawn without a script. `error` draws nothing on Switch, Radio button and Sliders, and draws an error look on Checkbox, Text fields and Menus. The other controls that read as changing nothing do change something in use: a FAB with `disabled` takes no press, a field with `readonly` can't be typed in, a slider's `indicator` shows during a drag, a menu's color shows when it opens, and `wavy` shows when motion isn't reduced, as the probe has it.
- **[A field without a label](checks/unlabelled-field.txt)** ([probe](probes/unlabelled-field.ts.txt)), in the three engines, for #1087.

## Approach

- **The menu's example gets a visible label in the select's own slot,** as the playground's has. The text is then where it belongs, so this doesn't wait for #1087.
- **The snackbar's tile draws the real `mx-snackbar`,** closed, which the site's CSS puts in the tile's flow and shows through the element's `impl` part. Its padding, colors and form are then the component's, and stay so when the component changes. Giving the card its 16px back was the smaller repair, and was rejected as the whole answer: a dark card with a 72px height still doesn't look like a snackbar, which is light in the dark theme and 48px high.
- **The tile's own card values don't reach a card in its preview.** The dialog's example stays a card, because Material's narrowest dialog, 280px, is wider than the tile. Its content gets shorter or closer together, so that it fits.
- **Previous and next are two equal columns at every width,** with the smaller title under 600px. Smaller padding in place of a smaller title was rejected: _Floating action buttons (FABs)_ would still take four lines beside a title of one.
- **The three pages lose the _Error_ control, and their accessibility notes say what `error` does.** Their entries already leave out `required`, which draws nothing either. A line of text beside a control that does nothing was rejected, for the reason that `RD-172` gives against notes in a playground: a visitor reads the element and not the note. An error look of material-x's own was rejected here, because it would change `RD-46` and `RD-93`. The issue's Q1 asks which of the three a visitor finds, and has the owner's answer. The approach stands as written here.

The form of each rule and the words of the examples and the notes are the implementer's.

## What a visitor sees change first

1. On the list of components, the snackbar's example becomes a light bar in the dark theme, and a dark one in the light theme, as the component is.
2. The menu's example has the label _Fruit_ above _Apple_.
3. On a phone, the previous and the next link stand side by side, with smaller titles, and the page is about 100px shorter.
4. The pages of Switch, Radio button and Sliders have one control less, and one accessibility note more.
5. The examples of Cards and Dialogs have wider padding and the color of a real card.

## Costs

- **The tile depends on how `mx-snackbar` hides itself while it is closed,** which the component's documentation doesn't promise: it gives the `impl` part for moving the snackbar. A change there can empty the tile. Property 2's row then fails.
- A visitor can no longer try `error` on three pages. The note and the Storybook page, which the header card links, still say what it does.
- No new script: the Components page's entry defines `mx-snackbar` already.

## Order with the other units

No unit has to wait for another.

- **#1079 (tables and samples):** both change `components.styles.css` and `components.node.test.ts`, in different rules and rows: the token tables' samples there, `.neighbours` here. This unit leaves `components/[name].astro` alone.
- **#1078 (the popup's motion) and #1080 (the API reference's list):** they don't meet this unit.
- **#1081 (highlighting):** it colors the playground's code, which comes from the entries' `playground.markup`. This unit changes only `preview`, `omitted` and `accessibility`. Both change `components.styles.css`, in different rules.
- **#1082 (spelling):** it changes words in the content entries, so a small conflict is possible. The new notes follow its spelling.
- **#1073 (the headings' font):** it changes the font of headings, and the links' titles aren't headings. If they change their font too, property 4's row reads whether they still fit.
- **#1068 (a test of the tabs):** it changes other rows of `components.node.test.ts`.
- **#1087 (the field without a label):** any order. Once #1086 is repaired, no tile draws such a field.

## Work list

1. The entries of Menus, Snackbar, Dialogs, Switch, Radio button and Sliders.
2. The rules in `tile.styles.css` and `components.styles.css`.
3. The rows of #1086's witnesses, in `components.node.test.ts`. CP6's rows, which find a preview that isn't whole, run unchanged.
4. The mutations: each repair taken out fails its own row, and two columns without the smaller title fail property 4's.

## Not read

- The tiles, and previous and next, in WebKit.
- The snackbar's tile with scripts disabled, and in forced colors.
- A phone. The widths are a desktop engine's windows.
- Whether a screen reader says that a switch is invalid. `RD-46` leaves it to a unit of its own.

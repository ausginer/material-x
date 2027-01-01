import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Date pickers let people choose a date or a range of dates from a calendar, or type them.',
  preview: `<mx-card variant="elevated">
  <p>Select date</p>
  <strong>Sun, Aug 17</strong>
</mx-card>`,
  playground: {
    subject: 'mx-modal-date-picker',
    markup: `<mx-modal-date-picker value="2025-08-17" pickerlabel="Show the calendar" inputlabel="Type the date">
  <span slot="label">Select date</span>
  <span slot="empty">No date</span>
  <span slot="error">Enter a date that you can choose</span>
  <span slot="cancel">Cancel</span>
  <span slot="confirm">OK</span>
</mx-modal-date-picker>`,
  },
  defaults: { mode: 'calendar' },
  tokenSets: ['md.comp.date-picker.modal', 'md.comp.date-input.modal'],
  accessibility: [
    {
      icon: 'chat_bubble',
      title: 'Role',
      text: "The picker's role is dialog, named by its label slot. Each month is a grid, and each day's name is its full date.",
    },
    {
      icon: 'title',
      title: 'Names',
      text: 'Name the buttons that show only an icon with pickerlabel and inputlabel, and the close button of a range picker that fills the window with closelabel.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'The arrow keys move by a day and by a week, and PageUp and PageDown by a month, with Shift by a year. Enter selects a day. In the picker for one date, Enter on the selected day confirms it.',
    },
    {
      icon: 'edit',
      title: 'Typing',
      text: 'A text field gives a date without the calendar, in the order and the digits of the page’s language.',
    },
  ],
};

export default entry;

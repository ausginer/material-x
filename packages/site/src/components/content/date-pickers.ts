import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Date pickers let people choose a date from a calendar, or type it.',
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
      text: "The picker's role is dialog, named by its label slot. Its month is a grid, and each day's name is its full date.",
    },
    {
      icon: 'title',
      title: 'Names',
      text: 'Name the two buttons that show only an icon with pickerlabel and inputlabel.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'The arrow keys move by a day and by a week, and PageUp and PageDown by a month, with Shift by a year. Enter selects a day, and Enter on the selected day confirms it.',
    },
    {
      icon: 'edit',
      title: 'Typing',
      text: 'The text field gives the date without the calendar, in the order and the digits of the page’s language.',
    },
  ],
};

export default entry;

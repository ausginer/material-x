import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Snackbars show a short message about a process at the bottom of the window, with an optional action.',
  preview: `<mx-snackbar>
  Email archived
  <mx-button slot="action" color="text">Undo</mx-button>
</mx-snackbar>`,
  playground: {
    subject: 'mx-snackbar',
    markup: `<mx-snackbar>
  Email archived
  <mx-button slot="action" color="text">Undo</mx-button>
</mx-snackbar>`,
  },
  defaults: { layout: 'fit-content' },
  tokenSets: ['md.comp.snackbar'],
  accessibility: [
    {
      icon: 'campaign',
      title: 'Role',
      text: 'The snackbar is a polite status region: a screen reader announces its message when it opens, without moving focus.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Tab and Shift+Tab move between its action and close button, and Escape closes it.',
    },
    {
      icon: 'undo',
      title: 'Return of focus',
      text: 'When it closes with focus in it, focus returns to the element that had it before.',
    },
  ],
};

export default entry;

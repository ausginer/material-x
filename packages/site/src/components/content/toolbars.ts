import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'A toolbar holds actions for the current page: a docked one across the bottom of the window, or a floating one over the content.',
  preview: `<mx-floating-toolbar aria-label="Example">
  <mx-icon-button aria-label="Edit"><mx-icon>edit</mx-icon></mx-icon-button>
  <mx-icon-button aria-label="Share"><mx-icon>share</mx-icon></mx-icon-button>
  <mx-icon-button aria-label="Bookmark"><mx-icon>bookmark</mx-icon></mx-icon-button>
  <mx-fab slot="fab" aria-label="Add"><mx-icon slot="icon">add</mx-icon></mx-fab>
</mx-floating-toolbar>`,
  playground: {
    subject: 'mx-floating-toolbar',
    markup: `<mx-floating-toolbar aria-label="Example">
  <mx-icon-button aria-label="Undo"><mx-icon>undo</mx-icon></mx-icon-button>
  <mx-icon-button aria-label="Edit"><mx-icon>edit</mx-icon></mx-icon-button>
  <mx-switch-icon-button aria-label="Favorite" checked><mx-icon>favorite</mx-icon></mx-switch-icon-button>
  <mx-icon-button aria-label="Share"><mx-icon>share</mx-icon></mx-icon-button>
  <mx-fab slot="fab" aria-label="Add"><mx-icon slot="icon">add</mx-icon></mx-fab>
</mx-floating-toolbar>`,
  },
  defaults: { color: 'standard', layout: 'horizontal' },
  tokenSets: [
    'md.comp.toolbar.standard',
    'md.comp.toolbar.vibrant',
    'md.comp.toolbar.docked',
    'md.comp.toolbar.floating',
  ],
  accessibility: [
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Tab reaches the toolbar once, and the arrow keys move between its buttons. Any other control in it, such as a text field, is a Tab stop of its own.',
    },
    {
      icon: 'label',
      title: 'Name',
      text: 'The toolbar has the role toolbar. Name it with aria-label, and name each icon button.',
    },
    {
      icon: 'touch_app',
      title: 'Targets',
      text: 'Each button of the toolbar has a 48px target in its axis, and the spaces between the buttons are spaces between targets.',
    },
  ],
};

export default entry;

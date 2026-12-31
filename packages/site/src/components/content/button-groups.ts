import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Button groups hold related buttons in a row, and a connected group works as a single choice.',
  replaces:
    'Material 3 no longer recommends segmented buttons, and names the connected button group in their place. mx-connected-button-group is that group, and its value says which one of its switch buttons is checked.',
  preview: `<mx-connected-button-group value="week">
  <mx-switch-button value="day">Day</mx-switch-button>
  <mx-switch-button value="week" checked>Week</mx-switch-button></mx-connected-button-group>`,
  playground: {
    subject: 'mx-button-group',
    markup: `<mx-button-group size="medium">
  <mx-button>Save</mx-button>
  <mx-button>Share</mx-button>
  <mx-button>Print</mx-button>
</mx-button-group>`,
  },
  defaults: { color: 'filled', size: 'small', shape: 'round' },
  tokenSets: [
    'md.comp.button-group.standard.medium',
    'md.comp.button-group.connected.medium',
  ],
  accessibility: [
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Each button in a standard group is a tab stop. A connected group is one tab stop, and the arrow keys move focus and the choice between its switch buttons.',
    },
    {
      icon: 'radio_button_checked',
      title: 'Choice',
      text: `In a connected group, the group's value checks the switch button with the same value.`,
    },
    {
      icon: 'label',
      title: 'Name',
      text: 'Each button is named by its text, or by an aria-label on a button that shows only an icon.',
    },
  ],
};

export default entry;

import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Buttons start actions, in five colors and five sizes, with corners that morph when pressed.',
  preview: `<mx-button>Button</mx-button>
<mx-button color="tonal">Tonal</mx-button>`,
  playground: {
    subject: 'mx-button',
    markup: `<mx-button size="medium">
  <mx-icon slot="icon">send</mx-icon>
  Send
</mx-button>`,
  },
  omitted: ['type'],
  defaults: { color: 'filled', size: 'small', shape: 'round' },
  tokenSets: ['md.comp.button.filled', 'md.comp.button.medium'],
  accessibility: [
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Tab reaches the button, and Enter or Space activates it, as on a native button.',
    },
    {
      icon: 'touch_app',
      title: '48px target',
      text: 'At the extra small and small sizes, the press target grows to 48px without changing the layout.',
    },
    {
      icon: 'label',
      title: 'Name',
      text: 'The label in the default slot is the accessible name. An icon supports the label and doesn’t replace it.',
    },
  ],
};

export default entry;

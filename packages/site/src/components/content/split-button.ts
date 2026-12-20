import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'A split button pairs an action with a menu button that offers related actions.',
  preview: `<mx-split-button secondarylabel="More options">
  <mx-icon slot="icon">send</mx-icon>
  Send
</mx-split-button>`,
  playground: {
    subject: 'mx-split-button',
    markup: `<mx-split-button secondarylabel="More options">
  <mx-icon slot="icon">send</mx-icon>
  Send
</mx-split-button>`,
  },
  omitted: ['open'],
  defaults: { color: 'filled', size: 'small', shape: 'round' },
  tokenSets: ['md.comp.split-button.small'],
  accessibility: [
    {
      icon: 'label',
      title: 'Names',
      text: 'The leading button is named by its content, and secondarylabel names the trailing button, which has no name without it.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Each of the two buttons is a tab stop, activated with Enter or Space.',
    },
    {
      icon: 'expand_more',
      title: 'State',
      text: `open is the trailing button's expanded state.`,
    },
  ],
};

export default entry;

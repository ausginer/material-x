import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Icon buttons start an action with a single icon, in four colors, five sizes and two widths.',
  preview: `<mx-icon-button aria-label="Favorite"><mx-icon>favorite</mx-icon></mx-icon-button>
<mx-icon-button color="tonal" aria-label="Bookmark"><mx-icon>bookmark</mx-icon></mx-icon-button>
<mx-icon-button color="outlined" aria-label="Share"><mx-icon>share</mx-icon></mx-icon-button>`,
  playground: {
    subject: 'mx-icon-button',
    markup: `<mx-icon-button aria-label="Favorite">
  <mx-icon>favorite</mx-icon>
</mx-icon-button>`,
  },
  defaults: {
    color: 'filled',
    size: 'small',
    shape: 'round',
    width: 'default',
  },
  tokenSets: ['md.comp.icon-button.filled', 'md.comp.icon-button.small'],
  accessibility: [
    {
      icon: 'label',
      title: 'Name',
      text: `Always set aria-label: the icon isn't part of the name, so without it the button has none.`,
    },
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
  ],
};

export default entry;

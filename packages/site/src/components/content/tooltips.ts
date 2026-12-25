import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Tooltips show a brief label or message when people hover over or focus an element.',
  preview:
    '<mx-icon-button aria-label="Settings"><mx-icon>settings</mx-icon></mx-icon-button>',
  playground: {
    subject: 'mx-tooltip',
    markup: `<mx-tooltip>
  <mx-icon-button aria-label="Settings" aria-describedby="">
    <mx-icon>settings</mx-icon>
  </mx-icon-button>
  <span slot="supporting-text">Settings</span>
</mx-tooltip>`,
  },
  tokenSets: ['md.comp.plain-tooltip'],
  accessibility: [
    {
      icon: 'chat',
      title: 'Role',
      text: `The tooltip's popover has the role tooltip.`,
    },
    {
      icon: 'description',
      title: 'Description',
      text: 'The tooltip describes its anchor with its text, so a screen reader reads it with the anchor. An anchor whose label the text repeats, such as the button of the playground, has an empty aria-describedby, and a button whose tooltip says something else goes without it.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Tab onto the anchor shows the tooltip, and Escape closes it.',
    },
  ],
};

export default entry;

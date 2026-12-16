import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Chips help people enter information, make selections, filter content or start actions.',
  preview: `<mx-chip-set aria-label="Example">
  <mx-filter-chip selected>Images</mx-filter-chip>
  <mx-filter-chip>Videos</mx-filter-chip>
</mx-chip-set>`,
  playground: {
    subject: 'mx-assist-chip',
    markup: `<mx-chip-set aria-label="Trip actions">
  <mx-assist-chip>
    <mx-icon slot="icon" aria-hidden="true">event</mx-icon>
    Add to calendar
  </mx-assist-chip>
  <mx-assist-chip>Get directions</mx-assist-chip>
</mx-chip-set>`,
  },
  tokenSets: ['md.comp.assist-chip'],
  accessibility: [
    {
      icon: 'keyboard',
      title: 'In a set',
      text: 'The chip set is a toolbar and one tab stop, and the arrow keys move between its chips.',
    },
    {
      icon: 'label',
      title: 'Name',
      text: 'The label in the default slot names the chip. Give a leading icon aria-hidden="true".',
    },
    {
      icon: 'touch_app',
      title: '48px target',
      text: 'Each chip takes presses in a target 48px high, without changing the layout.',
    },
  ],
};

export default entry;

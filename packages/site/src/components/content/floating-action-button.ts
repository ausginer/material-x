import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'A FAB holds the most important action of a screen, as an icon on a container that stands out.',
  preview: `<mx-fab aria-label="Add">
  <mx-icon slot="icon">add</mx-icon>
</mx-fab>`,
  playground: {
    subject: 'mx-fab',
    markup: `<mx-fab aria-label="Add">
  <mx-icon slot="icon">add</mx-icon>
</mx-fab>`,
  },
  omitted: ['extended'],
  defaults: { size: 'regular', color: 'tertiary', extended: 'none' },
  tokenSets: ['md.comp.fab'],
  accessibility: [
    {
      icon: 'label',
      title: 'Name',
      text: `A FAB with no label in its default slot needs an aria-label: the icon isn't part of its name.`,
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Tab reaches the FAB, and Enter or Space activates it, as on a native button.',
    },
    {
      icon: 'block',
      title: 'Disabled',
      text: 'disabled stops activation and form participation.',
    },
  ],
};

export default entry;

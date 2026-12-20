import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary: `An extended FAB shows the label of the screen's most important action beside its icon.`,
  preview: `<mx-fab extended="open" tonal>
  <mx-icon slot="icon">edit</mx-icon>
  Compose
</mx-fab>`,
  playground: {
    subject: 'mx-fab',
    markup: `<mx-fab extended="open">
  <mx-icon slot="icon">edit</mx-icon>
  Compose
</mx-fab>`,
  },
  defaults: { size: 'regular', color: 'tertiary', extended: 'none' },
  alwaysPresent: ['extended'],
  tokenSets: ['md.comp.extended-fab.small'],
  accessibility: [
    {
      icon: 'label',
      title: 'Name',
      text: 'The label names the extended FAB. A closed one shows only its icon, so give it an aria-label.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Tab reaches the FAB, and Enter or Space activates it, as a native button.',
    },
    {
      icon: 'unfold_more',
      title: 'State',
      text: 'extended opens or closes the label, and the FAB keeps its action in both states.',
    },
  ],
};

export default entry;

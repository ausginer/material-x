import type { ContentEntry } from '../content.ts';

const MARKUP = `<mx-fab-menu aria-label="Message actions">
  <mx-icon slot="icon">add</mx-icon>
  <mx-fab-menu-item>
    <mx-icon slot="icon">edit</mx-icon>
    Edit
  </mx-fab-menu-item>
  <mx-fab-menu-item>
    <mx-icon slot="icon">share</mx-icon>
    Share
  </mx-fab-menu-item>
</mx-fab-menu>`;

const entry: ContentEntry = {
  summary:
    'A FAB menu opens from a FAB to show two to six related actions. The FAB turns into the button that closes it.',
  preview: MARKUP,
  playground: { subject: 'mx-fab-menu', markup: MARKUP },
  defaults: { size: 'regular', color: 'tertiary' },
  tokenSets: ['md.comp.fab-menu'],
  accessibility: [
    {
      icon: 'label',
      title: 'Name',
      text: 'Name the FAB menu with an aria-label that describes its actions. The FAB has it, open and closed.',
    },
    {
      icon: 'unfold_more',
      title: 'State',
      text: 'The FAB is one button, which is announced as collapsed or expanded. Each item is a button that its label names.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Opening keeps focus on the FAB, and Tab moves on through the items from the top. Escape closes the FAB menu, and focus that was in an item returns to the FAB.',
    },
  ],
};

export default entry;

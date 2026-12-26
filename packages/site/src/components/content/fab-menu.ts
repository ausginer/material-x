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
    'A FAB menu opens from a FAB to show two to six related actions, with a close button in the place of the FAB.',
  preview: MARKUP,
  playground: { subject: 'mx-fab-menu', markup: MARKUP },
  defaults: { size: 'regular', color: 'tertiary' },
  tokenSets: ['md.comp.fab-menu'],
  accessibility: [
    {
      icon: 'label',
      title: 'Name',
      text: 'Name the FAB menu with an aria-label that describes its actions. The FAB and the close button both have it.',
    },
    {
      icon: 'unfold_more',
      title: 'State',
      text: 'The FAB is announced as collapsed, and the close button as expanded. Each item is a button that its label names.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Opening focuses the close button, and Tab moves on through the items from the top. Escape closes the FAB menu and returns focus to the FAB.',
    },
  ],
};

export default entry;

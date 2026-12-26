import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Menus show a list of choices on a temporary surface, and a select chooses one value from a menu.',
  preview: `<mx-select tabindex="0" value="apple">
  <span slot="label">Fruit</span>
  <mx-option value="apple">Apple</mx-option>
  <mx-option value="pear">Pear</mx-option>
</mx-select>`,
  playground: {
    subject: 'mx-select',
    markup: `<mx-select tabindex="0" value="apple">
  <span slot="label">Fruit</span>
  <mx-option value="apple">Apple</mx-option>
  <mx-option value="pear">Pear</mx-option>
  <mx-option value="plum">Plum</mx-option>
</mx-select>`,
  },
  omitted: ['required'],
  defaults: { color: 'standard' },
  tokenSets: ['md.comp.menus.standard'],
  accessibility: [
    {
      icon: 'menu',
      title: 'Roles',
      text: 'A menu has the role menu, and each item the role menuitem. A select has the role combobox, and opens a listbox of options.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'The arrow keys move between the items and wrap, Enter or Space activates one, and Escape closes the menu.',
    },
    {
      icon: 'label',
      title: 'Name',
      text: 'Name a menu with aria-label, and a select with its label slot or a label.',
    },
  ],
};

export default entry;

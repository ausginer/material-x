import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Dividers are thin lines that group content in lists or other containers.',
  preview: `<mx-list>
  <mx-list-item>Above</mx-list-item>
  <mx-divider></mx-divider>
  <mx-list-item>Below</mx-list-item>
</mx-list>`,
  playground: {
    subject: 'mx-divider',
    markup: `<mx-list>
  <mx-list-item>Inbox</mx-list-item>
  <mx-divider></mx-divider>
  <mx-list-item>Trash</mx-list-item>
</mx-list>`,
  },
  omitted: ['orientation'],
  absences: { inset: 'Full width' },
  tokenSets: ['md.comp.divider'],
  accessibility: [
    {
      icon: 'visibility_off',
      title: 'Decorative',
      text: `The divider is presentational and isn't in the accessibility tree.`,
    },
    {
      icon: 'horizontal_rule',
      title: 'Separator',
      text: 'Set role="separator" on a divider that assistive technology should announce, outside a list.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'The divider adds no tab stop.',
    },
  ],
};

export default entry;

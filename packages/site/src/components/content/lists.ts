import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Lists are continuous, vertical groups of text or images, with items that can be links or buttons.',
  preview: `<mx-list>
  <mx-list-item><mx-icon slot="lead">person</mx-icon>Aino</mx-list-item>
  <mx-list-item><mx-icon slot="lead">person</mx-icon>Eero</mx-list-item>
</mx-list>`,
  playground: {
    subject: 'mx-list',
    markup: `<mx-list>
  <mx-list-item>
    <mx-icon slot="lead">inbox</mx-icon>
    Inbox
    <span slot="support">24 new messages</span>
  </mx-list-item>
  <mx-list-item>
    <mx-icon slot="lead">send</mx-icon>
    Sent
  </mx-list-item>
</mx-list>`,
  },
  tokenSets: ['md.comp.list'],
  accessibility: [
    {
      icon: 'list',
      title: 'Role',
      text: 'The list is a list, and each item a list item.',
    },
    {
      icon: 'touch_app',
      title: 'Interactive items',
      text: 'mx-list-button-item is a button and mx-list-link-item a link, each named by its label.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Each interactive item is a tab stop, activated as a native button or link.',
    },
  ],
};

export default entry;

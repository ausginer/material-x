import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary: 'Badges show a count or a status on a navigation item or an icon.',
  preview: `<mx-badge label="New notification"></mx-badge>
<mx-badge label="3 unread">3</mx-badge>
<mx-badge label="12 unread">12</mx-badge>`,
  playground: {
    subject: 'mx-badge',
    markup: '<mx-badge label="3 unread">3</mx-badge>',
  },
  tokenSets: ['md.comp.badge'],
  accessibility: [
    {
      icon: 'record_voice_over',
      title: 'Label',
      text: 'label is what the badge announces in place of its text, such as 3 unread.',
    },
    {
      icon: 'circle',
      title: 'Small badge',
      text: 'A small badge has no text, and announces nothing without label, such as New notification.',
    },
    {
      icon: 'contrast',
      title: 'Contrast',
      text: 'The default colours keep the 3:1 contrast that Material asks of a badge.',
    },
  ],
};

export default entry;

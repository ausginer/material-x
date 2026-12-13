import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Cards hold content and actions about one subject, as filled, elevated or outlined surfaces.',
  preview: `<mx-card variant="outlined">
  <strong>Card title</strong>
  <p>Supporting text</p>
</mx-card>`,
  playground: {
    subject: 'mx-card',
    markup: `<mx-card variant="outlined">
  <h3>Heading</h3>
  <p>Supporting text</p>
  <mx-button color="text">Details</mx-button>
</mx-card>`,
  },
  absences: { variant: 'Filled' },
  tokenSets: ['md.comp.outlined-card'],
  accessibility: [
    {
      icon: 'crop_square',
      title: 'Role',
      text: 'mx-card is a plain container with no role, and adds no tab stop of its own.',
    },
    {
      icon: 'link',
      title: 'Interactive cards',
      text: `mx-link-card is one link and mx-button-card one button, each a single tab stop named by its content's text.`,
    },
    {
      icon: 'title',
      title: 'Headings',
      text: 'Use heading elements of the level that fits the page.',
    },
  ],
};

export default entry;

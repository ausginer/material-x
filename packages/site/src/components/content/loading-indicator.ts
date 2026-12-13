import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'A loading indicator shows that content is on its way, for waits too short to measure.',
  preview: '<mx-loading-indicator aria-label="Loading"></mx-loading-indicator>',
  playground: {
    subject: 'mx-loading-indicator',
    markup:
      '<mx-loading-indicator aria-label="Loading messages"></mx-loading-indicator>',
  },
  tokenSets: ['md.comp.loading-indicator'],
  accessibility: [
    {
      icon: 'label',
      title: 'Name',
      text: 'The indicator is a progress bar with no value. Name it with aria-label, such as Loading messages.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'The indicator adds no tab stop.',
    },
    {
      icon: 'motion_photos_off',
      title: 'Reduced motion',
      text: 'With reduced motion, the shape stops morphing and only turns slowly.',
    },
  ],
};

export default entry;

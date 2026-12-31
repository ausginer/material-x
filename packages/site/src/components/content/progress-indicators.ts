import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Progress indicators show how far a process has come, as a line or a circle.',
  preview: `<mx-linear-progress-indicator value="0.6" aria-label="Progress"></mx-linear-progress-indicator>
<mx-circular-progress-indicator value="0.6" aria-label="Progress"></mx-circular-progress-indicator>`,
  playground: {
    subject: 'mx-linear-progress-indicator',
    markup: `<mx-linear-progress-indicator aria-label="Loading photos"></mx-linear-progress-indicator>
<mx-circular-progress-indicator aria-label="Loading photos"></mx-circular-progress-indicator>`,
  },
  tokenSets: ['md.comp.progress-indicator'],
  accessibility: [
    {
      icon: 'label',
      title: 'Name',
      text: 'The indicator is a progress bar, with no name of its own. Name it with aria-label, such as Uploading photos.',
    },
    {
      icon: 'percent',
      title: 'Value',
      text: 'With value, the indicator is determinate and reports that value, from 0 to max. Without value, it is indeterminate and reports none.',
    },
    {
      icon: 'motion_photos_off',
      title: 'Reduced motion',
      text: `With reduced motion, a change of the value or of the wave takes no time, and the wave doesn't travel.`,
    },
  ],
};

export default entry;

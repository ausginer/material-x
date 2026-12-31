import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Sliders let people choose a value from a range by moving a handle along a track.',
  preview: '<mx-slider value="60" aria-label="Volume"></mx-slider>',
  playground: {
    subject: 'mx-slider',
    markup: `<mx-slider value="40">
  <span slot="label">Volume</span>
</mx-slider>`,
  },
  omitted: ['required', 'error'],
  defaults: { size: 'xsmall' },
  tokenSets: ['md.comp.slider'],
  accessibility: [
    {
      icon: 'label',
      title: 'Name',
      text: 'Use the label slot or a label. valuetext is announced in place of the number.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'The slider takes the keys of a native range input.',
    },
    {
      icon: 'touch_app',
      title: '48px target',
      text: 'At the default and small sizes, the slider takes presses 2px above and below its track, a target 48px high.',
    },
    {
      icon: 'flag',
      title: 'Invalid',
      text: 'error marks the slider as invalid for assistive technology, and draws nothing.',
    },
  ],
};

export default entry;

import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Scroll fields let people choose a number from a list by scrolling or typing.',
  preview:
    '<mx-scroll-field value="40" aria-label="Minutes"></mx-scroll-field>',
  playground: {
    subject: 'mx-scroll-field',
    markup: `<label>
  Minutes
  <mx-scroll-field value="40" max="59" mindigits="2"></mx-scroll-field>
</label>`,
  },
  omitted: ['enterkeyhint', 'required'],
  defaults: { mode: 'scroll' },
  tokenSets: ['md.comp.scroll-field'],
  accessibility: [
    {
      icon: 'label',
      title: 'Name',
      text: 'Use a label, aria-labelledby or aria-label. Put the unit in the name, or write the announced value in aria-valuetext.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'The arrow keys, Page Up, Page Down, Home and End change the number. Enter or Space opens the field for typing, and Escape takes that typing back.',
    },
    {
      icon: 'touch_app',
      title: '48px target',
      text: 'A press on the number above or below chooses it. Each of the two has a target 48px high, which reaches outside the field.',
    },
    {
      icon: 'flag',
      title: 'Invalid',
      text: 'error marks the field as invalid for assistive technology, and draws the error colors only while the number is typed.',
    },
  ],
};

export default entry;

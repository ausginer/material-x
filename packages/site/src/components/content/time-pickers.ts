import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Time pickers let people choose the hour and the minute of a time, by scrolling or by typing.',
  preview: `<mx-card variant="elevated">
  <p>Alarm</p>
  <strong>7:30 AM</strong>
</mx-card>`,
  playground: {
    subject: 'mx-time-picker',
    markup:
      '<mx-time-picker value="07:30" aria-label="Alarm" inputlabel="Type the time" pickerlabel="Choose the time"></mx-time-picker>',
  },
  omitted: ['required'],
  defaults: { mode: 'scroll', hourcycle: 'auto' },
  tokenSets: ['md.comp.time-pickers'],
  accessibility: [
    {
      icon: 'label',
      title: 'Names',
      text: 'Name the picker with aria-label or aria-labelledby, and its button with inputlabel and pickerlabel. The browser names the hour, the minute and the periods.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'The arrow keys, Page Up, Page Down, Home and End change the hour and the minute. Enter or Space opens one of them for typing, and Escape takes that typing back.',
    },
    {
      icon: 'touch_app',
      title: '48px target',
      text: 'AM, PM and the button that switches to typing have targets of 48px.',
    },
    {
      icon: 'flag',
      title: 'Invalid',
      text: 'error marks the hour and the minute as invalid for assistive technology. The support slot describes both, so write there what to do.',
    },
  ],
};

export default entry;

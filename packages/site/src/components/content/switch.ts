import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary: 'Switches turn the selection of one item on or off.',
  preview: `<mx-switch tabindex="0" checked aria-label="On"></mx-switch>
<mx-switch tabindex="0" aria-label="Off"></mx-switch>`,
  playground: {
    subject: 'mx-switch',
    markup: `<label>
  <mx-switch tabindex="0" checked></mx-switch>
  Wi-Fi
</label>`,
  },
  omitted: ['required', 'error'],
  tokenSets: ['md.comp.switch'],
  accessibility: [
    {
      icon: 'toggle_on',
      title: 'Role',
      text: 'The host itself is the switch, with its checked state.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Tab reaches the switch, and Space or Enter activates it.',
    },
    {
      icon: 'touch_app',
      title: '48px target',
      text: 'The switch takes presses 8px above and below its 52 × 32px box, without changing the layout.',
    },
    {
      icon: 'flag',
      title: 'Invalid',
      text: 'error marks the switch as invalid for assistive technology, and draws nothing.',
    },
  ],
};

export default entry;

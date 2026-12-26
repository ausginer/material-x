import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary: 'Radio buttons let people select one option from a set.',
  preview: `<mx-radio tabindex="0" name="preview" checked aria-label="Selected"></mx-radio>
<mx-radio tabindex="0" name="preview" aria-label="Not selected"></mx-radio>`,
  playground: {
    subject: 'mx-radio',
    markup: `<div role="radiogroup" aria-label="Size">
  <label>
    <mx-radio tabindex="0" name="size" value="small" checked></mx-radio>
    Small
  </label>
  <label>
    <mx-radio tabindex="0" name="size" value="large"></mx-radio>
    Large
  </label>
</div>`,
  },
  omitted: ['required', 'error'],
  tokenSets: ['md.comp.radio-button'],
  accessibility: [
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: `Each radio is a tab stop, and Space selects it. The arrow keys don't move between radios.`,
    },
    {
      icon: 'label',
      title: 'Name',
      text: 'The element is the radio button, named by a wrapping label, a label for it, or aria-label.',
    },
    {
      icon: 'group_work',
      title: 'Grouping',
      text: 'Wrap a set in an element with role="radiogroup" and a name. The radio button adds neither.',
    },
    {
      icon: 'flag',
      title: 'Invalid',
      text: 'error marks the radio button as invalid for assistive technology, and draws nothing.',
    },
  ],
};

export default entry;

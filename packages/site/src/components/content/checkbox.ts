import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Checkboxes let people select one or more options from a list, or turn one option on or off.',
  preview: `<mx-checkbox tabindex="0" checked aria-label="Checked"></mx-checkbox>
<mx-checkbox tabindex="0" aria-label="Unchecked"></mx-checkbox>
<mx-checkbox tabindex="0" indeterminate aria-label="Mixed"></mx-checkbox>`,
  playground: {
    subject: 'mx-checkbox',
    markup: `<label>
  <mx-checkbox tabindex="0" checked></mx-checkbox>
  Remember me
</label>`,
  },
  omitted: ['required'],
  tokenSets: ['md.comp.checkbox'],
  accessibility: [
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Tab reaches the checkbox, and Space activates it.',
    },
    {
      icon: 'label',
      title: 'Name',
      text: 'The element is the checkbox, named by a wrapping label, a label for it, or aria-label.',
    },
    {
      icon: 'touch_app',
      title: '48px target',
      text: 'The checkbox takes presses 4px past each edge of its 40px box, without changing the layout.',
    },
  ],
};

export default entry;

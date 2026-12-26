import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Text fields let people enter and edit text, in a filled or an outlined style.',
  preview: `<mx-text-field outlined>
  <span slot="label">Name</span>
</mx-text-field>`,
  playground: {
    subject: 'mx-text-field',
    markup: `<mx-text-field>
  <span slot="label">Email</span>
</mx-text-field>`,
  },
  omitted: ['type', 'inputmode', 'enterkeyhint', 'required'],
  tokenSets: ['md.comp.filled-text-field'],
  accessibility: [
    {
      icon: 'label',
      title: 'Name',
      text: 'The label slot names the field.',
    },
    {
      icon: 'info',
      title: 'Support text',
      text: 'Use the support and counter slots for help and for errors.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'The field takes focus and text, as a native input does.',
    },
  ],
};

export default entry;

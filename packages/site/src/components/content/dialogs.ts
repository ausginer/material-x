import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Dialogs ask people to confirm an action or give information, in front of the page.',
  preview: `<mx-card variant="elevated">
  <strong>Discard draft?</strong>
  <p>Your changes will be lost.</p>
</mx-card>`,
  playground: {
    subject: 'mx-dialog',
    markup: `<mx-dialog>
  <h2 slot="headline">Discard draft?</h2>
  Your changes to this draft will be lost.
  <mx-button slot="actions" color="text">Cancel</mx-button>
  <mx-button slot="actions" color="text">Discard</mx-button>
</mx-dialog>`,
  },
  omitted: ['closedby'],
  absences: { layout: 'Basic' },
  tokenSets: ['md.comp.dialog'],
  accessibility: [
    {
      icon: 'chat_bubble',
      title: 'Role',
      text: `The dialog's role is dialog, or alertdialog with alert, for an urgent message.`,
    },
    {
      icon: 'title',
      title: 'Name',
      text: 'The slotted headline names the dialog. Without one, name it with aria-label.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: `Tab moves through the dialog's content and never reaches the page, and Escape requests the close.`,
    },
  ],
};

export default entry;

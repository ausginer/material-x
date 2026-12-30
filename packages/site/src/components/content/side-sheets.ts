import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Side sheets show secondary content and actions at the side of the window, beside the page or in front of it.',
  preview: `<mx-card variant="elevated">
  <strong>Filters</strong>
  <p>Unread, saved</p>
</mx-card>`,
  playground: {
    subject: 'mx-side-sheet',
    markup: `<mx-side-sheet>
  <h2 slot="headline">Filters</h2>
  <mx-icon-button slot="close" color="standard" aria-label="Close"><mx-icon>close</mx-icon></mx-icon-button>
  Show only the articles that you haven't read.
  <mx-button slot="actions">Apply</mx-button>
  <mx-button slot="actions" color="outlined">Cancel</mx-button>
</mx-side-sheet>`,
  },
  tokenSets: ['md.comp.sheet.side'],
  accessibility: [
    {
      icon: 'chat_bubble',
      title: 'Role',
      text: "The sheet's role is dialog. A modal sheet makes the page behind it inert, and a standard sheet leaves the page interactive.",
    },
    {
      icon: 'title',
      title: 'Name',
      text: 'The slotted headline names the sheet. Without one, name it with aria-label.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Tab moves through the header, the content and the actions. Escape requests the close of a modal sheet.',
    },
    {
      icon: 'close',
      title: 'Close button',
      text: 'Material requires a way to close the sheet that is always in it. Slot a button with a name into close.',
    },
  ],
};

export default entry;

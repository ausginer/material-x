import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Bottom sheets show secondary content anchored to the bottom of the window, beside the page or in front of it.',
  preview: `<mx-card variant="elevated">
  <mx-divider style="inline-size: 32px; margin-inline: auto; --md-divider-thickness: 4px"></mx-divider>
  <p>Copy link<br>Send by email</p>
</mx-card>`,
  playground: {
    subject: 'mx-bottom-sheet',
    markup: `<mx-bottom-sheet handle handlelabel="Resize" aria-label="File actions">
  <mx-list style="--md-list-item-container-color: transparent">
    <mx-list-button-item>Copy link</mx-list-button-item>
    <mx-list-button-item>Send by email</mx-list-button-item>
    <mx-list-button-item>Add to favorites</mx-list-button-item>
    <mx-list-button-item>Rename</mx-list-button-item>
    <mx-list-button-item>Make a copy</mx-list-button-item>
    <mx-list-button-item>Move to a folder</mx-list-button-item>
    <mx-list-button-item>Download</mx-list-button-item>
    <mx-list-button-item>Print</mx-list-button-item>
  </mx-list>
</mx-bottom-sheet>`,
  },
  tokenSets: ['md.comp.sheet.bottom'],
  accessibility: [
    {
      icon: 'chat_bubble',
      title: 'Role',
      text: "The sheet's role is dialog. A modal sheet makes the page behind it inert, and a standard sheet leaves the page interactive.",
    },
    {
      icon: 'title',
      title: 'Name',
      text: 'Name the sheet with aria-label, or with aria-labelledby on a heading in it.',
    },
    {
      icon: 'unfold_more',
      title: 'Drag handle',
      text: 'The handle is a button, named by handlelabel, with a target 48px tall. A press, Enter or Space expands or collapses the sheet, as a drag does.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Tab reaches the handle before the content. Escape requests the close of a modal sheet.',
    },
  ],
};

export default entry;

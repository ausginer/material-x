import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Search lets people enter a query and see results, from a bar that opens a view.',
  preview: `<mx-search-bar>
  <mx-icon slot="icon">search</mx-icon>
  Search
</mx-search-bar>`,
  playground: {
    subject: 'mx-search-bar',
    markup: `<mx-search-bar>
  <mx-icon slot="icon">search</mx-icon>
  Search messages
</mx-search-bar>`,
  },
  tokenSets: ['md.comp.search-bar'],
  accessibility: [
    {
      icon: 'smart_button',
      title: 'The bar',
      text: 'The bar is a button that opens a dialog, named by its hinted text.',
    },
    {
      icon: 'search',
      title: 'The view',
      text: 'The view is a modal dialog whose field is a search box, named by its placeholder.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Enter and Space activate the bar. In the view, Escape closes it, and ArrowDown moves from the field to the results.',
    },
  ],
};

export default entry;

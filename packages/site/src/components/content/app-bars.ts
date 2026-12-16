import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'A top app bar holds the title of a screen and its main actions at the top of the window.',
  preview: `<mx-top-app-bar>
  <mx-icon-button slot="lead" color="standard" aria-label="Menu"><mx-icon>menu</mx-icon></mx-icon-button>
  Inbox
  <mx-icon-button slot="trail" color="standard" aria-label="Search"><mx-icon>search</mx-icon></mx-icon-button>
</mx-top-app-bar>`,
  playground: {
    subject: 'mx-top-app-bar',
    markup: `<mx-top-app-bar>
  <mx-icon-button slot="lead" color="standard" aria-label="Menu">
    <mx-icon>menu</mx-icon>
  </mx-icon-button>
  <span>Headline</span>
  <mx-icon-button slot="trail" color="standard" aria-label="Search">
    <mx-icon>search</mx-icon>
  </mx-icon-button>
</mx-top-app-bar>`,
  },
  tokenSets: ['md.comp.app-bar.small'],
  accessibility: [
    {
      icon: 'flag',
      title: 'Landmark',
      text: `The bar has no role of its own. Set role="banner" on the page's own bar.`,
    },
    {
      icon: 'title',
      title: 'Heading',
      text: 'Slot the heading at the level that the page needs.',
    },
    {
      icon: 'keyboard',
      title: 'Focus',
      text: `The bar takes no focus of its own. Tab goes through its lead, headline and trail in the document's order.`,
    },
  ],
};

export default entry;

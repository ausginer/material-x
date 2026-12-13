import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'A navigation bar leads to the main destinations of an app from the bottom of a compact window.',
  preview: `<mx-navigation-bar aria-label="Example">
  <mx-navigation-item href="#" selected><mx-icon slot="icon">home</mx-icon>Home</mx-navigation-item>
  <mx-navigation-item href="#"><mx-icon slot="icon">search</mx-icon>Find</mx-navigation-item>
  <mx-navigation-item href="#"><mx-icon slot="icon">person</mx-icon>You</mx-navigation-item>
</mx-navigation-bar>`,
  playground: {
    subject: 'mx-navigation-bar',
    markup: `<mx-navigation-bar aria-label="Example">
  <mx-navigation-item href="#playground" selected>
    <mx-icon slot="icon">home</mx-icon>
    Home
  </mx-navigation-item>
  <mx-navigation-item href="#playground">
    <mx-icon slot="icon">inbox</mx-icon>
    Inbox
  </mx-navigation-item>
</mx-navigation-bar>`,
  },
  absences: { layout: 'Vertical' },
  tokenSets: ['md.comp.navigation-bar'],
  accessibility: [
    {
      icon: 'flag',
      title: 'Landmark',
      text: 'The bar is a navigation landmark. Name it with aria-label, such as Main.',
    },
    {
      icon: 'link',
      title: 'Items',
      text: `Each item is a link, named by its label and its badge. The selected item's link has aria-current="page".`,
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'Tab moves to each item in order, and Enter follows its link.',
    },
  ],
};

export default entry;

import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'A navigation rail leads to the main destinations of an app from the side of a medium or wider window.',
  preview: `<mx-navigation-rail aria-label="Example">
  <mx-navigation-item href="#" selected><mx-icon slot="icon">home</mx-icon>Home</mx-navigation-item>
  <mx-navigation-item href="#"><mx-icon slot="icon">inbox</mx-icon>Inbox</mx-navigation-item>
</mx-navigation-rail>`,
  playground: {
    subject: 'mx-navigation-rail',
    markup: `<mx-navigation-rail aria-label="Example">
  <mx-navigation-item href="#playground" selected>
    <mx-icon slot="icon">home</mx-icon>
    Home
  </mx-navigation-item>
  <mx-navigation-item href="#playground">
    <mx-icon slot="icon">inbox</mx-icon>
    Inbox
  </mx-navigation-item>
</mx-navigation-rail>`,
  },
  tokenSets: ['md.comp.nav-rail.collapsed'],
  accessibility: [
    {
      icon: 'flag',
      title: 'Landmark',
      text: 'The rail is a navigation landmark. Name it with aria-label, such as Main.',
    },
    {
      icon: 'menu',
      title: 'Menu button',
      text: `The page keeps the menu button's aria-expanded in step with the rail's expanded.`,
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: `Tab moves to the menu button, the FAB, then each item in order, and Enter follows an item's link.`,
    },
  ],
};

export default entry;

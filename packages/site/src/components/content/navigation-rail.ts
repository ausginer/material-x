import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'A navigation rail leads to the main destinations of an app from the side of a medium or wider window.',
  replaces:
    "Material 3 no longer recommends the navigation drawer, and names the expanded navigation rail in its place. mx-navigation-rail with the expanded attribute is that rail, and it stays beside the content. The modal expanded rail, which covers the content, isn't available yet.",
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
      text: `The page sets the menu button's aria-expanded to match the rail's expanded.`,
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: `Tab moves to the menu button, the FAB, then each item in order, and Enter follows an item's link.`,
    },
  ],
};

export default entry;

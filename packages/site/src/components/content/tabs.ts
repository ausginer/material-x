import type { ContentEntry } from '../content.ts';

const entry: ContentEntry = {
  summary:
    'Tabs organize content across views, or lead to the sections of a page, at one level of hierarchy.',
  preview: `<mx-tabs aria-label="Example">
  <mx-tab selected>Flights</mx-tab>
  <mx-tab>Trips</mx-tab>
</mx-tabs>`,
  playground: {
    subject: 'mx-tabs',
    markup: `<mx-tabs aria-label="Package manager">
  <mx-tab selected>npm</mx-tab>
  <mx-tab>pnpm</mx-tab>
  <mx-tab-panel slot="panel"><pre tabindex="0">npm add @ydinjs/material-x</pre></mx-tab-panel>
  <mx-tab-panel slot="panel"><pre tabindex="0">pnpm add @ydinjs/material-x</pre></mx-tab-panel>
</mx-tabs>`,
  },
  defaults: { variant: 'primary', layout: 'fixed' },
  tokenSets: ['md.comp.primary-navigation-tab'],
  accessibility: [
    {
      icon: 'tab',
      title: 'Roles',
      text: 'Each tab of mx-tabs has the role tab and controls its panel. mx-link-tabs is a navigation landmark of links.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'The set is one tab stop. The arrow keys move focus between the tabs, and Enter or Space activates one.',
    },
    {
      icon: 'label',
      title: 'Name',
      text: 'Name the container with aria-label, and a tab that shows only an icon with aria-label.',
    },
  ],
};

export default entry;

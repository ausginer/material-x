import type { ContentEntry } from '../content.ts';

/** Button items, each with a picture that a gradient draws, and its label. */
function createItems(
  places: ReadonlyArray<readonly [name: string, color: string]>,
): string {
  return places
    .map(
      ([name, color]) => `  <mx-carousel-button-item>
    <div style="block-size: 100%; background: linear-gradient(170deg, var(--md-sys-color-${color}-container) 65%, var(--md-sys-color-${color}) 65%)"></div>
    <span slot="label" style="color: var(--md-sys-color-on-${color})">${name}</span>
  </mx-carousel-button-item>`,
    )
    .join('\n');
}

const entry: ContentEntry = {
  summary:
    'Carousels show a row of items that people scroll through, and change the items’ size as they move.',
  preview: `<mx-carousel aria-label="Places" style="block-size: 184px">
${createItems([
  ['Lisbon', 'primary'],
  ['Porto', 'tertiary'],
  ['Faro', 'secondary'],
  ['Braga', 'primary'],
  ['Évora', 'tertiary'],
])}
</mx-carousel>`,
  playground: {
    subject: 'mx-carousel',
    markup: `<mx-carousel aria-label="Places" style="block-size: 221px">
${createItems([
  ['Lisbon', 'primary'],
  ['Porto', 'tertiary'],
  ['Faro', 'secondary'],
  ['Braga', 'primary'],
  ['Évora', 'tertiary'],
  ['Coimbra', 'secondary'],
])}
</mx-carousel>`,
  },
  defaults: { layout: 'multi-browse' },
  tokenSets: ['md.comp.carousel-item'],
  accessibility: [
    {
      icon: 'list',
      title: 'Roles',
      text: 'The carousel is a list, and each item a list item with the button or the link in it.',
    },
    {
      icon: 'keyboard',
      title: 'Keyboard',
      text: 'The button and link items take one tab stop, and the arrow keys, Home and End move between them. A carousel without them takes focus itself and scrolls.',
    },
    {
      icon: 'label',
      title: 'Name',
      text: 'Name the carousel with aria-label. An item’s label stays in its name while it is too small to show it.',
    },
    {
      icon: 'touch_app',
      title: 'Other ways to scroll',
      text: 'Give the page buttons for the previous and the next item, or a link that shows them all. The carousel draws neither.',
    },
  ],
};

export default entry;

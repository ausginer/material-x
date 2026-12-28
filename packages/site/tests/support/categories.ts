/**
 * The table of `repo:RD-258` property 1: each category in order, with the
 * titles of its components in order. The rows read the pages against it, and
 * not against the site's own module.
 */
export const CATEGORIES: ReadonlyArray<
  readonly [category: string, titles: readonly string[]]
> = [
  [
    'Actions',
    [
      'Button groups',
      'Buttons',
      'Extended FABs',
      'FAB menu',
      'Floating action buttons (FABs)',
      'Icon buttons',
      'Segmented buttons',
      'Split buttons',
      'Toolbars',
    ],
  ],
  [
    'Communication',
    [
      'Badges',
      'Loading indicator',
      'Progress indicators',
      'Snackbar',
      'Tooltips',
    ],
  ],
  [
    'Containment',
    [
      'Bottom sheets',
      'Cards',
      'Carousel',
      'Dialogs',
      'Divider',
      'Lists',
      'Side sheets',
    ],
  ],
  [
    'Navigation',
    [
      'App bars',
      'Navigation bar',
      'Navigation drawer',
      'Navigation rail',
      'Tabs',
    ],
  ],
  [
    'Selection',
    [
      'Checkbox',
      'Chips',
      'Date pickers',
      'Menus',
      'Radio button',
      'Scroll fields',
      'Sliders',
      'Switch',
      'Time pickers',
    ],
  ],
  ['Text input', ['Search', 'Text fields']],
];

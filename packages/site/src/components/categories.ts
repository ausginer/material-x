/**
 * The category of each component, by the component's address in the spec copy
 * (`repo:RD-258` property 1). This is the only place of the site that says so.
 * A page of the copy that its _Components_ page doesn't list is a component of
 * the site when it has a category here (`repo:RD-262`). A component's stories
 * are in the section of the same name in Storybook, which the build checks.
 */

/** The categories, in the order in which the site shows them. */
export const CATEGORIES = [
  'Actions',
  'Communication',
  'Containment',
  'Navigation',
  'Selection',
  'Text input',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const COMPONENT_CATEGORIES: Readonly<Record<string, Category>> = {
  'components/button-groups': 'Actions',
  'components/buttons': 'Actions',
  'components/extended-fab': 'Actions',
  'components/fab-menu': 'Actions',
  'components/floating-action-button': 'Actions',
  'components/icon-buttons': 'Actions',
  'components/segmented-buttons': 'Actions',
  'components/split-button': 'Actions',
  'components/toolbars': 'Actions',
  'components/badges': 'Communication',
  'components/loading-indicator': 'Communication',
  'components/progress-indicators': 'Communication',
  'components/snackbar': 'Communication',
  'components/tooltips': 'Communication',
  'components/bottom-sheets': 'Containment',
  'components/cards': 'Containment',
  'components/carousel': 'Containment',
  'components/dialogs': 'Containment',
  'components/divider': 'Containment',
  'components/lists': 'Containment',
  'components/side-sheets': 'Containment',
  'components/app-bars': 'Navigation',
  'components/navigation-bar': 'Navigation',
  'components/navigation-drawer': 'Navigation',
  'components/navigation-rail': 'Navigation',
  'components/tabs': 'Navigation',
  'components/checkbox': 'Selection',
  'components/chips': 'Selection',
  'components/date-pickers': 'Selection',
  'components/menus': 'Selection',
  'components/radio-button': 'Selection',
  'components/scroll-fields': 'Selection',
  'components/sliders': 'Selection',
  'components/switch': 'Selection',
  'components/time-pickers': 'Selection',
  'components/search': 'Text input',
  'components/text-fields': 'Text input',
};

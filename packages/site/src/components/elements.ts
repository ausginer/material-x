/**
 * Which material-x elements belong to which component of the spec copy's
 * _Components_ page, by the component's address (`repo:RD-169` property 5).
 * This is the only place that says so. An element may belong to more than one
 * component, as `mx-navigation-item` belongs to the bar and the rail. A
 * component that no entry names has no elements yet.
 */
export const COMPONENT_ELEMENTS: Readonly<Record<string, readonly string[]>> = {
  'components/button-groups': ['mx-button-group', 'mx-connected-button-group'],
  // The copy's index leaves Segmented buttons out because Material 3
  // Expressive no longer recommends them, and names the connected button group,
  // "which has mostly the same functionality but with an updated visual design".
  'components/segmented-buttons': ['mx-connected-button-group'],
  'components/buttons': ['mx-button', 'mx-link-button', 'mx-switch-button'],
  // The FAB's `extended` attribute makes it an extended FAB.
  'components/extended-fab': ['mx-fab', 'mx-link-fab'],
  'components/fab-menu': ['mx-fab-menu', 'mx-fab-menu-item'],
  'components/floating-action-button': ['mx-fab', 'mx-link-fab'],
  'components/icon-buttons': [
    'mx-icon-button',
    'mx-link-icon-button',
    'mx-switch-icon-button',
  ],
  'components/split-button': ['mx-split-button'],
  'components/loading-indicator': ['mx-loading-indicator'],
  'components/progress-indicators': [
    'mx-linear-progress-indicator',
    'mx-circular-progress-indicator',
  ],
  'components/navigation-bar': ['mx-navigation-bar', 'mx-navigation-item'],
  'components/navigation-rail': ['mx-navigation-rail', 'mx-navigation-item'],
  // The copy's index leaves the Navigation drawer out because Material 3
  // Expressive no longer recommends it, and names "an expanded navigation rail,
  // which has mostly the same functionality of the navigation drawer and adapts
  // better across breakpoints".
  'components/navigation-drawer': ['mx-navigation-rail', 'mx-navigation-item'],
  'components/bottom-sheets': ['mx-bottom-sheet'],
  'components/side-sheets': ['mx-side-sheet'],
  'components/app-bars': ['mx-top-app-bar'],
  'components/badges': ['mx-badge'],
  'components/cards': ['mx-card', 'mx-link-card', 'mx-button-card'],
  'components/carousel': [
    'mx-carousel',
    'mx-carousel-item',
    'mx-carousel-button-item',
    'mx-carousel-link-item',
  ],
  'components/checkbox': ['mx-checkbox'],
  'components/chips': [
    'mx-assist-chip',
    'mx-filter-chip',
    'mx-input-chip',
    'mx-suggestion-chip',
    'mx-chip-set',
  ],
  'components/date-pickers': ['mx-modal-date-picker'],
  'components/dialogs': ['mx-dialog'],
  'components/divider': ['mx-divider'],
  'components/lists': [
    'mx-list',
    'mx-list-item',
    'mx-list-button-item',
    'mx-list-link-item',
    'mx-sortable-list',
  ],
  // Material's select is a menu that a field opens.
  'components/menus': ['mx-menu', 'mx-menu-item', 'mx-select', 'mx-option'],
  'components/radio-button': ['mx-radio'],
  'components/search': ['mx-search-bar', 'mx-search-view'],
  'components/sliders': ['mx-slider'],
  'components/snackbar': ['mx-snackbar'],
  'components/switch': ['mx-switch'],
  'components/tabs': [
    'mx-tabs',
    'mx-link-tabs',
    'mx-tab',
    'mx-link-tab',
    'mx-tab-panel',
  ],
  'components/text-fields': ['mx-text-field', 'mx-multiline-text-field'],
  'components/toolbars': ['mx-docked-toolbar', 'mx-floating-toolbar'],
  'components/tooltips': ['mx-tooltip', 'mx-rich-tooltip'],
};

/** The elements that are no component of their own. */
export const NO_COMPONENT: readonly string[] = ['mx-icon'];

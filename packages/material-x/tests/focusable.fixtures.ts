/**
 * The focusable elements that a page can give a tooltip: the tag and the markup
 * of one of each. `mx-search-view` isn't among them, because it takes focus only
 * while it is open.
 */
import '../src/button/button.ts';
import '../src/button/icon-button.ts';
import '../src/button/link-button.ts';
import '../src/button/link-icon-button.ts';
import '../src/button/split-button.ts';
import '../src/button/switch-button.ts';
import '../src/button/switch-icon-button.ts';
import '../src/card/button-card.ts';
import '../src/card/link-card.ts';
import '../src/carousel/carousel-button-item.ts';
import '../src/carousel/carousel-link-item.ts';
import '../src/checkbox/checkbox.ts';
import '../src/chip/filter-chip.ts';
import '../src/chip/input-chip.ts';
import '../src/fab/fab.ts';
import '../src/fab/link-fab.ts';
import '../src/fab-menu/fab-menu.ts';
import '../src/icon/icon.ts';
import '../src/list/list-button-item.ts';
import '../src/list/list-link-item.ts';
import '../src/navigation/navigation-item.ts';
import '../src/radio/radio.ts';
import '../src/scroll-field/scroll-field.ts';
import '../src/search/search-bar.ts';
import '../src/select/option.ts';
import '../src/select/select.ts';
import '../src/slider/slider.ts';
import '../src/switch/switch.ts';
import '../src/tabs/link-tab.ts';
import '../src/tabs/tab.ts';
import '../src/text-field/multiline-text-field.ts';
import '../src/text-field/text-field.ts';
import '../src/time-picker/time-picker.ts';

export type Focusable = readonly [tag: string, markup: string];

/**
 * The text fields, which take focus through a control of their shadow tree, and on
 * which a click gives a visible focus in each engine.
 */
export const TEXT_FIELDS: readonly Focusable[] = [
  ['mx-text-field', '<mx-text-field aria-label="Name"></mx-text-field>'],
  [
    'mx-multiline-text-field',
    '<mx-multiline-text-field aria-label="Name"></mx-multiline-text-field>',
  ],
];

/**
 * The element that a row clicks to focus `component`: itself, the split button's
 * leading button, because a split button's box reaches past its two buttons, or
 * the time picker's hour, because the separator is in the middle of its box.
 */
export function clickTargetOf(component: Element): Element {
  return (
    component.shadowRoot?.querySelector('mx-button, mx-scroll-field') ??
    component
  );
}

/**
 * The elements that take focus themselves, a native button among them. A click
 * on one gives no visible focus.
 */
export const SELF_FOCUSED: readonly Focusable[] = [
  ['button', '<button>Label</button>'],
  ['mx-checkbox', '<mx-checkbox aria-label="Agree"></mx-checkbox>'],
  ['mx-radio', '<mx-radio aria-label="Agree"></mx-radio>'],
  ['mx-switch', '<mx-switch aria-label="Wi-Fi"></mx-switch>'],
  [
    'mx-select',
    '<mx-select aria-label="Fruit"><mx-option>Apple</mx-option></mx-select>',
  ],
];

/**
 * The other components that take focus through a control of their shadow tree. A
 * click on one gives no visible focus.
 */
export const PRESSABLE: readonly Focusable[] = [
  ['mx-button', '<mx-button>Label</mx-button>'],
  [
    'mx-icon-button',
    '<mx-icon-button aria-label="Settings"><mx-icon>settings</mx-icon></mx-icon-button>',
  ],
  ['mx-link-button', '<mx-link-button href="#">Label</mx-link-button>'],
  [
    'mx-link-icon-button',
    '<mx-link-icon-button href="#" aria-label="Open"><mx-icon>open_in_new</mx-icon></mx-link-icon-button>',
  ],
  ['mx-switch-button', '<mx-switch-button>Label</mx-switch-button>'],
  [
    'mx-switch-icon-button',
    '<mx-switch-icon-button aria-label="Star"><mx-icon>star</mx-icon></mx-switch-icon-button>',
  ],
  [
    'mx-split-button',
    '<mx-split-button secondarylabel="More">Send</mx-split-button>',
  ],
  ['mx-fab', '<mx-fab aria-label="Add"><mx-icon>add</mx-icon></mx-fab>'],
  [
    'mx-link-fab',
    '<mx-link-fab href="#" aria-label="Add"><mx-icon>add</mx-icon></mx-link-fab>',
  ],
  [
    'mx-fab-menu',
    '<mx-fab-menu aria-label="Actions"><mx-icon slot="icon">add</mx-icon><mx-fab-menu-item>Edit</mx-fab-menu-item></mx-fab-menu>',
  ],
  ['mx-fab-menu-item', '<mx-fab-menu-item>Edit</mx-fab-menu-item>'],
  [
    'mx-navigation-item',
    '<mx-navigation-item href="#"><mx-icon slot="icon">home</mx-icon>Home</mx-navigation-item>',
  ],
  ['mx-search-bar', '<mx-search-bar>Search</mx-search-bar>'],
  ['mx-button-card', '<mx-button-card>Label</mx-button-card>'],
  ['mx-link-card', '<mx-link-card href="#">Label</mx-link-card>'],
  // An item takes its block size from its carousel's cell.
  [
    'mx-carousel-button-item',
    '<mx-carousel-button-item style="block-size: 80px">Label</mx-carousel-button-item>',
  ],
  [
    'mx-carousel-link-item',
    '<mx-carousel-link-item href="#" style="block-size: 80px">Label</mx-carousel-link-item>',
  ],
  ['mx-filter-chip', '<mx-filter-chip>Label</mx-filter-chip>'],
  [
    'mx-input-chip',
    '<mx-input-chip removelabel="Remove">Label</mx-input-chip>',
  ],
  ['mx-list-button-item', '<mx-list-button-item>Label</mx-list-button-item>'],
  [
    'mx-list-link-item',
    '<mx-list-link-item href="#">Label</mx-list-link-item>',
  ],
  [
    'mx-scroll-field',
    '<mx-scroll-field aria-label="Weight"></mx-scroll-field>',
  ],
  ['mx-slider', '<mx-slider aria-label="Volume"></mx-slider>'],
  [
    'mx-time-picker',
    '<mx-time-picker aria-label="Alarm" lang="de"></mx-time-picker>',
  ],
  ['mx-tab', '<mx-tab>Label</mx-tab>'],
  ['mx-link-tab', '<mx-link-tab href="#">Label</mx-link-tab>'],
];

import type { Result } from 'axe-core';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { server } from 'vitest/browser';
import files from '../files.json' with { type: 'json' };
import { nextFrame, settleAnimations } from './browser.ts';
import datePickerIconsFontUrl from './support/fonts/date-picker-icons.ttf?url';
import arrowFontUrl from './support/fonts/keyboard-arrow-down.ttf?url';
import timePickerIconsFontUrl from './support/fonts/time-picker-icons.ttf?url';

/**
 * axe-core over every element that a runtime entry of `files.json` defines, in
 * each state that changes its role, name or ARIA.
 *
 * The check is supplementary: a component's accessibility contract stays in the
 * rows that assert it, and no such row is removed because axe passes.
 *
 * - A new element or state takes a row in `ROWS`, in one fixture of its own, so
 *   axe's target selectors depend on nothing else in the page.
 * - A row's `violations` are exactly what axe reports on it. A violation that
 *   axe starts to report fails, and so does a listed one that is gone. Add a
 *   line with the address of the record entry that owns it, and remove it with
 *   the repair.
 * - A row is marked `hasNoRule` when axe has no rule for anything in it. Such a
 *   row fails once axe applies one.
 * - An icon in a control is `aria-hidden`. axe takes an `mx-icon`'s text into
 *   the control's name although the icon's slot is hidden from the browsers'
 *   trees, so without the attribute a control that loses its name isn't
 *   reported.
 * - A fixture's icons are `check`, because an icon that the test font doesn't
 *   have renders its name as text. The split button, the date dialog and the
 *   time picker render icons of their own, so their rows use a font that has
 *   them.
 *
 * Limits: axe doesn't see a role that a host has through `ElementInternals`,
 * axe names an `mx-icon` by its text, and it reports only what it has a rule
 * for. `color-contrast` is off, because
 * contrast belongs to the palette and the page's theme. `incomplete`, what axe
 * can't decide, isn't asserted.
 *
 * Chromium only: axe reads the DOM and computed styles, and the engines gave
 * the same results. The others import neither axe nor the elements.
 */

type Violation = Readonly<{
  rule: string;
  /** The selector in each shadow tree, from the document inwards. */
  target: string;
  /** The address of the record entry that owns the violation. */
  owner: string;
}>;

type Row = Readonly<{
  state: string;
  html: string;
  /** Changes the fixture after it is rendered. */
  change?(fixture: HTMLElement): void;
  hasNoRule?: boolean;
  violations?: readonly Violation[];
}>;

const ICON = '<mx-icon aria-hidden="true">check</mx-icon>';
const ICON_SLOT = '<mx-icon slot="icon" aria-hidden="true">check</mx-icon>';
const NAV_ICON = '<mx-icon slot="icon" aria-hidden="true">check</mx-icon>';
const LABEL_SLOT = '<span slot="label">Name</span>';
/** A search view's back button, and its results with their status. */
const SEARCH_VIEW_CONTENT = `<mx-icon-button slot="lead" aria-label="Back">${ICON}</mx-icon-button><p role="status">2 results</p><mx-list><mx-list-link-item href="#a">A</mx-list-link-item><mx-list-link-item href="#b">B</mx-list-link-item></mx-list>`;

/** An `mx-tabs` of three tabs and their panels, with the tab `shown` selected. */
function TABS_HTML(shown: number): string {
  const tabs = ['A', 'B', 'C']
    .map(
      (label, index) =>
        `<mx-tab${index === shown ? ' selected' : ''}>${label}</mx-tab>`,
    )
    .join('');
  const panels = ['A', 'B', 'C']
    .map(
      (label) =>
        `<mx-tab-panel slot="panel"><button>${label} action</button></mx-tab-panel>`,
    )
    .join('');

  return `<mx-tabs aria-label="Sections">${tabs}${panels}</mx-tabs>`;
}

/** Four items, of which a carousel in the fixture shows some. */
function CAROUSEL_ITEMS(open: string): string {
  const [tag] = open.split(' ');

  return ['A', 'B', 'C', 'D']
    .map((name) => `<${open}><span slot="label">${name}</span></${tag}>`)
    .join('');
}

/** A rich tooltip's anchor, subhead, text and action. */
const RICH_TOOLTIP_CONTENT =
  '<mx-button>Share</mx-button><span slot="subhead">Shared albums</span><span slot="supporting-text">Anyone with the link can add photos.</span><mx-button slot="action" color="text">Learn more</mx-button>';

function showTooltip(fixture: HTMLElement): void {
  fixture
    .querySelector<HTMLElementTagNameMap['mx-tooltip']>(
      'mx-tooltip, mx-rich-tooltip',
    )!
    .show();
}

function openSearchView(fixture: HTMLElement): void {
  fixture.querySelector('mx-search-view')!.showModal();
}

/** A dialog's headline, its text and its actions. */
const DIALOG_CONTENT =
  '<h2 slot="headline">Discard draft?</h2>Your changes will be lost.<mx-button slot="actions" color="text">Cancel</mx-button><mx-button slot="actions" color="text">Discard</mx-button>';

/** A bottom sheet's list of actions. */
const BOTTOM_SHEET_CONTENT =
  '<mx-list><mx-list-button-item>Copy link</mx-list-button-item><mx-list-button-item>Email</mx-list-button-item></mx-list>';

/** A family of its own, so the document's icon font renders the other icons. */
const TIME_PICKER_FAMILY = 'Time Picker Icons';
/** A time picker with its names. */
const TIME_PICKER = (attributes: string, support = '') =>
  `<mx-time-picker style="--md-icon-font: ${TIME_PICKER_FAMILY}" aria-label="Alarm" inputlabel="Type the time" pickerlabel="Scroll the time" value="19:30" ${attributes}>${support}</mx-time-picker>`;
/** A modal time picker with its names. */
const MODAL_TIME_PICKER = (attributes: string) =>
  `<mx-modal-time-picker style="--md-icon-font: ${TIME_PICKER_FAMILY}" aria-label="Alarm" inputlabel="Type the time" pickerlabel="Choose the time" value="19:30" ${attributes}><span slot="cancel">Cancel</span><span slot="confirm">OK</span></mx-modal-time-picker>`;

function openTimePicker(fixture: HTMLElement): void {
  fixture.querySelector('mx-modal-time-picker')!.showModal();
}

/**
 * axe reports that the hour and the minute have a description and no name: it
 * doesn't read a name that `ariaLabelledByElements` gives. The picker's rows in
 * `time-picker.browser.test.ts` read both names in Chromium's tree.
 */
const unreadNames = (hour: string, minute: string): readonly Violation[] =>
  [`.hour > ${hour}`, `.minute > ${minute}`].map((target) => ({
    rule: 'label-title-only',
    target: `mx-time-picker > ${target}`,
    owner: 'repo:RD-219',
  }));
const DATE_PICKER_FAMILY = 'Date Picker Icons';
/** A date dialog with its texts, and a date in it. */
const DATE_PICKER = (attributes = '') =>
  `<mx-modal-date-picker style="--md-icon-font: ${DATE_PICKER_FAMILY}" lang="en-US" value="2025-08-17" pickerlabel="Show the calendar" inputlabel="Type the date"${attributes}><span slot="label">Select date</span><span slot="empty">No date</span><span slot="error">Enter a date that you can choose</span><span slot="cancel">Cancel</span><span slot="confirm">OK</span></mx-modal-date-picker>`;

function openDatePicker(fixture: HTMLElement): void {
  fixture.querySelector('mx-modal-date-picker')!.showModal();
}
/** A side sheet's header, its text and its actions. */
const SIDE_SHEET_CONTENT = `<mx-icon-button slot="back" color="standard" aria-label="Back">${ICON}</mx-icon-button><h2 slot="headline">Filters</h2><mx-icon-button slot="close" color="standard" aria-label="Close">${ICON}</mx-icon-button><p>Sort by date.</p><mx-button slot="actions">Save</mx-button><mx-button slot="actions" color="outlined">Cancel</mx-button>`;

function openDialog(fixture: HTMLElement): void {
  fixture.querySelector('mx-dialog')!.showModal();
}

function openSnackbar(fixture: HTMLElement): void {
  fixture.querySelector('mx-snackbar')!.show();
}

/** A named menu of two items and a disabled one, with a separator. */
const MENU =
  '<mx-menu aria-label="Edit"><mx-menu-item>Cut</mx-menu-item><mx-menu-item>Copy</mx-menu-item><mx-divider role="separator"></mx-divider><mx-menu-item disabled>Paste</mx-menu-item></mx-menu>';
/** A FAB menu of two items. */
const FAB_MENU = `<mx-fab-menu aria-label="Actions">${ICON_SLOT}<mx-fab-menu-item>${ICON_SLOT}Edit</mx-fab-menu-item><mx-fab-menu-item>Share</mx-fab-menu-item></mx-fab-menu>`;

function openFABMenu(fixture: HTMLElement): void {
  fixture
    .querySelector('mx-fab-menu')!
    .shadowRoot!.querySelector<HTMLElement>('.fab')!
    .click();
}

/** A family of its own, so the document's icon font renders the other icons. */
const ARROW_FAMILY = 'Keyboard Arrow Down';
const ARROW_STYLE = `style="--md-icon-font: ${ARROW_FAMILY}"`;
const HANDLE = '<span data-handle slot="lead" aria-label="Move A">=</span>';
/** A handle, and two controls, in an item's `actions` (`repo:RD-146`). */
const ACTION_HANDLE =
  '<span data-handle slot="actions" aria-label="Move A">=</span>';
const ACTION_ICON_BUTTON = `<mx-icon-button slot="actions" aria-label="More">${ICON}</mx-icon-button>`;
const ACTION_BUTTON = '<button slot="actions">Edit</button>';

/** An interactive item's rows with an element in `actions`. */
function actionRows(item: string, attributes: string): readonly Row[] {
  const open = `<${item} ${attributes}`.trimEnd();

  return [
    {
      state: 'with a handle in actions',
      html: `<mx-sortable-list>${open}>A${ACTION_HANDLE}</${item}></mx-sortable-list>`,
    },
    {
      state: 'disabled with a handle in actions',
      html: `<mx-sortable-list>${open} disabled>A${ACTION_HANDLE}</${item}></mx-sortable-list>`,
    },
    {
      state: 'with an icon button in actions',
      html: `<mx-list>${open}>A${ACTION_ICON_BUTTON}</${item}></mx-list>`,
    },
    {
      state: 'with a native button in actions',
      html: `<mx-list>${open}>A${ACTION_BUTTON}</${item}></mx-list>`,
    },
  ];
}

/** The rows of each element, by tag. */
const ROWS: Readonly<Record<string, readonly Row[]>> = {
  'mx-button': [
    { state: 'enabled', html: '<mx-button>Go</mx-button>' },
    { state: 'disabled', html: '<mx-button disabled>Go</mx-button>' },
    {
      state: 'icon only',
      html: `<mx-button aria-label="Go">${ICON_SLOT}</mx-button>`,
    },
  ],
  'mx-link-button': [
    {
      state: 'enabled',
      html: '<mx-link-button href="#x">Go</mx-link-button>',
    },
    {
      state: 'disabled',
      html: '<mx-link-button href="#x" disabled>Go</mx-link-button>',
    },
  ],
  'mx-link-icon-button': [
    {
      state: 'enabled',
      html: `<mx-link-icon-button href="#x" aria-label="Edit">${ICON}</mx-link-icon-button>`,
    },
    {
      state: 'disabled',
      html: `<mx-link-icon-button href="#x" aria-label="Edit" disabled>${ICON}</mx-link-icon-button>`,
    },
  ],
  'mx-icon-button': [
    {
      state: 'enabled',
      html: `<mx-icon-button aria-label="Edit">${ICON}</mx-icon-button>`,
    },
    {
      state: 'disabled',
      html: `<mx-icon-button disabled aria-label="Edit">${ICON}</mx-icon-button>`,
    },
  ],
  'mx-switch-button': [
    { state: 'off', html: '<mx-switch-button>On</mx-switch-button>' },
    { state: 'on', html: '<mx-switch-button checked>On</mx-switch-button>' },
    {
      state: 'disabled',
      html: '<mx-switch-button disabled>On</mx-switch-button>',
    },
    {
      state: 'required with an error',
      html: '<mx-switch-button error required>On</mx-switch-button>',
    },
  ],
  'mx-switch-icon-button': [
    {
      state: 'off',
      html: `<mx-switch-icon-button aria-label="Like">${ICON}</mx-switch-icon-button>`,
    },
    {
      state: 'on',
      html: `<mx-switch-icon-button checked aria-label="Like">${ICON}</mx-switch-icon-button>`,
    },
    {
      state: 'required with an error',
      html: `<mx-switch-icon-button error required aria-label="Like">${ICON}</mx-switch-icon-button>`,
    },
  ],
  'mx-split-button': [
    {
      state: 'closed',
      html: `<mx-split-button ${ARROW_STYLE} secondarylabel="More options">Go</mx-split-button>`,
    },
    {
      state: 'open',
      html: `<mx-split-button ${ARROW_STYLE} open secondarylabel="More options">Go</mx-split-button>`,
    },
    {
      state: 'disabled',
      html: `<mx-split-button ${ARROW_STYLE} disabled secondarylabel="More options">Go</mx-split-button>`,
    },
    {
      state: 'without secondarylabel',
      html: `<mx-split-button ${ARROW_STYLE}>Go</mx-split-button>`,
      violations: [
        {
          rule: 'button-name',
          target: 'mx-split-button > mx-icon-button > button',
          owner: 'repo:RD-58',
        },
      ],
    },
  ],
  'mx-button-group': [
    {
      state: 'named',
      html: '<mx-button-group aria-label="View"><mx-button>A</mx-button><mx-button>B</mx-button></mx-button-group>',
    },
  ],
  'mx-connected-button-group': [
    {
      state: 'named',
      html: '<mx-connected-button-group aria-label="View"><mx-switch-button value="a" checked>A</mx-switch-button><mx-switch-button value="b">B</mx-switch-button></mx-connected-button-group>',
    },
  ],
  'mx-chip-set': [
    {
      state: 'named, with a chip of each kind',
      html: `<mx-chip-set aria-label="Actions"><mx-filter-chip>${ICON_SLOT}Videos</mx-filter-chip><mx-filter-chip selected>Images</mx-filter-chip><mx-input-chip removelabel="Remove Ping Qiang">Ping Qiang</mx-input-chip></mx-chip-set>`,
    },
  ],
  'mx-filter-chip': [
    {
      state: 'in a set, selected and unselected',
      html: `<mx-chip-set aria-label="Filter by type"><mx-filter-chip selected>Images</mx-filter-chip><mx-filter-chip>${ICON_SLOT}Videos</mx-filter-chip></mx-chip-set>`,
    },
    {
      state: 'disabled and selected',
      html: '<mx-chip-set aria-label="Filter by type"><mx-filter-chip disabled selected>Images</mx-filter-chip></mx-chip-set>',
    },
  ],
  'mx-input-chip': [
    {
      state: 'in a set, with an avatar and with an icon',
      html: `<mx-chip-set aria-label="Recipients"><mx-input-chip removelabel="Remove Ping Qiang"><img slot="avatar" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />Ping Qiang</mx-input-chip><mx-input-chip removelabel="Remove Alex Rivera">${ICON_SLOT}Alex Rivera</mx-input-chip></mx-chip-set>`,
    },
    {
      state: 'remove-only',
      html: '<mx-chip-set aria-label="Tags"><mx-input-chip removeonly removelabel="Remove travel">Travel</mx-input-chip></mx-chip-set>',
    },
    {
      state: 'disabled',
      html: '<mx-chip-set aria-label="Recipients"><mx-input-chip disabled removelabel="Remove Ping Qiang">Ping Qiang</mx-input-chip></mx-chip-set>',
    },
    {
      state: 'without removelabel',
      html: '<mx-chip-set aria-label="Recipients"><mx-input-chip>Ping Qiang</mx-input-chip></mx-chip-set>',
      violations: [
        {
          rule: 'button-name',
          target: 'mx-input-chip > .remove',
          owner: 'repo:RD-154',
        },
      ],
    },
  ],
  'mx-card': [
    { state: 'static', html: '<mx-card>Card</mx-card>', hasNoRule: true },
  ],
  'mx-link-card': [
    { state: 'filled', html: '<mx-link-card href="#x">Card</mx-link-card>' },
    {
      state: 'elevated',
      html: '<mx-link-card href="#x" variant="elevated">Card</mx-link-card>',
    },
    {
      state: 'outlined',
      html: '<mx-link-card href="#x" variant="outlined">Card</mx-link-card>',
    },
    {
      state: 'inert content',
      html: '<mx-link-card href="#x"><div>Card</div><div inert><mx-button>Live</mx-button></div></mx-link-card>',
    },
  ],
  'mx-button-card': [
    { state: 'filled', html: '<mx-button-card>Card</mx-button-card>' },
    {
      state: 'elevated',
      html: '<mx-button-card variant="elevated">Card</mx-button-card>',
    },
    {
      state: 'outlined',
      html: '<mx-button-card variant="outlined">Card</mx-button-card>',
    },
    {
      state: 'inert content',
      html: '<mx-button-card><div>Card</div><div inert><mx-button>Live</mx-button></div></mx-button-card>',
    },
  ],
  'mx-checkbox': [
    {
      state: 'unchecked',
      html: '<mx-checkbox aria-label="C"></mx-checkbox>',
    },
    {
      state: 'checked',
      html: '<mx-checkbox checked aria-label="C"></mx-checkbox>',
    },
    {
      state: 'indeterminate',
      html: '<mx-checkbox indeterminate aria-label="C"></mx-checkbox>',
    },
    {
      state: 'disabled',
      html: '<mx-checkbox disabled aria-label="C"></mx-checkbox>',
    },
    {
      state: 'required with an error',
      html: '<mx-checkbox error required aria-label="C"></mx-checkbox>',
    },
    {
      state: 'with a label element',
      html: '<label for="c">C</label><mx-checkbox id="c"></mx-checkbox>',
    },
  ],
  'mx-badge': [
    {
      state: 'small, in a link',
      html: '<a href="#inbox">Inbox <mx-badge></mx-badge></a>',
    },
    {
      state: 'small with a label, in a link',
      html: '<a href="#inbox">Inbox <mx-badge label="New notification"></mx-badge></a>',
    },
    {
      state: 'large, in a link',
      html: '<a href="#inbox">Inbox <mx-badge>3</mx-badge></a>',
    },
    {
      state: 'large with a label, in a link',
      html: '<a href="#inbox">Inbox <mx-badge label="3 unread">3</mx-badge></a>',
    },
  ],
  'mx-divider': [
    { state: 'decorative', html: '<mx-divider></mx-divider>', hasNoRule: true },
    {
      state: 'a separator',
      html: '<p>A</p><mx-divider role="separator"></mx-divider><p>B</p>',
    },
    {
      state: 'a vertical separator',
      html: '<div style="display: flex"><span>A</span><mx-divider role="separator" orientation="vertical"></mx-divider><span>B</span></div>',
    },
    {
      state: 'in a list',
      html: '<mx-list><mx-list-item>A</mx-list-item><mx-divider></mx-divider><mx-list-item>B</mx-list-item></mx-list>',
      hasNoRule: true,
    },
  ],
  'mx-loading-indicator': [
    // axe doesn't see the `progressbar` role, which is the internals', so its
    // `aria-progressbar-name` rule doesn't report the unnamed indicator.
    {
      state: 'unnamed',
      html: '<mx-loading-indicator></mx-loading-indicator>',
      hasNoRule: true,
    },
    {
      state: 'named',
      html: '<mx-loading-indicator aria-label="Loading"></mx-loading-indicator>',
    },
    {
      state: 'contained',
      html: '<mx-loading-indicator contained aria-label="Loading"></mx-loading-indicator>',
    },
  ],
  'mx-linear-progress-indicator': [
    // axe doesn't see the `progressbar` role, which is the internals', so its
    // `aria-progressbar-name` rule doesn't report the unnamed indicator.
    {
      state: 'unnamed',
      html: '<mx-linear-progress-indicator></mx-linear-progress-indicator>',
      hasNoRule: true,
    },
    {
      state: 'named',
      html: '<mx-linear-progress-indicator aria-label="Loading"></mx-linear-progress-indicator>',
    },
    {
      state: 'determinate',
      html: '<mx-linear-progress-indicator value="0.4" aria-label="Uploading"></mx-linear-progress-indicator>',
    },
    {
      state: 'indeterminate and wavy',
      html: '<mx-linear-progress-indicator wavy aria-label="Loading"></mx-linear-progress-indicator>',
    },
  ],
  'mx-circular-progress-indicator': [
    // axe doesn't see the `progressbar` role, which is the internals', so its
    // `aria-progressbar-name` rule doesn't report the unnamed indicator.
    {
      state: 'unnamed',
      html: '<mx-circular-progress-indicator></mx-circular-progress-indicator>',
      hasNoRule: true,
    },
    {
      state: 'named',
      html: '<mx-circular-progress-indicator aria-label="Loading"></mx-circular-progress-indicator>',
    },
    {
      state: 'determinate',
      html: '<mx-circular-progress-indicator value="0.4" aria-label="Uploading"></mx-circular-progress-indicator>',
    },
    {
      state: 'indeterminate and wavy',
      html: '<mx-circular-progress-indicator wavy aria-label="Loading"></mx-circular-progress-indicator>',
    },
  ],
  'mx-radio': [
    {
      state: 'unchecked',
      html: '<mx-radio aria-label="R"></mx-radio>',
    },
    {
      state: 'checked',
      html: '<mx-radio checked aria-label="R"></mx-radio>',
    },
    {
      state: 'disabled',
      html: '<mx-radio disabled aria-label="R"></mx-radio>',
    },
    {
      state: 'required with an error',
      html: '<mx-radio error required aria-label="R"></mx-radio>',
    },
  ],
  'mx-fab': [
    {
      state: 'icon only',
      html: `<mx-fab aria-label="Add">${ICON_SLOT}</mx-fab>`,
    },
    {
      state: 'extended and open',
      html: `<mx-fab extended="open">${ICON_SLOT}Add</mx-fab>`,
    },
    {
      state: 'extended and closed',
      html: `<mx-fab extended="closed" aria-label="Add">${ICON_SLOT}Add</mx-fab>`,
    },
    {
      state: 'disabled',
      html: `<mx-fab disabled aria-label="Add">${ICON_SLOT}</mx-fab>`,
    },
  ],
  'mx-link-fab': [
    {
      state: 'icon only',
      html: `<mx-link-fab href="#x" aria-label="Add">${ICON_SLOT}</mx-link-fab>`,
    },
    {
      state: 'extended and open',
      html: `<mx-link-fab href="#x" extended="open">${ICON_SLOT}Add</mx-link-fab>`,
    },
  ],
  'mx-icon': [
    { state: 'exposed', html: '<mx-icon>check</mx-icon>', hasNoRule: true },
    { state: 'hidden', html: ICON },
  ],
  'mx-list': [
    {
      state: 'with a static item',
      html: '<mx-list><mx-list-item>Item</mx-list-item></mx-list>',
      hasNoRule: true,
    },
  ],
  'mx-list-item': [
    {
      state: 'with a handle',
      html: `<mx-sortable-list><mx-list-item>${HANDLE}A</mx-list-item></mx-sortable-list>`,
    },
  ],
  'mx-list-button-item': [
    {
      state: 'enabled',
      html: '<mx-list><mx-list-button-item>Item</mx-list-button-item></mx-list>',
    },
    {
      state: 'selected',
      html: '<mx-list><mx-list-button-item selected>Item</mx-list-button-item></mx-list>',
    },
    {
      state: 'deselected',
      html: '<mx-list><mx-list-button-item selected>Item</mx-list-button-item></mx-list>',
      change(fixture) {
        fixture
          .querySelector('mx-list-button-item')!
          .removeAttribute('selected');
      },
    },
    {
      state: 'disabled',
      html: '<mx-list><mx-list-button-item disabled>Item</mx-list-button-item></mx-list>',
    },
    ...actionRows('mx-list-button-item', ''),
  ],
  'mx-list-link-item': [
    {
      state: 'enabled',
      html: '<mx-list><mx-list-link-item href="#x">Item</mx-list-link-item></mx-list>',
    },
    {
      state: 'selected',
      html: '<mx-list><mx-list-link-item href="#x" selected>Item</mx-list-link-item></mx-list>',
    },
    {
      state: 'disabled',
      html: '<mx-list><mx-list-link-item href="#x" disabled>Item</mx-list-link-item></mx-list>',
    },
    ...actionRows('mx-list-link-item', 'href="#x"'),
  ],
  'mx-sortable-list': [
    {
      state: 'with items',
      html: '<mx-sortable-list><mx-list-item>A</mx-list-item><mx-list-item>B</mx-list-item></mx-sortable-list>',
    },
    {
      state: 'with an icon as a handle',
      html: '<mx-sortable-list><mx-list-item><mx-icon data-handle slot="lead" aria-label="Move A">check</mx-icon>A</mx-list-item></mx-sortable-list>',
    },
    {
      state: "with an icon as a handle and no label of the page's",
      html: '<mx-sortable-list><mx-list-item><mx-icon data-handle slot="lead">check</mx-icon>A</mx-list-item></mx-sortable-list>',
    },
    {
      state: 'with a handle that the component names',
      html: '<mx-sortable-list><mx-list-item><span data-handle slot="lead"><mx-icon aria-hidden="true">check</mx-icon></span>A</mx-list-item></mx-sortable-list>',
    },
    {
      state: 'with button items',
      html: '<mx-sortable-list><mx-list-button-item>A</mx-list-button-item><mx-list-button-item disabled>B</mx-list-button-item></mx-sortable-list>',
    },
  ],
  'mx-fab-menu': [
    { state: 'closed', html: FAB_MENU },
    { state: 'open', html: FAB_MENU, change: openFABMenu },
  ],
  'mx-fab-menu-item': [
    { state: 'in an open FAB menu', html: FAB_MENU, change: openFABMenu },
  ],
  'mx-menu': [
    {
      state: 'closed',
      html: MENU,
    },
    {
      state: 'open',
      html: MENU,
      change(fixture) {
        fixture.querySelector('mx-menu')!.showPopover();
      },
    },
  ],
  'mx-menu-item': [
    {
      state: 'in an open menu',
      html: MENU,
      change(fixture) {
        fixture.querySelector('mx-menu')!.showPopover();
      },
    },
  ],
  'mx-bottom-sheet': [
    {
      state: 'open, modal, with a handle and a list',
      html: `<mx-bottom-sheet handle handlelabel="Resize" aria-label="Share">${BOTTOM_SHEET_CONTENT}</mx-bottom-sheet>`,
      change(fixture) {
        fixture.querySelector('mx-bottom-sheet')!.showModal();
      },
    },
    {
      state: 'open, standard, without a handle',
      html: `<mx-bottom-sheet aria-label="Share">${BOTTOM_SHEET_CONTENT}</mx-bottom-sheet>`,
      change(fixture) {
        fixture.querySelector('mx-bottom-sheet')!.show();
      },
    },
  ],
  'mx-carousel': [
    {
      state: 'with button items',
      html: `<mx-carousel aria-label="Places" style="block-size: 200px">${CAROUSEL_ITEMS('mx-carousel-button-item')}</mx-carousel>`,
    },
    {
      state: 'with plain items, a tab stop itself',
      html: `<mx-carousel aria-label="Places" style="block-size: 200px">${CAROUSEL_ITEMS('mx-carousel-item')}</mx-carousel>`,
    },
    {
      state: 'full-screen',
      html: `<mx-carousel aria-label="Places" layout="full-screen" style="block-size: 200px">${CAROUSEL_ITEMS('mx-carousel-button-item')}</mx-carousel>`,
    },
  ],
  'mx-carousel-item': [
    {
      state: 'uncontained',
      html: `<mx-carousel aria-label="Places" layout="uncontained" style="block-size: 200px">${CAROUSEL_ITEMS('mx-carousel-item')}</mx-carousel>`,
    },
  ],
  'mx-carousel-button-item': [
    {
      state: 'disabled',
      html: `<mx-carousel aria-label="Places" style="block-size: 200px">${CAROUSEL_ITEMS('mx-carousel-button-item disabled')}</mx-carousel>`,
    },
  ],
  'mx-carousel-link-item': [
    {
      state: 'enabled',
      html: `<mx-carousel aria-label="Places" style="block-size: 200px">${CAROUSEL_ITEMS('mx-carousel-link-item href="#x"')}</mx-carousel>`,
    },
    {
      state: 'disabled',
      html: `<mx-carousel aria-label="Places" style="block-size: 200px">${CAROUSEL_ITEMS('mx-carousel-link-item href="#x" disabled')}</mx-carousel>`,
    },
  ],
  'mx-side-sheet': [
    {
      state: 'open, modal, with a header and actions',
      html: `<mx-side-sheet divider>${SIDE_SHEET_CONTENT}</mx-side-sheet>`,
      change(fixture) {
        fixture.querySelector('mx-side-sheet')!.showModal();
      },
    },
    {
      state: 'open, standard, detached',
      html: `<mx-side-sheet detached>${SIDE_SHEET_CONTENT}</mx-side-sheet>`,
      change(fixture) {
        fixture.querySelector('mx-side-sheet')!.show();
      },
    },
  ],
  'mx-dialog': [
    {
      state: 'open, basic, with a headline, text and actions',
      html: `<mx-dialog>${DIALOG_CONTENT}</mx-dialog>`,
      change: openDialog,
    },
    {
      state: 'open, basic, as an alert dialog with an icon',
      html: `<mx-dialog alert>${ICON_SLOT}${DIALOG_CONTENT}</mx-dialog>`,
      change: openDialog,
      // axe reads the text of the headline slot that names the dialog, and
      // not the headline slotted into it, which Chromium's tree reads (D16).
      // The rule checks only an explicit role.
      violations: [
        {
          rule: 'aria-dialog-name',
          target: 'mx-dialog > dialog',
          owner: 'repo:RD-151',
        },
      ],
    },
    {
      state: 'open, full-screen, with a close button',
      html: `<mx-dialog layout="full-screen"><mx-icon-button slot="close" aria-label="Close">${ICON}</mx-icon-button>${DIALOG_CONTENT}</mx-dialog>`,
      change: openDialog,
    },
  ],
  'mx-modal-date-picker': [
    {
      state: 'open, with a calendar',
      html: DATE_PICKER(),
      change: openDatePicker,
    },
    {
      state: 'open, with the years',
      html: DATE_PICKER(),
      change(fixture) {
        openDatePicker(fixture);
        fixture
          .querySelector('mx-modal-date-picker')!
          .shadowRoot!.querySelector<HTMLElement>('.year-button')!
          .click();
      },
    },
    {
      state: 'open, with the text field',
      html: DATE_PICKER(' mode="input"'),
      change: openDatePicker,
    },
    {
      state: 'open, with disabled days',
      html: DATE_PICKER(' min="2025-08-10"'),
      change: openDatePicker,
    },
  ],
  'mx-tooltip': [
    {
      state: 'open, around an icon button',
      html: `<mx-tooltip><mx-icon-button aria-label="Settings">${ICON}</mx-icon-button><span slot="supporting-text">Settings</span></mx-tooltip>`,
      change: showTooltip,
    },
    {
      state: 'open, around a text field with a supporting text',
      html: `<mx-tooltip><mx-text-field>${LABEL_SLOT}<span slot="support">Required</span></mx-text-field><span slot="supporting-text">As on your card</span></mx-tooltip>`,
      change: showTooltip,
    },
  ],
  'mx-rich-tooltip': [
    {
      state: 'open, with a subhead, a text and an action',
      html: `<mx-rich-tooltip>${RICH_TOOLTIP_CONTENT}</mx-rich-tooltip>`,
      change: showTooltip,
    },
    {
      state: 'open, persistent',
      html: `<mx-rich-tooltip persistent>${RICH_TOOLTIP_CONTENT}</mx-rich-tooltip>`,
      change: showTooltip,
    },
  ],
  'mx-snackbar': [
    {
      state: 'open, with an action and a close button',
      html: `<mx-snackbar>Photo archived<mx-button slot="action" color="text">Undo</mx-button><mx-icon-button slot="close" aria-label="Close">${ICON}</mx-icon-button></mx-snackbar>`,
      change: openSnackbar,
    },
  ],
  'mx-search-bar': [
    {
      state: 'with an icon, a text and a hidden keyboard hint',
      html: `<mx-search-bar aria-keyshortcuts="Meta+K">${ICON_SLOT}Search<kbd slot="trail" aria-hidden="true">⌘K</kbd></mx-search-bar>`,
    },
  ],
  'mx-search-view': [
    {
      state: 'open, full-screen, with a back button and results',
      html: `<mx-search-view placeholder="Search">${SEARCH_VIEW_CONTENT}</mx-search-view>`,
      change: openSearchView,
    },
    {
      state: 'open, docked, with a back button and results',
      html: `<mx-search-view layout="docked" placeholder="Search">${SEARCH_VIEW_CONTENT}</mx-search-view>`,
      change: openSearchView,
    },
  ],
  'mx-select': [
    {
      state: 'with a label',
      html: `<mx-select value="Banana">${LABEL_SLOT}<mx-option>Apple</mx-option><mx-option>Banana</mx-option><mx-option disabled>Cherry</mx-option></mx-select>`,
    },
    {
      state: 'with aria-label',
      html: '<mx-select aria-label="Fruit"><mx-option>Apple</mx-option><mx-option>Banana</mx-option><mx-option disabled>Cherry</mx-option></mx-select>',
    },
    {
      state: 'outlined, with supporting text',
      html: `<mx-select outlined value="Banana">${LABEL_SLOT}<span slot="support">Support</span><mx-option>Apple</mx-option><mx-option>Banana</mx-option><mx-option disabled>Cherry</mx-option></mx-select>`,
    },
    {
      state: 'open',
      // axe doesn't see the options' role, which their internals give. The
      // listbox has no name of its own: Chromium takes a listbox's name into
      // the combobox's value while open.
      violations: [
        {
          rule: 'aria-input-field-name',
          target: 'mx-select > mx-menu',
          owner: 'repo:RD-72',
        },
        {
          rule: 'aria-required-children',
          target: 'mx-select > mx-menu',
          owner: 'repo:RD-72',
        },
      ],
      html: `<mx-select value="Banana">${LABEL_SLOT}<mx-option>Apple</mx-option><mx-option>Banana</mx-option><mx-option disabled>Cherry</mx-option></mx-select>`,
      change(fixture) {
        const select = fixture.querySelector('mx-select')!;
        select.focus();
        select.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
        );
      },
    },
    {
      state: 'disabled',
      html: `<mx-select value="Banana" disabled>${LABEL_SLOT}<mx-option>Apple</mx-option><mx-option>Banana</mx-option><mx-option disabled>Cherry</mx-option></mx-select>`,
    },
    {
      state: 'with an error',
      html: `<mx-select value="Banana" error required>${LABEL_SLOT}<mx-option>Apple</mx-option><mx-option>Banana</mx-option><mx-option disabled>Cherry</mx-option></mx-select>`,
    },
  ],
  'mx-option': [
    {
      state: 'in a select',
      html: `<mx-select value="Banana">${LABEL_SLOT}<mx-option>Apple</mx-option><mx-option>Banana</mx-option><mx-option disabled>Cherry</mx-option></mx-select>`,
    },
  ],
  'mx-scroll-field': [
    {
      state: 'with aria-label',
      html: '<mx-scroll-field value="40" aria-label="Weight"></mx-scroll-field>',
    },
    {
      state: 'with a value text',
      html: '<mx-scroll-field value="40" aria-label="Weight" aria-valuetext="40 kilograms"></mx-scroll-field>',
    },
    {
      state: 'typed',
      html: '<mx-scroll-field mode="input" value="40" aria-label="Weight"></mx-scroll-field>',
    },
    {
      state: 'typed, with an error',
      html: '<mx-scroll-field mode="input" value="40" error aria-label="Weight"></mx-scroll-field>',
    },
    {
      state: 'disabled',
      html: '<mx-scroll-field value="40" disabled aria-label="Weight"></mx-scroll-field>',
    },
  ],
  'mx-modal-time-picker': [
    {
      state: 'open, in 12 hours',
      html: MODAL_TIME_PICKER('lang="en-US"'),
      change: openTimePicker,
    },
    {
      state: 'open, in 24 hours',
      html: MODAL_TIME_PICKER('lang="de"'),
      change: openTimePicker,
    },
    {
      state: 'open, scrolled',
      html: MODAL_TIME_PICKER('lang="en-US" mode="scroll"'),
      change: openTimePicker,
    },
    {
      state: 'open, typed',
      html: MODAL_TIME_PICKER('lang="en-US" mode="input"'),
      change: openTimePicker,
    },
  ],
  'mx-time-picker': [
    {
      state: 'in 12 hours',
      violations: unreadNames(
        '.range[type="range"][min="1"]',
        'input[min="0"]',
      ),
      html: TIME_PICKER('lang="en-US"'),
    },
    {
      state: 'in 24 hours',
      violations: unreadNames(
        '.range[type="range"][max="23"]',
        '.range[type="range"][max="59"]',
      ),
      html: TIME_PICKER('lang="de"'),
    },
    {
      state: 'typed',
      violations: unreadNames(
        'input[value="07"]',
        'input[autocomplete="off"][inputmode="numeric"][value="30"]',
      ),
      html: TIME_PICKER('lang="en-US" mode="input"'),
    },
    {
      state: 'typed, with an error and its message',
      violations: unreadNames(
        'input[value="07"]',
        'input[autocomplete="off"][inputmode="numeric"][value="30"]',
      ),
      html: TIME_PICKER(
        'lang="en-US" mode="input" error',
        '<span slot="support">Choose a later time</span>',
      ),
    },
    {
      state: 'disabled',
      violations: unreadNames(
        '.range[type="range"][min="1"]',
        'input[min="0"]',
      ),
      html: TIME_PICKER('lang="en-US" disabled'),
    },
  ],
  'mx-slider': [
    {
      state: 'with a label',
      html: `<mx-slider value="40">${LABEL_SLOT}</mx-slider>`,
    },
    {
      state: 'with aria-label',
      html: '<mx-slider value="40" aria-label="Volume"></mx-slider>',
    },
    {
      state: 'with a value text',
      html: `<mx-slider value="40" valuetext="40 percent">${LABEL_SLOT}</mx-slider>`,
    },
    {
      state: 'disabled',
      html: `<mx-slider value="40" disabled>${LABEL_SLOT}</mx-slider>`,
    },
    {
      state: 'with an error',
      html: `<mx-slider value="40" error>${LABEL_SLOT}</mx-slider>`,
    },
  ],
  'mx-switch': [
    {
      state: 'unchecked',
      html: '<mx-switch aria-label="Wi-Fi"></mx-switch>',
    },
    {
      state: 'checked, with icons',
      html: '<mx-switch checked aria-label="Wi-Fi"><mx-icon slot="selected-icon">check</mx-icon><mx-icon slot="unselected-icon">close</mx-icon></mx-switch>',
    },
    {
      state: 'disabled',
      html: '<mx-switch disabled aria-label="Wi-Fi"></mx-switch>',
    },
    {
      state: 'required with an error',
      html: '<mx-switch error required aria-label="Wi-Fi"></mx-switch>',
    },
    {
      state: 'with a label element',
      html: '<label for="s">Wi-Fi</label><mx-switch id="s"></mx-switch>',
    },
  ],
  'mx-text-field': [
    {
      state: 'with a label',
      html: `<mx-text-field value="v">${LABEL_SLOT}</mx-text-field>`,
    },
    {
      state: 'with aria-label',
      html: '<mx-text-field aria-label="Name"></mx-text-field>',
    },
    {
      state: 'outlined',
      html: `<mx-text-field outlined value="v">${LABEL_SLOT}</mx-text-field>`,
    },
    {
      state: 'required with an error, a support text and a counter',
      html: `<mx-text-field error required value="v">${LABEL_SLOT}<span slot="support">Bad</span><span slot="counter">1/9</span></mx-text-field>`,
    },
    {
      state: 'disabled',
      html: `<mx-text-field disabled value="v">${LABEL_SLOT}</mx-text-field>`,
    },
    {
      state: 'read-only',
      html: `<mx-text-field readonly value="v">${LABEL_SLOT}</mx-text-field>`,
    },
  ],
  'mx-multiline-text-field': [
    {
      state: 'with a label',
      html: `<mx-multiline-text-field value="v">${LABEL_SLOT}</mx-multiline-text-field>`,
    },
    {
      state: 'required with an error and a support text',
      html: `<mx-multiline-text-field error required value="v">${LABEL_SLOT}<span slot="support">Bad</span></mx-multiline-text-field>`,
    },
    {
      state: 'disabled',
      html: `<mx-multiline-text-field disabled value="v">${LABEL_SLOT}</mx-multiline-text-field>`,
    },
  ],
  'mx-navigation-bar': [
    {
      state: 'named, with vertical items',
      html: `<mx-navigation-bar aria-label="Main"><mx-navigation-item href="#a" selected>${NAV_ICON}A</mx-navigation-item><mx-navigation-item href="#b">${NAV_ICON}B</mx-navigation-item></mx-navigation-bar>`,
    },
    {
      state: 'named, with horizontal items',
      html: `<mx-navigation-bar aria-label="Main" layout="horizontal"><mx-navigation-item href="#a" selected>${NAV_ICON}A</mx-navigation-item><mx-navigation-item href="#b">${NAV_ICON}B</mx-navigation-item></mx-navigation-bar>`,
    },
  ],
  'mx-navigation-item': [
    {
      state: 'unselected',
      html: `<mx-navigation-bar aria-label="Main"><mx-navigation-item href="#a">${NAV_ICON}A</mx-navigation-item></mx-navigation-bar>`,
    },
    {
      state: 'selected',
      html: `<mx-navigation-bar aria-label="Main"><mx-navigation-item href="#a" selected>${NAV_ICON}A</mx-navigation-item></mx-navigation-bar>`,
    },
  ],
  'mx-navigation-rail': [
    {
      state: 'named, collapsed, with a menu button and a FAB',
      html: `<mx-navigation-rail aria-label="Main"><mx-icon-button slot="menu" color="standard" aria-label="Menu" aria-expanded="false">${ICON}</mx-icon-button><mx-fab slot="fab" aria-label="Compose">${ICON}</mx-fab><mx-navigation-item href="#a" selected>${NAV_ICON}A</mx-navigation-item><mx-navigation-item href="#b">${NAV_ICON}B</mx-navigation-item></mx-navigation-rail>`,
    },
    {
      state: 'named, expanded',
      html: `<mx-navigation-rail aria-label="Main" expanded><mx-icon-button slot="menu" color="standard" aria-label="Menu" aria-expanded="true">${ICON}</mx-icon-button><mx-navigation-item href="#a" selected>${NAV_ICON}A</mx-navigation-item><mx-navigation-item href="#b">${NAV_ICON}B</mx-navigation-item></mx-navigation-rail>`,
    },
  ],
  'mx-docked-toolbar': [
    {
      state: 'named, with icon buttons and a checked switch icon button',
      html: `<mx-docked-toolbar aria-label="Formatting"><mx-icon-button aria-label="Undo">${ICON}</mx-icon-button><mx-switch-icon-button checked aria-label="Bold">${ICON}</mx-switch-icon-button><mx-icon-button disabled aria-label="Redo">${ICON}</mx-icon-button></mx-docked-toolbar>`,
    },
    {
      state: 'named, vibrant and centered',
      html: `<mx-docked-toolbar aria-label="Formatting" color="vibrant" arrangement="centered"><mx-icon-button aria-label="Undo">${ICON}</mx-icon-button><mx-icon-button aria-label="Redo">${ICON}</mx-icon-button></mx-docked-toolbar>`,
    },
  ],
  'mx-floating-toolbar': [
    {
      state: 'named, horizontal, with a FAB',
      html: `<mx-floating-toolbar aria-label="Formatting"><mx-icon-button aria-label="Undo">${ICON}</mx-icon-button><mx-switch-icon-button checked aria-label="Bold">${ICON}</mx-switch-icon-button><mx-fab slot="fab" aria-label="Compose">${ICON_SLOT}</mx-fab></mx-floating-toolbar>`,
    },
    {
      state: 'named, vertical and vibrant',
      html: `<mx-floating-toolbar aria-label="Formatting" layout="vertical" color="vibrant"><mx-icon-button aria-label="Undo">${ICON}</mx-icon-button><mx-icon-button aria-label="Redo">${ICON}</mx-icon-button></mx-floating-toolbar>`,
    },
  ],
  'mx-tabs': [
    {
      state: 'named, primary, the first panel shown',
      html: TABS_HTML(0),
    },
    {
      state: 'named, primary, the second panel shown',
      html: TABS_HTML(1),
    },
    {
      state: 'named by a heading, secondary and scrollable',
      html: `<h2 id="tabs-heading">Package manager</h2><mx-tabs aria-labelledby="tabs-heading" variant="secondary" layout="scrollable"><mx-tab selected>npm</mx-tab><mx-tab>pnpm</mx-tab><mx-tab-panel slot="panel"><pre tabindex="0">npm add</pre></mx-tab-panel><mx-tab-panel slot="panel"><pre tabindex="0">pnpm add</pre></mx-tab-panel></mx-tabs>`,
    },
  ],
  'mx-tab': [
    {
      state: 'unselected, with an icon',
      html: `<mx-tabs aria-label="Sections"><mx-tab selected>A</mx-tab><mx-tab>${ICON_SLOT}B</mx-tab></mx-tabs>`,
    },
    {
      state: 'with an icon, a label and a badge',
      html: `<mx-tabs aria-label="Sections"><mx-tab selected>${ICON_SLOT}A<mx-badge slot="badge">3</mx-badge></mx-tab><mx-tab>B</mx-tab></mx-tabs>`,
    },
    {
      state: 'icon only, named by aria-label',
      // The host keeps the page's `aria-label`, so its node, which is
      // `display: contents`, is a named `generic` between the tab list and
      // the tab, which axe doesn't look through. Chromium names the tab by
      // the label too.
      violations: [
        {
          rule: 'aria-required-children',
          target: 'mx-tabs > .bar',
          owner: 'repo:RF-94',
        },
      ],
      html: `<mx-tabs aria-label="Sections"><mx-tab selected aria-label="Flights">${ICON_SLOT}</mx-tab><mx-tab>B</mx-tab></mx-tabs>`,
    },
  ],
  'mx-tab-panel': [
    {
      state: 'shown, holding nothing that takes focus',
      html: `<mx-tabs aria-label="Sections"><mx-tab selected>A</mx-tab><mx-tab-panel slot="panel" tabindex="0">Text</mx-tab-panel></mx-tabs>`,
    },
  ],
  'mx-link-tabs': [
    {
      state: 'named, scrollable',
      html: `<mx-link-tabs aria-label="Sections" layout="scrollable"><mx-link-tab href="#a" aria-current="true" selected>A</mx-link-tab><mx-link-tab href="#b">B</mx-link-tab></mx-link-tabs>`,
    },
    {
      state: 'named, secondary',
      html: `<mx-link-tabs aria-label="Sections" variant="secondary"><mx-link-tab href="#a" selected>A</mx-link-tab><mx-link-tab href="#b">B</mx-link-tab></mx-link-tabs>`,
    },
  ],
  'mx-link-tab': [
    {
      state: 'icon only, named by aria-label',
      html: `<mx-link-tabs aria-label="Sections"><mx-link-tab href="#a" selected aria-label="Flights">${ICON_SLOT}</mx-link-tab><mx-link-tab href="#b">B</mx-link-tab></mx-link-tabs>`,
    },
  ],
  'mx-top-app-bar': [
    {
      state: 'with controls',
      html: `<mx-top-app-bar><mx-icon-button slot="lead" aria-label="Menu">${ICON}</mx-icon-button><h1>Head</h1><mx-icon-button slot="trail" aria-label="More">${ICON}</mx-icon-button></mx-top-app-bar>`,
    },
  ],
};

const modules = import.meta.glob<unknown>('../src/**/*.ts');

/** Renders `html` as the page's only fixture. */
async function render(html: string): Promise<HTMLElement> {
  const fixture = document.createElement('div');
  fixture.innerHTML = html;
  document.body.append(fixture);
  await nextFrame();
  // A slot change that the first frame settles can render in the second.
  await nextFrame();

  return fixture;
}

/** Runs axe on `fixture` alone, which leaves out the rules about a page. */
async function check(
  fixture: HTMLElement,
): Promise<Readonly<{ violations: readonly string[]; applied: boolean }>> {
  const { default: axe } = await import('axe-core');
  const { passes, violations, incomplete } = await axe.run(fixture, {
    rules: { 'color-contrast': { enabled: false } },
  });

  return {
    violations: violations.flatMap(describeNodes).toSorted(),
    applied: passes.length + violations.length + incomplete.length > 0,
  };
}

function describeNodes({ id, nodes }: Result): readonly string[] {
  return nodes.map(({ target }) => `${id} at ${target.flat().join(' > ')}`);
}

describe.runIf(server.browser === 'chromium')('axe-core', () => {
  let tags: readonly string[];

  beforeAll(async () => {
    const define = vi.spyOn(customElements, 'define');

    for (const entry of files.runtime) {
      // oxlint-disable-next-line no-await-in-loop
      await modules[`../src/${entry}.ts`]!();
    }

    tags = define.mock.calls.map(([tag]) => tag);
    define.mockRestore();

    const arrow = new FontFace(ARROW_FAMILY, `url(${arrowFontUrl})`);
    document.fonts.add(await arrow.load());

    const datePickerIcons = new FontFace(
      DATE_PICKER_FAMILY,
      `url(${datePickerIconsFontUrl})`,
    );
    document.fonts.add(await datePickerIcons.load());

    const timePickerIcons = new FontFace(
      TIME_PICKER_FAMILY,
      `url(${timePickerIconsFontUrl})`,
    );
    document.fonts.add(await timePickerIcons.load());
  });

  it('should have a row for each element that a runtime entry defines', () => {
    expect(Object.keys(ROWS).toSorted()).toEqual(tags.toSorted());
  });

  it('should report an unnamed control inside a shadow tree', async () => {
    const { violations } = await check(
      await render('<mx-icon-button></mx-icon-button>'),
    );

    expect(violations).toEqual(['button-name at mx-icon-button > button']);
  });

  describe.each(Object.entries(ROWS))('%s', (tag, rows) => {
    it.each(rows)(
      'should have exactly its listed violations: $state',
      async ({ html, change, hasNoRule = false, violations: listed = [] }) => {
        const fixture = await render(html);

        if (change) {
          change(fixture);
          await nextFrame();
          // axe leaves out what has no opacity, as a dialog that starts to open.
          await settleAnimations(fixture);
        }

        expect(fixture.querySelector(tag)).not.toBeNull();

        const { violations, applied } = await check(fixture);
        const owners = listed.map(
          ({ rule, target, owner }) => `${rule} at ${target} (${owner})`,
        );

        expect(violations, `Listed: ${owners.join(', ') || 'none'}`).toEqual(
          listed.map(({ rule, target }) => `${rule} at ${target}`).toSorted(),
        );
        expect(applied, 'Whether axe applied a rule').toBe(!hasNoRule);
      },
    );
  });
});

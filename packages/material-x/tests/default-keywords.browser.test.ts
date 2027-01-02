import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../src/button/icon-button.ts';
import '../src/button/link-icon-button.ts';
import '../src/button/switch-icon-button.ts';
import '../src/card/button-card.ts';
import '../src/card/card.ts';
import '../src/card/link-card.ts';
import '../src/carousel/carousel-item.ts';
import '../src/carousel/carousel.ts';
import '../src/date-picker/modal-date-picker.ts';
import '../src/dialog/dialog.ts';
import '../src/divider/divider.ts';
import '../src/fab/fab.ts';
import '../src/fab/link-fab.ts';
import '../src/fab-menu/fab-menu.ts';
import '../src/icon/icon.ts';
import '../src/menu/menu-item.ts';
import '../src/menu/menu.ts';
import '../src/navigation/navigation-bar.ts';
import '../src/navigation/navigation-item.ts';
import '../src/scroll-field/scroll-field.ts';
import '../src/search/search-view.ts';
import '../src/select/option.ts';
import '../src/select/select.ts';
import '../src/slider/slider.ts';
import '../src/snackbar/snackbar.ts';
import '../src/tabs/link-tab.ts';
import '../src/tabs/link-tabs.ts';
import '../src/tabs/tab.ts';
import '../src/tabs/tabs.ts';
import '../src/time-picker/modal-time-picker.ts';
import '../src/time-picker/time-picker.ts';
import '../src/toolbar/docked-toolbar.ts';
import '../src/toolbar/floating-toolbar.ts';
import { nextFrame, settleAnimations, slotChanged } from './browser.ts';
import { pseudoElementShadow } from './support/elevation-layers.ts';

// The default look or layout of every component's enumerated attribute but the
// button family's has a keyword, which draws what the attribute's absence
// draws (#872). Each row reads what the attribute changes, on an element with
// the keyword and on one without the attribute.

afterEach(() => {
  document.body.replaceChildren();
});

/** The element of `host`'s shadow tree that `selector` names. */
function part(host: Element, selector: string): HTMLElement {
  return host.shadowRoot!.querySelector<HTMLElement>(selector)!;
}

/** The rounded size of `element`'s border box. */
function sizeOf(element: Element): readonly [number, number] {
  const { width, height } = element.getBoundingClientRect();

  return [Math.round(width), Math.round(height)];
}

/** The rounded box of `element` in the window: its left, top, width and height. */
function boxOf(element: Element): readonly number[] {
  const { left, top, width, height } = element.getBoundingClientRect();

  return [left, top, width, height].map(Math.round);
}

/** The computed values of `properties` on `element`. */
function readStyle(
  element: Element,
  properties: readonly string[],
): Readonly<Record<string, string>> {
  const style = getComputedStyle(element);

  return Object.fromEntries(
    properties.map((property) => [property, style.getPropertyValue(property)]),
  );
}

/** Creates `name` with `attributes` and `content`, as HTML. */
function createElement(
  name: string,
  attributes: Readonly<Record<string, string>>,
  content = '',
): HTMLElement {
  const element = document.createElement(name);

  for (const [attr, value] of Object.entries(attributes)) {
    element.setAttribute(attr, value);
  }

  element.innerHTML = content;

  return element;
}

type Case = Readonly<{
  elements: readonly string[];
  attr: string;
  keyword: string;
  /** What the row reads. */
  reads: string;
  /** Attributes that every element of the row has, such as a link's `href`. */
  attributes?: Readonly<Record<string, string>>;
  content?: string;
  /** Reads the element, which is in the page. */
  read(element: HTMLElement): Promise<unknown>;
}>;

const ICON_BUTTONS = [
  'mx-icon-button',
  'mx-link-icon-button',
  'mx-switch-icon-button',
] as const;

const BORDER = [
  'border-top-width',
  'border-top-style',
  'border-top-color',
] as const;

/** The container of a card: the host of `mx-card`, the native element of the others. */
function cardContainer(element: HTMLElement): HTMLElement {
  return element.localName === 'mx-card' ? element : part(element, '.host');
}

/** The background colour, box shadow and border of a card's container and outline. */
async function readCard(element: HTMLElement): Promise<unknown> {
  const container = cardContainer(element);
  const outline = element.shadowRoot!.querySelector('.outline');

  return await Promise.resolve([
    readStyle(container, ['background-color', 'box-shadow', ...BORDER]),
    pseudoElementShadow(container, '::before'),
    pseudoElementShadow(container, '::after'),
    outline && readStyle(outline, BORDER),
  ]);
}

/** The background colour of a FAB's container, and the colour of its icon. */
function readFABColor(element: HTMLElement): unknown {
  return [
    readStyle(part(element, '.host'), ['background-color']),
    readStyle(element.querySelector('mx-icon')!, ['color']),
  ];
}

/**
 * What a FAB menu's `size` and `color` change: the FAB's box and colors, closed
 * and open, and the colors of an item.
 */
async function readFABMenu(element: HTMLElement): Promise<unknown> {
  const fab = part(part(element, '.fab'), '.host');
  const colors = ['background-color', 'color'];
  const closed = [sizeOf(fab), readStyle(fab, colors)];
  element.focus();
  await userEvent.keyboard('{Enter}');
  await settleAnimations(element);
  const look = [
    closed,
    sizeOf(fab),
    readStyle(fab, colors),
    readStyle(
      part(element.querySelector('mx-fab-menu-item')!, '.host'),
      colors,
    ),
  ];
  await userEvent.keyboard('{Escape}');
  await settleAnimations(element);

  return look;
}

const FAB_CONTENT = '<mx-icon slot="icon">add</mx-icon>';
const FAB_LABEL = `${FAB_CONTENT}Create`;

/** The open menu's container background colour. */
async function readOpenMenu(menu: HTMLElement): Promise<unknown> {
  await settleAnimations(menu);

  return readStyle(menu, ['background-color']);
}

/**
 * The selected tab's indicator's size and colour, and its label's colour. A
 * primary tab's indicator is as wide as its content, and a secondary one's as
 * wide as the tab.
 */
function readTabsVariant(element: HTMLElement): unknown {
  const tab = element.querySelector<HTMLElement>('[selected]')!;
  const indicator = part(tab, '.indicator');

  return [
    sizeOf(indicator),
    readStyle(indicator, ['background-color']),
    readStyle(part(tab, '.host'), ['color']),
  ];
}

/** Each tab's rounded inline size, and whether the bar scrolls. */
function readTabsLayout(element: HTMLElement): unknown {
  return [
    [...element.children].map(
      (tab) => sizeOf(part(tab as HTMLElement, '.host'))[0],
    ),
    readStyle(part(element, '.bar'), ['overflow-x']),
  ];
}

const TAB_LABELS = ['Flights', 'Trips', 'Explore'] as const;

/** A tab per label, each of the kind that `tabs` holds, and the first selected. */
function tabsContent(tabs: string): string {
  const tag = tabs === 'mx-tabs' ? 'mx-tab' : 'mx-link-tab';

  return TAB_LABELS.map(
    (label, index) =>
      `<${tag} href="#${label}"${index === 0 ? ' selected' : ''}>${label}</${tag}>`,
  ).join('');
}

/**
 * The place of each item's label against its icon and its item, and the
 * item's block size.
 */
function readNavigationLayout(element: HTMLElement): unknown {
  return [...element.children].map((item) => {
    const anchor = part(item, '.host').getBoundingClientRect();
    const icon = item.querySelector('mx-icon')!.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(item.lastChild!);
    const label = range.getBoundingClientRect();

    return [
      label.left - icon.left,
      label.top - icon.top,
      label.left - anchor.left,
      label.top - anchor.top,
      anchor.height,
    ].map(Math.round);
  });
}

const NAVIGATION_CONTENT = ['home', 'inbox', 'settings']
  .map(
    (icon) =>
      `<mx-navigation-item href="#${icon}"><mx-icon slot="icon">${icon}</mx-icon>${icon}</mx-navigation-item>`,
  )
  .join('');

/** The open dialog's box in the window and its corner radius, closed again. */
async function readDialog(element: HTMLElement): Promise<unknown> {
  const host = element as HTMLElementTagNameMap['mx-dialog'];
  host.showModal();
  await nextFrame();
  const dialog = part(host, '.host');
  const look = [
    boxOf(dialog),
    readStyle(dialog, ['border-start-start-radius', 'border-end-end-radius']),
  ];
  host.close();
  await nextFrame();

  return look;
}

/** Whether the open date dialog draws its calendar and its text field. */
async function readDatePicker(element: HTMLElement): Promise<unknown> {
  const host = element as HTMLElementTagNameMap['mx-modal-date-picker'];
  host.showModal();
  await nextFrame();
  const look = ['.months', '.inputs'].map((view) =>
    part(host, view).checkVisibility(),
  );
  host.close();
  await nextFrame();

  return look;
}

/** The open view's box in the window and its native dialog's `closedby`, closed again. */
async function readSearchView(element: HTMLElement): Promise<unknown> {
  const view = element as HTMLElementTagNameMap['mx-search-view'];
  view.showModal();
  await nextFrame();
  const dialog = part(view, '.host');
  const look = [boxOf(dialog), dialog.getAttribute('closedby')];
  view.close();
  await nextFrame();

  return look;
}

/** The open snackbar's box in the window, closed again. */
async function readSnackbar(element: HTMLElement): Promise<unknown> {
  const snackbar = element as HTMLElementTagNameMap['mx-snackbar'];
  snackbar.show();
  await nextFrame();
  const box = boxOf(part(snackbar, '.host'));
  snackbar.close();
  await nextFrame();

  return box;
}

/** Opens the select's menu from the keyboard, and reads it, closed again. */
async function readSelect(element: HTMLElement): Promise<unknown> {
  element.focus();
  await userEvent.keyboard('{ArrowDown}');
  const look = await readOpenMenu(part(element, '[part=menu]'));
  await userEvent.keyboard('{Escape}');
  await settleAnimations(element);

  return look;
}

const TOOLBAR_CONTENT = ['Bold', 'Italic', 'Underline']
  .map(
    (name) =>
      `<mx-icon-button aria-label="${name}"><mx-icon>star</mx-icon></mx-icon-button>`,
  )
  .join('');

/** The background colour of a toolbar's surface, and its first item's icon colour. */
function readToolbarColor(toolbar: HTMLElement, surface: HTMLElement): unknown {
  return [
    readStyle(surface, ['background-color']),
    readStyle(toolbar.querySelector('mx-icon')!, ['color']),
  ];
}

/**
 * The size of a toolbar's surface, and the rounded box of each item's control
 * from the toolbar's top left corner.
 */
function readToolbarLayout(
  toolbar: HTMLElement,
  surface: HTMLElement,
): unknown {
  const { left, top } = toolbar.getBoundingClientRect();

  return [
    sizeOf(surface),
    [...toolbar.children].map((item) => {
      const box = part(item, '.host').getBoundingClientRect();

      return [box.left - left, box.top - top, box.width, box.height].map(
        Math.round,
      );
    }),
  ];
}

const CASES: readonly Case[] = [
  {
    elements: ICON_BUTTONS,
    attr: 'width',
    keyword: 'default',
    reads: "the container's inline size and inline padding",
    attributes: { href: '#icon-button' },
    content: 'add',
    async read(element) {
      const container = part(element, '.host');

      return await Promise.resolve([
        sizeOf(container)[0],
        readStyle(container, ['padding-inline-start', 'padding-inline-end']),
      ]);
    },
  },
  {
    elements: ['mx-card', 'mx-button-card', 'mx-link-card'],
    attr: 'variant',
    keyword: 'filled',
    reads: "the container's background colour, box shadow and border",
    attributes: { href: '#card' },
    content: 'Card',
    read: readCard,
  },
  {
    elements: ['mx-carousel'],
    attr: 'layout',
    keyword: 'multi-browse',
    reads: "each item's box in the window",
    attributes: {
      'aria-label': 'Places',
      style: 'block-size: 200px; inline-size: 412px',
    },
    content: '<mx-carousel-item></mx-carousel-item>'.repeat(5),
    async read(element) {
      await nextFrame();
      await nextFrame();

      return [...element.children].map((item) => {
        const { left, width, height } = part(
          item,
          '.host',
        ).getBoundingClientRect();

        return [left, width, height].map(Math.round);
      });
    },
  },
  {
    elements: ['mx-fab', 'mx-link-fab'],
    attr: 'size',
    keyword: 'regular',
    reads: "the container's block and inline size",
    attributes: { href: '#fab', 'aria-label': 'Add' },
    content: FAB_CONTENT,
    async read(element) {
      return await Promise.resolve(sizeOf(part(element, '.host')));
    },
  },
  {
    elements: ['mx-fab', 'mx-link-fab'],
    attr: 'color',
    keyword: 'tertiary',
    reads: "the container's background colour and the icon's colour",
    attributes: { href: '#fab', 'aria-label': 'Add' },
    content: FAB_CONTENT,
    async read(element) {
      return await Promise.resolve(readFABColor(element));
    },
  },
  {
    elements: ['mx-fab', 'mx-link-fab'],
    attr: 'color',
    keyword: 'tertiary',
    reads: "the tonal container's background colour and the icon's colour",
    attributes: { href: '#fab', 'aria-label': 'Add', tonal: '' },
    content: FAB_CONTENT,
    async read(element) {
      return await Promise.resolve(readFABColor(element));
    },
  },
  ...(
    [
      ['size', 'regular'],
      ['color', 'tertiary'],
    ] as const
  ).map(([attr, keyword]): Case => ({
    elements: ['mx-fab-menu'],
    attr,
    keyword,
    reads:
      "the FAB's box and colors, closed and open, and the colors of an item",
    attributes: { 'aria-label': 'Actions' },
    content: `${FAB_CONTENT}<mx-fab-menu-item>Edit</mx-fab-menu-item>`,
    read: readFABMenu,
  })),
  {
    elements: ['mx-fab', 'mx-link-fab'],
    attr: 'extended',
    keyword: 'none',
    reads: "the container's box and the label's display and opacity",
    attributes: { href: '#fab', 'aria-label': 'Create' },
    content: FAB_LABEL,
    async read(element) {
      return await Promise.resolve([
        sizeOf(part(element, '.host')),
        readStyle(part(element, '.label'), ['display', 'opacity']),
      ]);
    },
  },
  {
    elements: ['mx-menu'],
    attr: 'color',
    keyword: 'standard',
    reads: "the open menu's container background colour",
    attributes: { 'aria-label': 'Menu' },
    content: '<mx-menu-item>One</mx-menu-item><mx-menu-item>Two</mx-menu-item>',
    async read(element) {
      element.showPopover();
      const look = await readOpenMenu(element);
      element.hidePopover();

      return look;
    },
  },
  {
    elements: ['mx-select'],
    attr: 'color',
    keyword: 'standard',
    reads: "the open menu's container background colour",
    content:
      '<span slot="label">Fruit</span><mx-option>Apple</mx-option><mx-option>Banana</mx-option>',
    read: readSelect,
  },
  ...(['mx-tabs', 'mx-link-tabs'] as const).flatMap((tabs): readonly Case[] => [
    {
      elements: [tabs],
      attr: 'variant',
      keyword: 'primary',
      reads: "the selected tab's indicator and label",
      attributes: { 'aria-label': 'Sections', style: 'inline-size: 600px' },
      content: tabsContent(tabs),
      async read(element) {
        await slotChanged();

        return readTabsVariant(element);
      },
    },
    {
      elements: [tabs],
      attr: 'layout',
      keyword: 'fixed',
      reads: "each tab's inline size in a bar wider than its labels",
      attributes: { 'aria-label': 'Sections', style: 'inline-size: 600px' },
      content: tabsContent(tabs),
      async read(element) {
        await slotChanged();

        return readTabsLayout(element);
      },
    },
  ]),
  {
    elements: ['mx-divider'],
    attr: 'inset',
    keyword: 'full-width',
    reads: 'the inline padding at the start and at the end',
    async read(element) {
      return await Promise.resolve(
        readStyle(element, ['padding-inline-start', 'padding-inline-end']),
      );
    },
  },
  {
    elements: ['mx-modal-date-picker'],
    attr: 'mode',
    keyword: 'calendar',
    reads: 'whether the open dialog draws its calendar and its text field',
    read: readDatePicker,
  },
  {
    elements: ['mx-dialog'],
    attr: 'layout',
    keyword: 'basic',
    reads: "the open dialog's box in the window and its corner radius",
    content:
      '<h2 slot="headline">Discard draft?</h2>Your changes will be lost.',
    read: readDialog,
  },
  {
    elements: ['mx-navigation-bar'],
    attr: 'layout',
    keyword: 'vertical',
    reads: "each item's label against its icon, and the item's block size",
    attributes: { 'aria-label': 'Main', style: 'inline-size: 720px' },
    content: NAVIGATION_CONTENT,
    async read(element) {
      await slotChanged();
      await nextFrame();

      return readNavigationLayout(element);
    },
  },
  {
    elements: ['mx-search-view'],
    attr: 'layout',
    keyword: 'full-screen',
    reads: "the open view's box in the window and the native dialog's closedby",
    attributes: { placeholder: 'Search' },
    read: readSearchView,
  },
  {
    elements: ['mx-scroll-field'],
    attr: 'mode',
    keyword: 'scroll',
    reads: 'which of its two controls is drawn',
    async read(element) {
      return await Promise.resolve([
        part(element, '.range').hidden,
        part(element, '.text').hidden,
      ]);
    },
  },
  {
    elements: ['mx-time-picker'],
    attr: 'mode',
    keyword: 'scroll',
    reads: "the mode of the hour and of the minute, and the button's name",
    attributes: { inputlabel: 'Type', pickerlabel: 'Scroll' },
    async read(element) {
      return await Promise.resolve([
        ...['.hour', '.minute'].map(
          (field) => part(part(element, field), '.range').hidden,
        ),
        part(element, '.switch').ariaLabel,
      ]);
    },
  },
  {
    elements: ['mx-modal-time-picker'],
    attr: 'mode',
    keyword: 'dial',
    reads: "whether the open dialog has the dial, and the button's name",
    attributes: { inputlabel: 'Type', pickerlabel: 'Choose' },
    async read(element) {
      const host = element as HTMLElementTagNameMap['mx-modal-time-picker'];
      host.showModal();
      await nextFrame();
      const drawn = [
        part(host, '.dial').checkVisibility(),
        part(element, '.switch').ariaLabel,
      ];
      host.close();
      await nextFrame();

      return drawn;
    },
  },
  {
    elements: ['mx-modal-time-picker'],
    attr: 'orientation',
    keyword: 'auto',
    reads: 'the width of the open dialog with the dial',
    attributes: { lang: 'en-US' },
    async read(element) {
      const host = element as HTMLElementTagNameMap['mx-modal-time-picker'];
      host.showModal();
      await nextFrame();
      const { width } = part(host, 'dialog').getBoundingClientRect();
      host.close();
      await nextFrame();

      return width;
    },
  },
  {
    elements: ['mx-modal-time-picker'],
    attr: 'hourcycle',
    keyword: 'auto',
    reads:
      'whether the open dialog has the period selector, in a language of 12 hours',
    attributes: { lang: 'en-US' },
    async read(element) {
      const host = element as HTMLElementTagNameMap['mx-modal-time-picker'];
      host.showModal();
      await nextFrame();
      const isDrawn = part(host, '.period').checkVisibility();
      host.close();
      await nextFrame();

      return isDrawn;
    },
  },
  {
    elements: ['mx-time-picker'],
    attr: 'hourcycle',
    keyword: 'auto',
    reads: 'whether the period selector is drawn, in a language of 12 hours',
    attributes: { lang: 'en-US' },
    async read(element) {
      return await Promise.resolve(part(element, '.period').checkVisibility());
    },
  },
  {
    elements: ['mx-slider'],
    attr: 'size',
    keyword: 'xsmall',
    reads: "the track's and the handle's block size",
    content: '<span slot="label">Volume</span>',
    async read(element) {
      return await Promise.resolve([
        sizeOf(part(element, '.track'))[1],
        sizeOf(part(element, '.handle'))[1],
      ]);
    },
  },
  {
    elements: ['mx-docked-toolbar'],
    attr: 'color',
    keyword: 'standard',
    reads: "the surface's background colour and an item's icon colour",
    attributes: { 'aria-label': 'Format' },
    content: TOOLBAR_CONTENT,
    async read(element) {
      return await Promise.resolve(readToolbarColor(element, element));
    },
  },
  {
    elements: ['mx-docked-toolbar'],
    attr: 'arrangement',
    keyword: 'spaced',
    reads: "the items' boxes in a toolbar wider than its items",
    attributes: { 'aria-label': 'Format', style: 'inline-size: 600px' },
    content: TOOLBAR_CONTENT,
    async read(element) {
      return await Promise.resolve(readToolbarLayout(element, element));
    },
  },
  {
    elements: ['mx-floating-toolbar'],
    attr: 'color',
    keyword: 'standard',
    reads: "the container's background colour and an item's icon colour",
    attributes: { 'aria-label': 'Format' },
    content: TOOLBAR_CONTENT,
    async read(element) {
      return await Promise.resolve(
        readToolbarColor(element, part(element, '[part=container]')),
      );
    },
  },
  {
    elements: ['mx-floating-toolbar'],
    attr: 'layout',
    keyword: 'horizontal',
    reads: "the container's size and the items' boxes",
    attributes: { 'aria-label': 'Format' },
    content: TOOLBAR_CONTENT,
    async read(element) {
      return await Promise.resolve(
        readToolbarLayout(element, part(element, '[part=container]')),
      );
    },
  },
  {
    elements: ['mx-snackbar'],
    attr: 'layout',
    keyword: 'fit-content',
    reads: "the open snackbar's box with a short message in a wide window",
    content: 'Photo archived',
    read: readSnackbar,
  },
];

describe.each(
  CASES.flatMap((row) => row.elements.map((name) => ({ ...row, name }))),
)(
  '$name $attr',
  ({ name, attr, keyword, reads, attributes, content, read }) => {
    it(`should read ${reads} with ${attr}="${keyword}" as without ${attr} (#872)`, async () => {
      const withKeyword = createElement(
        name,
        { ...attributes, [attr]: keyword },
        content,
      );
      const without = createElement(name, { ...attributes }, content);
      document.body.append(withKeyword, without);
      await nextFrame();

      expect(await read(withKeyword)).toEqual(await read(without));
    });
  },
);

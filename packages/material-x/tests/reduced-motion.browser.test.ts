/**
 * #183's properties 1 to 3 and `repo:RD-148` properties 8 and 9: under
 * `prefers-reduced-motion: reduce`, a material-x element's motion takes no
 * time, its colour and opacity keep theirs, and a change of the preference
 * acts on the next transition or press.
 *
 * The sweep reads the computed transitions and finite animations of the host,
 * of each node of its shadow tree, nested trees included, and of their
 * `::before` and `::after`. The reduced reading comes first in each row and the
 * one without the preference second. Each change of the preference waits until
 * the page has delivered it.
 */
import '../src/bottom-sheet/bottom-sheet.ts';
import '../src/button/button.ts';
import '../src/button/split-button.ts';
import '../src/card/button-card.ts';
import '../src/card/card.ts';
import '../src/card/link-card.ts';
import '../src/checkbox/checkbox.ts';
import '../src/chip/chip-set.ts';
import '../src/chip/filter-chip.ts';
import '../src/chip/input-chip.ts';
import '../src/date-picker/modal-date-picker.ts';
import '../src/dialog/dialog.ts';
import '../src/side-sheet/side-sheet.ts';
import '../src/snackbar/snackbar.ts';
import '../src/fab/fab.ts';
import '../src/fab-menu/fab-menu.ts';
import '../src/list/list-button-item.ts';
import '../src/list/list-item.ts';
import '../src/list/list.ts';
import '../src/list/sortable-list.ts';
import '../src/menu/menu-item.ts';
import '../src/menu/menu.ts';
import '../src/navigation/navigation-bar.ts';
import '../src/navigation/navigation-item.ts';
import '../src/navigation/navigation-rail.ts';
import '../src/progress-indicator/circular-progress-indicator.ts';
import '../src/progress-indicator/linear-progress-indicator.ts';
import '../src/radio/radio.ts';
import '../src/search/search-view.ts';
import '../src/select/option.ts';
import '../src/select/select.ts';
import '../src/slider/slider.ts';
import '../src/switch/switch.ts';
import '../src/tabs/tab.ts';
import '../src/tabs/tabs.ts';
import '../src/text-field/text-field.ts';
import '../src/time-picker/modal-time-picker.ts';
import '../src/time-picker/time-picker.ts';
import '../src/tooltip/rich-tooltip.ts';
import '../src/tooltip/tooltip.ts';
import '../src/top-app-bar/top-app-bar.ts';
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import type Checkbox from '../src/checkbox/checkbox.ts';
import {
  nextFrame,
  nextPaint,
  setReducedMotion,
  settleAnimations,
  slotChanged,
} from './browser.ts';
import { partsOf, readFrames } from './fab-menu/fab-menu.fixtures.ts';

/** The properties whose time is kept, by `repo:RD-148` property 3. */
const KEEPS_TIME = new Set([
  'opacity',
  'color',
  'fill',
  'stroke',
  'display',
  'overlay',
  'visibility',
  'content-visibility',
]);

/** The package's `@keyframes` that set only properties that keep their time. */
const KEEPING_KEYFRAMES = new Set(['menu-fade', 'fade-in']);

/** Whether a reading's key, `<node> <property>` or `<node> @<keyframes>`, is motion. */
function isMotion(key: string): boolean {
  const name = key.slice(key.lastIndexOf(' ') + 1);

  if (name.startsWith('@')) {
    return !KEEPING_KEYFRAMES.has(name.slice(1));
  }

  return (
    name.startsWith('--') || !(KEEPS_TIME.has(name) || name.endsWith('-color'))
  );
}

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();
});

/** `value`, a CSS time, in milliseconds. */
function ms(value: string): number {
  return value.endsWith('ms')
    ? Number.parseFloat(value)
    : Number.parseFloat(value) * 1000;
}

/** The host and every element of its shadow tree, nested trees included. */
function* nodesOf(
  element: Element,
  label = element.localName,
): Generator<readonly [string, Element]> {
  yield [label, element];

  for (const [index, node] of [
    ...(element.shadowRoot?.querySelectorAll('*') ?? []),
  ].entries()) {
    yield* nodesOf(node, `${label}>${index}:${node.localName}`);
  }
}

/** Each node's transitions and finite animations, by node and property. */
function readDurations(element: Element): Record<string, number> {
  const reading: Record<string, number> = {};

  for (const [label, node] of nodesOf(element)) {
    for (const pseudo of ['', '::before', '::after']) {
      const style = getComputedStyle(node, pseudo || null);
      const at = `${label}${pseudo}`;
      const durations = style.transitionDuration.split(', ').map(ms);

      for (const [index, property] of style.transitionProperty
        .split(', ')
        .entries()) {
        const duration = durations[index % durations.length]!;

        // Every element has `all 0s`, which animates nothing.
        if (property !== 'none' && (property !== 'all' || duration > 0)) {
          reading[`${at} ${property}`] = duration;
        }
      }

      const names = style.animationName.split(', ');
      const animationDurations = style.animationDuration.split(', ').map(ms);
      const counts = style.animationIterationCount.split(', ');

      for (const [index, name] of names.entries()) {
        if (name !== 'none' && counts[index % counts.length] !== 'infinite') {
          reading[`${at} @${name}`] =
            animationDurations[index % animationDurations.length]!;
        }
      }
    }
  }

  return reading;
}

type Case = Readonly<{
  name: string;
  /** The element, in the document. */
  mount: () => HTMLElement;
  /** Puts the element in the state that its public behaviour gives it. */
  act?: (element: HTMLElement) => Promise<void>;
  /**
   * The property or `@keyframes` that the case expects to find animating
   * without the preference. Motion, unless the element has none.
   */
  expects: string;
}>;

function mount(html: string): HTMLElement {
  const template = document.createElement('template');
  template.innerHTML = html;
  const element = template.content.firstElementChild as HTMLElement;
  document.body.append(template.content);

  return element;
}

/**
 * The centre of the element's box, or of its shadow tree's first box where
 * its host is `display: contents`.
 */
function centerOf(element: HTMLElement): readonly [number, number] {
  const box = [element, ...(element.shadowRoot?.querySelectorAll('*') ?? [])]
    .map((node) => node.getBoundingClientRect())
    .find(({ width }) => width > 0)!;

  return [box.left + box.width / 2, box.top + box.height / 2];
}

async function press(element: HTMLElement): Promise<void> {
  await commands.pointerPress(...centerOf(element));
}

/** Opens a snackbar, which starts its fade. */
async function openSnackbar(element: HTMLElement): Promise<void> {
  (element as HTMLElementTagNameMap['mx-snackbar']).show();
  await nextFrame();
}

/** Opens a dialog, which starts its fade. */
async function openDialog(element: HTMLElement): Promise<void> {
  (element as HTMLElementTagNameMap['mx-dialog']).showModal();
  await nextFrame();
}

/** Opens a date or a time dialog, which starts its fade. */
async function openPicker(element: HTMLElement): Promise<void> {
  (
    element as HTMLElementTagNameMap[
      | 'mx-modal-date-picker'
      | 'mx-modal-time-picker']
  ).showModal();
  await nextFrame();
}

/** Opens a modal sheet, which starts its slide and its scrim's fade. */
async function openSheet(element: HTMLElement): Promise<void> {
  (
    element as HTMLElementTagNameMap['mx-bottom-sheet' | 'mx-side-sheet']
  ).showModal();
  await nextFrame();
}

const FAB_MENU =
  '<mx-fab-menu size="large" tonal aria-label="Actions"><mx-icon slot="icon">add</mx-icon><mx-fab-menu-item>A</mx-fab-menu-item><mx-fab-menu-item>B</mx-fab-menu-item></mx-fab-menu>';

const fabMenuParts = (element: Element) =>
  partsOf(element.closest('mx-fab-menu')!);

/** Opens the FAB menu of `element`, which starts its motion and its items'. */
async function openFABMenu(element: HTMLElement): Promise<void> {
  fabMenuParts(element).fab.click();

  return await Promise.resolve();
}

/**
 * Closes the FAB menu of `element` once its opening has ended. A click on the
 * FAB would start its ripple, whose size follows the button's.
 */
async function closeFABMenu(element: HTMLElement): Promise<void> {
  const { menu, fab, popover } = fabMenuParts(element);
  fab.click();
  await settleAnimations(menu);
  await nextFrame();
  popover.hidePopover();
}

/** The first item of the FAB menu `menu`. */
const firstMenuItem = (menu: HTMLElement): HTMLElement =>
  menu.querySelector('mx-fab-menu-item')!;

/** Opens a search view, which starts its motion. */
async function openSearchView(element: HTMLElement): Promise<void> {
  (element as HTMLElementTagNameMap['mx-search-view']).showModal();
  await nextFrame();
}

/** Sets the box's `attribute`, which changes the mark of a drawn box. */
function markCheckbox(
  attribute: 'checked' | 'indeterminate',
): (element: HTMLElement) => Promise<void> {
  return (element) => {
    element.toggleAttribute(attribute, true);

    return Promise.resolve();
  };
}

async function hover(element: HTMLElement): Promise<void> {
  await commands.pointerMove(...centerOf(element), 2);
}

async function focus(element: HTMLElement): Promise<void> {
  await userEvent.click(element);
}

/** The case's element in its state, and its durations. */
async function durationsOf(c: Case): Promise<Record<string, number>> {
  const element = c.mount();
  await nextFrame();
  await c.act?.(element);

  const reading = readDurations(element);
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();

  return reading;
}

const TEXT_FIELD = `<span slot="label">Weight</span><span slot="prefix">≈</span><span slot="suffix">kg</span>`;
const ITEMS = `<mx-navigation-item selected href="#a">A</mx-navigation-item><mx-navigation-item href="#b">B</mx-navigation-item>`;

const BUTTON_COLORS = [undefined, 'outlined', 'elevated', 'text', 'tonal'];

const CASES: readonly Case[] = [
  ...BUTTON_COLORS.flatMap((color): Case[] => {
    const html = `<mx-button${color ? ` color="${color}"` : ''}>Label</mx-button>`;

    return [
      // The corner's resting value has the transition, and the press moves
      // the corner on a spring (`repo:RD-156` property 6).
      {
        name: `mx-button ${color ?? 'filled'}`,
        mount: () => mount(html),
        expects: '--_rest-outer-corner',
      },
      {
        name: `mx-button ${color ?? 'filled'}, pressed`,
        mount: () => mount(html),
        act: press,
        expects: '--_rest-outer-corner',
      },
    ];
  }),
  {
    name: 'mx-split-button, closed',
    mount: () => mount('<mx-split-button>Label</mx-split-button>'),
    expects: '--_rest-outer-corner',
  },
  {
    name: 'mx-split-button, open',
    mount: () => mount('<mx-split-button open>Label</mx-split-button>'),
    expects: 'transform',
  },
  // A mark plays its reveal only when it changes on a drawn box (#741).
  {
    name: 'mx-checkbox, checked',
    mount: () => mount('<mx-checkbox></mx-checkbox>'),
    act: markCheckbox('checked'),
    expects: '@check-reveal',
  },
  {
    name: 'mx-checkbox, indeterminate',
    mount: () => mount('<mx-checkbox></mx-checkbox>'),
    act: markCheckbox('indeterminate'),
    expects: '@indeterminate-reveal',
  },
  {
    // An unchecked box has no motion: its colours keep their time.
    name: 'mx-checkbox, unchecked',
    mount: () => mount('<mx-checkbox></mx-checkbox>'),
    expects: 'border-color',
  },
  {
    name: 'mx-radio, checked',
    mount: () => mount('<mx-radio checked></mx-radio>'),
    expects: 'clip-path',
  },
  {
    name: 'mx-radio, unchecked',
    mount: () => mount('<mx-radio></mx-radio>'),
    expects: 'clip-path',
  },
  {
    name: 'mx-fab, hovered',
    mount: () => mount('<mx-fab></mx-fab>'),
    act: hover,
    expects: '--_level',
  },
  // The FAB moves to the close button's size and shape, and back.
  ...(
    [
      ['opening', openFABMenu],
      ['closing', closeFABMenu],
    ] as const
  ).flatMap(([name, act]): Case[] => [
    {
      name: `mx-fab-menu, ${name}`,
      mount: () => mount(FAB_MENU),
      act,
      expects: '--_fab-menu-button-open',
    },
    {
      name: `mx-fab-menu-item, ${name}`,
      mount: () => firstMenuItem(mount(FAB_MENU)),
      act,
      expects: 'scale',
    },
  ]),
  {
    name: 'mx-fab extended, open',
    mount: () => mount('<mx-fab extended="open">Label</mx-fab>'),
    expects: 'grid-template-columns',
  },
  {
    name: 'mx-fab extended, closed',
    mount: () => mount('<mx-fab extended="closed">Label</mx-fab>'),
    expects: 'grid-template-columns',
  },
  // The corner's resting value has the transition, and the press moves the
  // corner on a spring (`repo:RD-164` properties 5 and 6).
  {
    name: 'mx-list-button-item, pressed',
    mount: () =>
      mount('<mx-list><mx-list-button-item>A</mx-list-button-item></mx-list>')
        .firstElementChild as HTMLElement,
    act: press,
    expects: '--_rest-container-shape',
  },
  {
    name: 'mx-sortable-list item',
    mount: () =>
      mount(
        '<mx-sortable-list><mx-list-item>A</mx-list-item><mx-list-item>B</mx-list-item></mx-sortable-list>',
      ).firstElementChild as HTMLElement,
    expects: '--_level',
  },
  ...['', ' outlined'].flatMap((variant): Case[] => [
    {
      name: `mx-text-field${variant}, blurred`,
      mount: () =>
        mount(`<mx-text-field${variant}>${TEXT_FIELD}</mx-text-field>`),
      expects: 'translate',
    },
    {
      name: `mx-text-field${variant}, focused`,
      mount: () =>
        mount(`<mx-text-field${variant}>${TEXT_FIELD}</mx-text-field>`),
      act: focus,
      expects: 'transform',
    },
  ]),
  {
    name: 'mx-switch',
    mount: () => mount('<mx-switch></mx-switch>'),
    expects: 'inset-inline-start',
  },
  {
    name: 'mx-select',
    mount: () =>
      mount(
        '<mx-select><mx-option>Apple</mx-option><mx-option>Banana</mx-option></mx-select>',
      ),
    expects: 'rotate',
  },
  {
    name: 'mx-menu',
    mount: () => mount('<mx-menu><mx-menu-item>A</mx-menu-item></mx-menu>'),
    expects: 'scale',
  },
  // An open view has the animations of its entry, and a closed one those of
  // its exit.
  ...['', ' layout="docked"'].flatMap((layout): Case[] => [
    {
      name: `mx-search-view${layout}, open`,
      mount: () => mount(`<mx-search-view${layout}></mx-search-view>`),
      act: openSearchView,
      expects: '@header-widen',
    },
    {
      name: `mx-search-view${layout}, closed`,
      mount: () => mount(`<mx-search-view${layout}></mx-search-view>`),
      expects: '@header-narrow',
    },
  ]),
  {
    // The corners of a period move, and so does a chosen number.
    name: 'mx-time-picker',
    mount: () =>
      mount('<mx-time-picker lang="en-US" value="07:30"></mx-time-picker>'),
    expects: 'border-radius',
  },
  {
    name: 'mx-navigation-item, selected',
    mount: () =>
      mount(`<mx-navigation-bar>${ITEMS}</mx-navigation-bar>`)
        .firstElementChild as HTMLElement,
    expects: 'scale',
  },
  {
    // The active indicator moves when the page selects the tab after another.
    name: 'mx-tab',
    mount: () =>
      mount('<mx-tabs><mx-tab selected>A</mx-tab></mx-tabs>')
        .firstElementChild as HTMLElement,
    expects: 'transform',
  },
  {
    name: 'mx-navigation-rail, collapsed',
    mount: () => mount(`<mx-navigation-rail>${ITEMS}</mx-navigation-rail>`),
    expects: 'inline-size',
  },
  {
    name: 'mx-navigation-rail, expanded',
    mount: () =>
      mount(`<mx-navigation-rail expanded>${ITEMS}</mx-navigation-rail>`),
    expects: 'inline-size',
  },
  {
    // The value indicator fades and keeps its presence: no motion.
    name: 'mx-slider, value indicator',
    mount: () => mount('<mx-slider indicator value="50"></mx-slider>'),
    expects: 'opacity',
  },
  ...['', ' layout="full-screen"'].map((layout): Case => ({
    // The dialog and its backdrop fade, and keep their time (`repo:RD-151`).
    name: `mx-dialog${layout ? ', full-screen' : ''}, opening`,
    mount: () =>
      mount(
        `<mx-dialog${layout}><h2 slot="headline">Title</h2>Text</mx-dialog>`,
      ),
    act: openDialog,
    expects: 'opacity',
  })),
  {
    // The dialog and its scrim fade, and keep their time (`repo:RD-218`).
    name: 'mx-modal-date-picker, opening',
    mount: () => mount('<mx-modal-date-picker></mx-modal-date-picker>'),
    act: openPicker,
    expects: 'opacity',
  },
  {
    // As the date dialog's (`repo:RD-219` property 10).
    name: 'mx-modal-time-picker, opening',
    mount: () => mount('<mx-modal-time-picker></mx-modal-time-picker>'),
    act: openPicker,
    expects: 'opacity',
  },
  {
    // The sheet slides, and its scrim fades (`repo:RD-197` property 12).
    name: 'mx-bottom-sheet, opening',
    mount: () => mount('<mx-bottom-sheet>Text</mx-bottom-sheet>'),
    act: openSheet,
    expects: 'translate',
  },
  {
    // The modal sheet slides, and its scrim fades (`repo:RD-221` property 12).
    name: 'mx-side-sheet, opening, modal',
    mount: () => mount('<mx-side-sheet>Text</mx-side-sheet>'),
    act: openSheet,
    expects: 'translate',
  },
  {
    // The standard sheet's width grows, and the page's body gives way to it.
    name: 'mx-side-sheet, opening, standard',
    mount: () => mount('<mx-side-sheet>Text</mx-side-sheet>'),
    act: async (element) => {
      (element as HTMLElementTagNameMap['mx-side-sheet']).show();
      await nextFrame();
    },
    expects: 'inline-size',
  },
  ...['tooltip', 'rich-tooltip'].map((kind): Case => ({
    // The container scales and fades in (`repo:RD-155` property 10).
    name: `mx-${kind}, opening`,
    mount: () =>
      mount(
        `<mx-${kind}><button>Anchor</button><span slot="supporting-text">Text</span></mx-${kind}>`,
      ),
    act: async (element) => {
      (element as HTMLElementTagNameMap['mx-tooltip']).show();
      await nextFrame();
    },
    expects: 'scale',
  })),
  {
    // The container fades, and keeps its time (`repo:RD-152`).
    name: 'mx-snackbar, opening',
    mount: () => mount('<mx-snackbar>Text</mx-snackbar>'),
    act: openSnackbar,
    expects: 'opacity',
  },
  {
    // The bar changes its colour only.
    name: 'mx-top-app-bar',
    mount: () => mount('<mx-top-app-bar>Title</mx-top-app-bar>'),
    expects: 'background-color',
  },
  ...['', ' wavy'].flatMap((variant): Case[] =>
    ['linear', 'circular'].map((kind) => ({
      name: `mx-${kind}-progress-indicator${variant}, a value`,
      mount: () =>
        mount(
          `<mx-${kind}-progress-indicator${variant} value="0.5"></mx-${kind}-progress-indicator>`,
        ),
      expects: '--_progress-indicator-progress',
    })),
  ),
];

/**
 * The chips, each hovered (`repo:RD-154` property 16): each changes its level
 * and its state layer.
 */
const CHIPS: readonly Case[] = [
  {
    name: 'mx-filter-chip elevated, hovered',
    mount: () => mount('<mx-filter-chip elevated>Label</mx-filter-chip>'),
    act: hover,
    expects: '',
  },
  {
    name: 'mx-input-chip, hovered',
    mount: () =>
      mount(
        '<mx-input-chip removelabel="Remove label">A longer label</mx-input-chip>',
      ),
    act: hover,
    expects: '',
  },
  {
    name: 'mx-chip-set, with an elevated chip hovered',
    mount: () =>
      mount(
        '<mx-chip-set aria-label="Chips"><mx-filter-chip elevated>Label</mx-filter-chip></mx-chip-set>',
      ),
    act: async (set) => {
      await hover(set.firstElementChild as HTMLElement);
    },
    expects: '',
  },
];

/** A public duration of 1s, set on the element that reads it. */
const PUBLIC_DURATIONS: ReadonlyArray<
  readonly [property: string, html: string, motion: string, act?: Case['act']]
> = [
  [
    '--md-checkbox-check-duration',
    '<mx-checkbox></mx-checkbox>',
    '@check-reveal',
    markCheckbox('checked'),
  ],
  ['--md-radio-check-duration', '<mx-radio checked></mx-radio>', 'clip-path'],
  [
    '--md-fab-unfold-duration',
    '<mx-fab extended="open">Label</mx-fab>',
    'grid-template-columns',
  ],
  [
    '--md-text-field-focus-duration',
    `<mx-text-field>${TEXT_FIELD}</mx-text-field>`,
    'translate',
  ],
];

/** The reading's keys of the property or `@keyframes` named. */
const keysOf = (reading: Record<string, number>, name: string): string[] =>
  Object.keys(reading).filter((key) => key.endsWith(` ${name}`));

/**
 * The two readings over the keys of either, as #183's property 1 compares
 * them: under the preference, motion at 0 and everything else as it was
 * without it. A transition that isn't there, such as one that a component's
 * `transition: none` removes, takes no time.
 */
function compareReadings(
  reduced: Record<string, number>,
  plain: Record<string, number>,
): readonly [actual: Record<string, number>, expected: Record<string, number>] {
  const keys = [...new Set([...Object.keys(reduced), ...Object.keys(plain)])];

  return [
    Object.fromEntries(keys.map((key) => [key, reduced[key] ?? 0])),
    Object.fromEntries(
      keys.map((key) => [key, isMotion(key) ? 0 : (plain[key] ?? 0)]),
    ),
  ];
}

/** The properties that a script animation's keyframes set, sorted. */
function animatedProperties(animation: Animation): string[] {
  const properties = new Set<string>();

  for (const keyframe of (animation.effect as KeyframeEffect).getKeyframes()) {
    for (const property of Object.keys(keyframe) as string[]) {
      if (
        !['offset', 'computedOffset', 'easing', 'composite'].includes(property)
      ) {
        properties.add(property);
      }
    }
  }

  return [...properties].toSorted();
}

/**
 * The animations of the element's trees. A document's `getAnimations()`
 * leaves out a shadow tree's, which its root's returns.
 */
function animationsOf(element: Element): Animation[] {
  const nodes = new Set([...nodesOf(element)].map(([, node]) => node));
  const roots = [
    document,
    ...[...nodes].flatMap((node) => node.shadowRoot ?? []),
  ];

  return roots
    .flatMap((root) => root.getAnimations())
    .filter(({ effect }) => nodes.has((effect as KeyframeEffect).target!));
}

/** The animations of the element's trees, as `<property> <duration>`. */
function motionIn(element: Element): string[] {
  return animationsOf(element).flatMap((animation) => {
    const names =
      animation instanceof CSSTransition
        ? [animation.transitionProperty]
        : animation instanceof CSSAnimation
          ? [`@${animation.animationName}`]
          : animatedProperties(animation);
    const duration = Number(animation.effect!.getComputedTiming().duration);

    return names
      .filter((name) => isMotion(` ${name}`) && duration > 0)
      .map((name) => `${name} ${duration}`);
  });
}

/** Finishes the finite animations of the element's trees. */
function finishAll(element: Element): void {
  for (const animation of animationsOf(element)) {
    if (Number.isFinite(animation.effect!.getComputedTiming().endTime)) {
      animation.finish();
    }
  }
}

/** Finishes the element's animations, and releases the pointer. */
async function settle(element: Element): Promise<void> {
  finishAll(element);

  await commands.pointerRelease().catch(() => {});
}

type Interaction = Readonly<{
  name: string;
  mount: () => HTMLElement;
  /** The change. */
  act: (element: HTMLElement) => Promise<void>;
  /** The element whose trees the change animates. */
  target?: (element: HTMLElement) => HTMLElement;
  /** The motion properties that the change animates, for property 2. */
  properties: readonly string[];
}>;

/**
 * Checks an unchecked box as its controller does: `mx-checkbox` is
 * controlled, so the click's `change` sets `checked`.
 */
async function check(element: HTMLElement): Promise<void> {
  const checkbox = element as Checkbox;
  checkbox.addEventListener(
    'change',
    () => {
      checkbox.checked = true;
    },
    { once: true },
  );
  await userEvent.click(checkbox);
}

const SORTABLE =
  '<mx-sortable-list><mx-list-button-item>A</mx-list-button-item><mx-list-button-item>B</mx-list-button-item></mx-sortable-list>';
const firstItem = (list: HTMLElement): HTMLElement =>
  list.firstElementChild as HTMLElement;

const INTERACTIONS: readonly Interaction[] = [
  {
    name: 'presses a button',
    mount: () => mount('<mx-button>Label</mx-button>'),
    act: press,
    properties: ['border-radius', 'padding-inline'],
  },
  {
    name: 'checks a checkbox',
    mount: () => mount('<mx-checkbox></mx-checkbox>'),
    act: check,
    properties: ['clip-path'],
  },
  {
    name: 'hovers a FAB',
    mount: () => mount('<mx-fab></mx-fab>'),
    act: hover,
    properties: ['--_level'],
  },
  ...(
    [
      ['opens', openFABMenu],
      ['closes', closeFABMenu],
    ] as const
  ).flatMap(([verb, act]): Interaction[] => [
    {
      name: `${verb} a FAB menu`,
      mount: () => mount(FAB_MENU),
      act,
      properties: ['padding-top', 'padding-left', 'border-radius', 'rotate'],
    },
    {
      name: `${verb} a FAB menu, on its item`,
      mount: () => mount(FAB_MENU),
      act,
      target: firstMenuItem,
      properties: ['scale', 'translate'],
    },
  ]),
  {
    name: 'focuses a text field',
    mount: () => mount(`<mx-text-field>${TEXT_FIELD}</mx-text-field>`),
    act: focus,
    properties: ['translate', 'scale', 'font-size', 'transform'],
  },
  {
    name: 'lifts a sortable list item with a pointer',
    mount: () => mount(SORTABLE),
    act: async (list) => {
      const [x, y] = centerOf(firstItem(list));
      await commands.pointerPress(x, y);
      await commands.pointerMove(x, y + 12, 3);
    },
    target: firstItem,
    properties: ['--_level'],
  },
  {
    name: 'moves a sortable list item with an arrow key',
    mount: () => mount(SORTABLE),
    act: async (list) => {
      firstItem(list).focus();
      await userEvent.keyboard('{ArrowDown}');
    },
    target: firstItem,
    properties: ['--_level'],
  },
  // The chips' corners (`repo:RD-287` property 5).
  {
    name: 'presses a filter chip',
    mount: () => mount('<mx-filter-chip>Label</mx-filter-chip>'),
    act: press,
    properties: ['--_press', 'border-top-left-radius'],
  },
  {
    name: 'presses an input chip',
    mount: () =>
      mount(
        '<mx-input-chip removelabel="Remove label">A longer label</mx-input-chip>',
      ),
    act: press,
    properties: ['--_press', 'border-top-left-radius'],
  },
  {
    name: 'selects a filter chip',
    mount: () => mount('<mx-filter-chip>Label</mx-filter-chip>'),
    act: async (chip) => {
      // A transition starts from a style that the chip has drawn.
      await nextPaint();
      chip.toggleAttribute('selected', true);
    },
    properties: ['--_roundness', 'border-top-left-radius'],
  },
  {
    name: 'gives an input chip an avatar',
    mount: () =>
      mount(
        '<mx-input-chip removelabel="Remove label">A longer label</mx-input-chip>',
      ),
    act: async (chip) => {
      await nextPaint();
      const avatar = document.createElement('span');
      avatar.slot = 'avatar';
      chip.append(avatar);
      // The chip marks its slot in the slot's `slotchange`.
      await slotChanged();
    },
    properties: ['--_roundness', 'border-top-left-radius'],
  },
];

/** The motion that the interaction starts, in a fresh element. */
async function motionAfter(interaction: Interaction): Promise<string[]> {
  const element = interaction.mount();
  await nextFrame();
  await interaction.act(element);
  const target = interaction.target?.(element) ?? element;

  const motion = motionIn(target);
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();

  return motion;
}

/**
 * The values of the interaction's properties on each node of the element's
 * trees after the change: at once, or once its animations have finished.
 */
async function valuesAfter(
  interaction: Interaction,
  isSettled: boolean,
): Promise<Record<string, string>> {
  const element = interaction.mount();
  await nextFrame();
  await interaction.act(element);
  const target = interaction.target?.(element) ?? element;

  if (isSettled) {
    finishAll(target);
  }

  const values: Record<string, string> = {};

  for (const [label, node] of nodesOf(target)) {
    for (const pseudo of ['', '::before', '::after']) {
      const style = getComputedStyle(node, pseudo || null);

      for (const property of interaction.properties) {
        values[`${label}${pseudo} ${property}`] =
          style.getPropertyValue(property);
      }
    }
  }

  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();

  return values;
}

/** The changes of #183's property 3: a press and a check. */
const CHANGES: ReadonlyArray<Pick<Interaction, 'name' | 'mount' | 'act'>> = [
  { name: 'press of mx-button', mount: INTERACTIONS[0]!.mount, act: press },
  {
    name: 'check of mx-checkbox',
    mount: () => mount('<mx-checkbox></mx-checkbox>'),
    // Unchecks a checked box first, and finishes what that starts, so that
    // each call checks it and the reading is the check's.
    act: async (element) => {
      const checkbox = element as Checkbox;

      if (checkbox.checked) {
        checkbox.checked = false;
        finishAll(checkbox);
      }

      await check(checkbox);
    },
  },
];

/** Declares one row for each of `rows`, in their order, titled by `title`. */
function eachRow<T>(
  rows: readonly T[],
  title: (row: T) => string,
  body: (row: T) => Promise<void>,
): void {
  for (const row of rows) {
    it(title(row), async () => {
      await body(row);
    });
  }
}

// The document's value passes each host on its way down: the split button's
// mx-button is in the shadow tree of an mx-connected-button-group, which is
// in the split button's.
describe(
  'repo:RD-153 property 1: the multiplier in nested shadow trees',
  { tags: ['playwright'] },
  () => {
    it('should read 0 on each host of an mx-split-button and take no time for its inner mx-button’s resting corner under reduced motion', async () => {
      await setReducedMotion(true);
      const split = mount('<mx-split-button>Label</mx-split-button>');
      await nextFrame();
      const group = split.shadowRoot!.querySelector(
        'mx-connected-button-group',
      )!;
      const inner = split.shadowRoot!.querySelector('mx-button')!;
      const reading = readDurations(inner);
      // The corner's resting value has the transition, and the press moves
      // the corner on a spring (`repo:RD-156` property 6).
      const radius = keysOf(reading, '--_rest-outer-corner');

      expect(
        [split, group, inner].map((host) =>
          getComputedStyle(host).getPropertyValue('--_motion'),
        ),
      ).toEqual(['0', '0', '0']);
      expect(radius).not.toEqual([]);
      expect(radius.filter((key) => reading[key] !== 0)).toEqual([]);
    });
  },
);

describe('#183 reduced motion', { tags: ['playwright'] }, () => {
  describe('property 1: the computed durations', () => {
    const computed = async (c: Case): Promise<void> => {
      await setReducedMotion(true);
      const reduced = await durationsOf(c);
      await setReducedMotion(false);
      const plain = await durationsOf(c);
      const expected = keysOf(plain, c.expects);

      expect(expected.map((key) => plain[key]! > 0)).toContain(true);
      const [actual, wanted] = compareReadings(reduced, plain);

      expect(actual).toEqual(wanted);
    };

    eachRow(
      CASES,
      ({ name }) =>
        `should take no time for ${name}’s motion, and keep its colour’s`,
      computed,
    );

    const publicDuration = async (
      property: string,
      html: string,
      motion: string,
      act?: Case['act'],
    ): Promise<void> => {
      const c: Case = {
        name: property,
        mount: () => {
          const element = mount(html);
          element.style.setProperty(property, '1s');
          return element;
        },
        act,
        expects: motion,
      };
      await setReducedMotion(true);
      const reduced = await durationsOf(c);
      await setReducedMotion(false);
      const plain = await durationsOf(c);

      expect(keysOf(plain, motion).map((key) => plain[key])).toContain(1000);
      const [actual, wanted] = compareReadings(reduced, plain);

      expect(actual).toEqual(wanted);
    };

    eachRow(
      PUBLIC_DURATIONS,
      ([property]) =>
        `should take no time for the motion of ${property} set to 1s, and 1s for the colour`,
      async (row) => {
        await publicDuration(...row);
      },
    );
  });

  describe('#651 property 2: the hosts of the cards', () => {
    const cards = ['', 'elevated', 'outlined'].flatMap((variant): Case[] => {
      const attribute = variant ? ` variant="${variant}"` : '';
      const name = variant || 'filled';

      return [
        {
          name: `mx-card ${name}`,
          mount: () => mount(`<mx-card${attribute}>Text</mx-card>`),
          expects: '',
        },
        ...[
          `<mx-button-card${attribute}>Text</mx-button-card>`,
          `<mx-link-card${attribute} href="#">Text</mx-link-card>`,
        ].flatMap((html): Case[] => {
          const tag = html.slice(1, html.search(/[ >]/u));

          return [
            { name: `${tag} ${name}`, mount: () => mount(html), expects: '' },
            {
              name: `${tag} ${name}, hovered`,
              mount: () => mount(html),
              act: hover,
              expects: '',
            },
          ];
        }),
      ];
    });

    /** The host's own transitions and finite animations that take time. */
    const hostMotion = (
      reading: Record<string, number>,
      host: string,
    ): Record<string, number> =>
      Object.fromEntries(
        Object.entries(reading).filter(
          ([key, duration]) => key.startsWith(`${host} `) && duration > 0,
        ),
      );

    eachRow(
      cards,
      ({ name }) =>
        `should animate nothing on ${name}’s host, with and without reduced motion`,
      async (c) => {
        const host = c.name.slice(0, c.name.indexOf(' '));
        await setReducedMotion(true);
        const reduced = await durationsOf(c);
        await setReducedMotion(false);
        const plain = await durationsOf(c);

        expect(hostMotion(reduced, host)).toEqual({});
        expect(hostMotion(plain, host)).toEqual({});
      },
    );
  });

  describe('property 1: the animations that a change starts', () => {
    const started = async (interaction: Interaction): Promise<void> => {
      await setReducedMotion(true);
      const reduced = await motionAfter(interaction);
      await setReducedMotion(false);
      const plain = await motionAfter(interaction);

      expect(plain).not.toEqual([]);
      expect(reduced).toEqual([]);
    };

    eachRow(
      INTERACTIONS,
      ({ name }) => `should start no motion that takes time when it ${name}`,
      started,
    );
  });

  describe('property 2: the resting appearance', () => {
    const resting = async (interaction: Interaction): Promise<void> => {
      await setReducedMotion(true);
      const reduced = await valuesAfter(interaction, false);
      await setReducedMotion(false);
      const plain = await valuesAfter(interaction, true);

      expect(Object.keys(plain)).not.toEqual([]);
      expect(reduced).toEqual(plain);
    };

    eachRow(
      INTERACTIONS,
      ({ name }) =>
        `should rest at once where its animations end when it ${name}`,
      resting,
    );
  });

  // `repo:RD-196` properties 11.2 and 11.3.
  it.each([
    ['opening', openFABMenu, 56],
    ['closing', closeFABMenu, 96],
  ] as const)(
    'should give a FAB menu its size at once in its %s under reduced motion, and fade its icons and items',
    async (_, act, size) => {
      await setReducedMotion(true);
      const element = mount(FAB_MENU);
      await nextFrame();
      const parts = fabMenuParts(element);
      await act(element);
      const frames = readFrames(parts, () => ({
        width: parts.fab.offsetWidth,
        icons: [parts.icon, parts.glyph].map((icon) =>
          Number(getComputedStyle(icon).opacity),
        ),
        item: Number(getComputedStyle(parts.buttons[0]!).opacity),
      }));

      expect({
        sizes: [...new Set(frames.map(({ width }) => width))],
        hasIcon: frames.every(
          ({ icons: [own, close] }) => Math.abs(own! + close! - 1) <= 0.1,
        ),
        isFading: frames.some(({ item }) => item > 0 && item < 1),
      }).toEqual({ sizes: [size], hasIcon: true, isFading: true });
    },
  );

  describe('property 3: a change of the preference', () => {
    it.for(CHANGES)(
      'should follow the preference at each $name, without a reconnect',
      async ({ mount: create, act }) => {
        const element = create();
        await nextFrame();

        await setReducedMotion(true);
        await act(element);
        const reduced = motionIn(element);
        await settle(element);

        await setReducedMotion(false);
        await act(element);
        const plain = motionIn(element);

        expect(plain).not.toEqual([]);
        expect(reduced).toEqual([]);
      },
    );

    // #401's sequence: an element drawn without the preference and removed,
    // so none is connected when the setting changes.
    it.for(CHANGES)(
      'should follow the preference at a $name of an element connected after the change (#401)',
      async ({ mount: create, act }) => {
        create();
        await nextFrame();
        await nextFrame();
        document.body.replaceChildren();

        await setReducedMotion(true);
        const element = create();
        await nextFrame();
        await act(element);

        expect(motionIn(element)).toEqual([]);
      },
    );

    // #655's sequence: an earlier FAB that is alive and disconnected lives
    // through two changes, and a second FAB is drawn without the preference
    // and loses one of its sheets, so at the change no live root has the set
    // of sheets that the later FAB's root gets. The later FAB still inherits
    // the document's value (`repo:RD-153` property 1).
    it('should take no time for an mx-fab connected under reduced motion after an earlier one changed its set of sheets (#655)', async () => {
      const kept = mount('<mx-fab>Label</mx-fab>');
      await nextFrame();
      kept.remove();
      await setReducedMotion(true);
      await setReducedMotion(false);

      const earlier = mount('<mx-fab>Label</mx-fab>');
      await nextFrame();
      await nextFrame();
      earlier.remove();
      const [sheet] = earlier.shadowRoot!.adoptedStyleSheets;
      sheet!.disabled = true;
      // The closure also keeps the first FAB alive until the row ends.
      onTestFinished(() => {
        sheet!.disabled = false;
        kept.remove();
      });
      await nextFrame();

      await setReducedMotion(true);
      sheet!.disabled = false;
      await nextFrame();
      const later = mount('<mx-fab>Label</mx-fab>');
      await nextFrame();

      expect(getComputedStyle(later).getPropertyValue('--_motion')).toBe('0');
    });

    // A root that is alive and disconnected at the change, and connected again
    // after it, inherits the document's value (`repo:RD-153` property 1).
    it('should take no time for an mx-fab removed without reduced motion and connected again under it (#401)', async () => {
      const element = mount('<mx-fab>Label</mx-fab>');
      await nextFrame();
      await nextFrame();
      element.remove();

      await setReducedMotion(true);
      await nextFrame();
      document.body.append(element);
      await nextFrame();

      expect(getComputedStyle(element).getPropertyValue('--_motion')).toBe('0');
    });
  });

  describe('repo:RD-154 property 16: the chips', () => {
    eachRow(
      CHIPS,
      ({ name }) =>
        `should take no time for ${name}’s motion, and keep its colour’s`,
      async (c) => {
        await setReducedMotion(true);
        const reduced = await durationsOf(c);
        await setReducedMotion(false);
        const plain = await durationsOf(c);
        const [actual, wanted] = compareReadings(reduced, plain);

        expect(actual).toEqual(wanted);
      },
    );
  });

  describe('repo:RD-148 property 8: the ripple', () => {
    const rippleOf = (button: HTMLElement): HTMLElement =>
      button.shadowRoot!.querySelector<HTMLElement>('.ripple')!;
    // The script's animations: the sheet's 15 ms opacity transition keeps
    // its time and is a colour's.
    const rippleAnimations = (button: HTMLElement): Animation[] =>
      animationsOf(button).filter(
        (animation) =>
          (animation.effect as KeyframeEffect).target === rippleOf(button) &&
          !(animation instanceof CSSTransition),
      );
    const durationOf = (animation: Animation): number =>
      Number(animation.effect!.getComputedTiming().duration);

    it('should scale and drift in no time, and fade in 150 ms, under reduced motion', async () => {
      await setReducedMotion(true);
      const button = mount('<mx-button>Label</mx-button>');
      await nextFrame();

      await press(button);
      const pressed = rippleAnimations(button).map((animation) => [
        animatedProperties(animation),
        durationOf(animation),
      ]);
      await commands.pointerRelease();

      expect(pressed).toEqual([
        [['height', 'scale', 'width'], 0],
        [['translate'], 0],
      ]);
      // A short press keeps the ripple for its minimum time, then fades.
      await expect
        .poll(() =>
          rippleAnimations(button)
            .filter((animation) =>
              animatedProperties(animation).includes('opacity'),
            )
            .map(durationOf),
        )
        .toEqual([150]);
    });

    it.for([
      '<mx-filter-chip>Label</mx-filter-chip>',
      '<mx-input-chip removelabel="Remove label">A longer label</mx-input-chip>',
    ])(
      'should scale and drift the ripple in no time under reduced motion: %s',
      async (html) => {
        await setReducedMotion(true);
        const chip = mount(html);
        await nextFrame();

        await press(chip);
        const pressed = rippleAnimations(chip).map((animation) => [
          animatedProperties(animation),
          durationOf(animation),
        ]);
        await commands.pointerRelease();

        expect(pressed).toEqual([
          [['height', 'scale', 'width'], 0],
          [['translate'], 0],
        ]);
      },
    );

    it.for([true, false])(
      'should start the exit fade in the release’s own dispatch after a press longer than its minimum time, reduced motion %s',
      async (reduced) => {
        await setReducedMotion(reduced);
        const button = mount('<mx-button>Label</mx-button>');
        let fades: number | undefined;
        // After the ripple's own listener, in the same dispatch.
        button.addEventListener('click', () => {
          fades = rippleAnimations(button).filter((animation) =>
            animatedProperties(animation).includes('opacity'),
          ).length;
        });
        await nextFrame();

        await press(button);
        await new Promise((resolve) => {
          setTimeout(resolve, 300);
        });
        await commands.pointerRelease();

        expect(fades).toBe(1);
      },
    );
  });

  describe('repo:RD-148 property 9: the variables that a script reads', () => {
    it('should leave --_drag-duration and --_ripple-duration as they are', async () => {
      const read = (): readonly string[] => {
        const list = mount(
          '<mx-sortable-list><mx-list-button-item>A</mx-list-button-item></mx-sortable-list>',
        );
        const item = list.firstElementChild!;

        const values = [
          getComputedStyle(item).getPropertyValue('--_drag-duration'),
          getComputedStyle(item).getPropertyValue('--_ripple-duration'),
        ];
        list.remove();
        return values;
      };

      await setReducedMotion(true);
      const reduced = read();
      await setReducedMotion(false);
      const plain = read();

      expect(plain.every(Boolean)).toBe(true);
      expect(reduced).toEqual(plain);
    });
  });
});

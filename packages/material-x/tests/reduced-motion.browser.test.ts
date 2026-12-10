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
 *
 * In WebKit, a row can skip itself for #655. There, an element connected after a
 * change of the preference can keep the host sheet's `@media` result from
 * before the change, so it runs its motion under `reduce`. Before each reading
 * under `reduce`, a row reads the multiplier on each material-x host of the
 * element's trees. When one isn't `0`, the row skips itself only if the query
 * matches, the host's root adopts the sheet that holds the media rule, and the
 * host reads `0` once a rule has been inserted into that sheet and deleted. It
 * doesn't read the element again after that change. Otherwise the row goes on
 * and fails on its own expectations. No row skips in Chromium or Firefox.
 */
import '../src/button/button.ts';
import '../src/button/split-button.ts';
import '../src/card/button-card.ts';
import '../src/card/card.ts';
import '../src/card/link-card.ts';
import '../src/checkbox/checkbox.ts';
import '../src/chip/assist-chip.ts';
import '../src/chip/chip-set.ts';
import '../src/chip/filter-chip.ts';
import '../src/chip/input-chip.ts';
import '../src/chip/suggestion-chip.ts';
import '../src/dialog/dialog.ts';
import '../src/fab/fab.ts';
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
import '../src/select/option.ts';
import '../src/select/select.ts';
import '../src/slider/slider.ts';
import '../src/switch/switch.ts';
import '../src/text-field/text-field.ts';
import '../src/top-app-bar/top-app-bar.ts';
import { afterEach, describe, expect, it, type TestContext } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import type Checkbox from '../src/checkbox/checkbox.ts';
import { nextFrame, setReducedMotion } from './browser.ts';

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
const KEEPING_KEYFRAMES = new Set(['menu-fade']);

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

const REDUCE = '(prefers-reduced-motion: reduce)';

/**
 * The material-x hosts of the trees under `root`: the element itself, its
 * descendants, and those of each shadow tree among them.
 */
function* hostsOf(root: Element | ShadowRoot): Generator<Element> {
  const nodes =
    root instanceof Element
      ? [root, ...root.querySelectorAll('*')]
      : root.querySelectorAll('*');

  for (const node of nodes) {
    if (node.localName.startsWith('mx-')) {
      yield node;
    }

    if (node.shadowRoot) {
      yield* hostsOf(node.shadowRoot);
    }
  }
}

const readsNoMotion = (host: Element): boolean =>
  getComputedStyle(host).getPropertyValue('--_motion').trim() === '0';

/**
 * Skips the row in WebKit when a host of the element's trees has #655's state:
 * the query matches, the host's root adopts the sheet that holds the
 * reduced-motion media rule, and the host doesn't read its multiplier as `0`
 * until that sheet changes. The change is the one that `useCore` makes at each
 * change of the preference. A host that fails a condition leaves the row to
 * fail on its own expectations.
 */
function skipOnStaleMediaResult(element: Element, context: TestContext): void {
  if (server.browser !== 'webkit') {
    return;
  }

  const media = matchMedia(REDUCE);

  for (const host of hostsOf(element)) {
    if (readsNoMotion(host)) {
      continue;
    }

    const sheet = host.shadowRoot?.adoptedStyleSheets.find((candidate) =>
      [...candidate.cssRules].some(
        (rule) =>
          rule instanceof CSSMediaRule && rule.media.mediaText === media.media,
      ),
    );

    if (!media.matches || !sheet) {
      return;
    }

    sheet.insertRule(':host{}');
    sheet.deleteRule(0);

    if (readsNoMotion(host)) {
      context.skip(
        `#655: ${host.localName}'s root kept the host sheet's @media result from before reduced motion`,
      );
    }

    return;
  }
}

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();

  if (server.provider === 'playwright') {
    await setReducedMotion(false);
  }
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

/** Opens a dialog, which starts its fade. */
async function openDialog(element: HTMLElement): Promise<void> {
  (element as HTMLElementTagNameMap['mx-dialog']).showModal();
  await nextFrame();
}

async function hover(element: HTMLElement): Promise<void> {
  await commands.pointerMove(...centerOf(element), 2);
}

async function focus(element: HTMLElement): Promise<void> {
  await userEvent.click(element);
}

/**
 * The case's element in its state, and its durations. With `context`, under
 * `reduce`, the row first skips itself on #655's state.
 */
async function durationsOf(
  c: Case,
  context?: TestContext,
): Promise<Record<string, number>> {
  const element = c.mount();
  await nextFrame();
  await c.act?.(element);

  if (context) {
    skipOnStaleMediaResult(element, context);
  }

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
      {
        name: `mx-button ${color ?? 'filled'}`,
        mount: () => mount(html),
        expects: 'border-radius',
      },
      {
        name: `mx-button ${color ?? 'filled'}, pressed`,
        mount: () => mount(html),
        act: press,
        expects: 'border-radius',
      },
    ];
  }),
  {
    name: 'mx-split-button, closed',
    mount: () => mount('<mx-split-button>Label</mx-split-button>'),
    expects: 'border-radius',
  },
  {
    name: 'mx-split-button, open',
    mount: () => mount('<mx-split-button open>Label</mx-split-button>'),
    expects: 'transform',
  },
  {
    name: 'mx-checkbox, checked',
    mount: () => mount('<mx-checkbox checked></mx-checkbox>'),
    expects: '@check-reveal',
  },
  {
    name: 'mx-checkbox, indeterminate',
    mount: () => mount('<mx-checkbox indeterminate></mx-checkbox>'),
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
  {
    name: 'mx-list-button-item, pressed',
    mount: () =>
      mount('<mx-list><mx-list-button-item>A</mx-list-button-item></mx-list>')
        .firstElementChild as HTMLElement,
    act: press,
    expects: 'border-radius',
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
  {
    name: 'mx-navigation-item, selected',
    mount: () =>
      mount(`<mx-navigation-bar>${ITEMS}</mx-navigation-bar>`)
        .firstElementChild as HTMLElement,
    expects: 'scale',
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
 * The chips, each hovered (`repo:RD-154` property 16): an elevated chip changes
 * its level, and an input chip, which is flat, its state layer.
 */
const CHIPS: readonly Case[] = [
  ...['assist', 'filter', 'suggestion'].map((variant): Case => ({
    name: `mx-${variant}-chip elevated, hovered`,
    mount: () =>
      mount(`<mx-${variant}-chip elevated>Label</mx-${variant}-chip>`),
    act: hover,
    expects: '',
  })),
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
        '<mx-chip-set aria-label="Chips"><mx-assist-chip elevated>Label</mx-assist-chip></mx-chip-set>',
      ),
    act: async (set) => {
      await hover(set.firstElementChild as HTMLElement);
    },
    expects: '',
  },
];

/** A public duration of 1s, set on the element that reads it. */
const PUBLIC_DURATIONS: ReadonlyArray<
  readonly [property: string, html: string, motion: string]
> = [
  [
    '--md-button-press-duration',
    '<mx-button>Label</mx-button>',
    'border-radius',
  ],
  [
    '--md-checkbox-check-duration',
    '<mx-checkbox checked></mx-checkbox>',
    '@check-reveal',
  ],
  ['--md-radio-check-duration', '<mx-radio checked></mx-radio>', 'clip-path'],
  [
    '--md-fab-unfold-duration',
    '<mx-fab extended="open">Label</mx-fab>',
    'grid-template-columns',
  ],
  [
    '--md-list-item-press-duration',
    '<mx-list-button-item>A</mx-list-button-item>',
    'border-radius',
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
];

/**
 * The motion that the interaction starts, in a fresh element. With `context`,
 * under `reduce`, the row first skips itself on #655's state.
 */
async function motionAfter(
  interaction: Interaction,
  context?: TestContext,
): Promise<string[]> {
  const element = interaction.mount();
  await nextFrame();
  await interaction.act(element);
  const target = interaction.target?.(element) ?? element;

  if (context) {
    skipOnStaleMediaResult(target, context);
  }

  const motion = motionIn(target);
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();

  return motion;
}

/**
 * The values of the interaction's properties on each node of the element's
 * trees after the change: at once, or once its animations have finished. With
 * `context`, under `reduce`, the row first skips itself on #655's state.
 */
async function valuesAfter(
  interaction: Interaction,
  isSettled: boolean,
  context?: TestContext,
): Promise<Record<string, string>> {
  const element = interaction.mount();
  await nextFrame();
  await interaction.act(element);
  const target = interaction.target?.(element) ?? element;

  if (context) {
    skipOnStaleMediaResult(target, context);
  }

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
  body: (row: T, context: TestContext) => Promise<void>,
): void {
  for (const row of rows) {
    it(title(row), async (context) => {
      await body(row, context);
    });
  }
}

// The row emulates no preference, so it runs in every engine, Safari's too.
describe('repo:RD-149 property 1: an ancestor’s multiplier', () => {
  it('should keep the time of mx-button’s border radius under a div that sets the multiplier to 0', async () => {
    const reading = await durationsOf({
      name: 'mx-button in a div',
      mount: () =>
        mount('<div style="--_motion: 0"><mx-button>Label</mx-button></div>')
          .firstElementChild as HTMLElement,
      expects: 'border-radius',
    });
    const radius = keysOf(reading, 'border-radius');

    expect(radius).not.toEqual([]);
    expect(radius.filter((key) => !(reading[key]! > 0))).toEqual([]);
  });
});

describe.skipIf(server.provider !== 'playwright')('#183 reduced motion', () => {
  describe('property 1: the computed durations', () => {
    const computed = async (c: Case, context: TestContext): Promise<void> => {
      await setReducedMotion(true);
      const reduced = await durationsOf(c, context);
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
      context: TestContext,
    ): Promise<void> => {
      const c: Case = {
        name: property,
        mount: () => {
          const element = mount(html);
          element.style.setProperty(property, '1s');
          return element;
        },
        expects: motion,
      };
      await setReducedMotion(true);
      const reduced = await durationsOf(c, context);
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
      async (row, context) => {
        await publicDuration(...row, context);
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
      async (c, context) => {
        const host = c.name.slice(0, c.name.indexOf(' '));
        await setReducedMotion(true);
        const reduced = await durationsOf(c, context);
        await setReducedMotion(false);
        const plain = await durationsOf(c);

        expect(hostMotion(reduced, host)).toEqual({});
        expect(hostMotion(plain, host)).toEqual({});
      },
    );
  });

  describe('property 1: the animations that a change starts', () => {
    const started = async (
      interaction: Interaction,
      context: TestContext,
    ): Promise<void> => {
      await setReducedMotion(true);
      const reduced = await motionAfter(interaction, context);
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
    const resting = async (
      interaction: Interaction,
      context: TestContext,
    ): Promise<void> => {
      await setReducedMotion(true);
      const reduced = await valuesAfter(interaction, false, context);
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

  describe('property 3: a change of the preference', () => {
    it.for(CHANGES)(
      'should follow the preference at each $name, without a reconnect',
      async ({ mount: create, act }, context) => {
        const element = create();
        await nextFrame();

        await setReducedMotion(true);
        await act(element);
        skipOnStaleMediaResult(element, context);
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
      async ({ mount: create, act }, context) => {
        create();
        await nextFrame();
        await nextFrame();
        document.body.replaceChildren();

        await setReducedMotion(true);
        const element = create();
        await nextFrame();
        await act(element);
        skipOnStaleMediaResult(element, context);

        expect(motionIn(element)).toEqual([]);
      },
    );
  });

  describe('repo:RD-154 property 16: the chips', () => {
    eachRow(
      CHIPS,
      ({ name }) =>
        `should take no time for ${name}’s motion, and keep its colour’s`,
      async (c, context) => {
        await setReducedMotion(true);
        const reduced = await durationsOf(c, context);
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

    it('should scale and drift in no time, and fade in 150 ms, under reduced motion', async (context) => {
      await setReducedMotion(true);
      const button = mount('<mx-button>Label</mx-button>');
      await nextFrame();

      await press(button);
      skipOnStaleMediaResult(button, context);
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
      '<mx-assist-chip>Label</mx-assist-chip>',
      '<mx-filter-chip>Label</mx-filter-chip>',
      '<mx-suggestion-chip>Label</mx-suggestion-chip>',
      '<mx-input-chip removelabel="Remove label">A longer label</mx-input-chip>',
    ])(
      'should scale and drift the ripple in no time under reduced motion: %s',
      async (html, context) => {
        await setReducedMotion(true);
        const chip = mount(html);
        await nextFrame();

        await press(chip);
        skipOnStaleMediaResult(chip, context);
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
      async (reduced, context) => {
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

        if (reduced) {
          skipOnStaleMediaResult(button, context);
        }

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
    it('should leave --_drag-duration and --_ripple-duration as they are', async (context) => {
      const read = (isReduced: boolean): readonly string[] => {
        const list = mount(
          '<mx-sortable-list><mx-list-button-item>A</mx-list-button-item></mx-sortable-list>',
        );
        const item = list.firstElementChild!;

        if (isReduced) {
          skipOnStaleMediaResult(list, context);
        }
        const values = [
          getComputedStyle(item).getPropertyValue('--_drag-duration'),
          getComputedStyle(item).getPropertyValue('--_ripple-duration'),
        ];
        list.remove();
        return values;
      };

      await setReducedMotion(true);
      const reduced = read(true);
      await setReducedMotion(false);
      const plain = read(false);

      expect(plain.every(Boolean)).toBe(true);
      expect(reduced).toEqual(plain);
    });
  });
});

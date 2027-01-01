/**
 * After a navigation away and back, with the page kept out of the
 * back/forward cache, the text fields, the slider and the scroll field have back the value that
 * the user gave them, as a native field beside them has, and no element takes
 * another element's state. A controlled element's state stays the markup's,
 * and its form value follows that state (#214). The form runs in an iframe
 * whose history the row walks.
 */
import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../src/scroll-field/scroll-field.ts';
import '../src/slider/slider.ts';
import '../src/text-field/multiline-text-field.ts';
import '../src/text-field/text-field.ts';
import {
  control,
  keysToEndOf,
  openFrame,
  serializePrerendered,
  whenAt,
  type FramePage,
  type FrameWindow,
} from './support/frame-page.ts';

const CHECKBOX = new URL('../src/checkbox/checkbox.ts', import.meta.url).href;

type Restored = Readonly<{
  document: Document;
  data: FormData;
  events: readonly string[];
}>;

/**
 * Opens `page`, types into its native field, runs `act`, navigates away and
 * back, and returns the restored document, its form's data and the events
 * that reached it.
 */
async function navigateAndBack(
  page: FramePage,
  act: (document: Document) => Promise<void> | void,
): Promise<Restored> {
  const { frame, url } = await openFrame(page);
  const otherURL = URL.createObjectURL(
    new Blob(['other'], { type: 'text/html' }),
  );

  const before = frame.contentDocument!;
  before.querySelector<HTMLInputElement>('[name=native]')!.focus();
  await userEvent.keyboard('native');
  await act(before);

  frame.contentWindow!.location.href = otherURL;
  await whenAt(frame, otherURL, false);
  frame.contentWindow!.history.back();
  await whenAt(frame, url);

  const restored = frame.contentDocument!;

  return {
    document: restored,
    data: new FormData(restored.querySelector('form')!),
    events: [...(frame.contentWindow as FrameWindow).events],
  };
}

type ValueCase = Readonly<{
  tag: string;
  module: string;
  /** What the user does in the element's focused control. */
  keys: string;
  /** The value that the user gave the element. */
  typed: string | number;
  /** The value that the element's attributes give it. */
  initial: string | number;
  /** Whether the element draws `value`. */
  draws: (element: HTMLElement, value: unknown) => boolean;
}>;

const drawsText = (element: HTMLElement, value: unknown): boolean =>
  element.matches(':state(populated)') === (value !== '');

const VALUE_CASES: readonly ValueCase[] = [
  {
    tag: 'mx-text-field',
    module: new URL('../src/text-field/text-field.ts', import.meta.url).href,
    keys: 'typed',
    typed: 'typed',
    initial: '',
    draws: drawsText,
  },
  {
    tag: 'mx-multiline-text-field',
    module: new URL(
      '../src/text-field/multiline-text-field.ts',
      import.meta.url,
    ).href,
    keys: 'typed',
    typed: 'typed',
    initial: '',
    draws: drawsText,
  },
  {
    tag: 'mx-slider',
    module: new URL('../src/slider/slider.ts', import.meta.url).href,
    keys: '{ArrowRight}{ArrowRight}',
    typed: 52,
    initial: 50,
    draws: (element, value) =>
      element
        .shadowRoot!.querySelector<HTMLElement>('.track')!
        .style.getPropertyValue('--_fraction') === String(Number(value) / 100),
  },
  {
    tag: 'mx-scroll-field',
    module: new URL('../src/scroll-field/scroll-field.ts', import.meta.url)
      .href,
    keys: '{ArrowRight}{ArrowRight}',
    typed: 2,
    initial: 0,
    draws: (element, value) =>
      element.shadowRoot!.querySelector<HTMLElement>('.chosen')!.dataset[
        'text'
      ] === String(value),
  },
];

/**
 * Restores a page whose form holds the element and a checked `mx-checkbox`,
 * with `mx-checkbox` defined first or last.
 */
async function restoreValue(
  testCase: ValueCase,
  checkboxFirst: boolean,
): Promise<Readonly<{ element: HTMLElement & { value: unknown } } & Restored>> {
  const restored = await navigateAndBack(
    {
      markup: `<${testCase.tag} name=element></${testCase.tag}><mx-checkbox name=checkbox></mx-checkbox>`,
      modules: checkboxFirst
        ? [CHECKBOX, testCase.module]
        : [testCase.module, CHECKBOX],
    },
    async (page) => {
      control(page.querySelector('[name=element]')!).focus();
      await userEvent.keyboard(testCase.keys);
      page.querySelector<HTMLElement & { checked: boolean }>(
        'mx-checkbox',
      )!.checked = true;
    },
  );

  return {
    ...restored,
    element: restored.document.querySelector<HTMLElement & { value: unknown }>(
      '[name=element]',
    )!,
  };
}

describe('a restore after a navigation (#214)', () => {
  it.each(VALUE_CASES)(
    'should give $tag back the value that the user gave it',
    async (testCase) => {
      const { element, data, events } = await restoreValue(testCase, false);

      expect({
        native: data.get('native'),
        value: element.value,
        formValue: data.get('element'),
        draws: testCase.draws(element, element.value),
        events,
      }).toStrictEqual({
        native: 'native',
        value: testCase.typed,
        formValue: String(testCase.typed),
        draws: true,
        events: [],
      });
    },
  );

  // Firefox hands states out by the order in which the elements are defined
  // after parsing, so an element may get another element's state.
  it.each(VALUE_CASES)(
    'should give $tag no other element’s state when mx-checkbox is defined first',
    async (testCase) => {
      const { element, data, events } = await restoreValue(testCase, true);

      expect({
        native: data.get('native'),
        isOwnValue: [testCase.typed, testCase.initial].includes(
          element.value as string | number,
        ),
        formValue: data.get('element'),
        draws: testCase.draws(element, element.value),
        events,
      }).toStrictEqual({
        native: 'native',
        isOwnValue: true,
        formValue: String(element.value),
        draws: true,
        events: [],
      });
    },
  );
});

/**
 * What the user enters in a prerendered element on the visit after an edit,
 * and the value that it gives.
 */
const ENTERED_AGAIN: Readonly<
  Record<string, Readonly<{ keys: string; entered: string | number }>>
> = {
  'mx-text-field': { keys: 'again', entered: 'again' },
  'mx-multiline-text-field': { keys: 'again', entered: 'again' },
  'mx-slider': { keys: '{ArrowLeft}'.repeat(5), entered: 45 },
  'mx-scroll-field': { keys: '{ArrowRight}'.repeat(5), entered: 5 },
};

/**
 * The `value` attribute of a prerendered element, what the user enters in its
 * control before its upgrade, and the value that it gives.
 */
const ATTRIBUTE_EDITS: Readonly<
  Record<
    string,
    Readonly<{ value: string; keys: string; entered: string | number }>
  >
> = {
  'mx-text-field': {
    value: 'Ada',
    keys: `${keysToEndOf('Ada')}bc`,
    entered: 'Adabc',
  },
  'mx-multiline-text-field': {
    value: 'Ada',
    keys: `${keysToEndOf('Ada')}bc`,
    entered: 'Adabc',
  },
  'mx-slider': { value: '30', keys: '{ArrowRight}{ArrowRight}', entered: 32 },
  'mx-scroll-field': {
    value: '30',
    keys: '{ArrowRight}{ArrowRight}',
    entered: 32,
  },
};

/** Defines the held elements of `page`, and returns the one named `element`. */
function release(page: Document): HTMLElement & { value: unknown } {
  (page.defaultView as Window as FrameWindow).release();

  return page.querySelector<HTMLElement & { value: unknown }>(
    '[name=element]',
  )!;
}

describe('a restore of a prerendered element (#778)', () => {
  it.each(VALUE_CASES)(
    'should give the browser the value entered in a prerendered $tag before its upgrade as its state to restore',
    async ({ tag, module, keys, typed }) => {
      const { document: restored } = await navigateAndBack(
        {
          markup: serializePrerendered(tag, 'name=element'),
          modules: [module],
          isHeld: true,
        },
        async (page) => {
          control(page.querySelector('[name=element]')!).focus();
          await userEvent.keyboard(keys);
          release(page);
        },
      );
      const element = release(restored);

      expect([
        element.value,
        new FormData(restored.querySelector('form')!).get('element'),
      ]).toEqual([typed, String(typed)]);
    },
  );

  it.each(VALUE_CASES)(
    'should give the browser the value entered in a prerendered $tag with a value attribute before its upgrade as its state to restore',
    async ({ tag, module }) => {
      const { value, keys, entered } = ATTRIBUTE_EDITS[tag]!;
      const { document: restored } = await navigateAndBack(
        {
          markup: serializePrerendered(tag, `name=element value=${value}`),
          modules: [module],
          isHeld: true,
        },
        async (page) => {
          control(page.querySelector('[name=element]')!).focus();
          await userEvent.keyboard(keys);
          release(page);
        },
      );
      const element = release(restored);

      expect([
        element.value,
        new FormData(restored.querySelector('form')!).get('element'),
      ]).toEqual([entered, String(entered)]);
    },
  );

  it.each(VALUE_CASES)(
    'should keep the value entered in a prerendered $tag over the state of an earlier visit',
    async ({ tag, module, keys }) => {
      const again = ENTERED_AGAIN[tag]!;
      const { document: restored } = await navigateAndBack(
        {
          markup: serializePrerendered(tag, 'name=element'),
          modules: [module],
          isHeld: true,
        },
        async (page) => {
          control(release(page)).focus();
          await userEvent.keyboard(keys);
        },
      );

      control(restored.querySelector('[name=element]')!).focus();
      await userEvent.keyboard(again.keys);
      const element = release(restored);

      expect([
        element.value,
        new FormData(restored.querySelector('form')!).get('element'),
      ]).toEqual([again.entered, String(again.entered)]);
    },
  );
});

type StateCase = Readonly<{
  tag: string;
  module: string;
  /** The element's markup, which sets no state that gives a form value. */
  markup: string;
  /** Sets, by property, a state that gives the element a form value. */
  set: (element: HTMLElement & Record<string, unknown>) => void;
  /** The element's state. */
  state: (element: HTMLElement & Record<string, unknown>) => unknown;
  /** The markup's state. */
  initial: unknown;
}>;

const checkable = (tag: string, module: string): StateCase => ({
  tag,
  module,
  markup: `<${tag} name=element aria-label=Element>Element</${tag}>`,
  set: (element) => {
    element['checked'] = true;
  },
  state: (element) => element['checked'],
  initial: false,
});

const STATE_CASES: readonly StateCase[] = [
  checkable(
    'mx-checkbox',
    new URL('../src/checkbox/checkbox.ts', import.meta.url).href,
  ),
  checkable('mx-radio', new URL('../src/radio/radio.ts', import.meta.url).href),
  checkable(
    'mx-switch',
    new URL('../src/switch/switch.ts', import.meta.url).href,
  ),
  checkable(
    'mx-switch-button',
    new URL('../src/button/switch-button.ts', import.meta.url).href,
  ),
  checkable(
    'mx-switch-icon-button',
    new URL('../src/button/switch-icon-button.ts', import.meta.url).href,
  ),
  {
    tag: 'mx-select',
    module: new URL('../src/select/select.ts', import.meta.url).href,
    markup:
      '<mx-select name=element aria-label=Element><mx-option value=a>A</mx-option><mx-option value=b>B</mx-option></mx-select>',
    set: (element) => {
      element['value'] = 'b';
    },
    state: (element) => element['value'],
    initial: null,
  },
];

describe('a restore of a controlled element (#214)', () => {
  it.each(STATE_CASES)(
    'should keep the markup’s state of $tag and its form value',
    async ({ markup, module, set, state, initial }) => {
      const {
        document: restored,
        data,
        events,
      } = await navigateAndBack({ markup, modules: [module] }, (page) => {
        set(page.querySelector('[name=element]')!);
      });
      const element = restored.querySelector<
        HTMLElement & Record<string, unknown>
      >('[name=element]')!;

      expect({
        native: data.get('native'),
        state: state(element),
        formValue: data.get('element'),
        events,
      }).toStrictEqual({
        native: 'native',
        state: initial,
        formValue: null,
        events: [],
      });
    },
  );
});

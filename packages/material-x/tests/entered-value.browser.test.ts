/**
 * A prerendered text field, slider or scroll field keeps the value that the user entered in
 * it before its definition ran, as if the user had entered it after the
 * upgrade, with no event, and an unedited one upgrades from its `value`
 * attribute (#778). Each element is prerendered in a frame of the row's own,
 * whose definitions are held until the row releases them.
 */
import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../src/scroll-field/scroll-field.ts';
import '../src/slider/slider.ts';
import '../src/text-field/multiline-text-field.ts';
import '../src/text-field/text-field.ts';
import { nextFrame } from './browser.ts';
import {
  control,
  keysToEndOf,
  openFrame,
  serializePrerendered,
  type FrameWindow,
} from './support/frame-page.ts';

const MODULES = {
  'mx-text-field': new URL('../src/text-field/text-field.ts', import.meta.url)
    .href,
  'mx-multiline-text-field': new URL(
    '../src/text-field/multiline-text-field.ts',
    import.meta.url,
  ).href,
  'mx-scroll-field': new URL(
    '../src/scroll-field/scroll-field.ts',
    import.meta.url,
  ).href,
  'mx-slider': new URL('../src/slider/slider.ts', import.meta.url).href,
} as const;

type Tag = keyof typeof MODULES;

type Element = HTMLElement & { value: unknown };

type Prerendered = Readonly<{
  element: Element;
  form: HTMLFormElement;
  window: FrameWindow;
}>;

/**
 * A page whose form holds the prerendered `<tag name=element attributes>`,
 * which isn't defined.
 */
async function prerender(tag: Tag, attributes = ''): Promise<Prerendered> {
  const { frame } = await openFrame({
    markup: serializePrerendered(tag, `name=element ${attributes}`),
    modules: [MODULES[tag]],
    isHeld: true,
  });
  const page = frame.contentDocument!;

  return {
    element: page.querySelector<Element>('[name=element]')!,
    form: page.querySelector('form')!,
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    window: frame.contentWindow as FrameWindow,
  };
}

/** Enters `keys` in the control of the prerendered element. */
async function enter(element: Element, keys: string): Promise<void> {
  control(element).focus();
  await userEvent.keyboard(keys);
}

/** Defines the page's elements, and drops the events that came before. */
function upgrade({ window }: Prerendered): void {
  window.events.length = 0;
  window.release();
}

type EnteredCase = Readonly<{
  tag: Tag;
  attributes: string;
  keys: string;
  /** The value that `keys` give the element. */
  entered: string | number;
  /** The value that the attributes give it. */
  initial: string | number;
  /** A later value of the `value` attribute. */
  later: string;
}>;

const ENTERED_CASES: readonly EnteredCase[] = [
  ...(['mx-text-field', 'mx-multiline-text-field'] as const).flatMap((tag) => [
    {
      tag,
      attributes: '',
      keys: 'abc',
      entered: 'abc',
      initial: '',
      later: 'later',
    },
    {
      tag,
      attributes: 'value="Ada"',
      keys: `${keysToEndOf('Ada')}bc`,
      entered: 'Adabc',
      initial: 'Ada',
      later: 'later',
    },
  ]),
  {
    tag: 'mx-slider',
    attributes: '',
    keys: '{ArrowRight}{ArrowRight}',
    entered: 52,
    initial: 50,
    later: '70',
  },
  {
    tag: 'mx-slider',
    attributes: 'value="30"',
    keys: '{ArrowRight}{ArrowRight}',
    entered: 32,
    initial: 30,
    later: '70',
  },
  {
    tag: 'mx-scroll-field',
    attributes: '',
    keys: '{ArrowRight}{ArrowRight}',
    entered: 2,
    initial: 0,
    later: '70',
  },
  {
    tag: 'mx-scroll-field',
    attributes: 'value="30"',
    keys: '{ArrowRight}{ArrowRight}',
    entered: 32,
    initial: 30,
    later: '70',
  },
];

/**
 * Whether the element draws `value`: a field's populated state, a handle, the
 * chosen number.
 */
function draws(element: Element, value: unknown): boolean {
  if (element.localName === 'mx-slider') {
    return (
      element
        .shadowRoot!.querySelector<HTMLElement>('.track')!
        .style.getPropertyValue('--_fraction') === String(Number(value) / 100)
    );
  }

  if (element.localName === 'mx-scroll-field') {
    return (
      element.shadowRoot!.querySelector<HTMLElement>('.chosen')!.dataset[
        'text'
      ] === String(value)
    );
  }

  return element.matches(':state(populated)') === (value !== '');
}

describe.each(ENTERED_CASES)(
  'a value entered in a prerendered $tag $attributes (#778)',
  ({ tag, attributes, keys, entered, initial, later }) => {
    async function enterAndUpgrade(): Promise<Prerendered> {
      const prerendered = await prerender(tag, attributes);
      await enter(prerendered.element, keys);
      upgrade(prerendered);

      return prerendered;
    }

    it('should be its value, its form value and what it draws after the upgrade, with no event', async () => {
      const { element, form, window } = await enterAndUpgrade();
      // A scroll field draws once the frame has given it its size.
      await nextFrame();
      await nextFrame();

      expect({
        value: element.value,
        formValue: new FormData(form).get('element'),
        draws: draws(element, entered),
        events: [...window.events],
      }).toStrictEqual({
        value: entered,
        formValue: String(entered),
        draws: true,
        events: [],
      });
    });

    it('should be its value in the task that defines it', async () => {
      const prerendered = await prerender(tag, attributes);
      await enter(prerendered.element, keys);
      upgrade(prerendered);

      expect(prerendered.element.value).toBe(entered);
    });

    it('should stay its value through a later change of the value attribute', async () => {
      const { element } = await enterAndUpgrade();

      element.setAttribute('value', later);

      expect(element.value).toBe(entered);
    });

    it('should give way to the value attribute on a form reset', async () => {
      const { element, form } = await enterAndUpgrade();

      form.reset();

      expect([element.value, new FormData(form).get('element')]).toEqual([
        initial,
        String(initial),
      ]);
    });
  },
);

describe('a prerendered typed scroll field', () => {
  it.each([
    ['a number', '45', 45],
    ['the start of no number', '451', 72],
  ])('should keep %s that was typed', async (_, keys, expected) => {
    const prerendered = await prerender(
      'mx-scroll-field',
      'mode=input value=72',
    );
    const text =
      prerendered.element.shadowRoot!.querySelector<HTMLInputElement>('.text')!;
    text.select();
    await userEvent.keyboard(keys);
    upgrade(prerendered);

    expect(prerendered.element.value).toBe(expected);
  });
});

describe('a prerendered text field emptied before its upgrade (#778)', () => {
  it('should stay empty after the upgrade', async () => {
    const prerendered = await prerender('mx-text-field', 'value="Ada"');
    await enter(
      prerendered.element,
      `${keysToEndOf('Ada')}{Backspace}{Backspace}{Backspace}`,
    );
    upgrade(prerendered);
    const { element, form } = prerendered;

    expect([
      element.value,
      element.matches(':state(populated)'),
      new FormData(form).get('element'),
    ]).toEqual(['', false, '']);
  });
});

describe.each(['mx-text-field', 'mx-multiline-text-field'] as const)(
  'the selection in a prerendered %s (#778)',
  (tag) => {
    it('should keep a backward selection and the focus through the upgrade', async () => {
      const prerendered = await prerender(tag);
      await enter(
        prerendered.element,
        'abcd{ArrowLeft}{Shift>}{ArrowLeft}{/Shift}',
      );
      upgrade(prerendered);
      await nextFrame();
      const { element } = prerendered;
      const field = control(element);

      expect({
        selection: [
          field.selectionStart,
          field.selectionEnd,
          field.selectionDirection,
        ],
        isFocused:
          element.ownerDocument.activeElement === element &&
          element.shadowRoot!.activeElement === field,
      }).toStrictEqual({ selection: [2, 3, 'backward'], isFocused: true });
    });
  },
);

describe('the caret in a prerendered mx-text-field without a selection (#778)', () => {
  it.each([
    ['email', 'ab', 'ab3'],
    ['number', '12', '123'],
  ])(
    'should put the next key of a type=%s field at the end of the value',
    async (type, keys, expected) => {
      const prerendered = await prerender('mx-text-field', `type=${type}`);
      await enter(prerendered.element, keys);
      upgrade(prerendered);
      await nextFrame();

      await userEvent.keyboard('3');

      expect(prerendered.element.value).toBe(expected);
    },
  );
});

describe.each(Object.keys(MODULES) as Tag[])(
  'a prerendered %s without an edit (#778)',
  (tag) => {
    it('should take the value attribute that a script changed before the upgrade, and follow it after', async () => {
      const prerendered = await prerender(tag, 'value="20"');
      const { element } = prerendered;

      element.setAttribute('value', '40');
      upgrade(prerendered);
      const atUpgrade = element.value;

      element.setAttribute('value', '60');

      expect([atUpgrade, element.value]).toEqual(
        tag === 'mx-slider' || tag === 'mx-scroll-field'
          ? [40, 60]
          : ['40', '60'],
      );
    });
  },
);

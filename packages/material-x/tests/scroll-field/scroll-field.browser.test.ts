import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import type ScrollField from '../../src/scroll-field/scroll-field.ts';
import '../../src/text-field/text-field.ts';
import { centreOf, nextFrame } from '../browser.ts';
import {
  createField,
  getRange,
  getScroller,
  getText,
  readMiddle,
  readShown,
  recordEvents,
  REST_MS,
  ROW,
  turnWheel,
  whenRested,
  type Attributes,
} from './scroll-field.fixtures.ts';

const TAB = server.browser === 'safari' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';

/** Adds a form that holds a field named `number`, for the current test. */
async function createFieldInForm(
  attributes: Attributes = {},
): Promise<Readonly<{ form: HTMLFormElement; field: ScrollField }>> {
  const form = document.createElement('form');
  document.body.append(form);
  onTestFinished(() => form.remove());

  return {
    form,
    field: await createField({ name: 'number', ...attributes }, form),
  };
}

/** The control that has the focus in the field. */
function focused(field: ScrollField): Element | null {
  return field.shadowRoot!.activeElement;
}

describe('The value', () => {
  it.each<{ name: string; attributes: Attributes; value: number }>([
    { name: 'the first number without a value', attributes: {}, value: 0 },
    {
      name: 'the first number of its own list without a value',
      attributes: { min: '30' },
      value: 30,
    },
    {
      name: 'the nearest number to one between two',
      attributes: { step: '10', value: '34' },
      value: 30,
    },
    {
      name: 'the first number for one below the list',
      attributes: { min: '5', value: '-3' },
      value: 5,
    },
    {
      name: 'the last number for one above the list',
      attributes: { value: '140' },
      value: 100,
    },
    {
      name: 'the last number that a step reaches',
      attributes: { max: '25', step: '10', value: '25' },
      value: 20,
    },
  ])('should be $name', async ({ attributes, value }) => {
    const field = await createField(attributes);

    expect(field.value).toBe(value);
  });

  it.each([
    ['value', 'min', 'max', 'step'],
    ['step', 'max', 'min', 'value'],
    ['max', 'value', 'step', 'min'],
    ['min', 'step', 'value', 'max'],
  ] as const)(
    'should be the same when %s, %s, %s and %s are set in this order',
    async (...names) => {
      const field = await createField();
      const numbers = { value: 162.5, min: 130, max: 200, step: 0.5 };

      for (const name of names) {
        field[name] = numbers[name];
      }

      expect(field.value).toBe(162.5);
    },
  );

  it('should be the number that its text gives, with steps of 0.1', async () => {
    const field = await createField({ max: '10', step: '0.1' });
    const values = Array.from({ length: 101 }, (_, index) =>
      Number((index / 10).toFixed(1)),
    );

    expect(
      values.map((value) => {
        field.value = value;
        return field.value;
      }),
    ).toStrictEqual(values);
  });

  it('should follow the attribute until a script sets it', async () => {
    const field = await createField({ value: '20' });
    field.setAttribute('value', '30');
    const followed = field.value;

    field.value = 40;
    field.setAttribute('value', '50');

    expect({
      followed,
      value: field.value,
      attribute: field.getAttribute('value'),
    }).toStrictEqual({ followed: 30, value: 40, attribute: '50' });
  });

  it('should follow the attribute until the user changes it, and again after a form reset', async () => {
    const { form, field } = await createFieldInForm({ value: '20' });
    field.focus();
    await userEvent.keyboard('{ArrowDown}');
    field.setAttribute('value', '50');
    const changed = field.value;

    form.reset();
    const reset = field.value;
    field.setAttribute('value', '60');

    expect({ changed, reset, value: field.value }).toStrictEqual({
      changed: 21,
      reset: 50,
      value: 60,
    });
  });

  it('should be the first number after null is set', async () => {
    const field = await createField({ min: '5', value: '20' });

    field.value = null;

    expect(field.value).toBe(5);
  });
});

describe('How a number is drawn', () => {
  it('should have the least number of digits before the separator', async () => {
    const field = await createField({
      max: '10',
      value: '7',
      mindigits: '2',
    });

    expect(readShown(field)).toStrictEqual(['06', '07', '08']);
  });

  it('should have as many decimals as the list needs', async () => {
    const field = await createField({
      max: '10',
      step: '0.1',
      value: '2',
      lang: 'en',
    });

    expect(readShown(field)).toStrictEqual(['1.9', '2.0', '2.1']);
  });

  it('should have a sign before its digits', async () => {
    const field = await createField({ min: '-3', max: '3', value: '-1' });

    expect(readShown(field)).toStrictEqual(['-2', '-1', '0']);
  });

  describe('its separator', () => {
    /** Draws 0.5 under a parent with the `lang`, in a shadow tree or not. */
    async function drawHalf(
      parentLanguage: string | null,
      attributes: Attributes = {},
      isInShadow = false,
    ): Promise<string> {
      const box = document.createElement('div');

      if (parentLanguage !== null) {
        box.lang = parentLanguage;
      }

      document.body.append(box);
      onTestFinished(() => box.remove());
      let container: HTMLElement | ShadowRoot = box;

      if (isInShadow) {
        const host = document.createElement('div');
        box.append(host);
        container = host.attachShadow({ mode: 'open' });
      }

      const field = await createField(
        { max: '1', step: '0.5', value: '0.5', ...attributes },
        container,
      );

      return readMiddle(field).text;
    }

    it("should be the one of the field's own lang", async () => {
      expect(await drawHalf('en', { lang: 'de' })).toBe('0,5');
    });

    it("should be the one of the nearest ancestor's lang", async () => {
      expect(await drawHalf('de')).toBe('0,5');
    });

    it("should be the one of an ancestor's lang outside the shadow tree", async () => {
      expect(await drawHalf('de', {}, true)).toBe('0,5');
    });

    it.each([null, ''])(
      "should be the one of the browser's language with the lang %s",
      async (language) => {
        const root = document.documentElement;
        const { lang } = root;
        root.removeAttribute('lang');
        onTestFinished(() => {
          root.lang = lang;
        });

        expect(await drawHalf(language)).toBe((0.5).toLocaleString());
      },
    );

    it("should follow a change of the field's own lang", async () => {
      const field = await createField({
        max: '1',
        step: '0.5',
        value: '0.5',
        lang: 'en',
      });

      field.lang = 'de';

      expect(readMiddle(field).text).toBe('0,5');
    });
  });
});

describe('The mode', () => {
  it('should keep the value and focus the control of the new mode in the same task', async () => {
    const field = await createField({ value: '20' });

    field.mode = 'input';
    field.focus();
    const inInput = [focused(field), getText(field).value, field.value];
    field.mode = 'scroll';
    field.focus();

    expect(inInput).toStrictEqual([getText(field), '20', 20]);
    expect([focused(field), field.value]).toStrictEqual([getRange(field), 20]);
  });

  it('should move the focus to the other control when it changes', async () => {
    const field = await createField();
    field.focus();

    field.mode = 'input';

    expect(focused(field)).toBe(getText(field));
  });

  it('should not be written by a typing that Enter opens and ends', async () => {
    const field = await createField();
    field.focus();

    await userEvent.keyboard('{Enter}12{Enter}');

    expect({
      value: field.value,
      hasMode: field.hasAttribute('mode'),
    }).toStrictEqual({ value: 12, hasMode: false });
  });
});

describe('The keyboard', () => {
  const KEYS = [
    ['{ArrowDown}', 41, 0],
    ['{ArrowRight}', 41, 0],
    ['{ArrowUp}', 39, 99],
    ['{ArrowLeft}', 39, 99],
    ['{PageDown}', 50, 9],
    ['{PageUp}', 30, 90],
    ['{Home}', 0, 0],
    ['{End}', 99, 99],
  ] as const;

  /** The number that a key gives from `value`, in a list from 0 to 99. */
  async function press(key: string, attributes: Attributes): Promise<number> {
    const field = await createField({ max: '99', ...attributes });
    field.focus();
    await userEvent.keyboard(key);

    return field.value;
  }

  it.each(KEYS)('should go at %s from 40 to %i', async (key, expected) => {
    expect(await press(key, { value: '40' })).toBe(expected);
  });

  it.each(KEYS)(
    'should go at %s the same way from right to left',
    async (key, expected) => {
      expect(await press(key, { value: '40', dir: 'rtl' })).toBe(expected);
    },
  );

  it.each([
    ['{ArrowDown}', '99', 0],
    ['{ArrowUp}', '0', 99],
    ['{PageDown}', '99', 9],
    ['{PageUp}', '0', 90],
  ])(
    'should go on at %s past the end of a list with loop',
    async (key, value, expected) => {
      expect(await press(key, { value, loop: '' })).toBe(expected);
    },
  );

  it('should go one number at PageDown in a short list', async () => {
    expect(await press('{PageDown}', { max: '3' })).toBe(1);
  });

  it('should leave a key with a modifier to the browser', async () => {
    const field = await createField({ value: '40' });
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      altKey: true,
      cancelable: true,
    });

    getRange(field).dispatchEvent(event);

    expect([field.value, event.defaultPrevented]).toStrictEqual([40, false]);
  });

  it('should be one tab stop', async () => {
    const field = await createField();
    const after = document.createElement('button');
    document.body.append(after);
    onTestFinished(() => after.remove());
    field.focus();

    await userEvent.keyboard(TAB);

    expect(document.activeElement).toBe(after);
  });
});

describe('The accessible control', () => {
  it.runIf(server.browser === 'chromium')(
    'should be one slider with its value and its bounds, and then one text field',
    async () => {
      const field = await createField({
        'aria-label': 'Weight',
        min: '30',
        max: '200',
        value: '72',
      });
      const scrolled = JSON.stringify(
        await commands.readAccessibilityTree('mx-scroll-field'),
      );
      field.mode = 'input';
      const typed = JSON.stringify(
        await commands.readAccessibilityTree('mx-scroll-field'),
      );

      expect(scrolled.match(/"role":"(?:slider|textbox)"/gu)).toStrictEqual([
        '"role":"slider"',
      ]);
      expect(typed.match(/"role":"(?:slider|textbox)"/gu)).toStrictEqual([
        '"role":"textbox"',
      ]);
      expect(getRange(field)).toMatchObject({
        min: '30',
        max: '200',
        value: '72',
      });
    },
  );

  /** Adds a `<label>` and a `<span>` that can name a field. */
  function addNames(): void {
    const box = document.createElement('div');
    box.innerHTML =
      '<label for="named">Label</label><span id="reference">Reference</span>';
    document.body.append(box);
    onTestFinished(() => box.remove());
  }

  it.each<{ source: string; attributes: Attributes; name: string }>([
    {
      source: 'a label',
      attributes: {},
      name: 'Label',
    },
    {
      source: 'aria-label, before a label',
      attributes: { 'aria-label': 'Own' },
      name: 'Own',
    },
    {
      source: 'aria-labelledby, before both',
      attributes: { 'aria-label': 'Own', 'aria-labelledby': 'reference' },
      name: 'Reference',
    },
  ])(
    'should take its name from $source in both modes',
    async ({ attributes, name }) => {
      addNames();
      const field = await createField({ id: 'named', ...attributes });

      for (const control of [getRange(field), getText(field)]) {
        expect(
          control.ariaLabelledByElements?.map(
            ({ textContent }) => textContent,
          ) ?? [control.ariaLabel],
        ).toStrictEqual([name]);
      }
    },
  );

  it('should take its name at the focus from an element that the page adds after it', async () => {
    const field = await createField({ 'aria-labelledby': 'late' });
    const late = document.createElement('span');
    late.id = 'late';
    late.textContent = 'Late';
    document.body.append(late);
    onTestFinished(() => late.remove());

    field.focus();

    expect(
      getRange(field).ariaLabelledByElements?.map(
        ({ textContent }) => textContent,
      ),
    ).toStrictEqual(['Late']);
  });

  it('should have the description of the host in both modes', async () => {
    addNames();
    const field = await createField({ 'aria-describedby': 'reference' });

    expect(
      [getRange(field), getText(field)].map(({ ariaDescribedByElements }) =>
        ariaDescribedByElements?.map(({ id }) => id),
      ),
    ).toStrictEqual([['reference'], ['reference']]);
  });

  it("should have the host's aria-valuetext on the range alone", async () => {
    const field = await createField({ 'aria-valuetext': '72 kilograms' });

    expect([
      getRange(field).ariaValueText,
      getText(field).ariaValueText,
    ]).toStrictEqual(['72 kilograms', null]);
  });

  it('should be announced as invalid with error in both modes', async () => {
    const field = await createField({ error: '' });

    expect(
      [getRange(field), getText(field)].map(({ ariaInvalid }) => ariaInvalid),
    ).toStrictEqual(['true', 'true']);
  });
});

describe('The events', () => {
  /** Whether `change` comes in the task of the last `input`. */
  function recordTasks(field: ScrollField): string[] {
    const log = recordEvents(field);
    field.addEventListener('input', () => {
      const channel = new MessageChannel();
      channel.port1.onmessage = () => log.push('next task');
      channel.port2.postMessage(null);
    });

    return log;
  }

  async function whenTaskRan(log: readonly string[]): Promise<void> {
    await vi.waitFor(() => expect(log).toContain('next task'));
  }

  it('should be input and change in one task at a key', async () => {
    const field = await createField({ value: '40' });
    const log = recordTasks(field);
    field.focus();

    await userEvent.keyboard('{ArrowDown}');
    await whenTaskRan(log);

    expect(log).toStrictEqual(['input 41', 'change 41', 'next task']);
  });

  it('should be input and change in one task at a press on a number', async () => {
    const field = await createField({ value: '40' });
    const log = recordTasks(field);
    const [x, y] = centreOf(field);

    await commands.pointerPress(x, y - ROW);
    await commands.pointerRelease();
    await whenTaskRan(log);

    expect(log).toStrictEqual(['input 39', 'change 39', 'next task']);
  });

  it("should be input and change at an assistive technology's adjustment", async () => {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);
    const range = getRange(field);

    range.value = '45';
    range.dispatchEvent(new Event('input', { bubbles: true, composed: true }));

    expect(log).toStrictEqual(['input 45', 'change 45']);
  });

  it(
    'should have a change only after the field has stood still, for 40 notches 100ms apart',
    { tags: ['playwright'], timeout: 30_000 },
    async () => {
      const field = await createField({ max: '1000', value: '40' });
      const log = recordEvents(field);
      // How long the field had stood still at each `change`. On a busy machine,
      // two notches can come so far apart that each has its own.
      const rests: number[] = [];
      let scrolled = Infinity;
      // Runs before the field's own listener, which starts the field's wait.
      field.shadowRoot!.addEventListener(
        'scroll',
        () => {
          scrolled = performance.now();
        },
        { capture: true },
      );
      field.addEventListener('change', () => {
        rests.push(performance.now() - scrolled);
        // A second `change` without a scroll before it is one too many.
        scrolled = Infinity;
      });

      await turnWheel(field, 120, 40, 100);

      expect(log.at(-1)).toBe(`change ${field.value}`);
      expect(rests.filter((rest) => rest < REST_MS - 5)).toStrictEqual([]);
      expect(readMiddle(field).offset).toBe(0);
    },
  );

  it('should not be fired for the first drawing and a write of the page', async () => {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);

    field.value = 80;
    field.max = 50;
    field.setAttribute('value', '3');
    await whenRested(field);

    expect(log).toStrictEqual([]);
  });

  it('should show the number that a listener writes in place of the chosen one', async () => {
    const field = await createField({ value: '40' });
    field.addEventListener('input', () => {
      field.value = 10;
    });
    field.focus();

    await userEvent.keyboard('{ArrowDown}');
    await whenRested(field);

    expect([field.value, readMiddle(field).text]).toStrictEqual([10, '10']);
  });

  it('should leave the scrolling alone when a page writes the value back', async () => {
    const field = await createField({ value: '40' });
    field.addEventListener('input', () => {
      const { value } = field;
      field.value = value;
    });
    field.focus();
    const scrollTo = vi.spyOn(getScroller(field), 'scrollTo');

    await userEvent.keyboard('{ArrowDown}');
    await whenRested(field);

    // The way there, and not the number at once. The browser can draw the whole
    // way in one frame.
    expect(scrollTo.mock.calls).toStrictEqual([
      [{ top: 41 * ROW, behavior: 'smooth' }],
    ]);
    expect(getScroller(field).scrollTop).toBe(41 * ROW);
  });
});

describe('The form', () => {
  it('should submit the number without the digits that are only drawn', async () => {
    const { form } = await createFieldInForm({ value: '7', mindigits: '2' });

    expect(new FormData(form).get('number')).toBe('7');
  });

  it('should submit a point in a language with a comma', async () => {
    const { form } = await createFieldInForm({
      value: '2.7',
      step: '0.1',
      lang: 'de',
    });

    expect(new FormData(form).get('number')).toBe('2.7');
  });

  it('should submit nothing and take no key in a disabled fieldset', async () => {
    const form = document.createElement('form');
    const fieldset = document.createElement('fieldset');
    fieldset.disabled = true;
    form.append(fieldset);
    document.body.append(form);
    onTestFinished(() => form.remove());
    const field = await createField({ name: 'number' }, fieldset);
    field.focus();

    expect({
      data: [...new FormData(form)],
      isFocused: document.activeElement === field,
      isDisabled: [getRange(field), getText(field)].map(
        ({ disabled }) => disabled,
      ),
    }).toStrictEqual({ data: [], isFocused: false, isDisabled: [true, true] });
  });

  describe('a validation message', () => {
    /** The element that the last `setValidity` call points at. */
    function spyAnchor(): () => unknown {
      const spy = vi.spyOn(ElementInternals.prototype, 'setValidity');
      onTestFinished(() => spy.mockRestore());

      return () => spy.mock.lastCall?.[2];
    }

    it('should point at the range that is drawn', async () => {
      const anchor = spyAnchor();
      const field = await createField();

      field.setCustomValidity('Wrong');

      expect(anchor()).toBe(getRange(field));
    });

    it('should point at the text field in input', async () => {
      const anchor = spyAnchor();
      const field = await createField({ mode: 'input' });

      field.setCustomValidity('Wrong');

      expect(anchor()).toBe(getText(field));
    });

    it('should point at the text field after a change of the mode, and stay', async () => {
      const anchor = spyAnchor();
      const field = await createField();
      field.setCustomValidity('Wrong');

      field.mode = 'input';

      expect(anchor()).toBe(getText(field));
      expect([field.validationMessage, field.checkValidity()]).toStrictEqual([
        'Wrong',
        false,
      ]);
    });

    it('should stay when the mode changes while the field is disabled', async () => {
      const field = await createField();
      field.setCustomValidity('Wrong');
      field.disabled = true;

      field.mode = 'input';
      field.disabled = false;

      expect(field.validationMessage).toBe('Wrong');
    });
  });

  describe('Enter', () => {
    /** The number of times that Enter in `field` submits `form`. */
    async function countSubmits(
      form: HTMLFormElement,
      field: HTMLElement,
      keys = '{Enter}',
    ): Promise<number> {
      const submit = vi.fn((event: Event) => event.preventDefault());
      form.addEventListener('submit', submit);
      field.focus();
      await userEvent.keyboard(keys);
      await nextFrame();

      return submit.mock.calls.length;
    }

    it('should submit the form in input, after the change', async () => {
      const { form, field } = await createFieldInForm({ mode: 'input' });
      const log = recordEvents(field);
      form.addEventListener('submit', () => {
        log.push('submit');
      });

      expect(await countSubmits(form, field, '7{Enter}')).toBe(1);
      expect(log).toStrictEqual(['input 7', 'change 7', 'submit']);
    });

    it('should not submit the form when it opens and ends a typing', async () => {
      const { form, field } = await createFieldInForm();

      expect(await countSubmits(form, field, '{Enter}7{Enter}')).toBe(0);
    });

    it.each([
      { mode: 'scroll', submits: 1 },
      { mode: 'input', submits: 0 },
    ])(
      'should submit $submits times from an mx-text-field beside a field in $mode',
      async ({ mode, submits }) => {
        const { form } = await createFieldInForm({ mode });
        const textField = document.createElement('mx-text-field');
        form.append(textField);
        await nextFrame();

        expect(await countSubmits(form, textField)).toBe(submits);
      },
    );
  });
});

describe('The size', () => {
  it('should be the same at each value of a list', async () => {
    const field = await createField({ max: '9', value: '1' });
    const width = field.offsetWidth;

    field.value = 8;

    expect(field.offsetWidth).toBe(width);
  });

  it('should be wider for a longer number than for the least width', async () => {
    const field = await createField({ max: '1000000' });

    expect(field.offsetWidth).toBeGreaterThan(186);
  });

  it('should not be less than 120px high', async () => {
    const field = await createField();
    field.style.blockSize = '60px';

    expect(field.offsetHeight).toBe(120);
  });

  it('should show more numbers at a larger height', async () => {
    const field = await createField({ value: '40' });

    field.style.blockSize = '240px';
    await nextFrame();
    await nextFrame();

    expect(readShown(field)).toStrictEqual(['38', '39', '40', '41', '42']);
    expect(readMiddle(field).offset).toBe(0);
  });

  it('should be the width that the page sets', async () => {
    const field = await createField();

    field.style.inlineSize = '320px';

    expect(getScroller(field).offsetWidth).toBe(320);
  });

  it.each([
    ['above', -1, 39],
    ['below', 1, 41],
  ])(
    'should take a press outside itself for the number %s',
    async (_, direction, expected) => {
      const field = await createField({ value: '40' });
      const [x, y] = centreOf(field);
      field.style.marginBlockStart = '24px';
      const edge = y + 24 + direction * 60;

      // The number is drawn 34px deep in the field, and a target is 48px.
      await commands.pointerPress(x, edge + direction * 12);
      await commands.pointerRelease();

      expect(field.value).toBe(expected);
    },
  );

  it('should take no press farther than the target', async () => {
    const field = await createField({ value: '40' });
    field.style.marginBlockStart = '40px';
    const { left, bottom } = field.getBoundingClientRect();

    await commands.pointerPress(left + 20, bottom + 16);
    await commands.pointerRelease();

    expect(field.value).toBe(40);
  });
});

describe('The hint of the Enter key', () => {
  it.each(['scroll', 'input'] as const)(
    "should be the text field's in %s, with its change and its removal",
    async (mode) => {
      const field = await createField({ mode });
      const read = () => getText(field).getAttribute('enterkeyhint');
      const hints = [read()];

      field.setAttribute('enterkeyhint', 'done');
      hints.push(read());
      field.setAttribute('enterkeyhint', 'next');
      hints.push(read());
      field.removeAttribute('enterkeyhint');
      hints.push(read());

      expect(hints).toStrictEqual([null, 'done', 'next', null]);
    },
  );

  // Playwright's WebKit on Linux has no `enterKeyHint`.
  it.skipIf(!('enterKeyHint' in HTMLElement.prototype))(
    "should be the one that a script sets on the host's enterKeyHint",
    async () => {
      const field = await createField();

      field.enterKeyHint = 'send';

      expect(getText(field).enterKeyHint).toBe('send');
    },
  );

  it('should stay through a change of the mode', async () => {
    const field = await createField({ enterkeyhint: 'done' });

    field.mode = 'input';

    expect(getText(field).getAttribute('enterkeyhint')).toBe('done');
  });
});

describe('A prerendered field', () => {
  /** An element that is never defined, with the root that a build serializes. */
  const prerender = (field: ScrollField): ScrollField => {
    const before = document.createElement('div');
    const styles = field
      .shadowRoot!.adoptedStyleSheets.flatMap((sheet) =>
        Array.from(sheet.cssRules, ({ cssText }) => cssText),
      )
      .join('\n');
    before.setHTMLUnsafe(
      `<x-prerendered-field><template shadowrootmode="open"><style>${styles}</style>${field.shadowRoot!.getHTML()}</template></x-prerendered-field>`,
    );
    document.body.append(before);
    onTestFinished(() => before.remove());

    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    return before.firstElementChild as ScrollField;
  };

  it.each<Attributes>([
    { value: '40' },
    { value: '40', loop: '' },
    { value: '15000', max: '1000000' },
    { value: '0' },
  ])(
    'should draw its number before its script as after it, with %o',
    async (attributes) => {
      const field = await createField(attributes);
      const undefinedField = prerender(field);

      expect([
        readShown(undefinedField),
        readMiddle(undefinedField),
      ]).toStrictEqual([readShown(field), readMiddle(field)]);
    },
  );

  it('should draw its number before its script when it was prerendered without a box', async () => {
    const hidden = await createField({ value: '40', style: 'display: none' });
    const undefinedField = prerender(hidden);
    hidden.style.display = '';
    await expect
      .poll(() => readMiddle(hidden))
      .toStrictEqual({ text: '40', offset: 0, fontSize: 57 });

    expect([
      readShown(undefinedField),
      readMiddle(undefinedField),
    ]).toStrictEqual([readShown(hidden), readMiddle(hidden)]);
  });
});

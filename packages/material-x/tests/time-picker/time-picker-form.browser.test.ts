import { describe, expect, it, onTestFinished } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../../src/button/button.ts';
import '../../src/text-field/text-field.ts';
import type TimePicker from '../../src/time-picker/time-picker.ts';
import { nextFrame } from '../browser.ts';
import {
  control,
  navigateAndBack,
  type FrameWindow,
} from '../support/frame-page.ts';
import {
  createPicker,
  getHour,
  getMinute,
  getRadios,
  getSwitcher,
  readShown,
  readTime,
  type Attributes,
} from './time-picker.fixtures.ts';

type InForm = Readonly<{
  form: HTMLFormElement;
  picker: TimePicker;
  /** The picker's `change` and the form's `submit`, with the form's time. */
  log: readonly string[];
}>;

/** A picker with a `name` in a form that has `markup` too. */
async function createInForm(
  attributes: Attributes = {},
  markup = '',
): Promise<InForm> {
  const form = document.createElement('form');
  form.innerHTML = markup;
  document.body.append(form);
  onTestFinished(() => form.remove());
  const picker = await createPicker({ name: 'time', ...attributes }, form);
  const log: string[] = [];
  const record = ({ type }: Event) => {
    log.push(`${type} ${readFormTime(form)}`);
  };
  picker.addEventListener('change', record);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    record(event);
  });

  return { form, picker, log };
}

function readFormTime(form: HTMLFormElement): string {
  // Only a file isn't a string, and the form has none.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return (new FormData(form).getAll('time') as string[]).join();
}

/** Presses keys, and waits for the task in which Enter submits. */
async function press(keys: string): Promise<void> {
  await userEvent.keyboard(keys);
  await nextFrame();
  await nextFrame();
}

const SUBMIT = '<mx-button type="submit">Save</mx-button>';

describe('The form value (T1)', () => {
  it.each(['h12', 'h23'])(
    'should be HH:mm in 24 hours with the clock %s',
    async (hourcycle) => {
      const { form, picker } = await createInForm({
        value: '19:05',
        hourcycle,
      });
      const initial = readFormTime(form);

      picker.value = new Temporal.PlainTime(20, 6, 59);

      expect([initial, readFormTime(form)]).toEqual(['19:05', '20:06']);
    },
  );

  it('should be 00:00 for an untouched picker', async () => {
    const { form } = await createInForm();

    expect(readFormTime(form)).toBe('00:00');
  });

  it('should be none for a disabled picker', async () => {
    const { form } = await createInForm({ value: '19:05', disabled: '' });

    expect(readFormTime(form)).toBe('');
  });

  it('should follow the attribute again after a reset', async () => {
    const { form, picker } = await createInForm({
      lang: 'en-US',
      value: '07:30',
    });
    picker.focus();
    await press('{ArrowDown}');
    getRadios(picker)[1]!.focus();
    await press(' ');
    const changed = readFormTime(form);

    form.reset();
    const reset = [readFormTime(form), readShown(picker)];
    picker.setAttribute('value', '21:00');

    expect([changed, ...reset, readFormTime(form), readShown(picker)]).toEqual([
      '20:30',
      '07:30',
      '07:30 AM',
      '21:00',
      '09:00 PM',
    ]);
  });
});

describe('Enter in the typed fields (T20)', () => {
  it.each([
    { name: 'minute', getField: getMinute, time: '07:45' },
    { name: 'hour', getField: getHour, time: '04:30' },
  ])(
    'should submit the typed $name by the button after its change, and again without one',
    async ({ name, getField, time }) => {
      const { form, picker, log } = await createInForm(
        { lang: 'de', value: '07:30', mode: 'input' },
        SUBMIT,
      );
      const submitters: unknown[] = [];
      form.addEventListener('submit', ({ submitter }) => {
        submitters.push(submitter);
      });
      getField(picker).focus();

      await press(name === 'hour' ? '4{Enter}' : '45{Enter}');
      const first = [...log];
      await press('{Enter}');

      expect(first).toEqual([`change ${time}`, `submit ${time}`]);
      expect(log).toEqual([...first, `submit ${time}`]);
      expect(submitters).toHaveLength(2);
    },
  );
});

describe('Enter in scroll (T21)', () => {
  it('should submit nothing when it opens and ends a typing', async () => {
    const { picker, log } = await createInForm(
      { lang: 'de', value: '07:30' },
      SUBMIT,
    );
    picker.focus();

    await press('{Enter}');
    await press('4');
    await press('{Enter}');

    expect([readTime(picker), log]).toEqual(['04:30', ['change 04:30']]);
  });

  it.each(['scroll', 'input'])(
    'should submit nothing on a period and on the switch in %s',
    async (mode) => {
      const { picker, log } = await createInForm(
        { lang: 'en-US', value: '07:30', mode },
        SUBMIT,
      );

      for (const target of [...getRadios(picker), getSwitcher(picker)]) {
        target.focus();
        // oxlint-disable-next-line no-await-in-loop -- one key after another
        await press('{Enter}');
      }

      expect(log).toEqual([]);
    },
  );
});

describe('A form without a submit button (T26)', () => {
  it('should be submitted by Enter in the minute of its only field', async () => {
    const { picker, log } = await createInForm({
      value: '07:30',
      mode: 'input',
    });
    getMinute(picker).focus();

    await press('{Enter}');

    expect(log).toEqual(['submit 07:30']);
  });

  it.each(['scroll', 'input'])(
    'should not be submitted from a text field beside a picker in %s',
    async (mode) => {
      const { form, log } = await createInForm(
        { value: '07:30', mode },
        '<mx-text-field aria-label="Name"></mx-text-field>',
      );
      form.querySelector('mx-text-field')!.focus();

      await press('{Enter}');

      expect(log).toEqual([]);
    },
  );
});

describe('A restore after a navigation', () => {
  it('should give the picker back the time that the user gave it, with no event', async () => {
    const {
      document: page,
      data,
      events,
    } = await navigateAndBack(
      {
        markup:
          '<mx-time-picker name=time lang=en-US value=07:30></mx-time-picker>',
        modules: [
          new URL('../../src/time-picker/time-picker.ts', import.meta.url).href,
        ],
      },
      async (before) => {
        const picker = before.querySelector('mx-time-picker')!;
        control(getHour(picker)).focus();
        await userEvent.keyboard('{ArrowDown}');
        getRadios(picker)[1]!.focus();
        await userEvent.keyboard(' ');
      },
    );
    const picker = page.querySelector('mx-time-picker')!;

    expect([
      data.get('native'),
      data.get('time'),
      readTime(picker),
      readShown(picker),
      events,
    ]).toEqual(['native', '20:30', '20:30', '08:30 PM', []]);
    expect((page.defaultView as Window as FrameWindow).events).toEqual([]);
  });
});

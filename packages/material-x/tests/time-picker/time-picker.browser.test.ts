import { describe, expect, it, onTestFinished } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import type TimePicker from '../../src/time-picker/time-picker.ts';
import { centreOf, clickCentre, nextFrame } from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import {
  turnWheel,
  whenRested,
} from '../scroll-field/scroll-field.fixtures.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';
import {
  createPicker,
  getHour,
  getMinute,
  getRadios,
  getSwitcher,
  getText,
  part,
  readFocus,
  readShown,
  readTime,
  recordEvents,
  ROW,
  type Attributes,
} from './time-picker.fixtures.ts';

const ENGLISH: Attributes = { lang: 'en-US' };
const GERMAN: Attributes = { lang: 'de' };

/** What `Intl` calls the parts of a time in `language`. */
function namesOf(language: string): Readonly<{
  fields: readonly string[];
  period: string;
  periods: readonly string[];
}> {
  const names = new Intl.DisplayNames(language, { type: 'dateTimeField' });
  const format = new Intl.DateTimeFormat(language, {
    hour: 'numeric',
    hourCycle: 'h12',
  });

  return {
    fields: [names.of('hour')!, names.of('minute')!],
    period: names.of('dayPeriod')!,
    periods: [1, 13].map(
      (hour) =>
        format
          .formatToParts(new Date(2025, 0, 1, hour))
          .find(({ type }) => type === 'dayPeriod')!.value,
    ),
  };
}

/** The names that the picker gives its controls, and whether it has periods. */
function readNames(picker: TimePicker): Readonly<{
  fields: ReadonlyArray<string | null>;
  isPeriodDrawn: boolean;
  period: string | null;
  periods: ReadonlyArray<string | null>;
}> {
  return {
    fields: [getHour(picker), getMinute(picker)].map(
      (field) =>
        field.shadowRoot!.querySelector('.range')!.ariaLabelledByElements![0]!
          .textContent,
    ),
    isPeriodDrawn: part(picker, '.period').checkVisibility(),
    period: part(picker, '.period').ariaLabel,
    periods: getRadios(picker).map((radio) =>
      radio.labels![0]!.textContent.trim(),
    ),
  };
}

describe('The value (T1)', () => {
  it.each([
    { text: '07:30', time: '07:30' },
    { text: '07:30:59', time: '07:30' },
    { text: '23:59:59.999', time: '23:59' },
    { text: undefined, time: '00:00' },
    { text: '', time: '00:00' },
    { text: '7:30', time: '00:00' },
    { text: '24:00', time: '00:00' },
  ])('should equal $time with the attribute $text', async ({ text, time }) => {
    const picker = await createPicker(
      text === undefined ? {} : { value: text },
    );

    expect(picker.value).toBeInstanceOf(Temporal.PlainTime);
    expect(picker.value.equals(Temporal.PlainTime.from(time))).toBe(true);
  });

  it.each([
    { kind: 'a time', value: () => new Temporal.PlainTime(7, 30, 59) },
    { kind: 'a text', value: () => '07:30' },
  ])('should equal 07:30 after $kind is written', async ({ value }) => {
    const picker = await createPicker(GERMAN);

    picker.value = value();

    expect(picker.value.equals(new Temporal.PlainTime(7, 30))).toBe(true);
    expect(readShown(picker)).toBe('07:30');
  });

  it('should be midnight after null is written', async () => {
    const picker = await createPicker({ value: '07:30' });

    picker.value = null;

    expect(readTime(picker)).toBe('00:00');
  });

  it('should be taken before the picker connects', () => {
    const picker = document.createElement('mx-time-picker');
    picker.lang = 'de';
    picker.value = '07:30';

    document.body.append(picker);
    onTestFinished(() => picker.remove());

    expect([readTime(picker), readShown(picker)]).toEqual(['07:30', '07:30']);
  });

  it('should follow the attribute until a script sets it', async () => {
    const picker = await createPicker({ ...GERMAN, value: '07:30' });

    picker.setAttribute('value', '08:31');
    const followed = readShown(picker);
    picker.value = '09:00';
    picker.setAttribute('value', '10:00');

    expect([followed, readTime(picker), readShown(picker)]).toEqual([
      '08:31',
      '09:00',
      '09:00',
    ]);
  });

  it('should not follow the attribute after a change by the user', async () => {
    const picker = await createPicker({ ...GERMAN, value: '07:30' });
    picker.focus();
    await userEvent.keyboard('{ArrowDown}');

    picker.setAttribute('value', '10:00');

    expect(readTime(picker)).toBe('08:30');
  });

  it('should not change the attribute when it is set', async () => {
    const picker = await createPicker({ value: '07:30' });

    picker.value = '09:00';

    expect(picker.getAttribute('value')).toBe('07:30');
  });

  it('should leave a half-typed digit, the caret and the focus at a write of the current time', async () => {
    const picker = await createPicker({
      ...GERMAN,
      value: '07:30',
      mode: 'input',
    });
    const log = recordEvents(picker);
    picker.focus();
    await userEvent.keyboard('{Backspace}');
    const before = getText(getHour(picker)).value;

    picker.value = new Temporal.PlainTime(7, 30);

    expect([before, getText(getHour(picker)).value]).toEqual(['', '']);
    expect([readFocus(picker), log]).toEqual(['hour', []]);
  });

  it('should be replaced by a write of another time during a typing', async () => {
    const picker = await createPicker({
      ...GERMAN,
      value: '07:30',
      mode: 'input',
    });
    picker.focus();
    await userEvent.keyboard('1');

    picker.value = '09:30';

    expect(readShown(picker)).toBe('09:30');
  });
});

describe('The events (T2)', () => {
  it(
    'should be input at each number and change at the rest of a wheel',
    { tags: ['playwright'] },
    async () => {
      const picker = await createPicker({ ...GERMAN, value: '07:30' });
      const log = recordEvents(picker);

      await turnWheel(getMinute(picker), 100);

      const time = readTime(picker);
      expect(time).not.toBe('07:30');
      expect(log.slice(-2)).toEqual([`input ${time}`, `change ${time}`]);
      // One event for each number, and one `change`.
      expect(new Set(log).size).toBe(log.length);
      expect(log.filter((entry) => entry.startsWith('change'))).toHaveLength(1);
    },
  );

  it('should be input and then change at a press on the next number', async () => {
    const picker = await createPicker({ ...GERMAN, value: '07:30' });
    const log = recordEvents(picker);
    const [x, y] = centreOf(getHour(picker));

    await commands.pointerPress(x, y + ROW);
    await commands.pointerRelease();
    await whenRested(getHour(picker));

    expect(log).toEqual(['input 08:30', 'change 08:30']);
  });

  it('should be input and then change at a key', async () => {
    const picker = await createPicker({ ...GERMAN, value: '07:30' });
    const log = recordEvents(picker);
    getMinute(picker).focus();

    await userEvent.keyboard('{ArrowDown}');
    await whenRested(getMinute(picker));

    expect(log).toEqual(['input 07:31', 'change 07:31']);
  });

  it('should be input and then change at a press on the other period', async () => {
    const picker = await createPicker({ ...ENGLISH, value: '07:30' });
    const log = recordEvents(picker);

    await clickCentre(getRadios(picker)[1]!);

    expect(log).toEqual(['input 19:30', 'change 19:30']);
  });

  it('should be none at a press on the chosen period', async () => {
    const picker = await createPicker({ ...ENGLISH, value: '07:30' });
    const log = recordEvents(picker);

    await clickCentre(getRadios(picker)[0]!);

    expect(log).toEqual([]);
  });

  it('should be input at each typed number and change when the field is left', async () => {
    const picker = await createPicker({
      ...GERMAN,
      value: '07:30',
      mode: 'input',
    });
    const log = recordEvents(picker);
    getMinute(picker).focus();

    await userEvent.keyboard(`45${TAB}`);

    expect(log).toEqual(['input 07:04', 'input 07:45', 'change 07:45']);
  });

  it('should be none at the first drawing, at a write, and when a hidden picker is shown', async () => {
    const box = document.createElement('div');
    document.body.append(box);
    onTestFinished(() => box.remove());
    const log: string[] = [];

    for (const type of ['input', 'change']) {
      box.addEventListener(type, () => {
        log.push(type);
      });
    }

    const picker = await createPicker({ ...GERMAN, value: '07:30' }, box);
    picker.value = '19:45';
    await whenRested(getHour(picker));
    picker.hidden = true;
    await nextFrame();
    picker.value = '03:10';
    picker.hidden = false;
    await whenRested(getHour(picker));

    expect(log).toEqual([]);
  });
});

describe('The ends of the lists (T4)', () => {
  it.each([
    {
      name: '00 after 59, and keep the hour',
      attributes: { ...GERMAN, value: '07:59' },
      field: 'minute',
      shown: '07:00',
      time: '07:00',
    },
    {
      name: '12 after 11, and keep the morning',
      attributes: { ...ENGLISH, value: '11:20' },
      field: 'hour',
      shown: '12:20 AM',
      time: '00:20',
    },
    {
      name: '01 after 12, and keep the afternoon',
      attributes: { ...ENGLISH, value: '12:20' },
      field: 'hour',
      shown: '01:20 PM',
      time: '13:20',
    },
    {
      name: '00 after 23',
      attributes: { ...GERMAN, value: '23:20' },
      field: 'hour',
      shown: '00:20',
      time: '00:20',
    },
  ])('should be $name', async ({ attributes, field, shown, time }) => {
    const picker = await createPicker(attributes);
    (field === 'hour' ? getHour : getMinute)(picker).focus();

    await userEvent.keyboard('{ArrowDown}');

    expect([readShown(picker), readTime(picker)]).toEqual([shown, time]);
  });

  it('should keep the time at a change of the clock', async () => {
    const picker = await createPicker({ ...ENGLISH, value: '19:30' });
    const log = recordEvents(picker);
    const shown = [readShown(picker)];

    for (const hourcycle of ['h23', 'h12'] as const) {
      picker.hourcycle = hourcycle;
      shown.push(readShown(picker));
    }

    expect(shown).toEqual(['07:30 PM', '19:30', '07:30 PM']);
    expect([readTime(picker), log]).toEqual(['19:30', []]);
  });
});

describe('Typing (T5)', () => {
  it.each(['12', '07'])(
    'should focus the minute after two digits in the hour, with %s',
    async (digits) => {
      const picker = await createPicker({
        ...GERMAN,
        value: '07:30',
        mode: 'input',
      });
      picker.focus();

      await userEvent.keyboard(digits);

      expect([readFocus(picker), readTime(picker)]).toEqual([
        'minute',
        `${digits}:30`,
      ]);
    },
  );

  it('should keep the hour after one digit', async () => {
    const picker = await createPicker({
      ...GERMAN,
      value: '07:30',
      mode: 'input',
    });
    picker.focus();

    await userEvent.keyboard('1');

    expect([readFocus(picker), readTime(picker)]).toEqual(['hour', '01:30']);
  });

  it('should set the hour of the shown period', async () => {
    const picker = await createPicker({
      ...ENGLISH,
      value: '19:30',
      mode: 'input',
    });
    picker.focus();

    await userEvent.keyboard('0845');

    expect([readShown(picker), readTime(picker)]).toEqual([
      '08:45 PM',
      '20:45',
    ]);
  });
});

describe('The mode (T6)', () => {
  /** The name of the switch, and the mode of each field. */
  const readMode = (picker: TimePicker) => [
    part(picker, '.switch').ariaLabel,
    getHour(picker).mode ?? 'scroll',
    getMinute(picker).mode ?? 'scroll',
  ];
  const SCROLL = ['Type the time', 'scroll', 'scroll'];
  const INPUT = ['Scroll the time', 'input', 'input'];

  it('should be switched by the button and back, and keep the time and the attribute', async () => {
    const picker = await createPicker({ ...GERMAN, value: '07:30' });
    const log = recordEvents(picker);
    const modes = [readMode(picker)];

    for (let press = 0; press < 2; press += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one press after another
      await clickCentre(getSwitcher(picker));
      modes.push(readMode(picker));
    }

    expect(modes).toEqual([SCROLL, INPUT, SCROLL]);
    expect([readTime(picker), picker.mode, log]).toEqual(['07:30', null, []]);
  });

  it('should go from an attribute of input to scroll', async () => {
    const picker = await createPicker({ mode: 'input' });
    const before = readMode(picker);

    await clickCentre(getSwitcher(picker));

    expect([before, readMode(picker), picker.mode]).toEqual([
      INPUT,
      SCROLL,
      'input',
    ]);
  });

  it('should start again from the attribute when the page writes it', async () => {
    const picker = await createPicker();
    await clickCentre(getSwitcher(picker));

    picker.mode = 'scroll';

    expect(readMode(picker)).toEqual(SCROLL);
  });

  it.each(
    (
      [
        { mode: 'scroll', start: SCROLL, switched: INPUT },
        { mode: 'input', start: INPUT, switched: SCROLL },
      ] as const
    ).flatMap((row) => [
      {
        ...row,
        way: 'property',
        write: (picker: TimePicker) => {
          picker.mode = row.mode;
        },
      },
      {
        ...row,
        way: 'attribute',
        write: (picker: TimePicker) => {
          picker.setAttribute('mode', row.mode);
        },
      },
    ]),
  )(
    'should start again from an attribute of $mode when the page writes $mode to the $way',
    async ({ mode, start, switched, write }) => {
      const picker = await createPicker({ mode });
      await clickCentre(getSwitcher(picker));
      const before = readMode(picker);

      write(picker);

      expect([before, readMode(picker)]).toEqual([switched, start]);
    },
  );
});

describe('Right-to-left text (RD-219 property 6)', () => {
  it.each(['scroll', 'input'])(
    'should have the hour left of the minute, and the periods and the switch left of both, in %s',
    async (mode) => {
      const box = document.createElement('div');
      box.dir = 'rtl';
      box.style.inlineSize = '340px';
      document.body.append(box);
      onTestFinished(() => box.remove());
      const picker = await createPicker(
        { lang: 'ar', hourcycle: 'h12', mode },
        box,
      );
      const [hour, minute, period, switcher] = [
        getHour(picker),
        getMinute(picker),
        part(picker, '.period'),
        getSwitcher(picker),
      ].map((element) => element.getBoundingClientRect());

      expect(hour!.right).toBeLessThan(minute!.left);
      expect(period!.right).toBeLessThan(hour!.left);
      expect(switcher!.right).toBeLessThan(hour!.left);
    },
  );
});

describe('The clock and the names (T7)', () => {
  /** Puts a picker in each place that a `lang` can be at. */
  const PLACES: Readonly<
    Record<string, (language: string) => Promise<TimePicker>>
  > = {
    'the picker': async (lang) => await createPicker({ lang }),
    'an ancestor': async (lang) => {
      const box = document.createElement('div');
      box.lang = lang;
      document.body.append(box);
      onTestFinished(() => box.remove());

      return await createPicker({}, box);
    },
    'the host of a shadow root around it': async (lang) => {
      const host = document.createElement('div');
      host.lang = lang;
      document.body.append(host);
      onTestFinished(() => host.remove());

      return await createPicker({}, host.attachShadow({ mode: 'open' }));
    },
  };

  it.each(
    Object.keys(PLACES).flatMap(
      (place) =>
        [
          { place, language: 'lt', hourcycle: 'h12', isPeriodDrawn: true },
          { place, language: 'ko', hourcycle: null, isPeriodDrawn: true },
          { place, language: 'ko', hourcycle: 'h23', isPeriodDrawn: false },
          { place, language: 'de', hourcycle: null, isPeriodDrawn: false },
          { place, language: 'de', hourcycle: 'h12', isPeriodDrawn: true },
          { place, language: 'de', hourcycle: 'auto', isPeriodDrawn: false },
        ] as const,
    ),
  )(
    'should be those of the lang $language on $place, with hourcycle $hourcycle',
    async ({ place, language, hourcycle, isPeriodDrawn }) => {
      const picker = await PLACES[place]!(language);
      picker.hourcycle = hourcycle;

      expect(readNames(picker)).toEqual({
        ...namesOf(language),
        isPeriodDrawn,
      });
    },
  );

  it("should follow a change of the picker's own lang", async () => {
    const picker = await createPicker({ ...GERMAN, value: '19:30' });
    const before = readNames(picker);

    picker.lang = 'ko';

    expect([before, readNames(picker), readShown(picker)]).toEqual([
      { ...namesOf('de'), isPeriodDrawn: false },
      { ...namesOf('ko'), isPeriodDrawn: true },
      `07:30 ${namesOf('ko').periods[1]!}`,
    ]);
  });

  it('should be as wide for both periods as the longer text needs', async () => {
    const picker = await createPicker({ lang: 'lt', hourcycle: 'h12' });
    const [first, second] = [
      ...picker.shadowRoot!.querySelectorAll<HTMLElement>('.choice'),
    ];

    expect(first!.offsetWidth).toBeGreaterThan(40);
    expect(first!.offsetWidth).toBe(second!.offsetWidth);
    expect(first!.scrollWidth).toBeLessThanOrEqual(first!.offsetWidth);
    expect(getHour(picker).offsetWidth).toBe(getMinute(picker).offsetWidth);
  });
});

/** The controls of a tree, in its order, as `role name`. */
function readControls({
  role,
  name,
  description,
  children,
}: AccessibilityNode): readonly string[] {
  return [
    ...(['generic', 'none', 'LabelText'].includes(role)
      ? []
      : [`${role} ${name}${description ? `, ${description}` : ''}`]),
    ...children.flatMap(readControls),
  ];
}

describe('The keyboard (T8)', () => {
  it.each(['scroll', 'input'])(
    'should go through the hour, the minute, the period and the switch with Tab in %s',
    async (mode) => {
      const picker = await createPicker({ ...ENGLISH, value: '19:30', mode });
      const next = document.createElement('button');
      picker.after(next);
      picker.focus();
      const stops = [readFocus(picker)];

      for (let stop = 0; stop < 3; stop += 1) {
        // oxlint-disable-next-line no-await-in-loop -- one key after another
        await userEvent.keyboard(TAB);
        stops.push(readFocus(picker));
      }

      expect(stops).toEqual(['hour', 'minute', 'radio', 'switch']);
      await userEvent.keyboard(TAB);
      expect(document.activeElement).toBe(next);
      next.remove();
    },
  );

  it('should choose the period with the arrows', async () => {
    const picker = await createPicker({ ...ENGLISH, value: '07:30' });
    const log = recordEvents(picker);
    getRadios(picker)[0]!.focus();

    await userEvent.keyboard('{ArrowDown}');

    expect([readFocus(picker), log]).toEqual([
      'radio',
      ['input 19:30', 'change 19:30'],
    ]);
  });

  it('should take back a typing that Enter opened in scroll with Escape', async () => {
    const picker = await createPicker({ ...GERMAN, value: '07:30' });
    picker.focus();
    await userEvent.keyboard('{Enter}1');
    const typed = readTime(picker);

    await userEvent.keyboard('{Escape}');

    expect([typed, readTime(picker)]).toEqual(['01:30', '07:30']);
  });
});

describe.runIf(server.browser === 'chromium')(
  "Chromium's accessibility tree (T8, T14)",
  () => {
    it.each([
      {
        mode: 'scroll',
        controls: [
          'group Alarm',
          'slider hour, Choose a time',
          'slider minute, Choose a time',
          'radiogroup AM/PM',
          'radio AM',
          'radio PM',
          'button Type the time',
        ],
      },
      {
        mode: 'input',
        controls: [
          'group Alarm',
          'textbox hour, Choose a time',
          'textbox minute, Choose a time',
          'radiogroup AM/PM',
          'radio AM',
          'radio PM',
          'button Scroll the time',
        ],
      },
    ])(
      'should have the roles and the names of the controls in $mode',
      async ({ mode, controls }) => {
        const picker = await createPicker({
          ...ENGLISH,
          value: '07:30',
          mode,
        });
        picker.innerHTML = '<span slot="support">Choose a time</span>';
        await nextFrame();

        expect(
          readControls(await commands.readAccessibilityTree('mx-time-picker')),
        ).toEqual(controls);
      },
    );
  },
);

describe('The focus (T11)', () => {
  it.each(['scroll', 'input'])(
    'should go to the hour from focus() in %s',
    async (mode) => {
      const picker = await createPicker({ mode });

      picker.focus();

      expect([
        readFocus(picker),
        getHour(picker).shadowRoot!.activeElement?.className,
      ]).toEqual(['hour', mode === 'input' ? 'text' : 'range']);
    },
  );
});

describe('The error, the support text and the disabled state (T14)', () => {
  /** The native controls of both fields. */
  const getControls = (picker: TimePicker) =>
    [getHour(picker), getMinute(picker)].flatMap((field) => [
      ...field.shadowRoot!.querySelectorAll('input'),
    ]);

  it('should be announced and drawn by both fields', async () => {
    const picker = await createPicker();

    picker.error = true;
    const shown = [
      getHour(picker).error,
      getMinute(picker).error,
      picker.matches(':state(error)'),
      ...getControls(picker).map(({ ariaInvalid }) => ariaInvalid),
    ];
    picker.error = false;

    expect(shown).toEqual([true, true, true, 'true', 'true', 'true', 'true']);
    expect([
      getHour(picker).error,
      getMinute(picker).error,
      picker.matches(':state(error)'),
    ]).toEqual([false, false, false]);
  });

  it('should describe both fields by the support text', async () => {
    const picker = await createPicker();

    expect(
      getControls(picker).map(
        ({ ariaDescribedByElements }) => ariaDescribedByElements,
      ),
    ).toEqual(Array(4).fill([part(picker, '.support')]));
  });

  it('should point a validation message at the hour', async () => {
    const picker = await createPicker();

    picker.setCustomValidity('Wrong');
    picker.reportValidity();

    expect([picker.validationMessage, readFocus(picker)]).toEqual([
      'Wrong',
      'hour',
    ]);
  });

  it.each(['scroll', 'input'])(
    'should take no input while it is disabled in %s',
    async (mode) => {
      const picker = await createPicker({
        ...ENGLISH,
        value: '07:30',
        mode,
        disabled: '',
      });
      const log = recordEvents(picker);
      const [x, y] = centreOf(getHour(picker));

      await commands.pointerPress(x, y + ROW);
      await commands.pointerRelease();
      await clickCentre(getRadios(picker)[1]!);
      await clickCentre(getSwitcher(picker));
      // After the presses, because one takes the focus away in WebKit.
      picker.focus();
      await userEvent.keyboard('{ArrowDown}12');

      expect([readTime(picker), readFocus(picker), log]).toEqual([
        '07:30',
        undefined,
        [],
      ]);
      expect(getHour(picker).mode).toBe(mode);
    },
  );

  it('should take input again after it is enabled', async () => {
    const picker = await createPicker({
      ...ENGLISH,
      value: '07:30',
      disabled: '',
    });

    picker.disabled = false;
    await clickCentre(getRadios(picker)[1]!);

    expect(readTime(picker)).toBe('19:30');
  });
});

describe('The hint of the Enter key (T23)', () => {
  it.each(['scroll', 'input'])('should be none in %s', async (mode) => {
    const picker = await createPicker({ mode });

    expect(
      [getHour(picker), getMinute(picker)].map((field) =>
        getText(field).hasAttribute('enterkeyhint'),
      ),
    ).toEqual([false, false]);
  });
});

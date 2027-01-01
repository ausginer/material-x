/**
 * `repo:RD-217` and `repo:RD-218`: `mx-modal-date-range-picker`'s dates,
 * selection, text fields and dialog, DP-23, DP-81 to DP-83 of
 * `.plan/date-pickers-2/date-pickers-2-plan.md`, and DP-1 to DP-3, DP-5, DP-7,
 * DP-9, DP-20 to DP-22, DP-25, DP-38 to DP-41, DP-46, DP-47, DP-49, DP-50, DP-58
 * and DP-59 of `.plan/date-pickers-1/date-pickers-plan.md`.
 */
import { afterEach, describe, expect, expectTypeOf, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import {
  deepActiveElement,
  finish,
  hasBox,
  keepsDialogShown,
  moveBefore,
  nativeButton,
  open,
  part,
  pressScrim,
  setToday,
} from './modal-date-picker.fixtures.ts';
import {
  createRange,
  datesOf,
  dayAt,
  drawnDays,
  ends,
  headline,
  monthsInView,
  nameOf,
  nativeField,
  openRange,
  pressButton,
  pressDay,
  RANGE,
  selectedCount,
  tabStops,
  typeRange,
  type Range,
  type RangeElement,
} from './modal-date-range-picker.fixtures.ts';

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

const INPUT = { ...RANGE, mode: 'input' };
const BASIC = { layout: 'basic' };

/** Whether each field shows the error. */
const wrongFields = (picker: Range) =>
  ['start', 'end'].map((name) => !part(picker, `.${name} .error`).hidden);

describe('mx-modal-date-range-picker presses (DP-23)', () => {
  it.each([
    ['forward', ['2025-08-06', '2025-08-12'], ['2025-08-06', '2025-08-12'], 7],
    ['on the same day', ['2025-08-06', '2025-08-06'], ['2025-08-06'], 1],
    ['backward', ['2025-08-12', '2025-08-06'], ['2025-08-06'], 1],
    [
      'a third time',
      ['2025-08-06', '2025-08-12', '2025-08-14'],
      ['2025-08-14'],
      1,
    ],
    [
      'backward and then forward',
      ['2025-08-12', '2025-08-06', '2025-08-08'],
      ['2025-08-06', '2025-08-08'],
      3,
    ],
  ])(
    'should select the days of presses that go %s',
    async (_name, presses, selected, count) => {
      const picker = await openRange();

      for (const date of presses) {
        // oxlint-disable-next-line no-await-in-loop -- one press after another
        await pressDay(picker, date);
      }

      expect([ends(picker), selectedCount(picker)]).toEqual([
        selected.map(nameOf),
        count,
      ]);
    },
  );

  it('should name the first date and then both in the header', async () => {
    const picker = await openRange();
    const before = part(picker, '.empty').hidden;
    await pressDay(picker, '2025-08-06');
    const first = [part(picker, '.empty').hidden, headline(picker)];
    await pressDay(picker, '2025-08-12');

    expect([before, first, /^Aug 6\s–\s12$/u.test(headline(picker))]).toEqual([
      false,
      [true, 'Aug 6'],
      true,
    ]);
  });
});

describe('mx-modal-date-range-picker confirmation (DP-83)', () => {
  it.each([
    ['both dates', '2025-08-06', '2025-08-12'],
    ['the first date', '2025-08-18', RANGE.end],
    ['the last date', RANGE.start, '2025-08-25'],
  ])(
    'should fire one change that has changed %s, and then close',
    async (_name, start, end) => {
      const picker = await openRange({ attributes: RANGE });
      const values: unknown[] = [];
      picker.host.addEventListener('change', ({ bubbles }) => {
        values.push(datesOf(picker), bubbles);
      });
      await pressDay(picker, start);
      await pressDay(picker, end);
      await pressButton(picker, '.confirm');
      await expect.poll(() => picker.events).toEqual(['change', 'close']);

      expect([values, document.activeElement]).toEqual([
        [[start, end], true],
        picker.opener,
      ]);
    },
  );

  it('should fire close alone when neither date has changed', async () => {
    const picker = await openRange({ attributes: RANGE });
    await pressDay(picker, RANGE.start);
    await pressDay(picker, RANGE.end);
    await pressButton(picker, '.confirm');
    await expect.poll(() => picker.events).toEqual(['close']);

    expect(datesOf(picker)).toEqual([RANGE.start, RANGE.end]);
  });

  it('should not confirm a first date alone', async () => {
    const picker = await openRange();
    const confirm = nativeButton(picker, '.confirm');
    const states = [confirm.disabled];
    await pressDay(picker, '2025-08-06');
    states.push(confirm.disabled);
    await userEvent.keyboard('{Enter}');
    states.push(confirm.disabled);

    // Enter selected the same day as the last one, and confirmed nothing.
    expect([states, picker.host.open, datesOf(picker)]).toEqual([
      [true, true, false],
      true,
      [null, null],
    ]);
  });
});

describe('mx-modal-date-range-picker dates', () => {
  it.each(['en-US', 'fa'])(
    'should give the pressed days in the ISO calendar, in %s (DP-1)',
    async (lang) => {
      const picker = await createRange({ attributes: { lang } });
      picker.host.start = Temporal.PlainDate.from('2025-08-17[u-ca=hebrew]');
      picker.host.end = Temporal.PlainDate.from('2025-08-17[u-ca=persian]');
      const before = datesOf(picker);
      await open(picker);
      const days = drawnDays(picker);
      const first = days.findIndex((day) => day.ariaSelected === 'true');
      days[first + 1]!.click();
      drawnDays(picker)[first + 2]!.click();
      await pressButton(picker, '.confirm');

      expect([before, datesOf(picker)]).toEqual([
        ['2025-08-17', '2025-08-17'],
        ['2025-08-18', '2025-08-19'],
      ]);
    },
  );

  it('should give and take the dates that the declarations state (DP-2, DP-40)', async () => {
    const { host } = await createRange();
    const now = new Date(0);
    const writes = () => {
      // @ts-expect-error: TS2322, a `Date` is a moment and not a day
      host.start = now;
      // @ts-expect-error: TS2322, a `Date` is a moment and not a day
      host.end = now;
      // @ts-expect-error: TS2322, a `Date` is a moment and not a day
      host.min = now;
      // @ts-expect-error: TS2322, a `Date` is a moment and not a day
      host.max = now;
      host.start = '2025-08-17';
      host.end = '2025-08-17';
      host.min = '2025-08-17';
      host.max = '2025-08-17';
    };

    expectTypeOf(writes).toBeFunction();
    expectTypeOf<
      RangeElement['start' | 'end' | 'min' | 'max']
    >().toEqualTypeOf<Temporal.PlainDate | null>();
  });

  it.each(['start', 'end', 'min', 'max'] as const)(
    'should read %s from ISO text, and a text that is no date as null (DP-3, DP-40)',
    async (name) => {
      const { host } = await createRange();
      const read = () => host[name] && String(host[name]);
      host.setAttribute(name, '2025-08-17');
      const fromAttribute = read();
      host.setAttribute(name, '2025-02-30');
      const fromWrongAttribute = read();
      host[name] = '2025-09-01';
      const fromText = read();
      host[name] = '2025-02-30';
      const fromWrongText = read();
      host[name] = Temporal.PlainDate.from('2025-10-01');

      expect([
        fromAttribute,
        fromWrongAttribute,
        fromText,
        fromWrongText,
        read(),
      ]).toEqual(['2025-08-17', null, '2025-09-01', null, '2025-10-01']);
    },
  );

  it('should draw the day on which it opens as today (DP-25)', async () => {
    const picker = await openRange({ today: '2025-08-20' });
    const today = () =>
      drawnDays(picker)
        .filter((day) => day.ariaCurrent === 'date')
        .map((day) => day.ariaLabel);
    const first = today();
    picker.host.close();
    setToday('2025-08-21');
    await open(picker);

    expect([first, today(), deepActiveElement()]).toEqual([
      [nameOf('2025-08-20')],
      [nameOf('2025-08-21')],
      dayAt(picker, '2025-08-21'),
    ]);
  });
});

describe('mx-modal-date-range-picker days that can’t be chosen', () => {
  it('should let a disabled day take the focus and no selection, and be inside a range (DP-7)', async () => {
    const picker = await createRange();
    picker.host.isDateDisabled = ({ day }) => day === 8;
    await open(picker);
    await pressDay(picker, '2025-08-08');
    const afterPress = ends(picker);
    await pressDay(picker, '2025-08-07');
    await userEvent.keyboard('{ArrowRight}');
    const focused = deepActiveElement();
    await userEvent.keyboard('{Enter} ');
    const afterKeys = ends(picker);
    await pressDay(picker, '2025-08-09');
    const disabled = dayAt(picker, '2025-08-08');

    expect([afterPress, focused, afterKeys]).toEqual([
      [],
      disabled,
      [nameOf('2025-08-07')],
    ]);
    expect([
      disabled.ariaDisabled,
      disabled.ariaSelected,
      nativeButton(picker, '.confirm').disabled,
    ]).toEqual(['true', 'true', false]);
  });

  it.each<
    readonly [
      string,
      disable: (host: RangeElement) => void,
      enable: (host: RangeElement) => void,
    ]
  >([
    [
      'min, for the first date',
      (host) => {
        host.min = '2025-08-10';
      },
      (host) => {
        host.min = null;
      },
    ],
    [
      'max, for the last date',
      (host) => {
        host.max = '2025-08-11';
      },
      (host) => {
        host.max = null;
      },
    ],
    [
      'isDateDisabled, for the last date',
      (host) => {
        host.isDateDisabled = ({ day }) => day === 12;
      },
      (host) => {
        host.isDateDisabled = null;
      },
    ],
  ])(
    'should keep the selection that a write of %s excludes, and not confirm it until the page allows it (DP-58)',
    async (_name, disable, enable) => {
      const picker = await openRange({ attributes: RANGE });
      const confirm = nativeButton(picker, '.confirm');
      await pressDay(picker, '2025-08-06');
      await pressDay(picker, '2025-08-12');
      confirm.focus();
      disable(picker.host);
      const drawn = [
        ends(picker),
        confirm.disabled,
        deepActiveElement() === nativeButton(picker, '.switch'),
      ];
      enable(picker.host);
      await pressButton(picker, '.confirm');
      await expect.poll(() => picker.events).toEqual(['change', 'close']);

      expect([drawn, datesOf(picker)]).toEqual([
        [[nameOf('2025-08-06'), nameOf('2025-08-12')], true, true],
        ['2025-08-06', '2025-08-12'],
      ]);
    },
  );

  it.each([
    ['01/15/1850', '02/03/1850', ['1850-01-15', '1850-02-03']],
    ['06/20/2150', '07/01/2150', ['2150-06-20', '2150-07-01']],
  ])(
    'should show the typed %s to %s in the calendar after the switch, and confirm it (DP-59)',
    async (start, end, dates) => {
      const picker = await openRange({ attributes: INPUT });
      await typeRange(picker, start, end);
      await pressButton(picker, '.switch');
      const drawn = [ends(picker), tabStops(picker)];
      // The focus is on the switch. The focused day opens the years.
      dayAt(picker, dates[0]!).focus();
      await userEvent.keyboard('{Shift>}y{/Shift}');
      const year = deepActiveElement()?.textContent;
      await pressButton(picker, '.confirm');

      expect([drawn, year, datesOf(picker)]).toEqual([
        [dates.map(nameOf), [nameOf(dates[0]!)]],
        dates[0]!.slice(0, 4),
        dates,
      ]);
    },
  );
});

describe('mx-modal-date-range-picker language (DP-9)', () => {
  it('should take the language of an ancestor across a shadow root, and its own before it', async () => {
    const ancestor = document.createElement('div');
    ancestor.lang = 'de';
    document.body.append(ancestor);
    const picker = await createRange({
      attributes: RANGE,
      parent: ancestor.attachShadow({ mode: 'open' }),
    });
    const { host } = picker;
    const read = () => [
      monthsInView(picker)[0],
      part(picker, '.title').textContent.split(/\s/u).length > 1,
      part(picker, '.names .weekday').textContent,
    ];
    host.removeAttribute('lang');
    await open(picker);
    const inherited = read();
    // Its own change shows at once, and an ancestor's at the next opening.
    ancestor.lang = 'fr';
    const afterAncestor = read();
    host.lang = 'en-US';
    const own = read();
    host.removeAttribute('lang');
    host.close();
    ancestor.lang = 'it';
    await open(picker);

    expect([inherited, afterAncestor, own, read()]).toEqual([
      ['August 2025', true, 'M'],
      ['August 2025', true, 'M'],
      ['August 2025', true, 'S'],
      ['agosto 2025', true, 'L'],
    ]);
  });

  it('should give both typed dates the format of its new language, and leave another text', async () => {
    const picker = await openRange({ attributes: INPUT });
    await typeRange(picker, '08/18/2025', 'soon');
    picker.host.lang = 'de';

    expect([
      nativeField(picker, 'start').value,
      nativeField(picker, 'end').value,
    ]).toEqual(['18.08.2025', 'soon']);
  });
});

describe('mx-modal-date-range-picker closing', () => {
  const REQUESTS: ReadonlyArray<
    readonly [string, string, (picker: Range) => Promise<void> | void]
  > = [
    ['Escape', 'basic', async () => await userEvent.keyboard('{Escape}')],
    [
      'the cancel action',
      'basic',
      async (picker) => await pressButton(picker, '.cancel'),
    ],
    ['a press on the scrim', 'basic', pressScrim],
    ['requestClose()', 'basic', ({ host }) => host.requestClose()],
    [
      'the close button',
      'full-screen',
      async (picker) => await pressButton(picker, '.close'),
    ],
  ];

  it.each(REQUESTS)(
    'should fire cancel, then close, on %s, and drop the selection (DP-5, DP-20, DP-82)',
    async (_way, layout, request) => {
      const picker = await openRange({ attributes: { ...RANGE, layout } });
      const states: boolean[] = [];
      picker.host.addEventListener('close', () => {
        states.push(picker.host.open);
      });
      await pressDay(picker, '2025-08-06');
      await pressDay(picker, '2025-08-12');
      await request(picker);
      await expect.poll(() => picker.events).toEqual(['cancel', 'close']);

      expect([states, datesOf(picker), document.activeElement]).toEqual([
        [false],
        [RANGE.start, RANGE.end],
        picker.opener,
      ]);
    },
  );

  it.each(REQUESTS)(
    'should stay open with its selection on %s when the page prevents cancel (DP-20, DP-82)',
    async (_way, layout, request) => {
      const picker = await openRange({ attributes: { layout } });
      picker.host.addEventListener('cancel', (event) => event.preventDefault());
      await pressDay(picker, '2025-08-06');
      await request(picker);
      await nextFrame();

      expect([picker.host.open, picker.events, headline(picker)]).toEqual([
        true,
        ['cancel'],
        'Aug 6',
      ]);
    },
  );

  it('should name its close button by closelabel (DP-82)', async () => {
    const picker = await openRange();
    const before = nativeButton(picker, '.close').ariaLabel;
    picker.host.closelabel = 'Leave';
    await nextFrame();

    expect([before, nativeButton(picker, '.close').ariaLabel]).toEqual([
      'Close',
      'Leave',
    ]);
  });
});

describe('mx-modal-date-range-picker input view', () => {
  it('should refuse a last date before the first one, in the last date’s field (DP-81)', async () => {
    const picker = await openRange({ attributes: { mode: 'input' } });
    await typeRange(picker, '08/17/2025', '08/16/2025');
    await pressButton(picker, '.confirm');
    const error = part(picker, '.end .error');
    const wrong = [
      picker.host.open,
      wrongFields(picker),
      deepActiveElement() === nativeField(picker, 'end'),
      error.role,
      error.querySelector('slot')!.assignedNodes()[0]?.textContent,
      datesOf(picker),
    ];
    await userEvent.fill(nativeField(picker, 'end'), '08/18/2025');
    const corrected = wrongFields(picker);
    await pressButton(picker, '.confirm');
    await expect.poll(() => picker.events).toEqual(['change', 'close']);

    expect([wrong, corrected, datesOf(picker)]).toEqual([
      [
        true,
        [false, true],
        true,
        'alert',
        'Enter a date that you can choose',
        [null, null],
      ],
      [false, false],
      ['2025-08-17', '2025-08-18'],
    ]);
  });

  it.each([
    ['the first', '09/01/2025', '08/20/2025', 'start', [true, false]],
    ['the last', '08/20/2025', 'soon', 'end', [false, true]],
    ['the first of two', '', '', 'start', [true, false]],
  ] as const)(
    'should show the error in %s field without a date that can be chosen (DP-21)',
    async (_name, start, end, focused, wrong) => {
      const picker = await openRange({
        attributes: { mode: 'input', max: '2025-08-31' },
      });
      await typeRange(picker, start, end);
      await pressButton(picker, '.confirm');
      const slot = part(picker, `.${focused} .error`).querySelector('slot')!;

      expect([
        picker.host.open,
        wrongFields(picker),
        deepActiveElement(),
        slot.assignedNodes()[0]?.textContent,
      ]).toEqual([
        true,
        wrong,
        nativeField(picker, focused),
        'Enter a date that you can choose',
      ]);
    },
  );

  it('should move the error to the other field', async () => {
    const picker = await openRange({ attributes: { mode: 'input' } });
    await typeRange(picker, '08/17/2025', 'soon');
    await pressButton(picker, '.confirm');
    await typeRange(picker, 'soon', '08/18/2025');
    await pressButton(picker, '.confirm');
    const slot = part(picker, '.start .error').querySelector('slot')!;

    expect([wrongFields(picker), slot.assignedNodes()[0]?.textContent]).toEqual(
      [[true, false], 'Enter a date that you can choose'],
    );
  });

  it('should label its fields by the slots, and name the Enter key done (DP-47)', async () => {
    const picker = await openRange({ attributes: { mode: 'input' } });

    expect(
      (['start', 'end'] as const).map((name) => [
        part(picker, `slot[name=${name}]`).slot,
        (part(picker, `slot[name=${name}]`) as HTMLSlotElement)
          .assignedNodes()
          .map(({ textContent }) => textContent),
        nativeField(picker, name).getAttribute('enterkeyhint'),
      ]),
    ).toEqual([
      ['label', ['Arrival'], 'done'],
      ['label', ['Departure'], 'done'],
    ]);
  });

  it('should keep the selection at each switch, and open in the view of mode (DP-22)', async () => {
    const picker = await openRange();
    await pressDay(picker, '2025-08-06');
    await pressDay(picker, '2025-08-12');
    await pressButton(picker, '.switch');
    const typed = [
      nativeField(picker, 'start').value,
      nativeField(picker, 'end').value,
    ];
    await typeRange(picker, '09/12/2025', '09/14/2025');
    await pressButton(picker, '.switch');
    const drawn = [monthsInView(picker)[0], ends(picker)];
    await pressButton(picker, '.switch');
    picker.host.close();
    await open(picker);
    const calendar = !part(picker, '.calendar').hidden;
    picker.host.close();
    picker.host.setAttribute('mode', 'input');
    await open(picker);

    expect([typed, drawn, calendar, deepActiveElement()]).toEqual([
      ['08/06/2025', '08/12/2025'],
      ['September 2025', [nameOf('2025-09-12'), nameOf('2025-09-14')]],
      true,
      nativeField(picker, 'start'),
    ]);
  });

  it.each(['start', 'end'] as const)(
    'should confirm nothing on an Enter that ends a word of an input method, in %s (DP-41)',
    async (name) => {
      const picker = await openRange({ attributes: INPUT });

      for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
        // The browser gives no `keypress` after either.
        nativeField(picker, name).dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Enter',
            bubbles: true,
            composed: true,
            cancelable: true,
            ...init,
          }),
        );
      }

      expect([picker.host.open, picker.events]).toEqual([true, []]);
    },
  );

  it.each(['inside', 'outside'])(
    'should confirm by Enter in a field %s a form, and submit nothing (DP-46)',
    async (place) => {
      const form = document.createElement('form');
      const input = document.createElement('input');
      form.append(input, document.createElement('button'));
      document.body.append(form);
      let submits = 0;
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        submits += 1;
      });
      const picker = await createRange({
        attributes: { mode: 'input' },
        parent: place === 'inside' ? form : document.body,
      });
      input.focus();
      await open(picker);
      await typeRange(picker, '08/05/2025', '08/06/2025');
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => picker.events).toEqual(['change', 'close']);
      await nextFrame();

      expect([datesOf(picker), document.activeElement, submits]).toEqual([
        ['2025-08-05', '2025-08-06'],
        input,
        0,
      ]);
    },
  );

  it('should fire no input or change while the user types', async () => {
    const picker = await openRange({ attributes: INPUT });
    const events: string[] = [];

    for (const name of ['input', 'change']) {
      picker.host.addEventListener(name, () => {
        events.push(name);
      });
    }

    await typeRange(picker, '08/05/2025', '08/06/2025');

    expect(events).toEqual([]);
  });
});

describe('mx-modal-date-range-picker writes of the page', () => {
  it('should leave a selection in progress and the focus alone at the same dates (DP-38)', async () => {
    const picker = await openRange({ attributes: RANGE });
    await pressDay(picker, '2025-08-06');
    picker.host.start = RANGE.start;
    picker.host.end = Temporal.PlainDate.from(RANGE.end);

    expect([ends(picker), deepActiveElement(), picker.events]).toEqual([
      [nameOf('2025-08-06')],
      dayAt(picker, '2025-08-06'),
      [],
    ]);
  });

  it('should leave a half-typed text, its caret and the focus alone at the same dates (DP-38)', async () => {
    const picker = await openRange({ attributes: INPUT });
    await typeRange(picker, 'soon', '08/1');
    const field = nativeField(picker, 'end');
    field.setSelectionRange(2, 2);
    picker.host.start = RANGE.start;
    picker.host.end = RANGE.end;
    await nextFrame();

    expect([
      nativeField(picker, 'start').value,
      field.value,
      field.selectionStart,
      deepActiveElement(),
    ]).toEqual(['soon', '08/1', 2, field]);
  });

  it('should replace the user’s dates, also by ones that the page wrote before (DP-39)', async () => {
    const picker = await createRange();
    picker.host.start = RANGE.start;
    picker.host.end = RANGE.end;
    await open(picker);
    await pressDay(picker, '2025-08-06');
    await pressDay(picker, '2025-08-12');
    await pressButton(picker, '.confirm');
    const chosen = datesOf(picker);
    picker.host.start = RANGE.start;
    picker.host.end = RANGE.end;
    await open(picker);

    expect([chosen, datesOf(picker), ends(picker)]).toEqual([
      ['2025-08-06', '2025-08-12'],
      [RANGE.start, RANGE.end],
      [nameOf(RANGE.start), nameOf(RANGE.end)],
    ]);
  });

  it('should show other dates in an open dialog, written one after the other (DP-39)', async () => {
    const picker = await openRange({ attributes: RANGE });
    await pressDay(picker, '2025-08-06');
    // The first date is after the last one until the second write.
    picker.host.start = '2025-09-12';
    picker.host.end = '2025-09-14';

    expect([
      ends(picker),
      selectedCount(picker),
      monthsInView(picker)[0],
      deepActiveElement(),
    ]).toEqual([
      [nameOf('2025-09-12'), nameOf('2025-09-14')],
      3,
      'September 2025',
      dayAt(picker, '2025-09-12'),
    ]);
  });
});

describe('mx-modal-date-range-picker outside the page (DP-49)', () => {
  it('should close and drop the selection when the page removes it, and open with its dates', async () => {
    const picker = await openRange({ attributes: RANGE });
    await pressDay(picker, '2025-08-06');
    picker.host.remove();
    const state = [picker.host.open];
    await expect.poll(() => picker.events.length).toBeGreaterThan(0);
    document.body.append(picker.host);
    await nextFrame();
    state.push(picker.host.open, hasBox(picker));
    const events = [...picker.events];
    await open(picker);

    expect([state, events, ends(picker), deepActiveElement()]).toEqual([
      [false, false, false],
      ['close'],
      [nameOf(RANGE.start), nameOf(RANGE.end)],
      dayAt(picker, RANGE.start),
    ]);
  });

  it.skipIf(!('moveBefore' in Element.prototype))(
    'should stay as it is through a moveBefore() that keeps it shown, and close otherwise',
    async () => {
      const kept = keepsDialogShown();
      const picker = await openRange({ attributes: RANGE });
      await pressDay(picker, '2025-08-06');
      moveBefore(picker.host);
      await nextFrame();
      await nextFrame();

      expect([
        picker.host.open,
        hasBox(picker),
        picker.events,
        kept && ends(picker),
      ]).toEqual([
        kept,
        kept,
        kept ? [] : ['close'],
        kept && [nameOf('2025-08-06')],
      ]);
    },
  );
});

describe('mx-modal-date-range-picker opening', () => {
  it('should throw in the beforetoggle of another popover, and open in its toggle (DP-50)', async () => {
    const picker = await createRange({ attributes: RANGE });
    const popover = document.createElement('div');
    popover.popover = 'manual';
    document.body.append(popover);
    popover.showPopover();
    // The opening's own `toggle` comes first.
    await new Promise((resolve) => {
      popover.addEventListener('toggle', resolve, { once: true });
    });
    const during: unknown[] = [];
    const attempt = () => {
      try {
        picker.host.showModal();
        during.push(null);
      } catch (error) {
        during.push((error as DOMException).name);
      }

      during.push(picker.host.open);
    };
    popover.addEventListener('beforetoggle', attempt);
    const toggled = new Promise<void>((resolve) => {
      popover.addEventListener('toggle', () => {
        attempt();
        resolve();
      });
    });
    popover.hidePopover();
    await toggled;
    await finish(picker);

    expect(during).toEqual(['InvalidStateError', false, null, true]);
  });

  it.each([
    ['today', {}, '2025-08-20'],
    ['the last day of max', { max: '2025-08-12' }, '2025-08-12'],
    ['the first day of min', { min: '2025-08-25' }, '2025-08-25'],
    ['its first date', RANGE, RANGE.start],
    ['its last date without a first one', { end: RANGE.end }, RANGE.end],
  ])('should focus %s', async (_name, attributes, date) => {
    const picker = await openRange({ attributes });

    expect(deepActiveElement()).toBe(dayAt(picker, date));
  });

  it('should do nothing on an open dialog', async () => {
    const picker = await openRange({ attributes: { ...RANGE, ...BASIC } });
    await pressDay(picker, '2025-08-06');
    picker.host.showModal();

    expect([ends(picker), picker.events]).toEqual([[nameOf('2025-08-06')], []]);
  });
});

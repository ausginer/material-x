/**
 * `repo:RD-217` and `repo:RD-218`: `mx-modal-date-picker`'s dates, language,
 * selection and dialog, DP-1 to DP-3, DP-5, DP-7, DP-9 to DP-12, DP-20 to
 * DP-22, DP-25, DP-37 to DP-41, DP-46, DP-49, DP-50, DP-58, DP-59
 * and DP-61 of `.plan/date-pickers-1/date-pickers-plan.md`.
 */
import {
  afterEach,
  describe,
  expect,
  expectTypeOf,
  it,
  onTestFinished,
} from 'vitest';
import { commands, page, server, userEvent } from 'vitest/browser';
import { clickCentre, nextFrame } from '../browser.ts';
import {
  createPicker,
  dayOf,
  deepActiveElement,
  finish,
  hasBox,
  LOW,
  monthName,
  nativeButton,
  nativeInput,
  open,
  openPicker,
  part,
  PHONE,
  scrolled,
  selectedDays,
  setToday,
  shownDays,
  shownMonth,
  valueOf,
  type Picker,
  type PickerElement,
} from './modal-date-picker.fixtures.ts';

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

const VALUE = { value: '2025-08-17' };
const INPUT = { ...VALUE, mode: 'input' };

const press = async (picker: Picker, day: number) =>
  await clickCentre(dayOf(picker, day));
const pressConfirm = async (picker: Picker) =>
  await clickCentre(nativeButton(picker, '.confirm'));
const pressCancel = async (picker: Picker) =>
  await clickCentre(nativeButton(picker, '.cancel'));
const pressSwitch = async (picker: Picker) =>
  await clickCentre(nativeButton(picker, '.switch'));

/** A real click at the window's corner, on the scrim. */
async function pressScrim(): Promise<void> {
  await commands.pointerPress(5, 5);
  await commands.pointerRelease();
  await nextFrame();
}

/** Types `text` in place of what the text field has. */
async function type(picker: Picker, text: string): Promise<void> {
  await userEvent.fill(nativeInput(picker), text);
}

const headline = (picker: Picker) => part(picker, '.date').textContent;
const isWrong = (picker: Picker) => !part(picker, '.error').hidden;

/** Moves `element` as `moveBefore()` does, into a new element of the page. */
function moveBefore(element: Element): void {
  const place = document.createElement('div');
  document.body.append(place);
  // Chromium draws the opening again in a parent that it hasn't styled yet.
  place.getBoundingClientRect();
  (
    place as unknown as { moveBefore: (node: Node, child: null) => void }
  ).moveBefore(element, null);
}

/**
 * Whether the browser keeps a dialog of the picker's structure shown through a
 * `moveBefore()`: a modal dialog in a popover in a shadow root. Firefox keeps a
 * popover of the page, and not this one.
 */
function keepsDialogShown(): boolean {
  const host = document.createElement('div');
  const layer = document.createElement('div');
  const dialog = document.createElement('dialog');
  layer.popover = 'manual';
  layer.append(dialog);
  host.attachShadow({ mode: 'open' }).append(layer);
  document.body.append(host);
  layer.showPopover();
  dialog.showModal();
  moveBefore(host);
  const isKept = layer.matches(':popover-open') && dialog.matches(':modal');
  dialog.close();
  host.remove();

  return isKept;
}

describe('mx-modal-date-picker dates', () => {
  it.each([
    ['en-US', VALUE.value],
    ['fa', VALUE.value],
    ['en-US', '2025-08-17[u-ca=hebrew]'],
  ])(
    'should give a pressed day in the ISO calendar, in %s after %s (DP-1)',
    async (lang, value) => {
      const picker = await createPicker({ attributes: { lang } });
      picker.host.value = Temporal.PlainDate.from(value);
      const before = picker.host.value;
      await open(picker);
      const selected = shownDays(picker).findIndex(
        (day) => day.getAttribute('aria-selected') === 'true',
      );
      await press(picker, selected + 2);
      await pressConfirm(picker);

      expect([
        String(before),
        String(picker.host.value),
        picker.host.value instanceof Temporal.PlainDate,
      ]).toEqual(['2025-08-17', '2025-08-18', true]);
    },
  );

  it('should give and take the dates that the declarations state (DP-2, DP-40)', async () => {
    const { host } = await createPicker();
    const now = new Date(0);
    const writes = () => {
      // @ts-expect-error: TS2322, a `Date` is a moment and not a day
      host.value = now;
      // @ts-expect-error: TS2322, a `Date` is a moment and not a day
      host.min = now;
      // @ts-expect-error: TS2322, a `Date` is a moment and not a day
      host.max = now;
      host.value = '2025-08-17';
      host.min = '2025-08-17';
      host.max = '2025-08-17';
    };

    expectTypeOf(writes).toBeFunction();
    expectTypeOf<
      PickerElement['value' | 'min' | 'max']
    >().toEqualTypeOf<Temporal.PlainDate | null>();
  });

  it.each(['value', 'min', 'max'] as const)(
    'should read %s from ISO text, and a text that is no date as null (DP-3, DP-40)',
    async (name) => {
      const { host } = await createPicker();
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

  it('should not follow the attribute after the user has chosen a date', async () => {
    const picker = await openPicker({ attributes: VALUE });
    await press(picker, 5);
    await pressConfirm(picker);
    picker.host.setAttribute('value', '2025-08-28');

    expect(valueOf(picker)).toBe('2025-08-05');
  });

  it('should draw the day on which it opens as today (DP-25)', async () => {
    const picker = await openPicker({ today: '2025-08-20' });
    const today = () =>
      shownDays(picker)
        .filter((day) => day.ariaCurrent === 'date')
        .map((day) => day.textContent);
    const first = today();
    picker.host.close();
    setToday('2025-08-21');
    await open(picker);

    expect([first, today(), deepActiveElement()]).toEqual([
      ['20'],
      ['21'],
      dayOf(picker, 21),
    ]);
  });
});

describe('mx-modal-date-picker days that can’t be chosen (DP-7)', () => {
  it.each<readonly [string, (host: PickerElement) => void]>([
    [
      'min',
      (host) => {
        host.min = '2025-08-17';
      },
    ],
    [
      'isDateDisabled',
      (host) => {
        host.isDateDisabled = ({ day }) => day === 16;
      },
    ],
  ])(
    'should let a day before the selected one take a press, by %s, and select nothing',
    async (_name, bound) => {
      const picker = await createPicker({ attributes: VALUE });
      bound(picker.host);
      await open(picker);
      const day = dayOf(picker, 16);
      await press(picker, 16);

      expect([
        day.ariaDisabled,
        dayOf(picker, 17).ariaDisabled,
        selectedDays(picker),
      ]).toEqual(['true', null, ['Sunday, August 17, 2025']]);
    },
  );

  it('should focus a disabled day by a key, and select nothing by Enter or Space', async () => {
    const picker = await createPicker({ attributes: VALUE });
    picker.host.isDateDisabled = ({ day }) => day === 18;
    await open(picker);
    await userEvent.keyboard('{ArrowRight}');
    const focused = deepActiveElement();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');

    expect([
      focused,
      dayOf(picker, 18).ariaDisabled,
      selectedDays(picker),
      picker.host.open,
    ]).toEqual([dayOf(picker, 18), 'true', ['Sunday, August 17, 2025'], true]);
  });

  it('should draw the days of an open calendar again at a new rule', async () => {
    const picker = await openPicker({ attributes: VALUE });
    picker.host.isDateDisabled = ({ day }) => day === 18;
    const byRule = dayOf(picker, 18).ariaDisabled;
    picker.host.isDateDisabled = null;

    expect([
      byRule,
      dayOf(picker, 18).ariaDisabled,
      deepActiveElement(),
    ]).toEqual(['true', null, dayOf(picker, 17)]);
  });

  it('should end the calendar at the months of min and max', async () => {
    const picker = await openPicker({
      attributes: { ...VALUE, min: '2025-08-10', max: '2025-08-20' },
    });

    expect([
      nativeButton(picker, '.previous').disabled,
      nativeButton(picker, '.next').disabled,
    ]).toEqual([true, true]);
  });
});

describe('mx-modal-date-picker selected day that the page disables (DP-58)', () => {
  const AUGUST_5 = 'Tuesday, August 5, 2025';

  const RULES: ReadonlyArray<
    readonly [
      string,
      disable: (host: PickerElement) => void,
      enable: (host: PickerElement) => void,
    ]
  > = [
    [
      'min',
      (host) => {
        host.min = '2025-08-10';
      },
      (host) => {
        host.min = null;
      },
    ],
    [
      'max',
      (host) => {
        host.max = '2025-08-04';
      },
      (host) => {
        host.max = null;
      },
    ],
    [
      'isDateDisabled',
      (host) => {
        host.isDateDisabled = ({ day }) => day === 5;
      },
      (host) => {
        host.isDateDisabled = null;
      },
    ],
  ];

  it.each(RULES)(
    'should stay selected and not be confirmed after a write of %s, until the page enables it',
    async (_name, disable, enable) => {
      const picker = await openPicker({ attributes: VALUE });
      const confirm = nativeButton(picker, '.confirm');
      await press(picker, 5);
      disable(picker.host);
      const drawn = [
        selectedDays(picker),
        dayOf(picker, 5).ariaDisabled,
        headline(picker),
        confirm.disabled,
        deepActiveElement() === dayOf(picker, 5),
      ];
      await userEvent.keyboard('{Enter}');
      await nextFrame();
      const afterEnter = [
        picker.host.open,
        valueOf(picker),
        [...picker.events],
        selectedDays(picker),
      ];
      enable(picker.host);
      await pressConfirm(picker);
      await expect.poll(() => picker.events).toEqual(['change', 'close']);

      expect([drawn, afterEnter, valueOf(picker)]).toEqual([
        [[AUGUST_5], 'true', 'Tue, Aug 5', true, true],
        [true, '2025-08-17', [], [AUGUST_5]],
        '2025-08-05',
      ]);
    },
  );

  it.each(RULES)(
    'should give the focus of the confirm action to the month’s button at a write of %s',
    async (_name, disable) => {
      const picker = await openPicker({ attributes: VALUE });
      await press(picker, 5);
      nativeButton(picker, '.confirm').focus();
      disable(picker.host);

      expect(deepActiveElement()).toBe(part(picker, '.year-button'));
    },
  );

  it('should not confirm a value outside the bounds, until another day is selected', async () => {
    const picker = await openPicker({
      attributes: { ...VALUE, max: '2025-08-10' },
    });
    const confirm = nativeButton(picker, '.confirm');
    const before = [selectedDays(picker), confirm.disabled];
    await press(picker, 5);

    expect([before, confirm.disabled]).toEqual([
      [['Sunday, August 17, 2025'], true],
      false,
    ]);
  });
});

describe('mx-modal-date-picker language (DP-9)', () => {
  const DECEMBER = { value: '2025-12-17' };

  it('should take the language of an ancestor across a shadow root, and its own before it', async () => {
    const ancestor = document.createElement('div');
    ancestor.lang = 'de';
    document.body.append(ancestor);
    const picker = await createPicker({
      attributes: DECEMBER,
      parent: ancestor.attachShadow({ mode: 'open' }),
    });
    const { host } = picker;
    host.removeAttribute('lang');
    await open(picker);
    const inherited = monthName(picker);
    // Its own change shows at once, and an ancestor's at the next opening.
    ancestor.lang = 'fr';
    const afterAncestor = monthName(picker);
    host.lang = 'es';
    const own = monthName(picker);
    host.removeAttribute('lang');
    host.close();
    ancestor.lang = 'it';
    await open(picker);

    expect([inherited, afterAncestor, own, monthName(picker)]).toEqual([
      'Dezember 2025',
      'Dezember 2025',
      'diciembre de 2025',
      'dicembre 2025',
    ]);
  });

  it('should give a typed date the format of the element’s new language', async () => {
    const picker = await openPicker({ attributes: INPUT });
    const before = nativeInput(picker).value;
    picker.host.lang = 'de';

    expect([before, nativeInput(picker).value]).toEqual([
      '08/17/2025',
      '17.08.2025',
    ]);
  });
});

describe('mx-modal-date-picker calendars', () => {
  it.each([
    ['fa', '۱۴۰۴ مرداد', 31],
    ['fa-u-ca-gregory', 'اوت ۲۰۲۵', 31],
    ['en-US-u-ca-hebrew', 'Av 5785', 30],
  ])('should draw the month of %s (DP-10)', async (lang, name, days) => {
    const picker = await openPicker({ attributes: { ...VALUE, lang } });

    expect([
      monthName(picker).split(/\s+/u).toSorted(),
      shownDays(picker).length,
    ]).toEqual([name.split(' ').toSorted(), days]);
  });

  it.each(['islamic', 'islamic-rgsa'])(
    'should count the days alike in each part with the calendar %s (DP-56)',
    async (calendar) => {
      const picker = await openPicker({
        attributes: { ...VALUE, lang: `ar-SA-u-ca-${calendar}-nu-latn` },
      });
      const marked =
        shownDays(picker).findIndex(
          (day) => day.getAttribute('aria-selected') === 'true',
        ) + 1;

      expect(/\d+/u.exec(headline(picker))?.[0]).toBe(String(marked));

      if (calendar === 'islamic') {
        expect(marked).toBe(23);
      }

      await press(picker, marked + 1);
      await pressConfirm(picker);

      expect(valueOf(picker)).toBe('2025-08-18');
    },
  );

  it('should draw the 13 months of a Hebrew leap year (DP-10)', async () => {
    const picker = await openPicker({
      attributes: {
        lang: 'en-US-u-ca-hebrew',
        value: '2023-09-16',
        min: '2023-09-16',
        max: '2024-10-02',
      },
    });
    const months = [monthName(picker)];
    const next = nativeButton(picker, '.next');

    while (!next.disabled && months.length < 20) {
      next.click();
      months.push(monthName(picker));
    }

    expect([months.length, new Set(months).size, months.at(-1)]).toEqual([
      13,
      13,
      'Elul 5784',
    ]);
  });

  it.each([
    ['en-US', 'Sunday', 6],
    ['de', 'Montag', 5],
    ['fa', 'شنبه', 7],
    ['en-US-u-fw-mon', 'Monday', 5],
    ['de-u-fw-sun', 'Sonntag', 6],
  ])('should start the week of %s on %s (DP-11)', async (lang, name, place) => {
    // 1 August 2025 is a Friday.
    const picker = await openPicker({
      attributes: {
        ...VALUE,
        lang: lang === 'fa' ? 'fa-u-ca-gregory' : lang,
      },
    });
    const month = shownMonth(picker);

    expect([
      month.querySelector('.weekday')!.ariaLabel,
      [...month.querySelectorAll('.day')].indexOf(dayOf(picker, 1)) + 1,
    ]).toEqual([name, place]);
  });
});

describe('mx-modal-date-picker typed dates (DP-12)', () => {
  it.each([
    ['en-US', '08/17/2025'],
    ['en-US', '8/17/2025'],
    ['en-US', '8.17.2025'],
    ['en-US', '8 17 2025'],
    ['en-US', '08172025'],
    ['en-US', '2025-08-17'],
    ['en-GB', '17/08/2025'],
    ['en-GB', '17-8-2025'],
    ['en-GB', '17082025'],
    ['en-GB', '2025-08-17'],
    ['fa', '۱۴۰۴/۰۵/۲۶'],
    ['fa', '۱۴۰۴/۵/۲۶'],
    ['fa', '1404/05/26'],
    ['fa', '1404-5-26'],
    ['fa', '۱۴۰۴۰۵۲۶'],
    ['fa', '2025-08-17'],
    ['en-US-u-ca-hebrew', '2025-08-17'],
  ])('should read %s %s as 17 August 2025', async (lang, text) => {
    const picker = await openPicker({ attributes: { lang, mode: 'input' } });
    await type(picker, text);
    await userEvent.keyboard('{Enter}');

    expect([valueOf(picker), picker.host.open]).toEqual(['2025-08-17', false]);
  });

  it.each(['', 'soon', '08/17', '08/17/25', '02/30/2025', '17/08/2025'])(
    'should read no date from "%s" in en-US',
    async (text) => {
      const picker = await openPicker({ attributes: { mode: 'input' } });
      await type(picker, text);
      await userEvent.keyboard('{Enter}');

      expect([valueOf(picker), picker.host.open, isWrong(picker)]).toEqual([
        null,
        true,
        true,
      ]);
    },
  );
});

describe('mx-modal-date-picker typed dates outside 1900 to 2100 (DP-59)', () => {
  it.each([
    ['01/15/1850', '1850-01-15', 'January 1850', 'Tuesday, January 15, 1850'],
    ['06/20/2150', '2150-06-20', 'June 2150', 'Saturday, June 20, 2150'],
  ])(
    'should show %s in the calendar and in the years after the switch, and confirm it',
    async (text, date, month, day) => {
      const picker = await openPicker({ attributes: INPUT });
      await type(picker, text);
      await pressSwitch(picker);
      const drawn = [
        monthName(picker),
        shownMonth(picker).ariaLabel,
        selectedDays(picker),
        [...shownMonth(picker).querySelectorAll('.day[tabindex="0"]')].map(
          ({ ariaLabel }) => ariaLabel,
        ),
      ];
      await clickCentre(part(picker, '.year-button'));
      const year = deepActiveElement()?.textContent;
      await pressConfirm(picker);

      expect([drawn, year, valueOf(picker)]).toEqual([
        [month, month, [day], [day]],
        date.slice(0, 4),
        date,
      ]);
    },
  );
});

describe('mx-modal-date-picker selection', () => {
  it.each<readonly [string, (picker: Picker) => Promise<void>]>([
    ['Escape', async () => await userEvent.keyboard('{Escape}')],
    ['the cancel action', pressCancel],
    ['a press outside', pressScrim],
  ])(
    'should drop a pressed day on %s, and fire no change (DP-5)',
    async (_way, dismiss) => {
      const picker = await openPicker({ attributes: VALUE });
      await press(picker, 5);
      const selected = selectedDays(picker);
      await dismiss(picker);
      await expect.poll(() => picker.events).toEqual(['cancel', 'close']);

      expect([selected, valueOf(picker), picker.host.open]).toEqual([
        ['Tuesday, August 5, 2025'],
        '2025-08-17',
        false,
      ]);
    },
  );

  it('should enable the confirm action with the first pressed day', async () => {
    const picker = await openPicker();
    const confirm = nativeButton(picker, '.confirm');
    const before = [confirm.disabled, part(picker, '.empty').hidden];
    await press(picker, 5);

    expect([
      before,
      confirm.disabled,
      part(picker, '.empty').hidden,
      headline(picker),
    ]).toEqual([[true, false], false, true, 'Tue, Aug 5']);
  });

  it('should keep the selection at each switch, and open in the view of mode (DP-22)', async () => {
    const picker = await openPicker();
    await press(picker, 5);
    await pressSwitch(picker);
    const typed = nativeInput(picker).value;
    await type(picker, '09/12/2025');
    await pressSwitch(picker);
    const drawn = [monthName(picker), selectedDays(picker)];
    await pressSwitch(picker);
    picker.host.close();
    await open(picker);
    const calendar = !part(picker, '.months').hidden;
    picker.host.close();
    picker.host.setAttribute('mode', 'input');
    await open(picker);

    expect([typed, drawn, calendar, deepActiveElement()]).toEqual([
      '08/05/2025',
      ['September 2025', ['Friday, September 12, 2025']],
      true,
      nativeInput(picker),
    ]);
  });

  it('should name the switch by what it shows next', async () => {
    const picker = await openPicker();
    const { ariaLabel } = nativeButton(picker, '.switch');
    await pressSwitch(picker);
    const inInput = nativeButton(picker, '.switch').ariaLabel;
    picker.host.setAttribute('pickerlabel', 'Calendar');
    await nextFrame();

    expect([
      ariaLabel,
      inInput,
      nativeButton(picker, '.switch').ariaLabel,
    ]).toEqual(['Type the date', 'Show the calendar', 'Calendar']);
  });

  it('should keep the view, the month and the selection of an open dialog as the window turns (DP-37)', async () => {
    const picker = await openPicker({ attributes: VALUE });
    await press(picker, 5);
    nativeButton(picker, '.next').click();
    await scrolled(picker);
    const states: unknown[] = [];

    for (const [width, height] of [LOW, PHONE]) {
      // oxlint-disable-next-line no-await-in-loop -- one window after another
      await page.viewport(width, height);
      // oxlint-disable-next-line no-await-in-loop -- the same
      await nextFrame();
      states.push([
        part(picker, '.months').hidden,
        monthName(picker),
        headline(picker),
      ]);
    }

    expect([states, picker.events]).toEqual([
      Array.from({ length: 2 }, () => [false, 'September 2025', 'Tue, Aug 5']),
      [],
    ]);
  });
});

describe('mx-modal-date-picker window that turns during a scroll (DP-37)', () => {
  /**
   * Turns the window right after a press on _next_, by way of each of `sizes`.
   * Returns the months that were in view in the frames of the new size, with
   * `null` for a frame that had none, and whether the scroll was running at the
   * turn.
   */
  async function turnDuringScroll(
    picker: Picker,
    ...sizes: ReadonlyArray<readonly [width: number, height: number]>
  ): Promise<Readonly<{ wasScrolling: boolean; seen: Array<string | null> }>> {
    const scroller = part(picker, '.months');
    const seen = new Set<string | null>();
    let hasEnded = false;
    let wasScrolling = false;
    let hasTurned = false;
    const read = () => {
      const { left, right } = scroller.getBoundingClientRect();
      const inView = [...scroller.querySelectorAll('.month')].filter(
        (month) => {
          const box = month.getBoundingClientRect();

          return box.right > left + 1 && box.left < right - 1;
        },
      );

      for (const month of inView.length > 0 ? inView : [null]) {
        seen.add(month?.ariaLabel ?? null);
      }
    };
    // The callbacks of one frame run in the order of their observers, so this
    // one reads what the picker's leaves for the paint.
    const observer = new ResizeObserver(() => {
      if (!hasTurned) {
        hasTurned = true;
        wasScrolling = !hasEnded;
      }

      read();
    });
    observer.observe(scroller);
    // The first callback tells the present size.
    await expect.poll(() => hasTurned).toBe(true);
    hasTurned = false;
    seen.clear();
    scroller.addEventListener(
      'scrollend',
      () => {
        hasEnded = true;
      },
      { once: true },
    );
    nativeButton(picker, '.next').click();

    for (const size of sizes) {
      // oxlint-disable-next-line no-await-in-loop -- one size after another
      await page.viewport(...size);
    }

    await expect.poll(() => hasTurned).toBe(true);

    // Longer than what is left of the scroll.
    for (let frame = 0; frame < 60; frame += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one frame after another
      await nextFrame();
      read();
    }

    observer.disconnect();

    return { wasScrolling, seen: [...seen] };
  }

  it.each([
    ['on its side', PHONE, LOW],
    ['upright', LOW, PHONE],
  ] as const)(
    'should show the month that the button named, and no other, when it turns %s',
    async (_turn, before, after) => {
      let picker = await openPicker({ attributes: VALUE, window: before });
      let turn = await turnDuringScroll(picker, after);

      // On a slow machine, the scroll can end before the window turns.
      for (let attempt = 0; attempt < 4 && !turn.wasScrolling; attempt += 1) {
        picker.host.remove();
        // oxlint-disable-next-line no-await-in-loop -- one dialog after another
        picker = await openPicker({ attributes: VALUE, window: before });
        // oxlint-disable-next-line no-await-in-loop -- the same
        turn = await turnDuringScroll(picker, after);
      }

      expect([turn, monthName(picker), picker.events]).toEqual([
        { wasScrolling: true, seen: ['September 2025'] },
        'September 2025',
        [],
      ]);
    },
  );

  // Firefox snaps to another month when the width changes after the height
  // has ended the scroll.
  it.each([
    ['on its side', PHONE, LOW],
    ['upright', LOW, PHONE],
  ] as const)(
    'should show that month alone when the window turns %s in two steps',
    async (_turn, before, after) => {
      const picker = await openPicker({ attributes: VALUE, window: before });
      const { seen } = await turnDuringScroll(picker, [871, 780], after);

      expect([seen, monthName(picker)]).toEqual([
        ['September 2025'],
        'September 2025',
      ]);
    },
  );
});

const frames = async (count: number) => {
  for (let frame = 0; frame < count; frame += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one frame after another
    await nextFrame();
  }
};

/** How far the calendar is from the place of its shown month, in pixels. */
const offsetOfMonth = (picker: Picker) =>
  shownMonth(picker).getBoundingClientRect().left -
  part(picker, '.months').getBoundingClientRect().left;

// Playwright sends a finger's events through the protocol of Chromium alone.
describe.runIf(server.browser === 'chromium')(
  'mx-modal-date-picker window that changes during a swipe (DP-37)',
  () => {
    afterEach(async () => {
      await commands.touch('touchCancel').catch(() => {});
    });

    /** Moves a finger from one share of the calendar's width to another. */
    async function swipe(
      picker: Picker,
      from: number,
      to: number,
    ): Promise<void> {
      const box = part(picker, '.months').getBoundingClientRect();

      for (let step = 1; step <= 8; step += 1) {
        const share = from + ((to - from) * step) / 8;
        // oxlint-disable-next-line no-await-in-loop -- one move after another
        await commands.touch('touchMove', [
          box.right - 15 - share * box.width,
          box.top + 150,
        ]);
        // oxlint-disable-next-line no-await-in-loop -- the same
        await nextFrame();
      }
    }

    /** A picker whose months a finger has moved by less than half a month. */
    async function swipeStarted(): Promise<Picker> {
      const picker = await openPicker({ attributes: VALUE, window: LOW });
      const box = part(picker, '.months').getBoundingClientRect();
      await commands.touch('touchStart', [box.right - 15, box.top + 150]);
      await swipe(picker, 0, 0.4);

      expect(offsetOfMonth(picker)).toBeLessThan(-0.3 * box.width);
      expect(monthName(picker)).toBe('August 2025');

      return picker;
    }

    it('should go on with the swipe when the window gets lower', async () => {
      const picker = await swipeStarted();
      const { clientHeight } = part(picker, '.months');
      await page.viewport(871, 331);
      await expect
        .poll(() => part(picker, '.months').clientHeight)
        .toBeLessThan(clientHeight);
      await swipe(picker, 0.4, 0.7);
      // A finger that rests before it leaves throws nothing.
      await frames(6);
      await commands.touch('touchEnd');
      await scrolled(picker);

      expect(monthName(picker)).toBe('September 2025');
    });

    it('should place the month that the header names when the window turns upright', async () => {
      const picker = await swipeStarted();
      const offsets: number[] = [];
      // It runs after the picker's own observer, before the same paint.
      const observer = new ResizeObserver(() => {
        offsets.push(offsetOfMonth(picker));
      });
      observer.observe(part(picker, '.months'));
      await expect.poll(() => offsets.length).toBe(1);
      await page.viewport(...PHONE);
      await expect.poll(() => offsets.length).toBeGreaterThan(1);
      await frames(2);
      observer.disconnect();

      expect([
        offsets.slice(1).every((offset) => Math.abs(offset) < 1),
        monthName(picker),
      ]).toEqual([true, 'August 2025']);
    });
  },
);

describe('mx-modal-date-picker calendar that is not drawn (DP-61)', () => {
  it('should raise no error when a closed picker joins the page, and joins it again', async () => {
    const errors: string[] = [];
    // Vitest passes a row in spite of an error of an observer.
    const listen = ({ message }: ErrorEvent) => {
      errors.push(message);
    };
    window.addEventListener('error', listen);
    onTestFinished(() => {
      window.removeEventListener('error', listen);
    });

    const { host } = await createPicker();
    await frames(4);
    host.remove();
    await nextFrame();
    document.body.append(host);
    await frames(4);

    expect(errors).toEqual([]);
  });

  it.each([
    ['the years', '.year-button', '.year-button'],
    ['the input view', '.switch', '.switch'],
  ])(
    'should have the month in its place after a turn in %s',
    async (_view, leave, back) => {
      const picker = await openPicker({ attributes: VALUE, window: LOW });
      const press = (selector: string) => {
        (selector === '.switch'
          ? nativeButton(picker, selector)
          : part(picker, selector)
        ).click();
      };
      press(leave);
      await nextFrame();
      await page.viewport(...PHONE);
      await frames(2);
      press(back);
      await nextFrame();

      expect([offsetOfMonth(picker), monthName(picker)]).toEqual([
        expect.closeTo(0, 0),
        'August 2025',
      ]);
    },
  );

  it('should have the month in its place at an opening after a turn', async () => {
    const picker = await openPicker({ attributes: VALUE, window: LOW });
    picker.host.close();
    await finish(picker);
    await expect.poll(() => hasBox(picker)).toBe(false);
    await page.viewport(...PHONE);
    await frames(2);
    await open(picker);

    expect([offsetOfMonth(picker), monthName(picker)]).toEqual([
      expect.closeTo(0, 0),
      'August 2025',
    ]);
  });
});

describe('mx-modal-date-picker events (DP-20)', () => {
  /** What `open` reads as `close` fires. */
  function readOpen({ host }: Picker): boolean[] {
    const states: boolean[] = [];
    host.addEventListener('close', () => {
      states.push(host.open);
    });

    return states;
  }

  it('should fire change with the new value, then close, on the confirm action', async () => {
    const picker = await openPicker({ attributes: VALUE });
    const states = readOpen(picker);
    const values: unknown[] = [];
    picker.host.addEventListener('change', ({ bubbles }) => {
      values.push(valueOf(picker), bubbles);
    });
    await press(picker, 5);
    await pressConfirm(picker);
    await expect.poll(() => picker.events).toEqual(['change', 'close']);

    expect([values, states, document.activeElement]).toEqual([
      ['2025-08-05', true],
      [false],
      picker.opener,
    ]);
  });

  it('should fire close alone when the confirm action gives the same day', async () => {
    const picker = await openPicker({ attributes: VALUE });
    await pressConfirm(picker);
    await expect.poll(() => picker.events).toEqual(['close']);
  });

  const REQUESTS: ReadonlyArray<
    readonly [string, (picker: Picker) => Promise<void> | void]
  > = [
    ['Escape', async () => await userEvent.keyboard('{Escape}')],
    ['the cancel action', pressCancel],
    ['a press on the scrim', pressScrim],
    ['requestClose()', ({ host }) => host.requestClose()],
  ];

  it.each(REQUESTS)(
    'should fire cancel, then close, on %s, and return focus',
    async (_way, request) => {
      const picker = await openPicker();
      const states = readOpen(picker);
      await request(picker);
      await expect.poll(() => picker.events).toEqual(['cancel', 'close']);

      expect([states, document.activeElement]).toEqual([
        [false],
        picker.opener,
      ]);
    },
  );

  it.each(REQUESTS)(
    'should stay open with its selection on %s when the page prevents cancel',
    async (_way, request) => {
      const picker = await openPicker();
      picker.host.addEventListener('cancel', (event) => event.preventDefault());
      await press(picker, 5);
      await request(picker);
      await nextFrame();

      expect([picker.host.open, picker.events, headline(picker)]).toEqual([
        true,
        ['cancel'],
        'Tue, Aug 5',
      ]);
    },
  );

  it('should fire close alone on close()', async () => {
    const picker = await openPicker();
    picker.host.close();
    await expect.poll(() => picker.events).toEqual(['close']);
  });

  it('should fire no input or change while the user types', async () => {
    const picker = await openPicker({ attributes: INPUT });
    const events: string[] = [];

    for (const name of ['input', 'change']) {
      picker.host.addEventListener(name, () => {
        events.push(name);
      });
    }

    await type(picker, '08/05/2025');

    expect(events).toEqual([]);
  });
});

describe('mx-modal-date-picker input view', () => {
  it('should stay open with the error and focus on a wrong date, and close on a right one (DP-21)', async () => {
    const picker = await openPicker({
      attributes: { mode: 'input', max: '2025-08-31' },
    });
    await type(picker, '09/01/2025');
    await pressConfirm(picker);
    const error = part(picker, '.error');
    const wrong = [
      picker.host.open,
      deepActiveElement() === nativeInput(picker),
      isWrong(picker),
      error.role,
      error.querySelector('slot')!.assignedNodes()[0]!.textContent,
      part(picker, 'mx-text-field').hasAttribute('error'),
    ];
    await type(picker, '08/05/2025');
    const corrected = isWrong(picker);
    await pressConfirm(picker);
    await expect.poll(() => picker.events).toEqual(['change', 'close']);

    expect([wrong, corrected, valueOf(picker)]).toEqual([
      [true, true, true, 'alert', 'Enter a date that you can choose', true],
      false,
      '2025-08-05',
    ]);
  });

  it('should confirm nothing on an Enter that ends a word of an input method (DP-41)', async () => {
    const picker = await openPicker({ attributes: { mode: 'input' } });
    await type(picker, '08/05/2025');

    for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
      // The browser gives no `keypress` after either.
      nativeInput(picker).dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true,
          composed: true,
          cancelable: true,
          ...init,
        }),
      );
    }

    expect([picker.host.open, valueOf(picker)]).toEqual([true, null]);
  });

  it('should name the Enter key of an on-screen keyboard done in its text field (DP-47)', async () => {
    const picker = await openPicker({ attributes: { mode: 'input' } });

    expect(nativeInput(picker).getAttribute('enterkeyhint')).toBe('done');
  });

  describe.each([
    ['in the text field', 'input'],
    ['on the selected day', 'calendar'],
  ])('%s', (_place, mode) => {
    it.each(['inside', 'outside'])(
      'should confirm by Enter %s a form, and submit nothing (DP-46)',
      async (place) => {
        const form = document.createElement('form');
        const input = document.createElement('input');
        const submit = document.createElement('button');
        form.append(input, submit);
        document.body.append(form);
        let submits = 0;
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          submits += 1;
        });
        const picker = await createPicker({
          attributes: { mode },
          parent: place === 'inside' ? form : document.body,
        });
        input.focus();
        await open(picker);

        if (mode === 'input') {
          await type(picker, '08/05/2025');
        } else {
          await press(picker, 5);
        }

        await userEvent.keyboard('{Enter}');
        await expect.poll(() => picker.events).toEqual(['change', 'close']);
        await nextFrame();

        expect([valueOf(picker), document.activeElement, submits]).toEqual([
          '2025-08-05',
          input,
          0,
        ]);
      },
    );
  });
});

describe('mx-modal-date-picker writes of the page', () => {
  it('should leave a selection in progress and the focus alone at the same date (DP-38)', async () => {
    const picker = await openPicker({ attributes: VALUE });
    await press(picker, 5);
    picker.host.value = '2025-08-17';
    picker.host.value = Temporal.PlainDate.from('2025-08-17');

    expect([selectedDays(picker), deepActiveElement(), picker.events]).toEqual([
      ['Tuesday, August 5, 2025'],
      dayOf(picker, 5),
      [],
    ]);
  });

  it.each(['08/1', 'soon'])(
    'should leave the text "%s", its caret and the focus alone at the same date (DP-38)',
    async (text) => {
      const picker = await openPicker({ attributes: INPUT });
      const input = nativeInput(picker);
      await type(picker, text);
      input.setSelectionRange(2, 2);
      picker.host.value = '2025-08-17';
      await nextFrame();

      expect([
        input.value,
        input.selectionStart,
        deepActiveElement(),
        picker.events,
      ]).toEqual([text, 2, input, []]);
    },
  );

  it('should replace the user’s date, also by one that the page wrote before (DP-39)', async () => {
    const picker = await createPicker();
    picker.host.value = '2025-08-17';
    await open(picker);
    await press(picker, 5);
    await pressConfirm(picker);
    const chosen = valueOf(picker);
    picker.host.value = '2025-08-17';
    await open(picker);

    expect([chosen, valueOf(picker), selectedDays(picker)]).toEqual([
      '2025-08-05',
      '2025-08-17',
      ['Sunday, August 17, 2025'],
    ]);
  });

  it('should show another date in an open dialog, in place of the user’s (DP-39)', async () => {
    const picker = await openPicker({ attributes: VALUE });
    await press(picker, 5);
    picker.host.value = '2025-09-12';
    const drawn = [monthName(picker), selectedDays(picker), headline(picker)];
    const focused = deepActiveElement() === dayOf(picker, 12);
    await pressSwitch(picker);
    await type(picker, 'soon');
    picker.host.value = '2025-10-01';

    expect([drawn, focused, nativeInput(picker).value]).toEqual([
      ['September 2025', ['Friday, September 12, 2025'], 'Fri, Sep 12'],
      true,
      '10/01/2025',
    ]);
  });
});

describe('mx-modal-date-picker outside the page (DP-49)', () => {
  it.each<readonly [string, (host: PickerElement, parent: Element) => Element]>(
    [
      ['it', (host) => host],
      ['an element around it', (_host, parent) => parent],
    ],
  )(
    'should close and drop the selection when the page removes %s, and open with the value',
    async (_name, choose) => {
      const parent = document.createElement('div');
      document.body.append(parent);
      const picker = await createPicker({ attributes: VALUE, parent });
      await open(picker);
      await press(picker, 5);
      const removed = choose(picker.host, parent);
      removed.remove();
      const state = [picker.host.open];
      await expect.poll(() => picker.events.length).toBeGreaterThan(0);
      document.body.append(removed);
      await nextFrame();
      state.push(picker.host.open, hasBox(picker));
      const events = [...picker.events];
      await open(picker);

      expect([
        state,
        events,
        valueOf(picker),
        selectedDays(picker),
        deepActiveElement(),
      ]).toEqual([
        [false, false, false],
        ['close'],
        '2025-08-17',
        ['Sunday, August 17, 2025'],
        dayOf(picker, 17),
      ]);
    },
  );

  it.skipIf(!('moveBefore' in Element.prototype))(
    'should stay as it is through a moveBefore() that keeps it shown, and close otherwise',
    async () => {
      const kept = keepsDialogShown();
      const picker = await openPicker({ attributes: VALUE });
      await press(picker, 5);
      moveBefore(picker.host);
      await nextFrame();
      await nextFrame();

      expect([picker.host.open, hasBox(picker), picker.events]).toEqual([
        kept,
        kept,
        kept ? [] : ['close'],
      ]);
      expect(kept && selectedDays(picker)).toEqual(
        kept && ['Tuesday, August 5, 2025'],
      );
    },
  );
});

describe('mx-modal-date-picker opening', () => {
  it('should throw in the beforetoggle of another popover, and open in its toggle (DP-50)', async () => {
    const picker = await createPicker({ attributes: VALUE });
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

    expect([during, selectedDays(picker)]).toEqual([
      ['InvalidStateError', false, null, true],
      ['Sunday, August 17, 2025'],
    ]);
  });

  it('should keep drawing what it showed when an opening throws during its closing (DP-50)', async () => {
    const picker = await openPicker({ attributes: VALUE });
    await press(picker, 5);
    const popover = document.createElement('div');
    popover.popover = 'manual';
    document.body.append(popover);
    popover.showPopover();
    picker.host.close();
    popover.addEventListener('beforetoggle', () => {
      expect(() => picker.host.showModal()).toThrow(DOMException);
    });
    popover.hidePopover();

    expect([picker.host.open, selectedDays(picker)]).toEqual([
      false,
      ['Tuesday, August 5, 2025'],
    ]);
  });

  it('should do nothing on an open dialog', async () => {
    const picker = await openPicker({ attributes: VALUE });
    await press(picker, 5);
    picker.host.showModal();

    expect([selectedDays(picker), picker.events]).toEqual([
      ['Tuesday, August 5, 2025'],
      [],
    ]);
  });

  it.each([
    ['today', {}, 20],
    ['the last day of max', { max: '2025-08-12' }, 12],
    ['the first day of min', { min: '2025-08-25' }, 25],
    ['its value', VALUE, 17],
  ])('should focus %s', async (_name, attributes, day) => {
    const picker = await openPicker({ attributes });

    expect(deepActiveElement()).toBe(dayOf(picker, day));
  });
});

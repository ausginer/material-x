/**
 * `repo:RD-219`: `mx-modal-time-picker`'s time, language, mode, dialog and
 * keys, T1, T6 to T8, T10, T11, T22, T23, T25 and T28 of
 * `.plan/time-pickers-1/time-pickers-plan.md`.
 */
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { centreOf, clickCentre, nextFrame } from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import { keepsDialogShown, moveBefore } from '../moved-dialog.fixtures.ts';
import { whenRested } from '../scroll-field/scroll-field.fixtures.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';
import {
  createModalPicker,
  finish,
  hasBox,
  nativeButton,
  open,
  openModalPicker,
  readDrawn,
  type Picker,
  type PickerOptions,
} from './modal-time-picker.fixtures.ts';
import {
  getHour,
  getMinute,
  getRadios,
  getText,
  part,
  readFocus,
  readShown,
  readTime,
} from './time-picker.fixtures.ts';

const INPUT: PickerOptions = { attributes: { mode: 'input' } };
const GERMAN: PickerOptions = { attributes: { lang: 'de' } };
const GERMAN_INPUT: PickerOptions = {
  attributes: { lang: 'de', mode: 'input' },
};
const SCROLL: PickerOptions = { attributes: { mode: 'scroll' } };
const GERMAN_SCROLL: PickerOptions = {
  attributes: { lang: 'de', mode: 'scroll' },
};
const MODES = ['dial', 'scroll', 'input'] as const;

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

/** Whether the hour is drawn as a text field. */
const isHourTyped = ({ host }: Picker) => !getText(getHour(host)).hidden;

/** Makes 08:30 the time in progress of an open picker of 07:30. */
async function chooseNextHour(picker: Picker): Promise<void> {
  if (readDrawn(picker) === 'dial') {
    part(picker.host, '.range').focus();
    await userEvent.keyboard('{ArrowDown}');
    return;
  }

  const hour = getHour(picker.host);
  hour.focus();
  await userEvent.keyboard(isHourTyped(picker) ? '08' : '{ArrowDown}');
  await whenRested(hour);
}

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

describe('The value (T1)', () => {
  it.each([
    { text: '07:30:59', time: '07:30' },
    { text: '', time: '00:00' },
    { text: '7:30', time: '00:00' },
    { text: '24:00', time: '00:00' },
  ])('should equal $time with the attribute $text', async ({ text, time }) => {
    const { host } = await createModalPicker({ attributes: { value: text } });

    expect(host.value).toBeInstanceOf(Temporal.PlainTime);
    expect(host.value.equals(Temporal.PlainTime.from(time))).toBe(true);
  });

  it('should be midnight without the attribute, and after null is written', async () => {
    const { host } = await createModalPicker();
    host.removeAttribute('value');
    const without = readTime(host);
    host.value = '07:30';
    host.value = null;

    expect([without, readTime(host)]).toEqual(['00:00', '00:00']);
  });

  it.each([
    { kind: 'a time', value: () => new Temporal.PlainTime(9, 45, 59) },
    { kind: 'a text', value: () => '09:45' },
  ])(
    'should be shown by the next opening after $kind is written',
    async ({ value }) => {
      const picker = await createModalPicker();
      picker.host.value = value();
      await open(picker);

      expect([readTime(picker.host), readShown(picker.host)]).toEqual([
        '09:45',
        '09:45 AM',
      ]);
    },
  );

  it('should be taken before the picker connects', async () => {
    const host = document.createElement('mx-modal-time-picker');
    host.lang = 'de';
    host.value = '09:45';
    document.body.append(host);
    onTestFinished(() => host.remove());
    host.showModal();
    await nextFrame();

    expect([readTime(host), readShown(host)]).toEqual(['09:45', '09:45']);
  });

  it('should follow the attribute until a script sets it', async () => {
    const { host } = await createModalPicker();
    host.setAttribute('value', '08:31');
    const followed = readTime(host);
    host.value = '09:00';
    host.setAttribute('value', '10:00');

    expect([followed, readTime(host), host.getAttribute('value')]).toEqual([
      '08:31',
      '09:00',
      '10:00',
    ]);
  });

  it('should not follow the attribute after the user confirmed a time', async () => {
    const picker = await openModalPicker();
    await chooseNextHour(picker);
    await pressConfirm(picker);
    picker.host.setAttribute('value', '10:00');

    expect(readTime(picker.host)).toBe('08:30');
  });

  it('should leave the time in progress and a half-typed number alone at a write of the same time', async () => {
    const picker = await openModalPicker(GERMAN_INPUT);
    await userEvent.keyboard('08{Backspace}');
    const before = [
      getText(getMinute(picker.host)).value,
      readFocus(picker.host),
    ];
    picker.host.value = new Temporal.PlainTime(7, 30);
    picker.host.setAttribute('value', '07:30:10');

    expect([before, readShown(picker.host), readFocus(picker.host)]).toEqual([
      ['', 'minute'],
      '08:',
      'minute',
    ]);
  });

  it.each([
    [
      'a write',
      ({ host }: Picker) => {
        host.value = '09:45';
      },
    ],
    [
      'the attribute',
      ({ host }: Picker) => {
        host.setAttribute('value', '09:45');
      },
    ],
  ])(
    'should replace the time in progress of an open dialog when %s gives another one',
    async (_, write) => {
      const picker = await openModalPicker(GERMAN);
      await chooseNextHour(picker);
      write(picker);
      const shown = readShown(picker.host);
      await pressConfirm(picker);
      await expect.poll(() => picker.events).toEqual(['close']);

      expect([shown, readTime(picker.host)]).toEqual(['09:45', '09:45']);
    },
  );
});

describe('The mode (T6)', () => {
  /** The name of the switch, its picture, and what the dialog draws. */
  const readMode = (picker: Picker) => {
    const switcher = part(picker.host, '.switch');

    return [
      switcher.ariaLabel,
      [...switcher.children].find((icon) => icon.checkVisibility())!
        .textContent,
      readDrawn(picker),
    ];
  };
  const DIAL = ['Type the time', 'keyboard', 'dial'];
  const SCROLLED = ['Type the time', 'keyboard', 'scroll'];
  const TYPED = ['Choose the time', 'schedule', 'input'];

  it.each([
    [undefined, [DIAL, TYPED, DIAL]],
    ['dial', [DIAL, TYPED, DIAL]],
    [
      'scroll',
      [SCROLLED, ['Choose the time', 'swipe_vertical', 'input'], SCROLLED],
    ],
    ['input', [TYPED, DIAL, TYPED]],
  ] as const)(
    'should be switched by the button and back, and keep the time and the attribute, from %s',
    async (mode, expected) => {
      const picker = await openModalPicker(
        mode === undefined ? {} : { attributes: { mode } },
      );
      await chooseNextHour(picker);
      const modes = [readMode(picker)];

      for (let press = 0; press < 2; press += 1) {
        // oxlint-disable-next-line no-await-in-loop -- one press after another
        await pressSwitch(picker);
        modes.push(readMode(picker));
      }

      expect(modes).toEqual(expected);
      expect([
        readShown(picker.host),
        picker.host.getAttribute('mode') ?? undefined,
        picker.events,
      ]).toEqual(['08:30 AM', mode, []]);
    },
  );

  it('should start again from the attribute when the page writes it in an open dialog', async () => {
    const picker = await openModalPicker();
    await pressSwitch(picker);
    picker.host.mode = 'scroll';

    expect(readMode(picker)).toEqual(SCROLLED);
  });

  it.each([
    ['input', TYPED, DIAL],
    ['dial', DIAL, TYPED],
  ] as const)(
    'should start again from the attribute %s at the next opening',
    async (mode, expected, other) => {
      const picker = await openModalPicker({ attributes: { mode } });
      await pressSwitch(picker);
      const switched = readMode(picker);
      await pressCancel(picker);
      await finish(picker);
      await open(picker);

      expect([switched, readMode(picker)]).toEqual([other, expected]);
    },
  );
});

describe('The clock and the names (T7)', () => {
  /** What `Intl` calls the parts of a time in `language`. */
  function namesOf(language: string): readonly string[] {
    const names = new Intl.DisplayNames(language, { type: 'dateTimeField' });
    const format = new Intl.DateTimeFormat(language, {
      hour: 'numeric',
      hourCycle: 'h12',
    });

    return [
      names.of('hour')!,
      names.of('minute')!,
      names.of('dayPeriod')!,
      ...[1, 13].map(
        (hour) =>
          format
            .formatToParts(new Date(2025, 0, 1, hour))
            .find(({ type }) => type === 'dayPeriod')!.value,
      ),
    ];
  }

  const readNames = ({ host }: Picker) => [
    ...[getHour(host), getMinute(host)].map(
      (field) =>
        field.shadowRoot!.querySelector('.range')!.ariaLabelledByElements![0]!
          .textContent,
    ),
    part(host, '.period').ariaLabel,
    ...getRadios(host).map((radio) => radio.labels![0]!.textContent.trim()),
  ];
  const hasPeriod = ({ host }: Picker) =>
    part(host, '.period').checkVisibility();

  /** An element of the page with `lang`, and where a picker in it goes. */
  const PLACES: Readonly<Record<string, (box: HTMLElement) => Node>> = {
    'an ancestor': (box) => box,
    'the host of a shadow root around it': (box) =>
      box.attachShadow({ mode: 'open' }),
  };

  it.each([
    { language: 'lt', hourcycle: 'h12', isPeriodDrawn: true },
    { language: 'ko', hourcycle: 'auto', isPeriodDrawn: true },
    { language: 'ko', hourcycle: 'h23', isPeriodDrawn: false },
    { language: 'de', hourcycle: 'auto', isPeriodDrawn: false },
  ])(
    'should be those of its own lang $language with hourcycle $hourcycle',
    async ({ language, hourcycle, isPeriodDrawn }) => {
      const picker = await openModalPicker({
        attributes: { lang: language, hourcycle },
      });

      expect([readNames(picker), hasPeriod(picker)]).toEqual([
        namesOf(language),
        isPeriodDrawn,
      ]);
    },
  );

  it.each(Object.keys(PLACES))(
    'should be those of the lang on %s, which each opening reads again',
    async (place) => {
      const box = document.createElement('div');
      box.lang = 'de';
      document.body.append(box);
      onTestFinished(() => box.remove());
      const picker = await createModalPicker({ parent: PLACES[place]!(box) });
      picker.host.removeAttribute('lang');
      await open(picker);
      const first = [readNames(picker), hasPeriod(picker)];
      box.lang = 'ko';
      const whileOpen = readNames(picker);
      picker.host.close();
      await finish(picker);
      await open(picker);

      expect([first, whileOpen, readNames(picker), hasPeriod(picker)]).toEqual([
        [namesOf('de'), false],
        namesOf('de'),
        namesOf('ko'),
        true,
      ]);
    },
  );

  it("should follow a change of the picker's own lang in an open dialog, with the time in progress", async () => {
    const picker = await openModalPicker({
      attributes: { lang: 'de', value: '19:30' },
    });
    await chooseNextHour(picker);
    picker.host.lang = 'ko';

    expect([readNames(picker), readShown(picker.host)]).toEqual([
      namesOf('ko'),
      `08:30 ${namesOf('ko')[4]!}`,
    ]);
  });
});

/** The controls of a tree, in its order, as `role name`. */
function readControls({
  role,
  name,
  children,
}: AccessibilityNode): readonly string[] {
  return [
    ...(['generic', 'none', 'LabelText'].includes(role)
      ? []
      : [`${role} ${name}`]),
    ...children.flatMap(readControls),
  ];
}

describe('The keyboard (T8)', () => {
  it.each(['scroll', 'input'])(
    'should go through the fields, the period, the switch and the actions with Tab in %s',
    async (mode) => {
      const { host } = await openModalPicker({ attributes: { mode } });
      const stops = [readFocus(host)];

      for (let stop = 0; stop < 5; stop += 1) {
        // oxlint-disable-next-line no-await-in-loop -- one key after another
        await userEvent.keyboard(TAB);
        stops.push(readFocus(host));
      }

      expect(stops).toEqual([
        'hour',
        'minute',
        'radio',
        'switch',
        'cancel',
        'confirm',
      ]);
    },
  );

  it('should open the hour for typing with Enter, and end it with Enter and no confirmation, in scroll', async () => {
    const picker = await openModalPicker(SCROLL);
    await userEvent.keyboard('{Enter}');
    const isOpened = isHourTyped(picker);
    await userEvent.keyboard('9{Enter}');
    await nextFrame();

    expect([
      isOpened,
      isHourTyped(picker),
      readShown(picker.host),
      picker.host.open,
      picker.events,
    ]).toEqual([true, false, '09:30 AM', true, []]);
  });

  it('should take a typing in scroll back with Escape, and close with the next one', async () => {
    const picker = await openModalPicker({ attributes: { mode: 'scroll' } });
    await userEvent.keyboard('{Enter}9');
    const typed = readShown(picker.host);
    await userEvent.keyboard('{Escape}');
    const taken = [
      readShown(picker.host),
      picker.host.open,
      [...picker.events],
    ];
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => picker.events).toEqual(['cancel', 'close']);

    expect([typed, taken]).toEqual(['9:30 AM', ['07:30 AM', true, []]]);
  });

  it.each(['hour', 'minute'])(
    'should confirm with Enter in the %s in input',
    async (field) => {
      const picker = await openModalPicker(INPUT);
      (field === 'hour' ? getHour : getMinute)(picker.host).focus();
      await userEvent.keyboard('9{Enter}');
      await expect.poll(() => picker.events).toEqual(['change', 'close']);

      expect([readTime(picker.host), picker.host.returnValue]).toEqual([
        field === 'hour' ? '09:30' : '07:09',
        'confirm',
      ]);
    },
  );

  it('should close with Escape in input, and keep the value', async () => {
    const picker = await openModalPicker(INPUT);
    await userEvent.keyboard('9{Escape}');
    await expect.poll(() => picker.events).toEqual(['cancel', 'close']);

    expect(readTime(picker.host)).toBe('07:30');
  });

  it.each(['period', 'switch'])(
    'should not confirm with Enter on the %s in input',
    async (control) => {
      const picker = await openModalPicker(INPUT);
      (control === 'period'
        ? getRadios(picker.host)[0]!
        : part(picker.host, '.switch')
      ).focus();
      await userEvent.keyboard('{Enter}');
      await nextFrame();

      expect([picker.host.open, picker.events]).toEqual([true, []]);
    },
  );

  it('should confirm nothing on an Enter that ends a word of an input method', async () => {
    const picker = await openModalPicker(INPUT);
    // The browser gives no `keypress` after it.
    getText(getHour(picker.host)).dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        isComposing: true,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );

    expect(picker.host.open).toBe(true);
  });

  it.runIf(server.browser === 'chromium').each([
    ['scroll', 'slider', 'Type the time'],
    ['input', 'textbox', 'Choose the time'],
  ])(
    'should have the roles and the names of the dialog and its controls in %s',
    async (mode, field, button) => {
      await openModalPicker({ attributes: { mode } });

      expect(
        readControls(
          await commands.readAccessibilityTree('mx-modal-time-picker'),
        ).filter((control) => !control.startsWith('StaticText')),
      ).toEqual([
        'dialog Alarm',
        `${field} hour`,
        `${field} minute`,
        'radiogroup AM/PM',
        'radio AM',
        'radio PM',
        `button ${button}`,
        'button Cancel',
        'button OK',
      ]);
    },
  );

  it('should name the dialog by the present aria-label of the host alone', async () => {
    const { host, dialog } = await createModalPicker();
    host.setAttribute('aria-label', 'Wake-up time');
    host.setAttribute('aria-labelledby', 'elsewhere');
    await nextFrame();

    expect([dialog.ariaLabel, dialog.hasAttribute('aria-labelledby')]).toEqual([
      'Wake-up time',
      false,
    ]);
  });
});

describe('OK, Cancel and dismissal (T10)', () => {
  it('should set the value, and fire change and then close, on OK', async () => {
    const picker = await openModalPicker();
    const { host } = picker;
    const states: unknown[] = [];

    for (const type of ['change', 'close']) {
      host.addEventListener(type, ({ bubbles }) => {
        states.push([type, readTime(host), host.open, bubbles]);
      });
    }

    await chooseNextHour(picker);
    await clickCentre(getRadios(host)[1]!);
    const before = [readTime(host), [...picker.events]];
    await pressConfirm(picker);
    await expect.poll(() => picker.events).toEqual(['change', 'close']);

    expect(before).toEqual(['07:30', []]);
    expect(states).toEqual([
      ['change', '20:30', true, true],
      ['close', '20:30', false, false],
    ]);
    expect([host.returnValue, document.activeElement]).toEqual([
      'confirm',
      picker.opener,
    ]);
  });

  it('should fire close alone when OK gives the same time', async () => {
    const picker = await openModalPicker();
    await pressConfirm(picker);
    await expect.poll(() => picker.events).toEqual(['close']);

    expect(picker.host.returnValue).toBe('confirm');
  });

  const REQUESTS: ReadonlyArray<
    readonly [string, (picker: Picker) => Promise<void> | void]
  > = [
    ['Escape', async () => await userEvent.keyboard('{Escape}')],
    ['Cancel', pressCancel],
    ['a press on the scrim', pressScrim],
    ['requestClose()', ({ host }) => host.requestClose()],
  ];

  it.each(REQUESTS)(
    'should fire cancel and close, and keep the value, on %s, and start from it again',
    async (_way, request) => {
      const picker = await openModalPicker();
      // A value from before, which each opening drops.
      picker.host.returnValue = 'before';
      picker.host.close();
      await finish(picker);
      await open(picker);
      picker.events.length = 0;
      await chooseNextHour(picker);
      await request(picker);
      await expect.poll(() => picker.events).toEqual(['cancel', 'close']);
      const closed = [
        readTime(picker.host),
        picker.host.returnValue,
        document.activeElement,
      ];
      await finish(picker);
      await open(picker);

      expect([closed, readShown(picker.host)]).toEqual([
        ['07:30', '', picker.opener],
        '07:30 AM',
      ]);
    },
  );

  it.each(REQUESTS)(
    'should stay open with its time on %s when the page prevents cancel',
    async (_way, request) => {
      const picker = await openModalPicker();
      picker.host.addEventListener('cancel', (event) => event.preventDefault());
      await chooseNextHour(picker);
      await request(picker);
      await nextFrame();

      expect([picker.host.open, picker.events, readShown(picker.host)]).toEqual(
        [true, ['cancel'], '08:30 AM'],
      );
    },
  );

  it('should close with the return value of the page’s call', async () => {
    const picker = await openModalPicker();
    picker.host.close('later');
    await expect.poll(() => picker.events).toEqual(['close']);
    const closed = picker.host.returnValue;
    await finish(picker);
    await open(picker);
    const opened = picker.host.returnValue;
    picker.host.requestClose('never');

    expect([closed, opened, picker.host.returnValue]).toEqual([
      'later',
      '',
      'never',
    ]);
  });

  it(
    'should take the time of the last input of a field that still moves, and fire nothing after close',
    { tags: ['playwright'] },
    async () => {
      const picker = await openModalPicker(GERMAN_SCROLL);
      const { host } = picker;
      const minute = getMinute(host);
      const button = centreOf(nativeButton(picker, '.confirm'));
      const seen: number[] = [];
      // The field's own event, which stays in the picker.
      minute.addEventListener('input', () => {
        seen.push(minute.value);
      });
      let last: number | undefined;
      host.addEventListener('change', () => {
        last = seen.at(-1);
      });
      await commands.wheel(...centreOf(minute), 100);
      await expect.poll(() => seen.length).toBeGreaterThan(0);
      await commands.pointerPress(...button);
      await commands.pointerRelease();
      await expect.poll(() => picker.events).toEqual(['change', 'close']);
      const value = readTime(host);
      await whenRested(minute);

      expect([value, readTime(host), picker.events]).toEqual([
        `07:${last!}`,
        value,
        ['change', 'close'],
      ]);
    },
  );
});

describe('The opening', () => {
  it.each([
    ['dial', 'hour-toggle', undefined],
    ['scroll', 'hour', 'range'],
    ['input', 'hour', 'text'],
  ])('should focus the hour in %s (T11)', async (mode, expected, control) => {
    const { host } = await openModalPicker({ attributes: { mode } });

    expect([
      readFocus(host),
      getHour(host).shadowRoot!.activeElement?.className,
    ]).toEqual([expected, control]);
  });

  it('should do nothing on an open dialog', async () => {
    const picker = await openModalPicker(SCROLL);
    await chooseNextHour(picker);
    getMinute(picker.host).focus();
    picker.host.showModal();

    expect([readShown(picker.host), readFocus(picker.host)]).toEqual([
      '08:30 AM',
      'minute',
    ]);
  });

  it('should throw in the beforetoggle of another popover, and leave a closing as it is drawn', async () => {
    const picker = await openModalPicker();
    await chooseNextHour(picker);
    const popover = document.createElement('div');
    popover.popover = 'manual';
    document.body.append(popover);
    onTestFinished(() => popover.remove());
    popover.showPopover();
    picker.host.close();
    const errors: string[] = [];
    popover.addEventListener('beforetoggle', () => {
      try {
        picker.host.showModal();
      } catch (error) {
        errors.push((error as DOMException).name);
      }
    });
    popover.hidePopover();

    expect([errors, picker.host.open, readShown(picker.host)]).toEqual([
      ['InvalidStateError'],
      false,
      '08:30 AM',
    ]);
  });
});

describe('Enter in a form of the page (T22)', () => {
  it.each(['inside', 'outside'])(
    'should confirm %s it, return the focus and submit nothing',
    async (place) => {
      const form = document.createElement('form');
      const field = document.createElement('input');
      const submit = document.createElement('button');
      form.append(field, submit);
      document.body.append(form);
      onTestFinished(() => form.remove());
      let submits = 0;
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        submits += 1;
      });
      const picker = await createModalPicker({
        ...INPUT,
        parent: place === 'inside' ? form : document.body,
      });
      field.focus();
      await open(picker);
      await userEvent.keyboard('9{Enter}');
      await expect.poll(() => picker.events).toEqual(['change', 'close']);
      await nextFrame();

      expect([readTime(picker.host), document.activeElement, submits]).toEqual([
        '09:30',
        field,
        0,
      ]);
    },
  );
});

describe('The hint of the Enter key (T23)', () => {
  it('should be done on both fields in input alone', async () => {
    const picker = await openModalPicker(INPUT);
    const readHints = () =>
      [getHour(picker.host), getMinute(picker.host)].map((field) =>
        getText(field).getAttribute('enterkeyhint'),
      );
    const hints = [readHints()];

    for (let press = 0; press < 2; press += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one press after another
      await pressSwitch(picker);
      hints.push(readHints());
    }

    expect(hints).toEqual([
      ['done', 'done'],
      [null, null],
      ['done', 'done'],
    ]);
  });
});

describe('A picker that the page moves or removes (T25)', () => {
  it.each<
    readonly [string, (host: HTMLElement, parent: HTMLElement) => HTMLElement]
  >([
    ['it', (host) => host],
    ['an element around it', (_host, parent) => parent],
  ])(
    'should close and drop its time when the page removes %s, and open with the value',
    async (_name, choose) => {
      const parent = document.createElement('div');
      document.body.append(parent);
      onTestFinished(() => parent.remove());
      const picker = await createModalPicker({ parent });
      await open(picker);
      await chooseNextHour(picker);
      const removed = choose(picker.host, parent);
      removed.remove();
      const state = [picker.host.open];
      await expect.poll(() => picker.events.length).toBeGreaterThan(0);
      document.body.append(removed);
      await nextFrame();
      state.push(picker.host.open, hasBox(picker));
      const events = [...picker.events];
      const value = readTime(picker.host);
      await open(picker);

      expect([state, events, value, readShown(picker.host)]).toEqual([
        [false, false, false],
        ['close'],
        '07:30',
        '07:30 AM',
      ]);
    },
  );

  it.skipIf(!('moveBefore' in Element.prototype))(
    'should stay as it is through a moveBefore() that keeps it shown, and close otherwise',
    async () => {
      const kept = keepsDialogShown();
      const picker = await openModalPicker();
      await pressSwitch(picker);
      await chooseNextHour(picker);
      moveBefore(picker.host);
      await nextFrame();
      await nextFrame();

      expect([
        picker.host.open,
        hasBox(picker),
        picker.events,
        readShown(picker.host),
        isHourTyped(picker),
      ]).toEqual([kept, kept, kept ? [] : ['close'], '08:30 AM', true]);
    },
  );
});

describe('A held key (T28)', { tags: ['playwright'] }, () => {
  /** Holds `key` for 16 `keydown` events. */
  async function hold(key: string): Promise<void> {
    for (let press = 0; press < 16; press += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one event after another
      await commands.keyPress(key);
    }

    await commands.keyRelease(key);
    await nextFrame();
  }

  it.each(MODES)(
    'should open the dialog once from a button of the page, and act again at a new press, in %s',
    async (mode) => {
      const picker = await createModalPicker({ attributes: { mode } });
      let openings = 0;
      picker.opener.addEventListener('click', () => {
        openings += 1;
        picker.host.showModal();
      });
      await hold('Enter');
      const held = [
        openings,
        picker.host.open,
        readFocus(picker.host),
        isHourTyped(picker),
        [...picker.events],
      ];
      await userEvent.keyboard('{Enter}');

      expect(held).toEqual([
        1,
        true,
        mode === 'dial' ? 'hour-toggle' : 'hour',
        mode === 'input',
        [],
      ]);

      if (mode === 'input') {
        await expect.poll(() => picker.events).toEqual(['close']);
      } else {
        expect([
          isHourTyped(picker),
          readFocus(picker.host),
          picker.host.open,
        ]).toEqual(
          mode === 'dial' ? [false, 'range', true] : [true, 'hour', true],
        );
      }
    },
  );

  it('should open the dialog once when the page stops each keydown', async () => {
    const picker = await createModalPicker(INPUT);
    const controller = new AbortController();
    onTestFinished(() => controller.abort());
    window.addEventListener('keydown', (event) => event.stopPropagation(), {
      capture: true,
      signal: controller.signal,
    });
    picker.opener.addEventListener('click', () => picker.host.showModal());
    await hold('Enter');

    expect([picker.host.open, picker.events]).toEqual([true, []]);
  });

  it('should open one typing on a field in scroll, and not end it', async () => {
    const picker = await openModalPicker({ attributes: { mode: 'scroll' } });
    await hold('Enter');

    expect([isHourTyped(picker), readShown(picker.host)]).toEqual([
      true,
      '07:30 AM',
    ]);
  });

  it('should press the switch once', async () => {
    const picker = await openModalPicker();
    part(picker.host, '.switch').focus();
    await hold('Enter');

    expect(getHour(picker.host).mode).toBe('input');
  });

  it('should go on with another key that is held', async () => {
    const picker = await openModalPicker(GERMAN_SCROLL);
    await hold('ArrowDown');

    expect(readShown(picker.host)).toBe('23:30');
  });
});

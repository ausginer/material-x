/**
 * `repo:RD-219` properties 9 to 13: the dial of `mx-modal-time-picker`, T8, T9,
 * T15 and T28 of `.plan/time-pickers-1/time-pickers-plan.md`.
 */
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import {
  capture,
  centreOf,
  clickCentre,
  expectedColor,
  nextFrame,
  setReducedMotion,
  srgb,
} from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';
import {
  animations,
  finish,
  getNumber,
  nativeButton,
  openModalPicker,
  pointAt,
  readHand,
  readPressed,
  readToggles,
  type Picker,
  type PickerOptions,
} from './modal-time-picker.fixtures.ts';
import {
  part,
  readFocus,
  readShown,
  readTime,
} from './time-picker.fixtures.ts';

const GERMAN: PickerOptions = { attributes: { lang: 'de' } };

/** The numbers of a ring, clockwise from the top. */
const HOURS_12 = [12, ...Array.from({ length: 11 }, (_, index) => index + 1)];
const OUTER_HOURS = ['00', ...HOURS_12.slice(1)];
const INNER_HOURS = HOURS_12.map((_, index) => index + 12);
const MINUTES = HOURS_12.map((_, index) => String(index * 5).padStart(2, '0'));

const twoDigits = (number: string | number) => String(number).padStart(2, '0');

/** A real press and its release at a point. */
async function press(x: number, y: number): Promise<void> {
  await commands.pointerPress(x, y);
  await commands.pointerRelease();
  await nextFrame();
}

/** Presses the hour's or the minute's toggle button. */
const pressToggle = async ({ host }: Picker, unit: 'hour' | 'minute') =>
  await clickCentre(part(host, `.${unit}-toggle`));

const getRange = ({ host }: Picker) =>
  host.shadowRoot!.querySelector<HTMLInputElement>('.range')!;

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

describe('A press on the dial (T9)', () => {
  it.each([
    { clock: '12 hours', options: {}, hours: HOURS_12 },
    {
      clock: '24 hours, in both rings',
      options: GERMAN,
      hours: [...OUTER_HOURS, ...INNER_HOURS],
    },
  ])(
    'should choose each hour of $clock and go to the minutes',
    async ({ options, hours }) => {
      const picker = await openModalPicker(options);

      for (const hour of hours) {
        /* oxlint-disable no-await-in-loop -- one press after another */
        await pressToggle(picker, 'hour');
        const before = readPressed(picker);
        await press(...centreOf(getNumber(picker, String(hour))));
        /* oxlint-enable no-await-in-loop */

        expect([before, readToggles(picker), readPressed(picker)]).toEqual([
          'hour-toggle',
          `${twoDigits(hour)}:30`,
          'minute-toggle',
        ]);
      }

      expect(readTime(picker.host)).toBe('07:30');
    },
  );

  it('should choose each multiple of 5 minutes, and stay on the minutes', async () => {
    const picker = await openModalPicker();
    await pressToggle(picker, 'minute');

    for (const minute of MINUTES) {
      // oxlint-disable-next-line no-await-in-loop -- one press after another
      await press(...centreOf(getNumber(picker, minute)));

      expect([readToggles(picker), readPressed(picker)]).toEqual([
        `07:${minute}`,
        'minute-toggle',
      ]);
    }
  });

  it('should choose the nearest multiple of 5 between two numbers', async () => {
    const picker = await openModalPicker();
    await pressToggle(picker, 'minute');
    await press(...pointAt(picker, 42, 101));

    expect(readToggles(picker)).toBe('07:05');
  });

  it('should keep the period of the day', async () => {
    const picker = await openModalPicker({ attributes: { value: '19:30' } });
    await press(...centreOf(getNumber(picker, '12')));
    const noon = readShown(picker.host);
    await clickCentre(nativeButton(picker, '.confirm'));

    expect([noon, readTime(picker.host)]).toEqual(['12:30 PM', '12:30']);
  });

  it('should choose nothing within 24px of the centre, and one from there', async () => {
    const picker = await openModalPicker();
    await press(...pointAt(picker, 90, 22));
    const within = [readToggles(picker), readPressed(picker)];
    await press(...pointAt(picker, 90, 26));

    expect([within, [readToggles(picker), readPressed(picker)]]).toEqual([
      ['07:30', 'hour-toggle'],
      ['03:30', 'minute-toggle'],
    ]);
  });

  it('should leave the focus on the dial, and take it from the hour to the minute', async () => {
    const picker = await openModalPicker();
    await press(...centreOf(getNumber(picker, '3')));
    const fromHour = readFocus(picker.host);
    await pressToggle(picker, 'hour');
    getRange(picker).focus();
    await press(...centreOf(getNumber(picker, '4')));

    expect([fromHour, readFocus(picker.host)]).toEqual([
      'minute-toggle',
      'range',
    ]);
  });

  it('should find its numbers at the same places in a right-to-left text', async () => {
    const picker = await openModalPicker({ attributes: { dir: 'rtl' } });
    await press(...pointAt(picker, 90, 101));

    expect(readToggles(picker)).toBe('03:30');
  });
});

describe('The hour and the minute above the dial', () => {
  it.each(['ltr', 'rtl'])(
    'should stand left to right in a text that is %s',
    async (dir) => {
      const { host } = await openModalPicker({ attributes: { dir } });
      const [hour, minute] = ['.hour-toggle', '.minute-toggle'].map((toggle) =>
        part(host, toggle).getBoundingClientRect(),
      );

      expect(hour!.right).toBeLessThan(minute!.left);
    },
  );
});

describe('A drag on the dial (T9)', { tags: ['playwright'] }, () => {
  /** Presses the dial at 05 minutes and drags to 07, without a release. */
  async function dragToSeven(picker: Picker): Promise<void> {
    await pressToggle(picker, 'minute');
    await commands.pointerPress(...pointAt(picker, 30, 101));
    await commands.pointerMove(...pointAt(picker, 60, 101), 6);
    await commands.pointerMove(...pointAt(picker, 42, 101), 6);
    await nextFrame();
  }

  it('should choose 07 minutes', async () => {
    const picker = await openModalPicker();
    await dragToSeven(picker);
    const during = readToggles(picker);
    await commands.pointerRelease();
    await nextFrame();

    expect([during, readToggles(picker), readPressed(picker)]).toEqual([
      '07:07',
      '07:07',
      'minute-toggle',
    ]);
  });

  it('should choose each hour that it passes, also of the other ring, and go to the minutes at its end', async () => {
    const picker = await openModalPicker(GERMAN);
    const seen: string[] = [];
    await commands.pointerPress(...pointAt(picker, 60, 101));

    for (const [degrees, radius] of [
      [90, 101],
      [120, 101],
      [120, 73],
    ] as const) {
      /* oxlint-disable no-await-in-loop -- one movement after another */
      await commands.pointerMove(...pointAt(picker, degrees, radius), 4);
      await nextFrame();
      /* oxlint-enable no-await-in-loop */
      seen.push(`${readToggles(picker)} ${readPressed(picker)!}`);
    }

    await commands.pointerRelease();
    await nextFrame();

    expect([seen, readPressed(picker)]).toEqual([
      ['03:30 hour-toggle', '04:30 hour-toggle', '16:30 hour-toggle'],
      'minute-toggle',
    ]);
  });

  it('should keep the hand under the pointer, without a movement of its own', async () => {
    const picker = await openModalPicker();
    await dragToSeven(picker);

    expect([readHand(picker), animations(picker)]).toEqual([
      { degrees: 42, radius: 101 },
      [],
    ]);
  });

  it.each(['hour', 'minute'] as const)(
    'should give back the time from before it on Escape, and leave the dialog open, for the %s',
    async (unit) => {
      const picker = await openModalPicker();
      await pressToggle(picker, unit);
      await commands.pointerPress(...pointAt(picker, 30, 101));
      await commands.pointerMove(...pointAt(picker, 90, 101), 6);
      await nextFrame();
      const during = readToggles(picker);
      await userEvent.keyboard('{Escape}');
      await commands.pointerRelease();
      await nextFrame();

      expect([
        during,
        readToggles(picker),
        readPressed(picker),
        picker.host.open,
        picker.events,
      ]).toEqual([
        unit === 'hour' ? '03:30' : '07:15',
        '07:30',
        `${unit}-toggle`,
        true,
        [],
      ]);
    },
  );

  it('should end at its time when the dialog closes, and not go on in the next one', async () => {
    const picker = await openModalPicker();
    await commands.pointerPress(...pointAt(picker, 30, 101));
    await commands.pointerMove(...pointAt(picker, 90, 101), 6);
    picker.host.close();
    await finish(picker);
    picker.host.showModal();
    await finish(picker);
    await commands.pointerMove(...pointAt(picker, 180, 101), 6);
    await nextFrame();

    expect([readToggles(picker), readPressed(picker)]).toEqual([
      '07:30',
      'hour-toggle',
    ]);
  });
});

describe('The hand (T9, T15)', () => {
  it('should cross the top from 11 to 1 by the shorter arc, and back', async () => {
    const picker = await openModalPicker({ attributes: { value: '11:30' } });
    const arcs: unknown[] = [];

    for (const hour of ['1', '11']) {
      /* oxlint-disable no-await-in-loop -- one movement after another */
      await pressToggle(picker, 'hour');
      await finish(picker);
      await commands.pointerPress(...centreOf(getNumber(picker, hour)));
      const [turn] = part(picker.host, '.hand').getAnimations();
      const keyframes = (turn!.effect as KeyframeEffect)
        .getKeyframes()
        .map(({ rotate }) => Number.parseFloat(String(rotate)));
      arcs.push(Math.round(keyframes[1]! - keyframes[0]!));
      await finish(picker);
      await commands.pointerRelease();
      /* oxlint-enable no-await-in-loop */
    }

    expect(arcs).toEqual([60, -60]);
  });

  it.each([
    { value: '07:30', degrees: 210, radius: 101 },
    { value: '00:30', degrees: 0, radius: 101 },
    { value: '12:30', degrees: 0, radius: 73 },
    { value: '19:30', degrees: 210, radius: 73 },
  ])('should be at $value at the opening, at rest', async (row) => {
    const { value, ...place } = row;
    const picker = await openModalPicker({ attributes: { lang: 'de', value } });

    expect(readHand(picker)).toEqual(place);
  });

  it(
    'should take no time under reduced motion',
    { tags: ['playwright'] },
    async () => {
      await setReducedMotion(true);
      onTestFinished(async () => await setReducedMotion(false));
      const picker = await openModalPicker(GERMAN);
      await commands.pointerPress(...pointAt(picker, 90, 73));

      expect([readHand(picker), animations(picker)]).toEqual([
        { degrees: 90, radius: 73 },
        [],
      ]);
    },
  );

  it('should draw the part of 05 that it covers at 07 minutes in the selected color, and the rest in the dial’s', async () => {
    const { values } = await commands.resolveTokenContract({
      contract: 'time-picker.modal',
      state: 'default',
      tokens: [
        'dial.hour.selected.label-text.color',
        'dial.hour.unselected.label-text.color',
      ],
    });
    const [selected, unselected] = [
      'dial.hour.selected.label-text.color',
      'dial.hour.unselected.label-text.color',
    ].map((token) => expectedColor(values[token]!));
    const picker = await openModalPicker({ attributes: { value: '07:07' } });
    await pressToggle(picker, 'minute');
    await finish(picker);
    await commands.pointerMove(0, 0, 1);
    const dial = part(picker.host, '.dial');
    const range = document.createRange();
    range.selectNodeContents(getNumber(picker, '05'));
    const frame = dial.getBoundingClientRect();
    const text = range.getBoundingClientRect();
    const [x, y] = centreOf(part(picker.host, '.handle'));
    const { data, width } = await capture(dial);
    const ratio = width / frame.width;
    const counts = { covered: [0, 0], beside: [0, 0] };

    for (
      let row = Math.ceil(text.top - frame.top);
      row < text.bottom - frame.top;
      row += 1
    ) {
      for (
        let column = Math.ceil(text.left - frame.left);
        column < text.right - frame.left;
        column += 1
      ) {
        const at =
          (Math.round(row * ratio) * width + Math.round(column * ratio)) * 4;
        const distance = Math.hypot(
          column + frame.left + 0.5 - x,
          row + frame.top + 0.5 - y,
        );
        const isColor = (color: readonly number[]) =>
          color
            .slice(0, 3)
            .every(
              (channel, index) => Math.abs(data[at + index]! - channel) < 60,
            );

        // The pixels at the handle's edge are a mixture.
        if (Math.abs(distance - 24) > 1.5) {
          const count = counts[distance < 24 ? 'covered' : 'beside'];
          count[0]! += Number(isColor(selected!));
          count[1]! += Number(isColor(unselected!));
        }
      }
    }

    expect(counts.covered[0]).toBeGreaterThan(5);
    expect(counts.covered[1]).toBe(0);
    expect(counts.beside[1]).toBeGreaterThan(5);
    expect(srgb(getComputedStyle(dial).color)).toEqual(unselected);
  });
});

describe('The keys of the dial (T8)', () => {
  it('should go through the hour, the minute, the period, the dial, the switch and the actions with Tab', async () => {
    const { host } = await openModalPicker();
    const stops = [readFocus(host)];

    for (let stop = 0; stop < 6; stop += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one key after another
      await userEvent.keyboard(TAB);
      stops.push(readFocus(host));
    }

    expect(stops).toEqual([
      'hour-toggle',
      'minute-toggle',
      'radio',
      'range',
      'switch',
      'cancel',
      'confirm',
    ]);
  });

  it.each([
    { unit: 'hour', key: 'ArrowDown', from: '23:30', to: '00:30' },
    { unit: 'hour', key: 'ArrowRight', from: '07:30', to: '08:30' },
    { unit: 'hour', key: 'ArrowUp', from: '00:30', to: '23:30' },
    { unit: 'hour', key: 'ArrowLeft', from: '12:30', to: '11:30' },
    { unit: 'hour', key: 'PageDown', from: '07:30', to: '09:30' },
    { unit: 'hour', key: 'Home', from: '07:30', to: '00:30' },
    { unit: 'hour', key: 'End', from: '07:30', to: '23:30' },
    { unit: 'minute', key: 'ArrowDown', from: '07:59', to: '07:00' },
    { unit: 'minute', key: 'ArrowRight', from: '07:30', to: '07:31' },
    { unit: 'minute', key: 'ArrowUp', from: '07:00', to: '07:59' },
    { unit: 'minute', key: 'ArrowLeft', from: '07:30', to: '07:29' },
    { unit: 'minute', key: 'PageUp', from: '07:30', to: '07:24' },
  ] as const)(
    'should move the $unit from $from to $to with $key',
    async ({ unit, key, from, to }) => {
      const picker = await openModalPicker({
        attributes: { lang: 'de', value: from },
      });
      await pressToggle(picker, unit);
      getRange(picker).focus();
      await userEvent.keyboard(`{${key}}`);

      expect([
        readToggles(picker),
        readFocus(picker.host),
        readPressed(picker),
      ]).toEqual([to, 'range', `${unit}-toggle`]);
    },
  );

  it.each([
    { key: 'ArrowDown', from: '12:30', to: '01:30' },
    { key: 'ArrowUp', from: '13:30', to: '12:30' },
    { key: 'Home', from: '07:30', to: '01:30' },
    { key: 'End', from: '07:30', to: '12:30' },
  ])(
    'should move the hand from $from to $to with $key in 12 hours',
    async ({ key, from, to }) => {
      const picker = await openModalPicker({ attributes: { value: from } });
      getRange(picker).focus();
      await userEvent.keyboard(`{${key}}`);

      expect(readToggles(picker)).toBe(to);
    },
  );

  it.each([
    ['Enter', '{Enter}'],
    ['Space', ' '],
  ])(
    'should go to the dial with %s on a toggle button, and on with Enter to the minute and to OK',
    async (_, key) => {
      const picker = await openModalPicker();
      const stops: unknown[] = [];

      for (const pressed of [key, '{Enter}', key, '{Enter}']) {
        // oxlint-disable-next-line no-await-in-loop -- one key after another
        await userEvent.keyboard(pressed);
        stops.push([readFocus(picker.host), readPressed(picker)]);
      }

      expect([stops, picker.host.open, picker.events]).toEqual([
        [
          ['range', 'hour-toggle'],
          ['minute-toggle', 'minute-toggle'],
          ['range', 'minute-toggle'],
          ['confirm', 'minute-toggle'],
        ],
        true,
        [],
      ]);
    },
  );

  it('should set a time from the opening to OK with the keyboard alone', async () => {
    const picker = await openModalPicker();
    await userEvent.keyboard(
      '{Enter}{ArrowDown}{Enter}{Enter}{ArrowUp}{Enter}{Enter}',
    );
    await expect.poll(() => picker.events).toEqual(['change', 'close']);

    expect(readTime(picker.host)).toBe('08:29');
  });

  it(
    'should stop on one control with a held Enter (T28)',
    { tags: ['playwright'] },
    async () => {
      const picker = await openModalPicker();

      for (let repeat = 0; repeat < 16; repeat += 1) {
        // oxlint-disable-next-line no-await-in-loop -- one event after another
        await commands.keyPress('Enter');
      }

      await commands.keyRelease('Enter');
      await nextFrame();

      expect([readFocus(picker.host), readPressed(picker)]).toEqual([
        'range',
        'hour-toggle',
      ]);
    },
  );

  it.runIf(server.browser === 'chromium')(
    'should have a toggle button for the hour and for the minute, and a slider named by the pressed one',
    async () => {
      const readNames = async () => {
        const names: string[] = [];
        const read = ({ role, name, children }: AccessibilityNode) => {
          if (/button|slider|radio/u.test(role)) {
            names.push(`${role} ${name}`);
          }

          children.forEach(read);
        };
        read(await commands.readAccessibilityTree('mx-modal-time-picker'));

        return names;
      };
      const picker = await openModalPicker();
      const hour = await readNames();
      await pressToggle(picker, 'minute');
      const minute = await readNames();

      expect(hour).toEqual([
        'button hour 07',
        'button minute 30',
        'radiogroup AM/PM',
        'radio AM',
        'radio PM',
        'slider hour',
        'button Type the time',
        'button Cancel',
        'button OK',
      ]);
      expect(minute).toEqual(
        hour.map((name) => name.replace('slider hour', 'slider minute')),
      );
    },
  );
});

describe('The opening of the dial (T11)', () => {
  it('should press the hour again', async () => {
    const picker = await openModalPicker();
    await pressToggle(picker, 'minute');
    picker.host.close();
    await finish(picker);
    picker.host.showModal();
    await finish(picker);

    expect([readPressed(picker), readFocus(picker.host)]).toEqual([
      'hour-toggle',
      'hour-toggle',
    ]);
  });
});

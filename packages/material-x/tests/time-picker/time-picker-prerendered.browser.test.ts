/**
 * A prerendered time picker keeps the time that the user entered in it before
 * its definition ran, with no event, and an unedited one upgrades from its
 * `value` attribute (`repo:RD-189`). Each picker is prerendered in a frame of
 * the row's own, with the roots of its fields, and its definitions are held
 * until the row releases them.
 */
import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import type TimePicker from '../../src/time-picker/time-picker.ts';
import {
  control,
  openFrame,
  serializePrerendered,
  type FrameWindow,
} from '../support/frame-page.ts';
import {
  getHour,
  getMinute,
  getRadios,
  getText,
  readShown,
  readTime,
} from './time-picker.fixtures.ts';

type Prerendered = Readonly<{
  picker: TimePicker;
  form: HTMLFormElement;
  /** Defines the page's elements, and drops the events that came before. */
  upgrade: () => void;
  events: () => readonly string[];
}>;

/** A page whose form holds the prerendered picker, which isn't defined. */
async function prerender(attributes: string): Promise<Prerendered> {
  const { frame } = await openFrame({
    markup: serializePrerendered('mx-time-picker', `name=time ${attributes}`),
    modules: [
      new URL('../../src/time-picker/time-picker.ts', import.meta.url).href,
    ],
    isHeld: true,
  });
  const page = frame.contentDocument!;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  const window = frame.contentWindow as FrameWindow;

  return {
    picker: page.querySelector('mx-time-picker')!,
    form: page.querySelector('form')!,
    upgrade() {
      window.events.length = 0;
      window.release();
    },
    events: () => [...window.events],
  };
}

describe('A time entered in a prerendered picker', () => {
  it.each<{
    name: string;
    attributes: string;
    enter: (picker: TimePicker) => Promise<void>;
    time: string;
    shown: string;
  }>([
    {
      name: 'the scrolled hour',
      attributes: 'lang=de value=07:30',
      async enter(picker) {
        control(getHour(picker)).focus();
        await userEvent.keyboard('{ArrowRight}{ArrowRight}');
      },
      time: '09:30',
      shown: '09:30',
    },
    {
      name: 'the scrolled hour of the afternoon',
      attributes: 'lang=en-US value=19:30',
      async enter(picker) {
        control(getHour(picker)).focus();
        await userEvent.keyboard('{ArrowRight}');
      },
      time: '20:30',
      shown: '08:30 PM',
    },
    {
      name: 'the scrolled minute without an attribute',
      attributes: 'lang=en-US',
      async enter(picker) {
        control(getMinute(picker)).focus();
        await userEvent.keyboard('{ArrowRight}');
      },
      time: '00:01',
      shown: '12:01 AM',
    },
    {
      name: 'the typed minute',
      attributes: 'lang=de value=07:30 mode=input',
      async enter(picker) {
        getText(getMinute(picker)).select();
        await userEvent.keyboard('45');
      },
      time: '07:45',
      shown: '07:45',
    },
    {
      name: 'the period',
      attributes: 'lang=en-US value=07:30',
      async enter(picker) {
        getRadios(picker)[0]!.focus();
        await userEvent.keyboard('{ArrowDown}');
      },
      time: '19:30',
      shown: '07:30 PM',
    },
  ])(
    'should stay the value after the upgrade, with no event, from $name',
    async ({ attributes, enter, time, shown }) => {
      const { picker, form, upgrade, events } = await prerender(attributes);
      await enter(picker);

      upgrade();
      const atUpgrade = readTime(picker);
      picker.setAttribute('value', '03:00');

      expect([atUpgrade, readTime(picker), readShown(picker)]).toEqual([
        time,
        time,
        shown,
      ]);
      expect(new FormData(form).get('time')).toBe(time);
      expect(events()).toEqual([]);
    },
  );

  it('should give way to the attribute at a form reset', async () => {
    const { picker, form, upgrade } = await prerender('lang=de value=07:30');
    control(getHour(picker)).focus();
    await userEvent.keyboard('{ArrowRight}');
    upgrade();
    const entered = readTime(picker);

    form.reset();

    expect([entered, readTime(picker)]).toEqual(['08:30', '07:30']);
  });
});

describe('A prerendered picker without an edit', () => {
  it('should take the attribute that a script changed before the upgrade, and follow it after', async () => {
    const { picker, upgrade } = await prerender('lang=en-US value=07:30');
    picker.setAttribute('value', '20:10');
    upgrade();
    const atUpgrade = readTime(picker);

    picker.setAttribute('value', '21:00');

    expect([atUpgrade, readTime(picker)]).toEqual(['20:10', '21:00']);
  });
});

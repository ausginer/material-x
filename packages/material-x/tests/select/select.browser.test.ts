import { internals } from '@ydinjs/core/element.js';
import {
  afterEach,
  describe,
  expect,
  it,
  onTestFinished,
  type TestContext,
} from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import type Option from '../../src/select/option.ts';
import '../../src/select/select.ts';
import type Select from '../../src/select/select.ts';
import { nextFrame, nextPaint, settleAnimations } from '../browser.ts';
import { SHIFT_TAB, TAB } from '../focus-indicator.ts';
import { frameAndTask } from '../menu/menu-opener.ts';
import {
  countWhole,
  cutLabels,
  inlineEdges,
  isInWindow,
  isWhole,
  setPageDirection,
  setWindow,
  WIDE_LABEL,
} from '../menu/menu-place.ts';

/** A label about 340px wide, wider than the 200px field of a placed select. */
const OPTION_LABEL = 'An option whose label is much wider than its field';

/**
 * Skips a row whose key is an arrow pressed with Alt in Safari: safaridriver
 * gives such an arrow a control character as its `key`.
 */
function skipAltArrowInSafari({ skip }: TestContext, key: string): void {
  skip(
    server.browser === 'safari' && key.startsWith('{Alt>}'),
    'safaridriver sends no arrow with Alt',
  );
}

const FRUITS = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'] as const;

type OptionInit = Readonly<{
  label: string;
  value?: string;
  disabled?: boolean;
}>;

function createOption({ label, value, disabled }: OptionInit): Option {
  const option = document.createElement('mx-option');
  option.textContent = label;

  if (value != null) {
    option.setAttribute('value', value);
  }

  option.toggleAttribute('disabled', !!disabled);

  return option;
}

type SelectInit = Readonly<{
  options?: ReadonlyArray<string | OptionInit>;
  value?: string;
  label?: string;
  parent?: HTMLElement;
}>;

function createSelect({
  options = FRUITS,
  value,
  label = 'Fruit',
  parent = document.body,
}: SelectInit = {}): Select {
  const select = document.createElement('mx-select');

  if (label) {
    const element = document.createElement('span');
    element.slot = 'label';
    element.textContent = label;
    select.append(element);
  }

  select.append(
    ...options.map((option) =>
      createOption(typeof option === 'string' ? { label: option } : option),
    ),
  );

  if (value != null) {
    select.value = value;
  }

  parent.append(select);

  return select;
}

function optionsOf(select: Select): Option[] {
  return [...select.querySelectorAll('mx-option')];
}

function optionNamed(select: Select, name: string): Option {
  return optionsOf(select).find((option) => option.textContent === name)!;
}

function menuOf(select: Select): HTMLElement {
  return select.shadowRoot!.querySelector<HTMLElement>('[part=menu]')!;
}

function fieldOf(select: Select): HTMLElement {
  return select.shadowRoot!.querySelector<HTMLElement>('[part=field]')!;
}

function containerOf(select: Select): HTMLElement {
  return select.shadowRoot!.querySelector<HTMLElement>('.notched-outline')!;
}

function isOpen(select: Select): boolean {
  return menuOf(select).matches(':popover-open');
}

function activeOf(select: Select): Option | undefined {
  return optionsOf(select).find((option) => option.matches(':state(active)'));
}

/** Records the `input` and `change` events that reach the document. */
function recordChoices(): Array<readonly [string, EventTarget | null]> {
  const events: Array<readonly [string, EventTarget | null]> = [];
  const controller = new AbortController();

  for (const type of ['input', 'change']) {
    document.addEventListener(
      type,
      (event) => {
        events.push([type, event.target]);
      },
      { signal: controller.signal },
    );
  }

  onTestFinished(() => controller.abort());

  return events;
}

/** Makes the select controlled: each `change` sets the chosen value. */
function control(select: Select): void {
  select.addEventListener('change', (event) => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    select.value = (event.target as Option).value;
  });
}

async function focusAndOpen(
  select: Select,
  key = '{ArrowDown}',
): Promise<void> {
  select.focus();
  await userEvent.keyboard(key);
}

/** The center of an element in the viewport. */
function centerOf(element: Element): readonly [number, number] {
  const { left, top, width, height } = element.getBoundingClientRect();

  return [left + width / 2, top + height / 2];
}

/**
 * Presses the center of an element. The point of an option is read once the
 * menu's entry animations have finished, so it is where the option is drawn
 * when the press arrives (#435). The field's own parts don't move.
 */
async function press(element: Element): Promise<void> {
  const select = element.closest('mx-select');

  if (select) {
    await settleAnimations(select);
  }

  const [x, y] = centerOf(element);

  await commands.pointerPress(x, y);
  await commands.pointerRelease();
}

/** Presses the point of the field at `x` and `y` from its top-left corner. */
async function pressFieldAt(
  select: Select,
  x: number,
  y: number,
): Promise<void> {
  await settleAnimations(select);

  const { left, top } = containerOf(select).getBoundingClientRect();

  await commands.pointerPress(left + x, top + y);
  await commands.pointerRelease();
}

/**
 * Resolves after `ms`. Only for a row whose property is a duration, such as a
 * position that holds for a time.
 */
async function wait(ms: number): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/** Adds a document stylesheet for the current test. */
function addPageRule(css: string): void {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
  onTestFinished(() => style.remove());
}

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();
  window.scrollTo(0, 0);
});

describe('mx-select whose menu a dialog closes (#1169)', () => {
  it.each([
    ['showModal', 'at once', async () => {}],
    ['showModal', 'after a frame', nextPaint],
    ['show', 'at once', async () => {}],
    ['show', 'after a frame', nextPaint],
  ] as const)(
    'should say that its menu is closed under and after a dialog of %s(), %s, and open on a press then',
    async (method, _, wait) => {
      const select = createSelect();
      const dialog = document.createElement('dialog');
      // Away from the field, which `show()` leaves open to a press.
      dialog.style.cssText = 'inset: auto 0 0 auto; margin: 0';
      dialog.innerHTML = '<button>OK</button>';
      document.body.append(dialog);
      await press(fieldOf(select));

      expect(readMenuState(select)).toEqual(openStateOf(select));

      await wait();
      dialog[method]();

      await expect.poll(() => readMenuState(select)).toEqual(CLOSED);

      dialog.close();
      await nextPaint();

      expect(readMenuState(select)).toEqual(CLOSED);

      await press(fieldOf(select));

      expect(readMenuState(select)).toEqual(openStateOf(select));
    },
  );
});

describe('mx-select value', () => {
  it('should show the label of the option whose value it has', () => {
    const select = createSelect({ value: 'Banana' });

    expect(fieldOf(select).textContent).toBe('Banana');
  });

  it('should be populated while an option is selected', () => {
    const select = createSelect({ value: 'Banana' });

    expect(select.matches(':state(populated)')).toBe(true);
  });

  it('should mark the selected option', () => {
    const select = createSelect({ value: 'Banana' });
    const banana = optionNamed(select, 'Banana');

    expect(banana.matches(':state(selected)')).toBe(true);
  });

  it('should mark no other option', () => {
    const select = createSelect({ value: 'Banana' });

    expect(
      optionsOf(select).filter((option) => option.matches(':state(selected)')),
    ).toHaveLength(1);
  });

  it('should select none for a value that no option has', () => {
    const select = createSelect({ value: 'Mango' });

    expect([
      fieldOf(select).textContent,
      select.matches(':state(populated)'),
      optionsOf(select).some((option) => option.matches(':state(selected)')),
    ]).toEqual(['', false, false]);
  });

  it('should select none without a value', () => {
    const select = createSelect();

    expect(select.matches(':state(populated)')).toBe(false);
  });

  it('should select the first of the options with a duplicate value', () => {
    const select = createSelect({
      options: [
        { label: 'First', value: 'same' },
        { label: 'Second', value: 'same' },
      ],
      value: 'same',
    });

    expect(fieldOf(select).textContent).toBe('First');
  });

  it('should show options parsed with it, which upgrade after it connects', async () => {
    document.body.innerHTML =
      '<mx-select value="Banana"><mx-option>Apple</mx-option><mx-option>Banana</mx-option></mx-select>';
    await nextFrame();
    const select = document.querySelector('mx-select')!;

    expect(fieldOf(select).textContent).toBe('Banana');
  });

  it('should follow a change of value', () => {
    const select = createSelect({ value: 'Banana' });

    select.value = 'Cherry';

    expect(fieldOf(select).textContent).toBe('Cherry');
  });

  it('should take an option’s value attribute over its label', () => {
    const select = createSelect({
      options: [{ label: 'Banana', value: 'b' }],
      value: 'b',
    });

    expect(fieldOf(select).textContent).toBe('Banana');
  });

  it('should follow an option that is added', async () => {
    const select = createSelect({ value: 'Mango' });

    select.append(createOption({ label: 'Mango' }));
    await nextFrame();

    expect(fieldOf(select).textContent).toBe('Mango');
  });

  it('should follow the selected option’s removal', async () => {
    const select = createSelect({ value: 'Banana' });

    optionNamed(select, 'Banana').remove();
    await nextFrame();

    expect(select.matches(':state(populated)')).toBe(false);
  });

  it('should follow options that are reordered', async () => {
    const select = createSelect({
      options: [
        { label: 'First', value: 'same' },
        { label: 'Second', value: 'same' },
      ],
      value: 'same',
    });

    select.append(optionNamed(select, 'First'));
    await nextFrame();

    expect(fieldOf(select).textContent).toBe('Second');
  });

  it('should follow a change of an option’s value', async () => {
    const select = createSelect({ value: 'x' });

    optionNamed(select, 'Cherry').setAttribute('value', 'x');
    await nextFrame();

    expect(fieldOf(select).textContent).toBe('Cherry');
  });

  it('should follow a change of an option’s label', async () => {
    const select = createSelect({ value: 'Banana' });

    optionNamed(select, 'Banana').setAttribute('value', 'Banana');
    optionNamed(select, 'Banana').textContent = 'Plantain';
    await nextFrame();

    expect(fieldOf(select).textContent).toBe('Plantain');
  });

  it('should follow a change of an option’s disabled state', async () => {
    const select = createSelect();
    const apple = optionNamed(select, 'Apple');

    apple.disabled = true;
    await nextFrame();
    await focusAndOpen(select);

    expect(activeOf(select)).toBe(optionNamed(select, 'Banana'));
  });

  it('should submit the selected option’s value under its name', () => {
    const form = document.createElement('form');
    document.body.append(form);
    const select = createSelect({
      options: [{ label: 'Banana', value: 'b' }],
      value: 'b',
      parent: form,
    });
    select.name = 'fruit';

    expect(new FormData(form).get('fruit')).toBe('b');
  });

  it('should submit nothing while no option is selected', () => {
    const form = document.createElement('form');
    document.body.append(form);
    const select = createSelect({ value: 'Mango', parent: form });
    select.name = 'fruit';

    expect(new FormData(form).has('fruit')).toBe(false);
  });
});

describe('mx-select controlled choice', () => {
  it('should fire input and then change at the option chosen by Enter', async () => {
    const select = createSelect({ value: 'Apple' });
    const events = recordChoices();

    await focusAndOpen(select);
    await userEvent.keyboard('{ArrowDown}{Enter}');

    expect(events).toEqual([
      ['input', optionNamed(select, 'Banana')],
      ['change', optionNamed(select, 'Banana')],
    ]);
  });

  it('should fire them at the option chosen by a press', async () => {
    const select = createSelect({ value: 'Apple' });
    const events = recordChoices();

    await focusAndOpen(select);
    await press(optionNamed(select, 'Cherry'));

    expect(events.map(([, target]) => target)).toEqual([
      optionNamed(select, 'Cherry'),
      optionNamed(select, 'Cherry'),
    ]);
  });

  it('should fire them at the option chosen by Tab', async () => {
    const select = createSelect({ value: 'Apple' });
    const events = recordChoices();

    await focusAndOpen(select);
    await userEvent.keyboard(`{ArrowDown}${TAB}`);

    expect(events.map(([type]) => type)).toEqual(['input', 'change']);
  });

  it('should fire input that bubbles and is composed', async () => {
    const select = createSelect({ value: 'Apple' });
    let event: Event | undefined;
    select.addEventListener('input', (e) => {
      event = e;
    });

    await focusAndOpen(select);
    await userEvent.keyboard('{ArrowDown}{Enter}');

    expect([event?.bubbles, event?.composed, event?.cancelable]).toEqual([
      true,
      true,
      false,
    ]);
  });

  it('should fire change that bubbles and isn’t composed', async () => {
    const select = createSelect({ value: 'Apple' });
    let event: Event | undefined;
    select.addEventListener('change', (e) => {
      event = e;
    });

    await focusAndOpen(select);
    await userEvent.keyboard('{ArrowDown}{Enter}');

    expect([event?.bubbles, event?.composed, event?.cancelable]).toEqual([
      true,
      false,
      false,
    ]);
  });

  it('should fire plain events', async () => {
    const select = createSelect({ value: 'Apple' });
    const events: Event[] = [];
    select.addEventListener('input', (e) => {
      events.push(e);
    });
    select.addEventListener('change', (e) => {
      events.push(e);
    });

    await focusAndOpen(select);
    await userEvent.keyboard('{ArrowDown}{Enter}');

    expect(events.map((event) => event.constructor)).toEqual([Event, Event]);
  });

  it('should change nothing until the consumer sets the value', async () => {
    const select = createSelect({ value: 'Apple' });

    await focusAndOpen(select);
    await userEvent.keyboard('{ArrowDown}{Enter}');

    expect([select.value, fieldOf(select).textContent]).toEqual([
      'Apple',
      'Apple',
    ]);
  });

  it('should show the value that the consumer sets on change', async () => {
    const select = createSelect({ value: 'Apple' });
    control(select);

    await focusAndOpen(select);
    await userEvent.keyboard('{ArrowDown}{Enter}');

    expect(fieldOf(select).textContent).toBe('Banana');
  });

  it('should fire nothing when the selected option is chosen', async () => {
    const select = createSelect({ value: 'Apple' });
    const events = recordChoices();

    await focusAndOpen(select);
    await userEvent.keyboard('{Enter}');

    expect(events).toEqual([]);
  });

  it('should close the menu when an option is chosen', async () => {
    const select = createSelect({ value: 'Apple' });

    await focusAndOpen(select);
    await userEvent.keyboard('{ArrowDown}{Enter}');

    expect(isOpen(select)).toBe(false);
  });
});

describe('mx-select keyboard while closed', () => {
  it.for([
    '{ArrowDown}',
    '{ArrowUp}',
    '{Enter}',
    ' ',
    '{Alt>}{ArrowDown}{/Alt}',
  ])(
    'should open with the selected option active on %s',
    async (key, context) => {
      skipAltArrowInSafari(context, key);
      const select = createSelect({ value: 'Cherry' });

      await focusAndOpen(select, key);

      expect([isOpen(select), activeOf(select)]).toEqual([
        true,
        optionNamed(select, 'Cherry'),
      ]);
    },
  );

  it('should open with the first enabled option active when none is selected', async () => {
    const select = createSelect({
      options: [{ label: 'Apple', disabled: true }, 'Banana', 'Cherry'],
    });

    await focusAndOpen(select);

    expect(activeOf(select)).toBe(optionNamed(select, 'Banana'));
  });

  it('should open with the first enabled option active on Home', async () => {
    const select = createSelect({
      options: [{ label: 'Apple', disabled: true }, 'Banana', 'Cherry'],
      value: 'Cherry',
    });

    await focusAndOpen(select, '{Home}');

    expect(activeOf(select)).toBe(optionNamed(select, 'Banana'));
  });

  it('should open with the last enabled option active on End', async () => {
    const select = createSelect({
      options: ['Apple', 'Banana', { label: 'Cherry', disabled: true }],
    });

    await focusAndOpen(select, '{End}');

    expect(activeOf(select)).toBe(optionNamed(select, 'Banana'));
  });

  it('should open with the typeahead’s match active on a character', async () => {
    const select = createSelect();

    await focusAndOpen(select, 'd');

    expect([isOpen(select), activeOf(select)]).toEqual([
      true,
      optionNamed(select, 'Date'),
    ]);
  });

  it.each([
    '{Escape}',
    TAB,
    '{Shift>}{Tab}{/Shift}',
    '{Control>}a{/Control}',
    '{Meta>}a{/Meta}',
    '{Alt>}{Home}{/Alt}',
    '{Alt>}{End}{/Alt}',
    '{Alt>}a{/Alt}',
  ])('should stay closed on %s', async (key) => {
    const select = createSelect();

    await focusAndOpen(select, key);

    expect(isOpen(select)).toBe(false);
  });

  it('should let a key it doesn’t handle go on', async () => {
    const select = createSelect();
    let event: KeyboardEvent | undefined;
    document.addEventListener(
      'keydown',
      (e) => {
        event = e;
      },
      { once: true },
    );

    await focusAndOpen(select, '{Escape}');

    expect(event?.defaultPrevented).toBe(false);
  });
});

describe('mx-select keyboard while open', () => {
  it('should make the next enabled option active on ArrowDown', async () => {
    const select = createSelect({
      options: ['Apple', { label: 'Banana', disabled: true }, 'Cherry'],
      value: 'Apple',
    });

    await focusAndOpen(select);
    await userEvent.keyboard('{ArrowDown}');

    expect(activeOf(select)).toBe(optionNamed(select, 'Cherry'));
  });

  it('should make the previous enabled option active on ArrowUp', async () => {
    const select = createSelect({
      options: ['Apple', { label: 'Banana', disabled: true }, 'Cherry'],
      value: 'Cherry',
    });

    await focusAndOpen(select);
    await userEvent.keyboard('{ArrowUp}');

    expect(activeOf(select)).toBe(optionNamed(select, 'Apple'));
  });

  it('should not wrap at the last option', async () => {
    const select = createSelect({ value: 'Elderberry' });

    await focusAndOpen(select);
    await userEvent.keyboard('{ArrowDown}');

    expect(activeOf(select)).toBe(optionNamed(select, 'Elderberry'));
  });

  it('should not wrap at the first option', async () => {
    const select = createSelect({ value: 'Apple' });

    await focusAndOpen(select);
    await userEvent.keyboard('{ArrowUp}');

    expect(activeOf(select)).toBe(optionNamed(select, 'Apple'));
  });

  it('should make the first option active on Home', async () => {
    const select = createSelect({ value: 'Cherry' });

    await focusAndOpen(select);
    await userEvent.keyboard('{Home}');

    expect(activeOf(select)).toBe(optionNamed(select, 'Apple'));
  });

  it('should make the last option active on End', async () => {
    const select = createSelect({ value: 'Cherry' });

    await focusAndOpen(select);
    await userEvent.keyboard('{End}');

    expect(activeOf(select)).toBe(optionNamed(select, 'Elderberry'));
  });

  it('should move ten enabled options on PageDown', async () => {
    const labels = Array.from({ length: 30 }, (_, index) => `Item ${index}`);
    const select = createSelect({ options: labels, value: 'Item 2' });

    await focusAndOpen(select);
    await userEvent.keyboard('{PageDown}');

    expect(activeOf(select)).toBe(optionNamed(select, 'Item 12'));
  });

  it('should move to the first option on PageUp near it', async () => {
    const labels = Array.from({ length: 30 }, (_, index) => `Item ${index}`);
    const select = createSelect({ options: labels, value: 'Item 4' });

    await focusAndOpen(select);
    await userEvent.keyboard('{PageUp}');

    expect(activeOf(select)).toBe(optionNamed(select, 'Item 0'));
  });

  it.for(['{Enter}', ' ', '{Alt>}{ArrowUp}{/Alt}'])(
    'should choose the active option and close on %s',
    async (key, context) => {
      skipAltArrowInSafari(context, key);
      const select = createSelect({ value: 'Apple' });
      const events = recordChoices();

      await focusAndOpen(select);
      await userEvent.keyboard(`{ArrowDown}${key}`);

      expect([isOpen(select), events.length]).toEqual([false, 2]);
    },
  );

  it('should choose the active option and close on Alt+Space', async () => {
    const select = createSelect({ value: 'Apple' });
    const events = recordChoices();

    await focusAndOpen(select);
    await userEvent.keyboard('{ArrowDown}{Alt>} {/Alt}');

    expect([isOpen(select), events]).toEqual([
      false,
      [
        ['input', optionNamed(select, 'Banana')],
        ['change', optionNamed(select, 'Banana')],
      ],
    ]);
  });

  it.each([
    '{Alt>}{ArrowDown}{/Alt}',
    '{Alt>}{PageDown}{/Alt}',
    '{Alt>}{PageUp}{/Alt}',
    '{Alt>}{Home}{/Alt}',
    '{Alt>}{End}{/Alt}',
    '{Alt>}b{/Alt}',
    '{Meta>}b{/Meta}',
  ])('should keep the active option on %s', async (key) => {
    const select = createSelect({ value: 'Cherry' });

    await focusAndOpen(select);
    await userEvent.keyboard(key);

    expect([isOpen(select), activeOf(select)]).toEqual([
      true,
      optionNamed(select, 'Cherry'),
    ]);
  });

  it('should choose the active option and move focus on Tab', async () => {
    const select = createSelect({ value: 'Apple' });
    const after = document.createElement('button');
    document.body.append(after);
    const events = recordChoices();

    await focusAndOpen(select);
    await userEvent.keyboard(`{ArrowDown}${TAB}`);

    expect([isOpen(select), events.length, document.activeElement]).toEqual([
      false,
      2,
      after,
    ]);
  });

  it('should choose the active option and move focus back on Shift+Tab', async () => {
    const before = document.createElement('button');
    document.body.append(before);
    const select = createSelect({ value: 'Apple' });
    const events = recordChoices();

    await focusAndOpen(select);
    await userEvent.keyboard(`{ArrowDown}${SHIFT_TAB}`);

    expect([isOpen(select), events.length, document.activeElement]).toEqual([
      false,
      2,
      before,
    ]);
  });

  it('should close and choose nothing on Escape', async () => {
    const select = createSelect({ value: 'Apple' });
    const events = recordChoices();

    await focusAndOpen(select);
    await userEvent.keyboard('{ArrowDown}{Escape}');

    expect([isOpen(select), events]).toEqual([false, []]);
  });

  it('should close only the menu on the first Escape in a modal dialog', async () => {
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    const select = createSelect({ parent: dialog });
    dialog.showModal();

    await focusAndOpen(select);
    await userEvent.keyboard('{Escape}');

    expect([isOpen(select), dialog.open]).toEqual([false, true]);
  });
});

/** Cancels each `keydown` before it reaches the select, as a page does. */
function cancelKeys(select: Select, options?: AddEventListenerOptions): void {
  select.addEventListener('keydown', (event) => event.preventDefault(), {
    ...options,
    capture: true,
  });
}

describe('mx-select at a canceled key (#1310)', () => {
  it.each(['{Enter}', ' ', '{ArrowDown}', 'c'])(
    'should stay closed on %s',
    async (key) => {
      const select = createSelect({ value: 'Banana' });
      cancelKeys(select);

      await focusAndOpen(select, key);

      expect(isOpen(select)).toBe(false);
    },
  );

  it.each(['{Enter}', ' ', '{ArrowDown}', 'd', TAB])(
    'should stay open with the same option active and choose nothing on %s',
    async (key) => {
      const select = createSelect({ value: 'Banana' });
      const events = recordChoices();
      await focusAndOpen(select);
      await userEvent.keyboard('{ArrowDown}');
      cancelKeys(select);

      await userEvent.keyboard(key);

      expect([isOpen(select), activeOf(select), events]).toEqual([
        true,
        optionNamed(select, 'Cherry'),
        [],
      ]);
    },
  );

  it('should leave a canceled character out of the typed text', async () => {
    const select = createSelect({ value: 'Apple' });
    await focusAndOpen(select);
    cancelKeys(select, { once: true });

    await userEvent.keyboard('cd');

    expect(activeOf(select)).toBe(optionNamed(select, 'Date'));
  });
});

describe('mx-select and a held key (#1340)', { tags: ['playwright'] }, () => {
  /**
   * Holds `key` for four `keydown` events, three of them repeats, and returns
   * what `read` gives after each. The menu opens or closes between two events,
   * as it does at a keyboard's rate.
   */
  const holdKey = async <T>(key: string, read: () => T): Promise<T[]> => {
    const readings: T[] = [];

    for (let index = 0; index < 4; index++) {
      // oxlint-disable-next-line no-await-in-loop -- each event follows the last
      await commands.keyPress(key);
      // oxlint-disable-next-line no-await-in-loop -- as above
      await frameAndTask();
      readings.push(read());
    }

    await commands.keyRelease(key);
    await frameAndTask();

    return readings;
  };

  const ALWAYS_OPEN = [true, true, true, true];
  const ALWAYS_CLOSED = [false, false, false, false];

  it('should open once and choose nothing by Enter held on it', async () => {
    const select = createSelect();
    const events = recordChoices();
    select.focus();
    const states = await holdKey('Enter', () => isOpen(select));

    expect([states, isOpen(select), events]).toEqual([ALWAYS_OPEN, true, []]);
  });

  it('should choose the active option once and stay closed by Enter held on its open menu', async () => {
    const select = createSelect();
    await focusAndOpen(select);
    await userEvent.keyboard('{ArrowDown}');
    const events = recordChoices();
    const states = await holdKey('Enter', () => isOpen(select));
    const banana = optionNamed(select, 'Banana');

    expect([states, isOpen(select), events]).toEqual([
      ALWAYS_CLOSED,
      false,
      [
        ['input', banana],
        ['change', banana],
      ],
    ]);
  });

  it('should open by one hold of Space, and choose the active option once by the next', async () => {
    const select = createSelect();
    const events = recordChoices();
    select.focus();
    const opened = await holdKey('Space', () => isOpen(select));
    const eventsWhileOpening = events.length;
    await userEvent.keyboard('{ArrowDown}');
    const closed = await holdKey('Space', () => isOpen(select));
    const banana = optionNamed(select, 'Banana');

    expect({ opened, eventsWhileOpening, closed, events }).toEqual({
      opened: ALWAYS_OPEN,
      eventsWhileOpening: 0,
      closed: ALWAYS_CLOSED,
      events: [
        ['input', banana],
        ['change', banana],
      ],
    });
  });

  it('should scroll nothing by Space held on its open menu', async () => {
    addPageRule('body { block-size: 3000px; }');
    const select = createSelect();
    await focusAndOpen(select);
    await holdKey('Space', () => null);

    expect(window.scrollY).toBe(0);
  });

  it('should move the active option at each repeat of ArrowDown', async () => {
    const select = createSelect();
    await focusAndOpen(select);
    const labels = await holdKey(
      'ArrowDown',
      () => activeOf(select)?.textContent,
    );

    expect(labels).toEqual(['Banana', 'Cherry', 'Date', 'Elderberry']);
  });

  it('should type one space by Space held while a label is typed', async () => {
    // The first space already names New Delhi, so the last key is what tells one
    // space from three.
    const select = createSelect({
      options: ['Newark', 'New Delhi', 'New York'],
    });
    const events = recordChoices();
    await focusAndOpen(select);

    // A pause of half a second ends the typed text, and real keys can be that
    // slow on a busy machine, so the row dispatches the events itself.
    for (const [key, repeat] of [
      ['n', false],
      ['e', false],
      ['w', false],
      [' ', false],
      [' ', true],
      [' ', true],
      ['y', false],
    ] as const) {
      select.dispatchEvent(
        new KeyboardEvent('keydown', {
          key,
          repeat,
          bubbles: true,
          cancelable: true,
        }),
      );
    }

    expect([isOpen(select), activeOf(select), events]).toEqual([
      true,
      optionNamed(select, 'New York'),
      [],
    ]);
  });
});

describe('mx-select typeahead', () => {
  it('should make the option that a string names active', async () => {
    const select = createSelect({
      options: ['Apple', 'Banana', 'Bandana', 'Cherry'],
    });

    await focusAndOpen(select);
    await userEvent.keyboard('band');

    expect(activeOf(select)).toBe(optionNamed(select, 'Bandana'));
  });

  it('should move through the options that start with a repeated character', async () => {
    const select = createSelect({
      options: ['Apple', 'Banana', 'Bandana', 'Blueberry'],
    });

    await focusAndOpen(select);
    await userEvent.keyboard('bbb');

    expect(activeOf(select)).toBe(optionNamed(select, 'Blueberry'));
  });

  it('should start a new string after a pause of 500 ms', async () => {
    const select = createSelect({ options: ['Apple', 'Banana', 'Cherry'] });

    await focusAndOpen(select);
    await userEvent.keyboard('b');
    // The pause is the behavior under test.
    await new Promise((resolve) => {
      setTimeout(resolve, 600);
    });
    await userEvent.keyboard('c');

    expect(activeOf(select)).toBe(optionNamed(select, 'Cherry'));
  });

  it('should match a space inside a string', async () => {
    const select = createSelect({
      options: ['Ice cream', 'Ice tea', 'Juice'],
    });
    const events = recordChoices();

    await focusAndOpen(select);
    await userEvent.keyboard('ice t');

    expect([activeOf(select), isOpen(select), events]).toEqual([
      optionNamed(select, 'Ice tea'),
      true,
      [],
    ]);
  });

  it('should match from the option after the active one', async () => {
    const select = createSelect({
      options: ['Banana', 'Apple', 'Blueberry'],
      value: 'Banana',
    });

    await focusAndOpen(select);
    await userEvent.keyboard('b');

    expect(activeOf(select)).toBe(optionNamed(select, 'Blueberry'));
  });

  it('should skip disabled options', async () => {
    const select = createSelect({
      options: ['Apple', { label: 'Banana', disabled: true }, 'Blueberry'],
    });

    await focusAndOpen(select);
    await userEvent.keyboard('b');

    expect(activeOf(select)).toBe(optionNamed(select, 'Blueberry'));
  });
});

describe('mx-select active option in view', () => {
  it('should scroll the active option into the menu’s view after End (#365)', async () => {
    const labels = Array.from({ length: 30 }, (_, index) => `Item ${index}`);
    const select = createSelect({ options: labels });

    await focusAndOpen(select);
    await userEvent.keyboard('{End}');
    // The opening's animations scale the menu's box.
    await settleAnimations(select);

    const menu = menuOf(select).getBoundingClientRect();
    const option = optionNamed(select, 'Item 29').getBoundingClientRect();

    expect(option.bottom).toBeLessThanOrEqual(menu.bottom);
  });

  it('should not scroll the page', async () => {
    addPageRule('body { block-size: 3000px; }');
    const labels = Array.from({ length: 30 }, (_, index) => `Item ${index}`);
    const select = createSelect({ options: labels });

    await focusAndOpen(select);
    await userEvent.keyboard('{End}');

    expect(window.scrollY).toBe(0);
  });

  it('should not scroll an ancestor', async () => {
    const scroller = document.createElement('div');
    scroller.style.cssText = 'block-size: 120px; overflow: auto;';
    const spacer = document.createElement('div');
    spacer.style.blockSize = '400px';
    document.body.append(scroller);
    const labels = Array.from({ length: 30 }, (_, index) => `Item ${index}`);
    const select = createSelect({ options: labels, parent: scroller });
    scroller.append(spacer);

    await focusAndOpen(select);
    await userEvent.keyboard('{End}');

    expect(scroller.scrollTop).toBe(0);
  });
});

describe('mx-select pointer', () => {
  it('should open on a press on the field', async () => {
    const select = createSelect();

    await press(containerOf(select));

    expect(isOpen(select)).toBe(true);
  });

  it('should focus itself on a press on the field', async () => {
    const select = createSelect();

    await press(containerOf(select));

    expect(document.activeElement).toBe(select);
  });

  it('should close on a press on the field of an open menu and stay closed', async () => {
    const select = createSelect();

    await press(containerOf(select));
    await press(containerOf(select));
    await nextFrame();

    expect(isOpen(select)).toBe(false);
  });

  it('should keep the menu open on a press on a disabled option', async () => {
    const select = createSelect({
      options: ['Apple', { label: 'Banana', disabled: true }],
    });
    const events = recordChoices();

    await press(containerOf(select));
    await press(optionNamed(select, 'Banana'));

    expect([isOpen(select), events]).toEqual([true, []]);
  });

  it('should close and choose nothing on a press outside', async () => {
    const select = createSelect();
    const events = recordChoices();

    await press(containerOf(select));
    await commands.pointerPress(5, 590);
    await commands.pointerRelease();

    expect([isOpen(select), events]).toEqual([false, []]);
  });

  it('should not move the active option on hover', async () => {
    const select = createSelect({ value: 'Apple' });

    await focusAndOpen(select);
    await userEvent.hover(optionNamed(select, 'Cherry'));

    expect(activeOf(select)).toBe(optionNamed(select, 'Apple'));
  });
});

describe('mx-select press on the whole field (#1020)', () => {
  const WIDTH = 240;
  const HEIGHT = 56;
  /** The middle of the arrow, from the field's inline-end edge. */
  const ARROW = 24;

  type FieldInit = SelectInit &
    Readonly<{ isOutlined?: boolean; hasIcon?: boolean }>;

  function createField({
    isOutlined = false,
    hasIcon = false,
    ...init
  }: FieldInit = {}): Select {
    const select = createSelect({ value: 'Apple', ...init });
    select.style.inlineSize = `${WIDTH}px`;
    select.toggleAttribute('outlined', isOutlined);

    if (hasIcon) {
      const icon = document.createElement('span');
      icon.slot = 'lead';
      icon.style.cssText =
        'display: inline-block; inline-size: 24px; block-size: 24px;';
      select.append(icon);
    }

    return select;
  }

  const POINTS = [
    ['the arrow', WIDTH - ARROW, HEIGHT / 2],
    ['the inline-start edge', 4, HEIGHT / 2],
    ['the inline-end edge', WIDTH - 4, HEIGHT / 2],
    ['the top edge', WIDTH / 2, 4],
    ['the bottom edge', WIDTH / 2, HEIGHT - 4],
  ] as const;

  const CASES = [
    ...[false, true].flatMap((isOutlined) =>
      POINTS.map(
        ([place, x, y]) =>
          [
            place,
            isOutlined ? 'an outlined select' : 'a filled select',
            { isOutlined },
            x,
            y,
          ] as const,
      ),
    ),
    // The icon ends 36px from the edge, and the value starts at 52px.
    ...[false, true].map(
      (isOutlined) =>
        [
          'the gap after the leading icon',
          isOutlined ? 'an outlined select' : 'a filled select',
          { isOutlined, hasIcon: true },
          44,
          HEIGHT / 2,
        ] as const,
    ),
  ];

  it.each(CASES)(
    'should open on a press at %s of %s',
    async (_, __, init, x, y) => {
      const select = createField(init);

      await pressFieldAt(select, x, y);

      expect(isOpen(select)).toBe(true);
    },
  );

  it.each(CASES)(
    'should close on a second press at %s of %s and stay closed',
    async (_, __, init, x, y) => {
      const select = createField(init);

      await pressFieldAt(select, x, y);
      const wasOpen = isOpen(select);
      await pressFieldAt(select, x, y);
      await nextFrame();

      expect([wasOpen, isOpen(select)]).toEqual([true, false]);
    },
  );

  it.each([
    ['a filled', false],
    ['an outlined', true],
  ])(
    'should open on a press on the arrow of %s select in right-to-left text',
    async (_, isOutlined) => {
      setPageDirection('rtl');
      const select = createField({ isOutlined });

      await pressFieldAt(select, ARROW, HEIGHT / 2);

      expect(isOpen(select)).toBe(true);
    },
  );

  it.runIf(server.browser === 'chromium')(
    'should open on a touch on the arrow and close on a second one',
    async () => {
      const select = createField();
      const { left, top } = containerOf(select).getBoundingClientRect();
      const tap = async () => {
        await settleAnimations(select);
        await commands.touch('touchStart', [
          left + WIDTH - ARROW,
          top + HEIGHT / 2,
        ]);
        await commands.touch('touchEnd');
      };

      await tap();
      await expect.poll(() => isOpen(select)).toBe(true);
      const clicked = new Promise((resolve) => {
        select.addEventListener('click', resolve, { once: true });
      });
      await tap();
      await clicked;
      await nextFrame();

      expect(isOpen(select)).toBe(false);
    },
  );

  it('should leave a press on a button in the lead slot to the button', async () => {
    const select = createField();
    const button = document.createElement('button');
    button.slot = 'lead';
    button.textContent = 'x';
    select.append(button);
    let clicks = 0;
    button.addEventListener('click', () => {
      clicks += 1;
    });

    await press(button);

    expect(clicks).toBe(1);
  });

  it('should not open on a press on the arrow while disabled', async () => {
    const select = createField();
    select.disabled = true;

    await pressFieldAt(select, WIDTH - ARROW, HEIGHT / 2);

    expect(isOpen(select)).toBe(false);
  });

  it('should not open on a press on the arrow in a disabled fieldset', async () => {
    const fieldset = document.createElement('fieldset');
    fieldset.disabled = true;
    document.body.append(fieldset);
    const select = createField({ parent: fieldset });

    await pressFieldAt(select, WIDTH - ARROW, HEIGHT / 2);

    expect(isOpen(select)).toBe(false);
  });

  type Point = readonly [number, number];

  const OUTSIDE: Point = [700, 500];

  /** A viewport point on the value's text. */
  function textOf(select: Select): Point {
    const { left, top, height } = fieldOf(select).getBoundingClientRect();

    return [left + 10, top + height / 2];
  }

  /** The viewport point of the arrow's middle. */
  function arrowOf(select: Select): Point {
    const { right, top } = containerOf(select).getBoundingClientRect();

    return [right - ARROW, top + HEIGHT / 2];
  }

  /** A viewport point 2px below the field, in the gap of 4px. */
  function gapOf(select: Select): Point {
    const { left, bottom } = containerOf(select).getBoundingClientRect();

    return [left + 30, bottom + 2];
  }

  /**
   * Presses at one viewport point and releases at another, after a move to
   * `through` with the button held.
   */
  async function pressAcross(
    select: Select,
    from: Point,
    to: Point,
    through?: Point,
  ): Promise<void> {
    await settleAnimations(select);
    await commands.pointerPress(...from);

    if (through) {
      await commands.pointerMove(...through, 2);
    }

    await commands.pointerMove(...to, 2);
    await commands.pointerRelease();
    await nextFrame();
  }

  function createLabelFor(select: Select): HTMLElement {
    const label = document.createElement('label');
    label.htmlFor = 'fruit';
    label.textContent = 'Fruit';
    select.id = 'fruit';
    select.before(label);

    return label;
  }

  describe('with its ends on two parts', () => {
    const PATHS = [false, true].flatMap((isOutlined) =>
      (
        [
          ['the text', 'the arrow', textOf, arrowOf],
          ['the arrow', 'the text', arrowOf, textOf],
        ] as const
      ).map(
        ([from, to, fromOf, toOf]) =>
          [
            from,
            to,
            isOutlined ? 'an outlined select' : 'a filled select',
            isOutlined,
            fromOf,
            toOf,
          ] as const,
      ),
    );

    it.each(PATHS)(
      'should open on a press from %s to %s of %s',
      async (_, __, ___, isOutlined, fromOf, toOf) => {
        const select = createField({ isOutlined });

        await pressAcross(select, fromOf(select), toOf(select));

        expect(isOpen(select)).toBe(true);
      },
    );

    it.each(PATHS)(
      'should close on a second press from %s to %s of %s and stay closed',
      async (_, __, ___, isOutlined, fromOf, toOf) => {
        const select = createField({ isOutlined });

        await pressAcross(select, fromOf(select), toOf(select));
        const wasOpen = isOpen(select);
        await pressAcross(select, fromOf(select), toOf(select));

        expect([wasOpen, isOpen(select)]).toEqual([true, false]);
      },
    );

    it('should open on a press from the text to the label of an outlined select', async () => {
      const select = createField({ isOutlined: true });
      // The label's centre is on the field's top edge.
      select.style.marginBlockStart = '40px';
      await settleAnimations(select);

      await pressAcross(
        select,
        textOf(select),
        centerOf(select.querySelector('[slot=label]')!),
      );

      expect(isOpen(select)).toBe(true);
    });

    it.runIf(server.browser === 'chromium')(
      'should open on a touch that moves from the text to the room below it',
      async () => {
        const select = createField();
        const [x] = textOf(select);
        const { bottom } = fieldOf(select).getBoundingClientRect();

        await commands.touch('touchStart', [x, bottom - 1]);
        await commands.touch('touchMove', [x, bottom + 2]);
        await commands.touch('touchEnd');

        await expect.poll(() => isOpen(select)).toBe(true);
      },
    );

    it.runIf(server.browser === 'chromium')(
      'should open on a pen’s press from the text to the arrow',
      async () => {
        const select = createField();

        await commands.pen('down', ...textOf(select));
        await commands.pen('up', ...arrowOf(select));

        await expect.poll(() => isOpen(select)).toBe(true);
      },
    );

    it('should not open while disabled', async () => {
      const select = createField();
      select.disabled = true;

      await pressAcross(select, textOf(select), arrowOf(select));

      expect(isOpen(select)).toBe(false);
    });
  });

  describe('that leaves the select and comes back', () => {
    it('should open when it ends on the part where it began', async () => {
      const select = createField();

      await pressAcross(select, textOf(select), textOf(select), OUTSIDE);

      expect(isOpen(select)).toBe(true);
    });

    it('should stay closed when it ends on another part', async () => {
      const select = createField();

      await pressAcross(select, textOf(select), arrowOf(select), OUTSIDE);

      expect(isOpen(select)).toBe(false);
    });
  });

  it('should stay closed on a label’s press after a press that ended outside', async () => {
    const select = createField({ label: '' });
    const label = createLabelFor(select);

    await pressAcross(select, textOf(select), OUTSIDE);
    await press(label);

    expect([document.activeElement, isOpen(select)]).toEqual([select, false]);
  });

  it('should stay closed on a label’s press after a press of the right button', async () => {
    const select = createField({ label: '' });
    const label = createLabelFor(select);

    await commands.pointerPress(...textOf(select), 'right');
    await commands.pointerRelease('right');
    await press(label);

    expect([document.activeElement, isOpen(select)]).toEqual([select, false]);
  });

  it('should stay closed on a label’s press after a press that ended outside and one that began there', async () => {
    const select = createField({ label: '' });
    const label = createLabelFor(select);

    await pressAcross(select, textOf(select), OUTSIDE);
    await pressAcross(select, OUTSIDE, textOf(select));
    await press(label);

    expect([document.activeElement, isOpen(select)]).toEqual([select, false]);
  });

  it.each([
    [
      'the select',
      (select: Select) => {
        select.disabled = true;

        return () => {
          select.disabled = false;
        };
      },
    ],
    [
      'its fieldset',
      (select: Select) => {
        const fieldset = document.createElement('fieldset');
        fieldset.disabled = true;
        select.before(fieldset);
        fieldset.append(select);

        return () => {
          fieldset.disabled = false;
        };
      },
    ],
  ])(
    'should stay closed on a label’s press after a press while %s was disabled',
    async (_, disable) => {
      const select = createField({ label: '' });
      const label = createLabelFor(select);
      const enable = disable(select);

      await pressAcross(select, textOf(select), textOf(select));
      enable();
      await press(label);

      expect([document.activeElement, isOpen(select)]).toEqual([select, false]);
    },
  );

  it.runIf(server.browser === 'chromium')(
    'should stay closed on a label’s press after a touch that slid off the select',
    async () => {
      const select = createField({ label: '' });
      select.style.touchAction = 'none';
      const label = createLabelFor(select);

      await commands.touch('touchStart', textOf(select));
      await commands.touch('touchMove', OUTSIDE);
      await commands.touch('touchEnd');
      await press(label);

      expect([document.activeElement, isOpen(select)]).toEqual([select, false]);
    },
  );

  it.each([
    ['the text', 'the gap above the supporting text', textOf, gapOf],
    ['the gap above the supporting text', 'the text', gapOf, textOf],
  ] as const)(
    'should stay closed on a press from %s to %s',
    async (_, __, fromOf, toOf) => {
      const select = createField();
      const support = document.createElement('span');
      support.slot = 'support';
      support.textContent = 'Supporting text';
      select.append(support);
      await nextPaint();

      await pressAcross(select, fromOf(select), toOf(select));

      expect(isOpen(select)).toBe(false);
    },
  );

  // A script's `click()` on the label moves no focus before the `click`.
  it.each([
    [
      'a press whose click the page stops',
      async (select: Select) => {
        document.addEventListener('click', (event) => event.stopPropagation(), {
          capture: true,
          once: true,
        });
        await pressAcross(select, textOf(select), arrowOf(select));
      },
    ],
    [
      'a press that ended outside',
      async (select: Select) => {
        await pressAcross(select, textOf(select), OUTSIDE);
      },
    ],
    [
      'a press of the right button',
      async (select: Select) => {
        await commands.pointerPress(...textOf(select), 'right');
        await commands.pointerRelease('right');
      },
    ],
    [
      'a press from the text to the arrow and Escape',
      async (select: Select) => {
        await pressAcross(select, textOf(select), arrowOf(select));
        await userEvent.keyboard('{Escape}');
      },
    ],
  ])(
    'should stay closed on a click() of its label after %s',
    async (_, act) => {
      const select = createField({ label: '' });
      const label = createLabelFor(select);

      await act(select);
      label.click();

      expect(isOpen(select)).toBe(false);
    },
  );

  describe('with the page’s pointer-events', () => {
    it.each([
      ['the arrow', 'the select', arrowOf, false],
      ['the text', 'the select', textOf, false],
      ['the arrow', 'an ancestor', arrowOf, true],
      ['the text', 'an ancestor', textOf, true],
    ] as const)(
      'should take no press on %s with none on %s',
      async (_, __, pointOf, isAncestor) => {
        const parent = document.createElement('div');
        document.body.append(parent);
        const select = createField({ parent });
        (isAncestor ? parent : select).style.pointerEvents = 'none';
        const events: string[] = [];

        for (const type of ['pointerdown', 'click']) {
          select.addEventListener(type, () => {
            events.push(type);
          });
        }

        await commands.pointerPress(...pointOf(select));
        await commands.pointerRelease();

        expect([
          events,
          document.activeElement === select,
          isOpen(select),
        ]).toEqual([[], false, false]);
      },
    );

    it('should open on a press on the arrow with auto on the select and none on an ancestor', async () => {
      const parent = document.createElement('div');
      parent.style.pointerEvents = 'none';
      document.body.append(parent);
      const select = createField({ parent });
      select.style.pointerEvents = 'auto';

      await commands.pointerPress(...arrowOf(select));
      await commands.pointerRelease();

      expect(isOpen(select)).toBe(true);
    });
  });

  describe('inside a label', () => {
    function createLabelled(): readonly [Select, HTMLElement] {
      const label = document.createElement('label');
      const text = document.createElement('span');
      text.textContent = 'Fruit';
      // A press that selects the label's text doesn't activate the label.
      text.style.cssText = 'user-select: none; -webkit-user-select: none;';
      label.append(text);
      document.body.append(label);

      return [createField({ label: '', parent: label }), text];
    }

    it('should focus the select and leave it closed on a press on the label’s text', async () => {
      const [select, text] = createLabelled();

      await press(text);

      expect([document.activeElement, isOpen(select)]).toEqual([select, false]);
    });

    it('should open and stay open on a press on the arrow', async () => {
      const [select] = createLabelled();

      await pressFieldAt(select, WIDTH - ARROW, HEIGHT / 2);
      await nextFrame();

      expect(isOpen(select)).toBe(true);
    });

    it('should close and stay closed on a second press on the arrow', async () => {
      const [select] = createLabelled();

      await pressFieldAt(select, WIDTH - ARROW, HEIGHT / 2);
      const wasOpen = isOpen(select);
      await pressFieldAt(select, WIDTH - ARROW, HEIGHT / 2);
      await nextFrame();

      expect([wasOpen, isOpen(select)]).toEqual([true, false]);
    });

    it('should open and stay open on a press from the text to the arrow', async () => {
      const [select] = createLabelled();

      await pressAcross(select, textOf(select), arrowOf(select));

      expect(isOpen(select)).toBe(true);
    });

    it('should close and stay closed on a second press from the text to the arrow', async () => {
      const [select] = createLabelled();

      await pressAcross(select, textOf(select), arrowOf(select));
      const wasOpen = isOpen(select);
      await pressAcross(select, textOf(select), arrowOf(select));

      expect([wasOpen, isOpen(select)]).toEqual([true, false]);
    });

    it('should stay closed on a press from the label’s text to the field after a press that ended outside while disabled', async () => {
      const [select, text] = createLabelled();
      select.disabled = true;

      await pressAcross(select, textOf(select), OUTSIDE);
      select.disabled = false;
      await pressAcross(select, centerOf(text), textOf(select));

      expect(isOpen(select)).toBe(false);
    });

    it('should stay closed on a press from the label’s text to the field after a press that ended outside', async () => {
      const [select, text] = createLabelled();

      await pressAcross(select, textOf(select), OUTSIDE);
      await pressAcross(select, centerOf(text), textOf(select));

      expect(isOpen(select)).toBe(false);
    });

    // The canceled `mousedown` moves no focus, so the select gets no event when
    // a press begins on the label.
    it.each([
      [
        'two presses on the value’s text',
        async (select: Select) => {
          await pressAcross(select, textOf(select), textOf(select));
          await pressAcross(select, textOf(select), textOf(select));
        },
      ],
      [
        'a press that ended outside',
        async (select: Select) => {
          await pressAcross(select, textOf(select), OUTSIDE);
        },
      ],
      [
        'two presses on the value’s text, when the page takes the select out, the pointer moves away and the page puts the select back',
        async (select: Select) => {
          const label = select.parentElement!;
          await pressAcross(select, textOf(select), textOf(select));
          await pressAcross(select, textOf(select), textOf(select));

          select.remove();
          await nextPaint();
          await commands.pointerMove(...OUTSIDE, 2);
          label.append(select);
          await nextPaint();
        },
      ],
      [
        'two presses on the value’s text, when the page moves the select in one task and the pointer rests',
        async (select: Select) => {
          const label = select.parentElement!;
          await pressAcross(select, textOf(select), textOf(select));
          await pressAcross(select, textOf(select), textOf(select));

          select.remove();
          label.append(select);
          await nextPaint();
        },
      ],
    ])(
      'should stay closed on a press from the label’s text, whose mousedown the page cancels, to the field after %s',
      async (_, act) => {
        const [select, text] = createLabelled();
        text.addEventListener('mousedown', (event) => {
          event.preventDefault();
        });

        await act(select);
        await pressAcross(select, centerOf(text), textOf(select));

        expect(isOpen(select)).toBe(false);
      },
    );

    it('should stay closed on a press from the label’s text, whose pointerdown the page stops at the window, to the field after a press that ended outside', async () => {
      const [select, text] = createLabelled();
      text.addEventListener('mousedown', (event) => {
        event.preventDefault();
      });

      await pressAcross(select, textOf(select), OUTSIDE);
      window.addEventListener(
        'pointerdown',
        (event) => {
          event.stopPropagation();
        },
        { capture: true, once: true },
      );
      await pressAcross(select, centerOf(text), textOf(select));

      expect(isOpen(select)).toBe(false);
    });
  });
});

describe('mx-select label', () => {
  it('should focus the select and leave it closed on a label’s activation', async () => {
    const label = document.createElement('label');
    label.htmlFor = 'fruit';
    label.textContent = 'Fruit';
    document.body.append(label);
    const select = createSelect({ label: '' });
    select.id = 'fruit';

    await userEvent.click(label);

    expect([document.activeElement, isOpen(select)]).toEqual([select, false]);
  });
});

describe('mx-select focus', () => {
  it('should write tabindex 0 when it connects without one', () => {
    const select = createSelect();

    expect(select.getAttribute('tabindex')).toBe('0');
  });

  it('should keep a tabindex that the consumer set', () => {
    const select = document.createElement('mx-select');
    select.tabIndex = -1;
    document.body.append(select);

    expect(select.getAttribute('tabindex')).toBe('-1');
  });

  it('should keep focus on the host through opening, navigation and choosing', async () => {
    const select = createSelect();
    const seen: Array<Element | null> = [];

    await focusAndOpen(select);
    seen.push(document.activeElement);
    await userEvent.keyboard('{ArrowDown}');
    seen.push(document.activeElement);
    await userEvent.keyboard('{Enter}');
    seen.push(document.activeElement);

    expect(seen).toEqual([select, select, select]);
  });

  it('should keep focus on the host when an option is pressed', async () => {
    const select = createSelect();

    await press(containerOf(select));
    await press(optionNamed(select, 'Cherry'));

    expect(document.activeElement).toBe(select);
  });

  it('should close the menu when a script focuses elsewhere', async () => {
    const select = createSelect();
    const button = document.createElement('button');
    document.body.append(button);
    const events = recordChoices();

    await focusAndOpen(select);
    button.focus();

    expect([isOpen(select), events]).toEqual([false, []]);
  });
});

describe('mx-select disabled', () => {
  it('should take no focus from a script while disabled', () => {
    const select = createSelect();
    select.disabled = true;

    select.focus();

    expect(document.activeElement).not.toBe(select);
  });

  it('should take no focus from Tab while disabled', async () => {
    const before = document.createElement('button');
    document.body.append(before);
    const select = createSelect();
    select.disabled = true;
    const after = document.createElement('button');
    document.body.append(after);

    before.focus();
    await userEvent.keyboard(TAB);

    expect(document.activeElement).toBe(after);
  });

  it('should not open on a press while disabled', async () => {
    const select = createSelect();
    select.disabled = true;

    await press(containerOf(select));

    expect(isOpen(select)).toBe(false);
  });

  it('should take no focus in a disabled fieldset', () => {
    const fieldset = document.createElement('fieldset');
    fieldset.disabled = true;
    document.body.append(fieldset);
    const select = createSelect({ parent: fieldset });

    select.focus();

    expect(document.activeElement).not.toBe(select);
  });

  it('should not open on a press in a disabled fieldset', async () => {
    const fieldset = document.createElement('fieldset');
    fieldset.disabled = true;
    document.body.append(fieldset);
    const select = createSelect({ parent: fieldset });

    await press(containerOf(select));

    expect(isOpen(select)).toBe(false);
  });

  // Chromium blurs a select that is disabled while focused, so its focusout
  // handler closes the menu there too. Only Firefox and WebKit keep it focused
  // and test the close that comes from `useFormDisabled`.
  it('should close the menu when it becomes disabled', async () => {
    const select = createSelect();

    await focusAndOpen(select);
    select.disabled = true;

    expect(isOpen(select)).toBe(false);
  });

  // Chromium blurs a select that is disabled while focused, so its focusout
  // handler closes the menu there too. Only Firefox and WebKit keep it focused
  // and test the close that comes from `useFormDisabled`.
  it('should close the menu when its fieldset becomes disabled', async () => {
    const fieldset = document.createElement('fieldset');
    document.body.append(fieldset);
    const select = createSelect({ parent: fieldset });

    await focusAndOpen(select);
    fieldset.disabled = true;

    expect(isOpen(select)).toBe(false);
  });
});

describe('mx-select forms', () => {
  function createFormSelect(): readonly [HTMLFormElement, Select] {
    const form = document.createElement('form');
    document.body.append(form);
    const select = createSelect({ value: 'Banana', parent: form });
    select.name = 'fruit';

    return [form, select];
  }

  it('should make the select invalid by setCustomValidity', () => {
    const [, select] = createFormSelect();

    select.setCustomValidity('Pick another');

    expect([select.validity.customError, select.validationMessage]).toEqual([
      true,
      'Pick another',
    ]);
  });

  it('should fire invalid from checkValidity', () => {
    const [, select] = createFormSelect();
    let fired = false;
    select.addEventListener('invalid', () => {
      fired = true;
    });

    select.setCustomValidity('Pick another');

    expect([select.checkValidity(), fired]).toEqual([false, true]);
  });

  it('should report its validity', () => {
    const [, select] = createFormSelect();
    select.addEventListener('invalid', (event) => event.preventDefault());

    select.setCustomValidity('Pick another');

    expect(select.reportValidity()).toBe(false);
  });

  it('should leave validity unchanged by required and error', () => {
    const [, select] = createFormSelect();

    select.required = true;
    select.error = true;

    expect(select.validity.valid).toBe(true);
  });

  it('should be in the error state while error is set', () => {
    const [, select] = createFormSelect();

    select.error = true;

    expect(select.matches(':state(error)')).toBe(true);
  });

  // A browser restores a form value, which may be another element's, and then
  // calls the callback (#214). The row does both itself: after the navigations
  // in `form-state-restore.browser.test.ts`, the select's read of its options
  // writes the form value too.
  it('should submit nothing after a restore while no option is selected', () => {
    const form = document.createElement('form');
    document.body.append(form);
    const select = createSelect({ parent: form });
    select.name = 'fruit';
    internals(select).setFormValue('other');

    select.formStateRestoreCallback('other', 'restore');

    expect(new FormData(form).has('fruit')).toBe(false);
  });

  it('should change nothing on a form reset', async () => {
    const [form, select] = createFormSelect();

    form.reset();
    await nextFrame();

    expect([select.value, new FormData(form).get('fruit')]).toEqual([
      'Banana',
      'Banana',
    ]);
  });
});

describe('mx-select popup', () => {
  /** A select of `count` options placed at a fixed point of the viewport. */
  function createPlacedSelect(
    position: string,
    count = 3,
    parent: HTMLElement = document.body,
  ): Select {
    const labels = Array.from({ length: count }, (_, index) => `Item ${index}`);
    const select = createSelect({ options: labels, parent });
    select.style.cssText = `position: fixed; ${position} inline-size: 200px;`;

    return select;
  }

  async function open(select: Select): Promise<void> {
    await focusAndOpen(select);
    await settleAnimations(select);
  }

  function rects(select: Select): readonly [DOMRect, DOMRect] {
    return [
      containerOf(select).getBoundingClientRect(),
      menuOf(select).getBoundingClientRect(),
    ];
  }

  it('should open below the field', async () => {
    const select = createPlacedSelect('top: 40px; left: 20px;');

    await open(select);
    const [field, menu] = rects(select);

    expect(menu.top).toBe(field.bottom);
  });

  it('should open above the field at the viewport’s bottom', async () => {
    const select = createPlacedSelect(
      `top: ${window.innerHeight - 80}px; left: 20px;`,
    );

    await open(select);
    const [field, menu] = rects(select);

    expect(menu.bottom).toBe(field.top);
  });

  it('should be shrunk and scroll with room on neither side', async () => {
    const select = createPlacedSelect(
      `top: ${window.innerHeight / 2 - 28}px; left: 20px;`,
      60,
    );

    await open(select);
    const [, menu] = rects(select);
    const slot = menuOf(select).querySelector('slot')!;

    expect([
      menu.top >= 0 && menu.bottom <= window.innerHeight,
      slot.scrollHeight > slot.clientHeight,
    ]).toEqual([true, true]);
  });

  it('should show at least three options when shrunk', async () => {
    const select = createPlacedSelect(
      `top: ${window.innerHeight - 140}px; left: 20px;`,
      60,
    );

    await open(select);
    const [field, menu] = rects(select);

    expect({
      inWindow: isInWindow(menu),
      offField: menu.bottom <= field.top || menu.top >= field.bottom,
      threeWhole: countWhole(optionsOf(select), menuOf(select)) >= 3,
    }).toEqual({ inWindow: true, offField: true, threeWhole: true });
  });

  it.each([
    ['low in the window', 720, 580],
    ['in a window without room for three options', 260, 100],
  ])(
    'should stay off a field %s, and stay scrolled to the last of 60 options while the pointer rests on one (#775)',
    async (_, height, top) => {
      await setWindow(1280, height);
      const select = createPlacedSelect(`top: ${top}px; left: 20px;`, 60);

      await open(select);
      const [field, menu] = rects(select);
      const slot = menuOf(select).querySelector('slot')!;
      const scrolls = slot.scrollHeight > slot.clientHeight;
      // WebKit cuts a position after the key, and the hover makes it do so in
      // each run.
      await userEvent.hover(optionNamed(select, 'Item 0'));
      await userEvent.keyboard('{End}');
      await wait(500);

      expect({
        inWindow: isInWindow(menu),
        offField: menu.bottom <= field.top || menu.top >= field.bottom,
        scrolls,
        lastWhole: isWhole(optionNamed(select, 'Item 59'), menuOf(select)),
      }).toEqual({
        inWindow: true,
        offField: true,
        scrolls: true,
        lastWhole: true,
      });
    },
  );

  it('should be no higher than a bound of the page that is lower than three options', async () => {
    const select = createPlacedSelect('top: 40px; left: 20px;', 60);
    select.style.setProperty('--md-select-menu-max-block-size', '100px');

    await open(select);
    const [, menu] = rects(select);

    expect(menu.height).toBe(100);
  });

  it.each(['left: 20px;', 'right: 4px;'])(
    'should be no higher than the page’s bound after the window grows, with no room for three options before and the field at %s (#775)',
    async (inline) => {
      await setWindow(1280, 200);
      const select = createPlacedSelect(`top: 60px; ${inline}`, 60);
      select.style.setProperty('--md-select-menu-max-block-size', '120px');

      await open(select);
      const [, before] = rects(select);
      await setWindow(1280, 720);
      await nextPaint();
      const [field, after] = rects(select);

      expect({
        lowerBefore: before.height < 120,
        height: after.height,
        top: after.top,
      }).toEqual({ lowerBefore: true, height: 120, top: field.bottom });
    },
  );

  it('should open above a low field, as high as the room, with a bound of none (#775)', async () => {
    const select = createPlacedSelect('bottom: 40px; left: 20px;', 60);
    select.style.setProperty('--md-select-menu-max-block-size', 'none');

    await open(select);
    const [field, menu] = rects(select);

    expect([menu.top, menu.bottom]).toEqual([0, field.top]);
  });

  describe.each(['ltr', 'rtl'] as const)('in a page that is %s', (dir) => {
    it('should open at the inline end of a field near the window’s, with its labels whole (#768)', async () => {
      setPageDirection(dir);
      const select = createPlacedSelect('top: 40px; inset-inline-end: 10px;');
      optionNamed(select, 'Item 0').textContent = OPTION_LABEL;

      await open(select);
      const [field, menu] = rects(select);

      expect({
        end: inlineEdges(menu, dir).end,
        cut: cutLabels(optionsOf(select)),
        asWideAsField: menu.width >= field.width,
      }).toEqual({ end: 1270, cut: [], asWideAsField: true });
    });

    it.each([
      [300, 'start', { start: 300, end: 1280 }],
      [800, 'end', { start: 0, end: 1000 }],
    ] as const)(
      'should open above a low field %ipx from the window’s inline start, at its inline %s and as wide as the room, with a label wider than both sides (#768)',
      async (offset, _, inline) => {
        setPageDirection(dir);
        const select = createPlacedSelect(
          `bottom: 40px; inset-inline-start: ${offset}px;`,
          15,
        );
        optionNamed(select, 'Item 0').textContent = WIDE_LABEL;

        await open(select);
        const [field, menu] = rects(select);
        const options = optionsOf(select);

        expect({
          bottom: menu.bottom,
          inline: inlineEdges(menu, dir),
          inWindow: isInWindow(menu),
          threeWhole: countWhole(options, menuOf(select)) >= 3,
          cut: cutLabels(options),
        }).toEqual({
          bottom: field.top,
          inline,
          inWindow: true,
          threeWhole: true,
          cut: [0],
        });
      },
    );

    it('should open below its field, at its inline end and as wide as the room, in a window where no side has the width or the height (#768)', async () => {
      setPageDirection(dir);
      await setWindow(1280, 200);
      const select = createPlacedSelect(
        'top: 80px; inset-inline-start: 800px;',
        15,
      );
      optionNamed(select, 'Item 0').textContent = WIDE_LABEL;

      await open(select);
      const [field, menu] = rects(select);

      expect({
        top: menu.top,
        inline: inlineEdges(menu, dir),
        inWindow: isInWindow(menu),
        cut: cutLabels(optionsOf(select)),
      }).toEqual({
        top: field.bottom,
        inline: { start: 0, end: 1000 },
        inWindow: true,
        cut: [0],
      });
    });
  });

  /** A select whose menu is taller than the room on both sides of its field. */
  function createShrunkSelect(value?: string): Select {
    const select = createPlacedSelect(
      `top: ${window.innerHeight / 2 - 28}px; left: 20px;`,
      60,
    );

    if (value != null) {
      select.value = value;
    }

    return select;
  }

  it('should keep the selected option in view after a shrunk menu’s opening animations (#365)', async () => {
    const select = createShrunkSelect('Item 50');

    await open(select);
    await nextFrame();
    const slot = menuOf(select).querySelector('slot')!.getBoundingClientRect();
    const option = optionNamed(select, 'Item 50').getBoundingClientRect();

    expect([option.top >= slot.top, option.bottom <= slot.bottom]).toEqual([
      true,
      true,
    ]);
  });

  it('should keep the position that ArrowDown reveals while the pointer rests on an option (#365)', async () => {
    const select = createShrunkSelect('Item 30');

    await open(select);
    const slot = menuOf(select).querySelector('slot')!;
    slot.scrollTop = 0;
    await userEvent.hover(optionNamed(select, 'Item 1'));
    await userEvent.keyboard('{ArrowDown}');
    await nextFrame();
    const revealed = slot.scrollTop;
    await wait(500);

    expect([revealed > 0, slot.scrollTop]).toEqual([true, revealed]);
  });

  it('should keep a set position while the pointer rests on an option (#365)', async () => {
    const select = createShrunkSelect();

    await open(select);
    const slot = menuOf(select).querySelector('slot')!;
    await userEvent.hover(optionNamed(select, 'Item 1'));
    slot.scrollTop = 500;
    await nextFrame();
    await wait(500);

    expect(slot.scrollTop).toBe(500);
  });

  it('should keep the position that ArrowDown reveals with the pointer away from the menu (#365)', async () => {
    const select = createShrunkSelect();
    // The page's corner, which no menu here covers.
    await commands.pointerMove(1, 1, 1);

    await open(select);
    const slot = menuOf(select).querySelector('slot')!;

    // From the first option, one press per option in view makes the first
    // option below the view active, so the last press is the reveal.
    const inView = Math.floor(
      slot.clientHeight / optionNamed(select, 'Item 0').offsetHeight,
    );
    await userEvent.keyboard('{ArrowDown}'.repeat(inView));

    const view = slot.getBoundingClientRect();
    const active = activeOf(select)!.getBoundingClientRect();
    const revealed = slot.scrollTop;
    await wait(500);

    expect([
      active.top >= view.top && active.bottom <= view.bottom,
      revealed > 0,
      slot.scrollTop,
    ]).toEqual([true, true, revealed]);
  });

  it('should be at least as wide as the field', async () => {
    const select = createPlacedSelect('top: 40px; left: 20px;');

    await open(select);
    const [field, menu] = rects(select);

    expect(menu.width).toBeGreaterThanOrEqual(field.width);
  });

  it('should align its start edge with the field’s', async () => {
    const select = createPlacedSelect('top: 40px; left: 20px;');
    optionNamed(select, 'Item 0').textContent = 'A label wider than the field';

    await open(select);
    const [field, menu] = rects(select);

    expect(menu.left).toBe(field.left);
  });

  it('should flip to the end edges at the inline end', async () => {
    const select = createPlacedSelect('top: 40px; right: 10px;');
    optionNamed(select, 'Item 0').style.inlineSize = '300px';

    await open(select);
    const [field, menu] = rects(select);

    expect(menu.right).toBe(field.right);
  });

  it('should mirror in an RTL document', async () => {
    document.documentElement.dir = 'rtl';
    onTestFinished(() => document.documentElement.removeAttribute('dir'));
    const select = createPlacedSelect('top: 40px; right: 20px;');
    optionNamed(select, 'Item 0').style.inlineSize = '300px';

    await open(select);
    const [field, menu] = rects(select);

    expect(menu.right).toBe(field.right);
  });

  it.skipIf(server.browser === 'firefox')(
    'should align an RTL select’s start edges in an LTR document',
    async () => {
      const select = createPlacedSelect('top: 40px; left: 400px;');
      select.dir = 'rtl';
      optionNamed(select, 'Item 0').style.inlineSize = '300px';

      await open(select);
      const [field, menu] = rects(select);

      expect(menu.right).toBe(field.right);
    },
  );

  // Firefox places the menu of an RTL select in an LTR document wrong. The row
  // fails when Firefox fixes it, and the documented limit goes then.
  it.runIf(server.browser === 'firefox')(
    'should read Firefox’s misplaced menu of an RTL select in an LTR document',
    async () => {
      const select = createPlacedSelect('top: 40px; left: 400px;');
      select.dir = 'rtl';
      optionNamed(select, 'Item 0').style.inlineSize = '300px';

      await open(select);
      const [field, menu] = rects(select);

      expect(menu.right).not.toBe(field.right);
    },
  );

  it.skipIf(server.browser === 'firefox')(
    'should align an LTR select’s start edges in an RTL document (#769)',
    async () => {
      setPageDirection('rtl');
      const select = createPlacedSelect('top: 40px; left: 600px;');
      select.dir = 'ltr';
      optionNamed(select, 'Item 0').textContent = OPTION_LABEL;

      await open(select);
      const [field, menu] = rects(select);

      expect(menu.left).toBe(field.left);
    },
  );

  // The same fault of Firefox in the other mixed direction.
  it.runIf(server.browser === 'firefox')(
    'should read Firefox’s misplaced menu of an LTR select in an RTL document (#769)',
    async () => {
      setPageDirection('rtl');
      const select = createPlacedSelect('top: 40px; left: 600px;');
      select.dir = 'ltr';
      optionNamed(select, 'Item 0').textContent = OPTION_LABEL;

      await open(select);
      const [field, menu] = rects(select);

      expect(menu.left).not.toBe(field.left);
    },
  );

  it('should be whole and take the hit inside a clipping, transformed ancestor', async () => {
    const clip = document.createElement('div');
    clip.style.cssText =
      'position: fixed; top: 40px; left: 20px; inline-size: 220px; block-size: 70px; overflow: hidden; transform: translateX(0);';
    document.body.append(clip);
    const select = createSelect({ parent: clip });
    select.style.inlineSize = '200px';

    await open(select);
    const option = optionNamed(select, 'Cherry');
    const [x, y] = centerOf(option);

    expect(document.elementFromPoint(x, y)).toBe(option);
  });

  it('should stay under its field after the page scrolls', async () => {
    addPageRule('body { block-size: 3000px; }');
    const select = createSelect();
    select.style.cssText = 'margin-block-start: 100px; inline-size: 200px;';

    await open(select);
    window.scrollTo(0, 30);
    await nextFrame();
    await nextFrame();
    const [field, menu] = rects(select);

    expect(menu.top).toBe(field.bottom);
  });

  it('should place each of two selects’ menus under its own field', async () => {
    const first = createPlacedSelect('top: 40px; left: 20px;');
    const second = createPlacedSelect('top: 40px; left: 400px;');

    await open(first);
    const [firstField, firstMenu] = rects(first);
    await open(second);
    const [secondField, secondMenu] = rects(second);

    expect([firstMenu.left, secondMenu.left]).toEqual([
      firstField.left,
      secondField.left,
    ]);
  });

  it('should close one select’s menu when another’s opens', async () => {
    const first = createPlacedSelect('top: 40px; left: 20px;');
    const second = createPlacedSelect('top: 40px; left: 400px;');

    await open(first);
    await open(second);

    expect([isOpen(first), isOpen(second)]).toEqual([false, true]);
  });
});

describe('mx-select color', () => {
  it('should draw its menu in the vibrant colour style while color is vibrant', () => {
    const select = createSelect();

    select.setAttribute('color', 'vibrant');

    expect(menuOf(select).matches(':state(vibrant)')).toBe(true);
  });

  it('should draw its menu in the standard colour style when color is removed', () => {
    const select = createSelect();
    select.setAttribute('color', 'vibrant');

    select.removeAttribute('color');

    expect(menuOf(select).matches(':state(vibrant)')).toBe(false);
  });
});

describe('mx-select notched outline part', () => {
  it("should hold the notched outline's three sections where the template includes them", () => {
    const select = createSelect();
    const outline = select.shadowRoot!.firstElementChild!;

    expect([
      outline.className,
      [...outline.children].map((section) => section.localName),
      outline.querySelectorAll('*').length,
    ]).toEqual(['notched-outline', ['div', 'div', 'div'], 3]);
  });
});

describe('mx-select outlined label and notch (#748)', () => {
  const LONG_LABEL = 'A label that is as long as the whole field and then some';

  function createOutlined(init: SelectInit, inlineSize = '300px'): Select {
    const select = createSelect(init);
    select.setAttribute('outlined', '');
    select.style.inlineSize = inlineSize;
    return select;
  }

  /** No value, one shorter than the label and one longer than it. */
  const CONTENT_VALUES = [undefined, 'Ann', 'Ann Smith-Jones'] as const;

  /**
   * A select that takes its width from its content, in a container with room
   * for it.
   */
  function createContentSized(value?: string, isOutlined = true): Select {
    const parent = document.createElement('div');
    parent.style.cssText =
      'display: flex; align-items: start; inline-size: 1000px;';
    document.body.append(parent);

    const select = createSelect({
      label: 'Email address',
      options: ['Ann', 'Ann Smith-Jones'],
      value,
      parent,
    });
    select.toggleAttribute('outlined', isOutlined);
    return select;
  }

  /** The room between the notch's sides and the drawn label's. */
  function getNotchPaddings(select: Select): readonly [number, number] {
    const notch = containerOf(select).children[1]!.getBoundingClientRect();
    const label = select.querySelector('[slot=label]')!.getBoundingClientRect();

    return [label.left - notch.left, notch.right - label.right];
  }

  /** The room after the value's cell, which the arrow's column takes. */
  function getValueEnd(select: Select): number {
    return (
      select.getBoundingClientRect().right -
      fieldOf(select).getBoundingClientRect().right
    );
  }

  /** The inline offset of the value's cell from the select's start. */
  function getValueStart(select: Select): number {
    return (
      fieldOf(select).getBoundingClientRect().left -
      select.getBoundingClientRect().left
    );
  }

  it("should fit the notch to the label after the label's text changes", async () => {
    const select = createOutlined({ value: 'Apple' });
    await nextPaint();

    select.querySelector('[slot=label]')!.textContent = 'Another, longer label';

    const { values } = await commands.resolveTokenContract({
      contract: 'text-field.outlined',
      state: 'default',
      tokens: ['label.populated.padding'],
    });
    const padding = Number.parseFloat(
      String(values['label.populated.padding']),
    );
    const [start, end] = getNotchPaddings(select);

    expect(start).toBeCloseTo(padding, 1);
    expect(end).toBeCloseTo(padding, 1);
  }, 120_000);

  it('should place the arrow of a select without a value where a label of one letter does, with a label as long as the field', async () => {
    const short = createOutlined({ label: 'A' });
    const long = createOutlined({ label: LONG_LABEL });
    await nextPaint();

    expect(getValueEnd(long)).toBeCloseTo(getValueEnd(short), 1);
  });

  it('should place the value after a leading icon where a label of one letter does, with a label as long as the field', async () => {
    const [short, long] = ['A', LONG_LABEL].map((label) => {
      const select = createOutlined({ label, value: 'Apple' });
      const icon = document.createElement('span');
      icon.slot = 'lead';
      icon.style.cssText =
        'display: inline-block; inline-size: 24px; block-size: 24px;';
      select.append(icon);
      return select;
    });
    await nextPaint();

    expect(getValueStart(long!)).toBeCloseTo(getValueStart(short!), 1);
  });

  it('should place the value where the filled select does when its notch ends past its edge', async () => {
    const init = { label: LONG_LABEL, value: 'Apple' };
    const outlined = createOutlined(init, '200px');
    const filled = createSelect(init);
    filled.style.inlineSize = '200px';
    await nextPaint();

    const notch = containerOf(outlined).children[1]!;

    expect(notch.getBoundingClientRect().right).toBeGreaterThan(
      outlined.getBoundingClientRect().right,
    );
    expect(getValueStart(outlined)).toBeCloseTo(getValueStart(filled), 1);
    expect(getValueEnd(outlined)).toBeCloseTo(getValueEnd(filled), 1);
  });

  it('should have room for the label at rest before the arrow when its content gives its width', async () => {
    const select = createOutlined({ label: 'A label at rest' }, 'max-content');
    await nextPaint();

    const label = select.querySelector('[slot=label]')!.getBoundingClientRect();

    expect(label.width).toBeGreaterThan(0);
    expect(label.right).toBeLessThanOrEqual(
      fieldOf(select).getBoundingClientRect().right + 0.5,
    );
  });

  it('should be as high as the filled select, and wider by at most its label, with a supporting text when its content gives its width', async () => {
    const pairs = CONTENT_VALUES.map((value) =>
      [true, false].map((isOutlined) => {
        const select = createContentSized(value, isOutlined);
        const support = document.createElement('span');
        support.slot = 'support';
        support.textContent = 'Supporting text';
        select.append(support);
        return select;
      }),
    );
    await nextPaint();

    const labelWidth = pairs[0]![0]!
      .querySelector('[slot=label]')!
      .getBoundingClientRect().width;

    for (const [outlined, filled] of pairs) {
      const box = outlined!.getBoundingClientRect();
      const filledBox = filled!.getBoundingClientRect();

      expect(box.height).toBeCloseTo(filledBox.height, 1);
      expect(box.width).toBeGreaterThanOrEqual(filledBox.width - 0.5);
      expect(box.width).toBeLessThanOrEqual(filledBox.width + labelWidth + 0.5);
    }
  });

  it('should be as wide with a value shorter than its label as without one when its content gives its width', async () => {
    const [empty, populated] = [undefined, 'Ann'].map((value) =>
      createContentSized(value),
    );
    await nextPaint();

    expect(populated!.getBoundingClientRect().width).toBeCloseTo(
      empty!.getBoundingClientRect().width,
      1,
    );
  });
});

describe('mx-select filled label room (#828)', () => {
  const LONG_LABEL = 'A label that is as long as the whole field and then some';

  type RoomInit = Readonly<{
    label: string;
    value?: string;
    isOutlined?: boolean;
    hasIcon?: boolean;
    support?: string;
    /** The host's inline size, which the select takes from its content by default. */
    inlineSize?: string;
    /** The inline size of the flex container that holds the select. */
    containerSize?: string;
  }>;

  function createRoomSelect({
    label,
    value,
    isOutlined = false,
    hasIcon = false,
    support,
    inlineSize = 'auto',
    containerSize = '1000px',
  }: RoomInit): Select {
    const parent = document.createElement('div');
    parent.style.cssText = `display: flex; align-items: start; inline-size: ${containerSize};`;
    document.body.append(parent);

    const select = createSelect({
      label,
      options: ['Ann', 'Ann Smith-Jones of the North'],
      value,
      parent,
    });
    select.toggleAttribute('outlined', isOutlined);
    select.style.inlineSize = inlineSize;

    if (hasIcon) {
      const icon = document.createElement('span');
      icon.slot = 'lead';
      icon.style.cssText =
        'display: inline-block; inline-size: 24px; block-size: 24px;';
      select.append(icon);
    }

    if (support) {
      const element = document.createElement('span');
      element.slot = 'support';
      element.textContent = support;
      select.append(element);
    }

    return select;
  }

  it.each([
    ['alone', false],
    ['beside a leading icon', true],
  ])(
    "should end the label at rest %s in the value's cell when its content gives its width",
    async (_, hasIcon) => {
      const select = createRoomSelect({ label: 'Email address', hasIcon });
      await nextPaint();

      const label = select
        .querySelector('[slot=label]')!
        .getBoundingClientRect();

      expect(label.width).toBeGreaterThan(0);
      expect(label.right).toBeLessThanOrEqual(
        fieldOf(select).getBoundingClientRect().right + 0.5,
      );
    },
  );

  const CONTENTS = [
    ['a label alone', {}],
    [
      'a leading icon and a supporting text',
      { hasIcon: true, support: 'Supporting text' },
    ],
  ] as const;

  it.each(
    CONTENTS.flatMap(([content, init]) =>
      ['1000px', '100px'].map(
        (containerSize) => [content, containerSize, init] as const,
      ),
    ),
  )(
    'should be as wide as the outlined select with %s in a container %s wide, without a value and with one shorter and one longer than its label',
    async (_, containerSize, init) => {
      const pairs = [undefined, 'Ann', 'Ann Smith-Jones of the North'].map(
        (value) =>
          [false, true].map((isOutlined) =>
            createRoomSelect({
              ...init,
              label: 'Email address',
              value,
              isOutlined,
              containerSize,
            }),
          ),
      );
      await nextPaint();

      for (const [filled, outlined] of pairs) {
        expect(filled!.getBoundingClientRect().width).toBeCloseTo(
          outlined!.getBoundingClientRect().width,
          1,
        );
      }
    },
  );

  it('should place the arrow of a select without a value where a label of one letter does, with a label longer than a select 200px wide', async () => {
    const [short, long] = ['A', LONG_LABEL].map((label) =>
      createRoomSelect({ label, inlineSize: '200px' }),
    );
    await nextPaint();

    const getValueEnd = (select: Select) =>
      select.getBoundingClientRect().right -
      fieldOf(select).getBoundingClientRect().right;

    expect(getValueEnd(long!)).toBeCloseTo(getValueEnd(short!), 1);
  });

  it.each([
    ['the value', false],
    ['the value after a leading icon', true],
  ])(
    'should place %s where a label of one letter does, with a label longer than a select 200px wide',
    async (_, hasIcon) => {
      const [short, long] = ['A', LONG_LABEL].map((label) =>
        createRoomSelect({
          label,
          value: 'Ann',
          hasIcon,
          inlineSize: '200px',
        }),
      );
      await nextPaint();

      const getValueStart = (select: Select) =>
        fieldOf(select).getBoundingClientRect().left -
        select.getBoundingClientRect().left;

      expect(getValueStart(long!)).toBeCloseTo(getValueStart(short!), 1);
    },
  );
});

describe('mx-select container height (#795)', () => {
  /** The cases of #795's properties 2 and 3: two heights and a line height. */
  const PLACE_CASES = [
    ['at 40px', { '--md-text-field-container-height': '40px' }, 40],
    ['at 72px', { '--md-text-field-container-height': '72px' }, 72],
    [
      'with an input line height of 30px',
      { '--md-text-field-input-line-height': '30px' },
      56,
    ],
  ] as const;

  /**
   * The cases of #795's property 1, each with the height that the container
   * takes under its custom properties.
   */
  const HEIGHT_CASES = [
    ...PLACE_CASES,
    [
      'with an input line height of 20px beside the arrow',
      { '--md-text-field-input-line-height': '20px' },
      56,
    ],
    [
      'with a leading icon of 40px',
      { '--md-text-field-leading-icon-size': '40px' },
      56,
    ],
  ] as const;

  type HeightInit = Readonly<{
    properties: Readonly<Record<string, string>>;
    isOutlined?: boolean;
    hasLabel?: boolean;
    value?: string;
    hasIcon?: boolean;
    isFocused?: boolean;
    isInError?: boolean;
    isDisabled?: boolean;
  }>;

  async function renderSelect({
    properties,
    isOutlined = false,
    hasLabel = true,
    value,
    hasIcon = false,
    isFocused = false,
    isInError = false,
    isDisabled = false,
  }: HeightInit): Promise<Select> {
    const select = createSelect({ label: hasLabel ? 'Fruit' : '', value });
    select.toggleAttribute('outlined', isOutlined);
    select.toggleAttribute('error', isInError);
    select.toggleAttribute('disabled', isDisabled);

    for (const [name, propertyValue] of Object.entries(properties)) {
      select.style.setProperty(name, propertyValue);
    }

    if (hasIcon) {
      // A box of 1em is as large as the size that the slot's font size gives
      // an icon.
      const icon = document.createElement('span');
      icon.slot = 'lead';
      icon.style.cssText =
        'display: inline-block; inline-size: 1em; block-size: 1em;';
      select.append(icon);
    }

    if (isFocused) {
      select.focus();
    }

    await nextPaint();
    await settleAnimations(select);

    return select;
  }

  /** The block offset of a box's centre from the select's centre. */
  function getCentreOffset(
    select: Select,
    top: number,
    height: number,
  ): number {
    const host = select.getBoundingClientRect();

    return top + height / 2 - (host.top + host.height / 2);
  }

  /**
   * The arrow is the host's `::after`, which has no box that a script reads.
   * It is a grid item at the start of the first row, so its top is the host's
   * top and its margin.
   */
  function getArrowCentreOffset(select: Select): number {
    const arrow = getComputedStyle(select, '::after');

    return getCentreOffset(
      select,
      select.getBoundingClientRect().top +
        Number.parseFloat(arrow.marginBlockStart),
      Number.parseFloat(arrow.blockSize),
    );
  }

  const STATES = [
    ['a label at rest', {}],
    ['a label and a value', { value: 'Apple' }],
    ['a value without a label', { hasLabel: false, value: 'Apple' }],
    ['a focused label', { isFocused: true }],
  ] as const;

  it.each(
    HEIGHT_CASES.flatMap(([name, properties, height]) =>
      [false, true].map(
        (isOutlined) =>
          [
            isOutlined ? 'outlined' : 'filled',
            height,
            name,
            isOutlined,
            properties,
          ] as const,
      ),
    ),
  )(
    'should make the %s container %ipx high %s, in each state, with and without a leading icon',
    async (_, height, __, isOutlined, properties) => {
      for (const [state, init] of STATES) {
        for (const hasIcon of [false, true]) {
          // oxlint-disable-next-line no-await-in-loop -- one select at a time keeps one focus
          const select = await renderSelect({
            ...init,
            properties,
            isOutlined,
            hasIcon,
          });

          expect(
            select.getBoundingClientRect().height,
            `${state}, ${hasIcon ? 'with' : 'without'} a leading icon`,
          ).toBeCloseTo(height, 1);

          select.remove();
        }
      }
    },
  );

  /** The populated label's middle and the value's line from the top edge. */
  const FILLED_PLACES = [
    [PLACE_CASES[0], 8, 16, 40],
    [PLACE_CASES[1], 16, 24, 48],
    [PLACE_CASES[2], 13, 21, 51],
  ] as const;

  it.each(
    FILLED_PLACES.map(
      ([[name, properties], ...places]) =>
        [name, properties, ...places] as const,
    ),
  )(
    'should centre the label of a filled select with a value in its band and start the value where the band ends, %s',
    async (_, properties, labelMiddle, valueStart, valueEnd) => {
      const select = await renderSelect({ properties, value: 'Apple' });
      const { top } = select.getBoundingClientRect();
      const label = select
        .shadowRoot!.querySelector('[part=label] slot')!
        .getBoundingClientRect();
      const value = fieldOf(select).getBoundingClientRect();

      expect(label.top + label.height / 2 - top, 'label').toBeCloseTo(
        labelMiddle,
        1,
      );
      expect(value.top - top, 'value start').toBeCloseTo(valueStart, 1);
      expect(value.bottom - top, 'value end').toBeCloseTo(valueEnd, 1);
    },
  );

  it.each(
    PLACE_CASES.flatMap(([name, properties]) =>
      [false, true].map(
        (isOutlined) =>
          [
            isOutlined ? 'outlined' : 'filled',
            name,
            isOutlined,
            properties,
          ] as const,
      ),
    ),
  )(
    'should centre the label at rest, the leading icon and the arrow of the %s select %s',
    async (_, __, isOutlined, properties) => {
      const [bare, withIcon] = await Promise.all(
        [false, true].map(
          async (hasIcon) =>
            await renderSelect({ properties, isOutlined, hasIcon }),
        ),
      );
      const offsetOf = (select: Select, selector: string) => {
        const { top, height } = select
          .shadowRoot!.querySelector(selector)!
          .getBoundingClientRect();

        return getCentreOffset(select, top, height);
      };

      expect(offsetOf(bare!, '[part=label] slot'), 'label').toBeCloseTo(0, 1);
      expect(
        offsetOf(withIcon!, '[part=label] slot'),
        'label with a leading icon',
      ).toBeCloseTo(0, 1);
      expect(offsetOf(withIcon!, '[part=lead]'), 'leading icon').toBeCloseTo(
        0,
        1,
      );
      expect(getArrowCentreOffset(bare!), 'arrow').toBeCloseTo(0, 1);
    },
  );

  it.each(PLACE_CASES)(
    'should place the label of an outlined select with a value on the top edge where it is by default, %s',
    async (_, properties) => {
      const [select, reference] = await Promise.all(
        [properties, {}].map(
          async (selectProperties) =>
            await renderSelect({
              properties: selectProperties,
              isOutlined: true,
              value: 'Apple',
            }),
        ),
      );
      const getLabelCentre = (element: Select) => {
        const label = element
          .shadowRoot!.querySelector('[part=label] slot')!
          .getBoundingClientRect();

        return (
          label.top + label.height / 2 - element.getBoundingClientRect().top
        );
      };

      expect(getLabelCentre(select!)).toBeCloseTo(
        getLabelCentre(reference!),
        1,
      );
    },
  );

  describe('without a label (#1087)', () => {
    /** The block offsets of the edges of the value's line from the top edge. */
    function readLine(select: Select): readonly [number, number] {
      const { top } = select.getBoundingClientRect();
      const line = fieldOf(select).getBoundingClientRect();

      return [line.top - top, line.bottom - top];
    }

    /** The states of a select that the rows read. */
    const UNLABELLED_STATES = [
      ['at rest', {}],
      ['with a value', { value: 'Apple' }],
      ['focused', { isFocused: true }],
      ['focused with a value', { value: 'Apple', isFocused: true }],
      ['in error', { isInError: true }],
      ['in error with a value', { value: 'Apple', isInError: true }],
      ['disabled', { isDisabled: true }],
      ['disabled with a value', { value: 'Apple', isDisabled: true }],
    ] as const;

    it.each([['at 56px', {}, 56], ...PLACE_CASES] as const)(
      "should place the value's line of a filled select where an outlined one has it, %s, in each state",
      async (_, properties) => {
        for (const [state, init] of UNLABELLED_STATES) {
          const lines: Array<readonly [number, number]> = [];

          for (const isOutlined of [false, true]) {
            // oxlint-disable-next-line no-await-in-loop -- one select at a time keeps one focus
            const select = await renderSelect({
              ...init,
              properties,
              isOutlined,
              hasLabel: false,
            });

            lines.push(readLine(select));
            select.remove();
          }

          const [filled, outlined] = lines;

          expect(filled![0], `${state}, start`).toBeCloseTo(outlined![0], 1);
          expect(filled![1], `${state}, end`).toBeCloseTo(outlined![1], 1);
        }
      },
    );

    it("should move the value's line of a filled select when a label is added and removed", async () => {
      const select = await renderSelect({
        properties: {},
        hasLabel: false,
        value: 'Apple',
      });
      const expectLine = (state: string, start: number, end: number) => {
        const [top, bottom] = readLine(select);

        expect(top, `${state}, start`).toBeCloseTo(start, 1);
        expect(bottom, `${state}, end`).toBeCloseTo(end, 1);
      };

      expectLine('without a label', 16, 40);

      const label = document.createElement('span');
      label.slot = 'label';
      label.textContent = 'Fruit';
      select.append(label);
      await nextPaint();
      expectLine('with a label', 24, 48);

      label.remove();
      await nextPaint();
      expectLine('after the label is removed', 16, 40);
    });
  });
});

describe.each(['filled', 'outlined'])(
  'mx-select %s supporting row (#784)',
  (variant) => {
    /** One word that has no break opportunity, so no column narrows it. */
    const LONG_WORD = 'Zugangsberechtigungsnachweis';

    type SupportedInit = SelectInit &
      Readonly<{ support?: string; hasIcon?: boolean; inlineSize?: string }>;

    function createSupported({
      support,
      hasIcon = false,
      inlineSize = '300px',
      ...init
    }: SupportedInit): Select {
      const select = createSelect(init);
      select.toggleAttribute('outlined', variant === 'outlined');
      select.style.inlineSize = inlineSize;

      if (support) {
        const element = document.createElement('span');
        element.slot = 'support';
        element.textContent = support;
        select.append(element);
      }

      if (hasIcon) {
        const icon = document.createElement('span');
        icon.slot = 'lead';
        icon.style.cssText =
          'display: inline-block; inline-size: 24px; block-size: 24px;';
        select.append(icon);
      }

      return select;
    }

    /** A container that has room for a select that takes its width from its content. */
    function createRoomyParent(): HTMLElement {
      const parent = document.createElement('div');
      parent.style.cssText =
        'display: flex; align-items: start; inline-size: 1000px;';
      document.body.append(parent);
      return parent;
    }

    function getSlotted(select: Select, slot: string): DOMRect {
      return select.querySelector(`[slot=${slot}]`)!.getBoundingClientRect();
    }

    it('should lay out the supporting text alike without a value and with one longer than the select', async () => {
      const value = 'Ann Smith-Jones of the Northern Department';
      const texts = [undefined, value].map((selected) =>
        createSupported({
          options: [value],
          value: selected,
          support: 'At least 8 characters',
          inlineSize: '200px',
        }),
      );
      await nextPaint();

      const [empty, populated] = texts.map((select) => {
        const { left } = select.getBoundingClientRect();
        const text = getSlotted(select, 'support');

        return [text.left - left, text.right - left, text.height];
      });

      for (const [index, place] of populated!.entries()) {
        expect(place).toBeCloseTo(empty![index]!, 1);
      }
    });

    it.each([
      ['without a value', undefined],
      ['with a value', 'Apple'],
    ])(
      'should keep the label, the icon and the value in place beside a supporting text, %s',
      async (_, value) => {
        const [plain, supported] = [undefined, LONG_WORD].map((support) =>
          createSupported({ value, support, hasIcon: true }),
        );
        await nextPaint();

        // The value's cell ends where the gap before the arrow starts.
        const [expected, actual] = [plain!, supported!].map((select) => {
          const { left } = select.getBoundingClientRect();

          return [
            getSlotted(select, 'label'),
            getSlotted(select, 'lead'),
            fieldOf(select).getBoundingClientRect(),
          ].flatMap((box) => [box.left - left, box.right - left]);
        });

        for (const [index, place] of actual!.entries()) {
          expect(place).toBeCloseTo(expected![index]!, 1);
        }
      },
    );

    it('should keep the supporting text on one line when its content gives its width', async () => {
      const support = 'A supporting text of some words';
      const wide = createSupported({ support, inlineSize: '1000px' });
      const sized = createSupported({
        support,
        inlineSize: 'auto',
        parent: createRoomyParent(),
      });
      await nextPaint();

      expect(sized.getBoundingClientRect().width).toBeLessThan(500);
      expect(sized.getBoundingClientRect().height).toBeCloseTo(
        wide.getBoundingClientRect().height,
        1,
      );
    });

    it('should be as wide with a value shorter than its supporting text as without one when its content gives its width', async () => {
      const [empty, populated] = [undefined, 'Ann'].map((value) =>
        createSupported({
          options: ['Ann'],
          value,
          label: 'Name',
          support: 'At least 8 characters',
          inlineSize: 'auto',
          parent: createRoomyParent(),
        }),
      );
      await nextPaint();

      expect(populated!.getBoundingClientRect().width).toBeCloseTo(
        empty!.getBoundingClientRect().width,
        1,
      );
    });

    it('should be as wide with a supporting text shorter than its value as without one when its content gives its width', async () => {
      const value = 'Ann Smith-Jones of the Northern Department';
      const [plain, supported] = [undefined, 'At least 8 characters'].map(
        (support) =>
          createSupported({
            options: [value],
            value,
            label: 'Name',
            support,
            inlineSize: 'auto',
            parent: createRoomyParent(),
          }),
      );
      await nextPaint();

      expect(supported!.getBoundingClientRect().width).toBeCloseTo(
        plain!.getBoundingClientRect().width,
        1,
      );
    });

    it('should have the box of the supporting text reach both edges of the select', async () => {
      const select = createSupported({ support: 'Supporting text' });
      await nextPaint();

      const box = select.getBoundingClientRect();
      const part = select
        .shadowRoot!.querySelector('[part=support]')!
        .getBoundingClientRect();

      expect(part.left - box.left).toBeCloseTo(0, 1);
      expect(box.right - part.right).toBeCloseTo(0, 1);
    });

    it.each([0, 40])(
      "should start the supporting text at a page's inline-start padding of %ipx on its part",
      async (padding) => {
        const style = document.createElement('style');
        style.textContent = `mx-select::part(support) { padding-inline-start: ${padding}px }`;
        document.body.append(style);
        const select = createSupported({ support: 'Supporting text' });
        await nextPaint();

        expect(
          getSlotted(select, 'support').left -
            select.getBoundingClientRect().left,
        ).toBeCloseTo(padding, 1);
      },
    );

    it.runIf(variant === 'outlined')(
      'should have room for the label at rest beside a leading icon and a supporting text when its content gives its width',
      async () => {
        const select = createSupported({
          label: 'A label that is as long as the whole field and then some',
          support: LONG_WORD,
          hasIcon: true,
          inlineSize: 'auto',
          parent: createRoomyParent(),
        });
        await nextPaint();

        expect(getSlotted(select, 'label').right).toBeLessThanOrEqual(
          fieldOf(select).getBoundingClientRect().right + 0.5,
        );
      },
    );
  },
);

/** Records the errors that listeners report while `run` runs. */
function recordErrors(run: () => void): unknown[] {
  const errors: unknown[] = [];
  const onError = (event: ErrorEvent) => {
    errors.push(event.error);
  };

  window.addEventListener('error', onError);
  try {
    run();
  } finally {
    window.removeEventListener('error', onError);
  }

  return errors;
}

describe('mx-select out of the document', () => {
  it("should report no error at a click() of its label's element", () => {
    const select = createSelect();
    select.remove();
    const label = select.querySelector<HTMLElement>('[slot=label]')!;

    expect(
      recordErrors(() => {
        label.click();
      }),
    ).toStrictEqual([]);
  });
});

/** What a select says of its menu, beside whether the menu is open. */
function readMenuState(select: Select) {
  const innards = internals(select);

  return {
    isMenuOpen: isOpen(select),
    ariaExpanded: innards.ariaExpanded,
    open: select.matches(':state(open)'),
    activeDescendant: innards.ariaActiveDescendantElement,
    activeOption: activeOf(select),
  };
}

const CLOSED = {
  isMenuOpen: false,
  ariaExpanded: 'false',
  open: false,
  activeDescendant: null,
  activeOption: undefined,
};

/** The state of a select whose open menu has its first option active. */
function openStateOf(select: Select) {
  return {
    isMenuOpen: true,
    ariaExpanded: 'true',
    open: true,
    activeDescendant: optionsOf(select)[0],
    activeOption: optionsOf(select)[0],
  };
}

/** Opens the menu by a press that leaves the focus where it was. */
async function pressWithoutFocus(select: Select): Promise<void> {
  select.addEventListener('mousedown', (event) => event.preventDefault());
  await press(fieldOf(select));
}

describe('mx-select that leaves its place while its menu is open (#1017)', () => {
  /** A select in a parent of its own, and an empty element beside that. */
  const createPlaces = () => {
    const parent = document.createElement('div');
    const target = document.createElement('div');
    document.body.append(parent, target);

    return { parent, target, select: createSelect({ parent }) };
  };

  type Places = Readonly<ReturnType<typeof createPlaces>>;

  const LEAVES: ReadonlyArray<readonly [string, (places: Places) => void]> = [
    ['is removed', ({ select }) => select.remove()],
    ['is removed with its parent', ({ parent }) => parent.remove()],
    [
      'is appended to another parent',
      ({ select, target }) => target.append(select),
    ],
    [
      'is appended to another place with its parent',
      ({ parent, target }) => target.append(parent),
    ],
  ];

  describe.each([
    ['with the focus', true, focusAndOpen],
    ['without the focus', false, pressWithoutFocus],
  ] as const)('%s', (_, hasFocus, openMenu) => {
    const openInPlace = async () => {
      const places = createPlaces();
      await openMenu(places.select);

      expect({
        ...readMenuState(places.select),
        hasFocus: document.activeElement === places.select,
      }).toEqual({ ...openStateOf(places.select), hasFocus });

      return places;
    };

    it.each(LEAVES)(
      'should say that its menu is closed as the call returns when it %s',
      async (_name, leave) => {
        const places = await openInPlace();

        leave(places);

        expect(readMenuState(places.select)).toEqual(CLOSED);
      },
    );

    it('should open on ArrowDown, and say so, after it is appended to another parent', async () => {
      const { select, target } = await openInPlace();
      target.append(select);

      await focusAndOpen(select);

      expect(readMenuState(select)).toEqual(openStateOf(select));
    });

    // The browsers differ: Chromium keeps the menu open, and Firefox closes it.
    it.runIf('moveBefore' in Element.prototype)(
      'should say what its menu is as moveBefore() returns',
      async () => {
        const { select, target } = await openInPlace();

        target.moveBefore(select, null);

        expect(readMenuState(select)).toEqual(
          isOpen(select) ? openStateOf(select) : CLOSED,
        );
      },
    );
  });
});

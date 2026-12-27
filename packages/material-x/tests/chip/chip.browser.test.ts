/**
 * The chips' behaviour outside a set (`repo:RD-154`): the filter chip's
 * `aria-pressed`, disabled chips, the press targets, activation, the input
 * chip's removal, its presses from one button to the other (`repo:RD-227`),
 * its buttons' tab stops and arrows, a change of `selected`,
 * reduced motion and the remove-only input chip, the names and the descriptions
 * that the page and a tooltip give a chip (#950), and the assist chip's menu
 * as its page opens it. The set's rows are in `chip-set.browser.test.ts`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/chip/assist-chip.ts';
import '../../src/chip/chip-set.ts';
import '../../src/chip/filter-chip.ts';
import type FilterChip from '../../src/chip/filter-chip.ts';
import '../../src/chip/input-chip.ts';
import type InputChip from '../../src/chip/input-chip.ts';
import '../../src/chip/suggestion-chip.ts';
import '../../src/menu/menu-item.ts';
import '../../src/menu/menu.ts';
import '../../src/tooltip/tooltip.ts';
import {
  centreOf,
  clickCentre,
  nextFrame,
  pressFocuses,
  setReducedMotion,
  settleAnimations,
  slotChanged,
} from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import {
  addMenuListeners,
  ANCHOR_RULE,
  AWAY,
  cornerOf,
  isOpen,
  lowerCornerOf,
  MENU,
  openAfterClicks,
  openAfterPresses,
  press,
  pressAndLeave,
  pressEnter,
} from '../menu/menu-opener.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';
import {
  type Point,
  pressAcross,
  putInSummary,
  recordPresses,
} from '../support/press-across.ts';

const BUTTON_CHIPS = [
  'mx-assist-chip',
  'mx-suggestion-chip',
  'mx-filter-chip',
] as const;

const CHIPS = [...BUTTON_CHIPS, 'mx-input-chip'] as const;

type ChipTag = (typeof CHIPS)[number];

/** The events of a chip that a page listens for. */
const EVENT_TYPES = ['click', 'input', 'change', 'remove'] as const;

let listeners = new AbortController();

afterEach(async () => {
  listeners.abort();
  listeners = new AbortController();
  await commands.pointerRelease().catch(() => {});
});

/** Connects `html` in a `<div id="fixture">` and returns the div. */
function mount(html: string): HTMLElement {
  const fixture = document.createElement('div');
  fixture.id = 'fixture';
  fixture.innerHTML = html;
  document.body.append(fixture);

  return fixture;
}

/** A chip of `tag` with `label`, connected alone. */
async function createChip<T extends HTMLElement = HTMLElement>(
  tag: ChipTag,
  attributes = '',
  label = 'Ping Qiang',
): Promise<T> {
  const removeLabel =
    tag === 'mx-input-chip' && !attributes.includes('removelabel')
      ? ` removelabel="Remove ${label}"`
      : '';
  const chip = mount(`<${tag}${removeLabel} ${attributes}>${label}</${tag}>`)
    .firstElementChild as T;
  await slotChanged();
  await nextFrame();

  return chip;
}

/** The chip's button: the assist, filter and suggestion chip's only one, the input chip's primary one. */
function buttonOf(chip: Element): HTMLButtonElement {
  return chip.shadowRoot!.querySelector<HTMLButtonElement>('[part="impl"]')!;
}

function removeButtonOf(chip: Element): HTMLButtonElement {
  return chip.shadowRoot!.querySelector<HTMLButtonElement>('[part="remove"]')!;
}

/** The focused element, inside shadow trees. */
function focused(): Element | null {
  let active = document.activeElement;

  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }

  return active;
}

/** The types of the chip's events that reach `target`, in order. */
function recordEvents(target: EventTarget): string[] {
  const log: string[] = [];

  for (const type of EVENT_TYPES) {
    target.addEventListener(
      type,
      () => {
        log.push(type);
      },
      { signal: listeners.signal },
    );
  }

  return log;
}

/** A press and release of the pointer at a viewport point. */
async function pressAt(x: number, y: number): Promise<void> {
  await commands.pointerPress(x, y);
  await commands.pointerRelease();
  await nextFrame();
}

/** The box that draws the chip: its button, or the input chip's host. */
function boxOf(chip: HTMLElement): DOMRect {
  return (
    chip.localName === 'mx-input-chip' ? chip : buttonOf(chip)
  ).getBoundingClientRect();
}

describe('mx-filter-chip aria-pressed', () => {
  it('should set aria-pressed to false without selected', async () => {
    const chip = await createChip('mx-filter-chip');

    expect(buttonOf(chip).getAttribute('aria-pressed')).toBe('false');
  });

  it('should set aria-pressed to true with selected', async () => {
    const chip = await createChip('mx-filter-chip', 'selected');

    expect(buttonOf(chip).getAttribute('aria-pressed')).toBe('true');
  });

  it('should follow a change of selected with aria-pressed', async () => {
    const chip = await createChip<FilterChip>('mx-filter-chip');
    const values: Array<string | null> = [];

    chip.selected = true;
    values.push(buttonOf(chip).getAttribute('aria-pressed'));
    chip.selected = false;
    values.push(buttonOf(chip).getAttribute('aria-pressed'));

    expect(values).toEqual(['true', 'false']);
  });
});

describe.each(CHIPS)('%s disabled', (tag) => {
  it('should disable its native buttons', async () => {
    const chip = await createChip(tag, 'disabled');
    const buttons = [...chip.shadowRoot!.querySelectorAll('button')];

    expect(buttons.map((button) => button.disabled)).toEqual(
      buttons.map(() => true),
    );
  });

  it('should fire nothing at a real click', async () => {
    const chip = await createChip(tag, 'disabled');
    const log = recordEvents(chip);

    await pressAt(...centreOf(buttonOf(chip)));

    expect(log).toEqual([]);
  });

  it('should fire nothing at Enter after focus()', async () => {
    const chip = await createChip(tag, 'disabled');
    const log = recordEvents(chip);

    chip.focus();
    await userEvent.keyboard('{Enter}');

    expect(log).toEqual([]);
  });
});

describe('mx-input-chip disabled remove button', () => {
  it('should fire no remove at a real click on the remove button', async () => {
    const chip = await createChip('mx-input-chip', 'disabled');
    const log = recordEvents(chip);

    await pressAt(...centreOf(removeButtonOf(chip)));

    expect(log).toEqual([]);
  });

  it('should fire no remove at Backspace after focus()', async () => {
    const chip = await createChip('mx-input-chip', 'disabled');
    const log = recordEvents(chip);

    removeButtonOf(chip).focus();
    await userEvent.keyboard('{Backspace}');

    expect(log).toEqual([]);
  });
});

describe.each(CHIPS)('%s press target', (tag) => {
  // An input chip's remove button takes presses in its own target at the
  // end, so the press goes 20px from the start.
  const xOf = (rect: DOMRect) =>
    tag === 'mx-input-chip' ? rect.left + 20 : rect.left + rect.width / 2;

  it('should activate the chip at a press 7px above its box', async () => {
    const chip = await createChip(tag);
    const rect = boxOf(chip);
    const log = recordEvents(chip);

    await pressAt(xOf(rect), rect.top - 7);

    expect(log[0]).toBe('click');
  });

  it('should activate the chip at a press 7px below its box', async () => {
    const chip = await createChip(tag);
    const rect = boxOf(chip);
    const log = recordEvents(chip);

    await pressAt(xOf(rect), rect.bottom + 7);

    expect(log[0]).toBe('click');
  });
});

describe('mx-input-chip press targets', () => {
  it('should fire remove and no click at a press 20px from the remove icon toward the label', async () => {
    const chip = await createChip('mx-input-chip');
    const [x, y] = centreOf(removeButtonOf(chip));
    const log = recordEvents(chip);

    await pressAt(x - 20, y);

    expect(log).toEqual(['remove']);
  });

  it('should be 88px wide with a one-letter label', async () => {
    const chip = await createChip('mx-input-chip', '', 'A');

    expect(chip.getBoundingClientRect().width).toBe(88);
  });
});

describe.each(CHIPS)('%s activation', (tag) => {
  const expected =
    tag === 'mx-filter-chip' ? ['click', 'input', 'change'] : ['click'];

  it(`should fire ${expected.join(', ')} at a real click`, async () => {
    const chip = await createChip(tag);
    const log = recordEvents(chip);

    await clickCentre(buttonOf(chip));

    expect(log).toEqual(expected);
  });

  it(`should fire ${expected.join(', ')} at a real Enter`, async () => {
    const chip = await createChip(tag);
    const log = recordEvents(chip);

    chip.focus();
    await userEvent.keyboard('{Enter}');

    expect(log).toEqual(expected);
  });

  it(`should fire ${expected.join(', ')} at a real Space`, async () => {
    const chip = await createChip(tag);
    const log = recordEvents(chip);

    chip.focus();
    await userEvent.keyboard(' ');

    expect(log).toEqual(expected);
  });

  it('should fire click at the host itself', async () => {
    const chip = await createChip(tag);
    const targets: Array<EventTarget | null> = [];
    chip.addEventListener(
      'click',
      (event) => {
        targets.push(event.target);
      },
      { signal: listeners.signal },
    );

    await clickCentre(buttonOf(chip));

    expect(targets).toEqual([chip]);
  });

  it(`should fire ${expected.join(', ')} at the host and the document at click() on the host`, async () => {
    const chip = await createChip(tag);
    const log = recordEvents(chip);
    const pageLog = recordEvents(document);

    chip.click();

    expect({ host: log, page: pageLog }).toEqual({
      host: expected,
      page: expected,
    });
  });
});

describe('mx-input-chip click() with listeners added before the definition', () => {
  /**
   * An input chip with `attributes` whose host has the page's listeners from
   * before its upgrade. It is made in a document without the definition, and
   * upgraded when it is connected here, as a page defines the element after
   * rendering it.
   */
  async function createUpgraded(attributes: string) {
    const inert = document.implementation.createHTMLDocument();
    inert.body.innerHTML = `<mx-input-chip removelabel="Remove Ping" ${attributes}>Ping</mx-input-chip>`;
    const chip = inert.body.firstElementChild as InputChip;
    const log = recordEvents(chip);
    const isUpgradedEarly =
      chip instanceof customElements.get('mx-input-chip')!;
    mount('').append(document.adoptNode(chip));
    await slotChanged();
    await nextFrame();

    return { chip, log, isUpgradedEarly };
  }

  it('should fire one click at the host and the document at click() on the host', async () => {
    const { chip, log, isUpgradedEarly } = await createUpgraded('');
    const pageLog = recordEvents(document);

    chip.click();

    expect({ isUpgradedEarly, host: log, page: pageLog }).toEqual({
      isUpgradedEarly: false,
      host: ['click'],
      page: ['click'],
    });
  });

  it('should fire nothing at the host and the document at click() on a remove-only host', async () => {
    const { chip, log, isUpgradedEarly } = await createUpgraded('removeonly');
    const pageLog = recordEvents(document);

    chip.click();

    expect({ isUpgradedEarly, host: log, page: pageLog }).toEqual({
      isUpgradedEarly: false,
      host: [],
      page: [],
    });
  });
});

describe('mx-input-chip disabled host', () => {
  it('should fire nothing at the host and the document at click() on the host', async () => {
    const chip = await createChip('mx-input-chip', 'disabled');
    const log = recordEvents(chip);
    const pageLog = recordEvents(document);

    chip.click();

    expect({ host: log, page: pageLog }).toEqual({ host: [], page: [] });
  });
});

describe('mx-filter-chip activation', () => {
  it.each([
    ['a real click', false],
    ['a real click', true],
    ['Enter', false],
    ['Space', true],
  ] as const)(
    'should keep selected at %s with selected %s',
    async (input, selected) => {
      const chip = await createChip<FilterChip>(
        'mx-filter-chip',
        selected ? 'selected' : '',
      );
      const log = recordEvents(chip);

      if (input === 'a real click') {
        await clickCentre(buttonOf(chip));
      } else {
        chip.focus();
        await userEvent.keyboard(input === 'Enter' ? '{Enter}' : ' ');
      }

      expect({ log, selected: chip.selected }).toEqual({
        log: ['click', 'input', 'change'],
        selected,
      });
    },
  );

  it('should fire neither input nor change when a listener prevents the click', async () => {
    const chip = await createChip<FilterChip>('mx-filter-chip');
    const log = recordEvents(chip);
    chip.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
      },
      { signal: listeners.signal },
    );

    await clickCentre(buttonOf(chip));

    expect(log).toEqual(['click']);
  });
});

describe('mx-input-chip removal', () => {
  /** The `remove` events that reach the host, with their flags. */
  function recordRemoves(chip: HTMLElement): Array<Readonly<object>> {
    const removes: Array<Readonly<object>> = [];
    chip.addEventListener(
      'remove',
      (event) => {
        removes.push({
          target: event.target,
          bubbles: event.bubbles,
          cancelable: event.cancelable,
        });
      },
      { signal: listeners.signal },
    );

    return removes;
  }

  it('should fire one remove at the host, which bubbles and is not cancelable, at a real click on the remove button', async () => {
    const chip = await createChip('mx-input-chip');
    const removes = recordRemoves(chip);

    await clickCentre(removeButtonOf(chip));

    expect(removes).toEqual([
      { target: chip, bubbles: true, cancelable: false },
    ]);
  });

  it('should fire no click at the host at a real click on the remove button', async () => {
    const chip = await createChip('mx-input-chip');
    const log = recordEvents(chip);

    await clickCentre(removeButtonOf(chip));

    expect(log).toEqual(['remove']);
  });

  it.each([
    ['Enter', '{Enter}'],
    ['Space', ' '],
  ])(
    'should fire one remove and no click at %s on the focused remove button',
    async (_, keys) => {
      const chip = await createChip('mx-input-chip');
      const log = recordEvents(chip);

      removeButtonOf(chip).focus();
      await userEvent.keyboard(keys);

      expect(log).toEqual(['remove']);
    },
  );

  describe.each([
    ['primary', buttonOf],
    ['remove', removeButtonOf],
  ] as const)('on the focused %s button', (_, find) => {
    it.each(['Backspace', 'Delete'])(
      'should fire one remove at %s',
      async (key) => {
        const chip = await createChip('mx-input-chip');
        const log = recordEvents(chip);

        find(chip).focus();
        await userEvent.keyboard(`{${key}}`);

        expect(log).toEqual(['remove']);
      },
    );

    it.each(['Backspace', 'Delete'])(
      "should prevent %s's default",
      async (key) => {
        const chip = await createChip('mx-input-chip');
        const prevented: boolean[] = [];
        document.addEventListener(
          'keydown',
          (event) => {
            prevented.push(event.defaultPrevented);
          },
          { signal: listeners.signal },
        );

        find(chip).focus();
        await userEvent.keyboard(`{${key}}`);

        expect(prevented).toEqual([true]);
      },
    );
  });

  it('should leave the chip in the document after remove', async () => {
    const chip = await createChip('mx-input-chip');
    const log = recordEvents(chip);

    await clickCentre(removeButtonOf(chip));

    expect({ log, isConnected: chip.isConnected }).toEqual({
      log: ['remove'],
      isConnected: true,
    });
  });

  it('should give the remove button removelabel as its name', async () => {
    const chip = await createChip(
      'mx-input-chip',
      'removelabel="Remove Ping Qiang"',
    );

    expect(removeButtonOf(chip).getAttribute('aria-label')).toBe(
      'Remove Ping Qiang',
    );
  });
});

describe('mx-input-chip press across its buttons', () => {
  type Place = 'primary' | 'remove' | 'edge';

  // An edge wide enough for a press, which neither button takes.
  const EDGE = 'style="border-width: 14px; block-size: 80px"';

  const ACROSS = [
    ['primary', 'remove'],
    ['remove', 'primary'],
  ] as const satisfies ReadonlyArray<readonly [Place, Place]>;

  function pointAt(chip: HTMLElement, place: Place): Point {
    if (place === 'remove') {
      return centreOf(removeButtonOf(chip));
    }

    const { left } = (
      place === 'edge' ? chip : buttonOf(chip)
    ).getBoundingClientRect();
    const [, y] = centreOf(chip);

    return [left + (place === 'edge' ? 5 : 16), y];
  }

  async function slide(chip: HTMLElement, from: Place, to: Place) {
    await pressAcross(pointAt(chip, from), pointAt(chip, to));
  }

  describe.each<
    Readonly<{
      name: string;
      attributes: string;
      presses: ReadonlyArray<readonly [Place, Place]>;
    }>
  >([
    { name: 'with a primary action', attributes: '', presses: ACROSS },
    { name: 'with removeonly', attributes: 'removeonly', presses: ACROSS },
    {
      name: 'at its edge',
      attributes: EDGE,
      presses: [
        ['edge', 'remove'],
        ['remove', 'edge'],
      ],
    },
  ])('$name', ({ attributes, presses }) => {
    it.each(presses)(
      'should fire nothing on the chip for a press from %s to %s',
      async (from, to) => {
        const chip = await createChip('mx-input-chip', attributes);
        const log = recordPresses(chip, EVENT_TYPES);

        await slide(chip, from, to);

        expect(log.host).toEqual([]);
      },
    );

    it.each(presses)(
      "should fire one click on the chip's parent for a press from %s to %s",
      async (from, to) => {
        const chip = await createChip('mx-input-chip', attributes);
        const log = recordPresses(chip, EVENT_TYPES);

        await slide(chip, from, to);

        expect(log.above).toEqual([chip.parentElement]);
      },
    );
  });

  it.each([
    ['edge', 'edge'],
    ['edge', 'primary'],
    ['primary', 'edge'],
  ] as const)(
    'should fire one click on the chip for a press from %s to %s',
    async (from, to) => {
      const chip = await createChip('mx-input-chip', EDGE);
      const log = recordPresses(chip, EVENT_TYPES);

      await slide(chip, from, to);

      expect(log).toEqual({ host: ['click'], above: [chip] });
    },
  );

  it.each([
    ['open', 'the page lets the click be', false],
    ['keep closed', 'a capture listener above cancels the clicks', true],
  ] as const)(
    'should %s the details whose summary holds the chip when %s',
    async (_, __, isCancelled) => {
      const chip = await createChip('mx-input-chip');
      const details = await putInSummary(chip, isCancelled);

      await slide(chip, 'remove', 'primary');

      expect(details.open).toBe(!isCancelled);
    },
  );

  it.each(ACROSS)(
    'should fire nothing for a press from %s to %s on a chip disabled after such a press',
    async (from, to) => {
      const chip = await createChip<InputChip>('mx-input-chip');
      await slide(chip, from, to);
      chip.disabled = true;
      await nextFrame();
      const log = recordPresses(chip, EVENT_TYPES);

      await slide(chip, from, to);

      expect(log).toEqual({ host: [], above: [] });
    },
  );

  // A press on a disabled button is hidden from the chip, and one on its edge
  // isn't, so the chip sees where the second press ends and not its start.
  it('should fire nothing for a press from primary to the edge on a chip disabled after a press from remove to a place outside it', async () => {
    const chip = await createChip<InputChip>('mx-input-chip', EDGE);
    const [x, y] = centreOf(chip);
    await pressAcross(pointAt(chip, 'remove'), [x, y + 200]);
    chip.disabled = true;
    await nextFrame();
    const log = recordPresses(chip, EVENT_TYPES);

    await slide(chip, 'primary', 'edge');

    expect(log).toEqual({ host: [], above: [] });
  });

  /** Stops the events of `types` above the chip, as a page's listener can. */
  function hideFrom(chip: HTMLElement, types: readonly string[]): void {
    for (const type of types) {
      chip.parentElement!.addEventListener(
        type,
        (event) => {
          event.stopPropagation();
        },
        { capture: true },
      );
    }
  }

  it('should fire one click at a press on primary whose mouse events the page stops, after such a press', async () => {
    const chip = await createChip('mx-input-chip');
    await slide(chip, 'remove', 'primary');
    hideFrom(chip, ['mousedown', 'mouseup']);
    const log = recordPresses(chip, EVENT_TYPES);

    await slide(chip, 'primary', 'primary');

    expect(log).toEqual({ host: ['click'], above: [chip] });
  });

  it('should fire one remove at a press on remove whose mousedown the page stops, after a press on primary', async () => {
    const chip = await createChip('mx-input-chip');
    await slide(chip, 'primary', 'primary');
    hideFrom(chip, ['mousedown']);
    const log = recordPresses(chip, EVENT_TYPES);

    await slide(chip, 'remove', 'remove');

    expect(log).toEqual({ host: ['remove'], above: [] });
  });

  it('should fire one click at click() after such a press', async () => {
    const chip = await createChip('mx-input-chip');
    await slide(chip, 'remove', 'primary');
    const log = recordPresses(chip, EVENT_TYPES);

    chip.click();

    expect(log).toEqual({ host: ['click'], above: [chip] });
  });

  it.each([
    ['click()', (chip: HTMLElement) => chip.click()],
    [
      'a dispatched click with the detail of a press',
      (chip: HTMLElement) =>
        chip.dispatchEvent(
          new MouseEvent('click', { bubbles: true, detail: 1 }),
        ),
    ],
  ] as const)(
    'should fire one click at %s at the release of such a press',
    async (_, activate) => {
      const chip = await createChip('mx-input-chip');
      const log = recordPresses(chip, EVENT_TYPES);
      chip.addEventListener('mouseup', () => {
        activate(chip);
      });

      await slide(chip, 'remove', 'primary');

      expect(log).toEqual({
        host: ['click'],
        above: [chip, chip.parentElement],
      });
    },
  );

  // Neither press makes a `click` of the chip's, and the second one ends in
  // another part than the first one's start.
  it('should fire one click at Enter after a press that ends outside the chip and one that starts there', async () => {
    const chip = await createChip('mx-input-chip');
    const [x, y] = centreOf(chip);
    const outside: Point = [x, y + 200];
    await pressAcross(pointAt(chip, 'remove'), outside);
    await pressAcross(outside, pointAt(chip, 'primary'));
    const log = recordPresses(chip, EVENT_TYPES);

    buttonOf(chip).focus();
    await userEvent.keyboard('{Enter}');

    expect(log).toEqual({ host: ['click'], above: [chip] });
  });

  it('should fire the event of each button at a press on it after such a press', async () => {
    const chip = await createChip('mx-input-chip');
    await slide(chip, 'remove', 'primary');
    const log = recordPresses(chip, EVENT_TYPES);

    await slide(chip, 'primary', 'primary');
    await slide(chip, 'remove', 'remove');

    expect(log.host).toEqual(['click', 'remove']);
  });

  it.each([
    ['primary', 'remove', buttonOf],
    ['remove', 'primary', removeButtonOf],
  ] as const)(
    'should leave the focus on %s after a press from it to %s',
    async (from, to, find) => {
      const chip = await createChip('mx-input-chip');

      await slide(chip, from, to);

      expect(focused()).toBe(find(chip));
    },
  );

  it('should end its ripple after a press from primary to remove', async () => {
    const chip = await createChip('mx-input-chip');
    const ripple = chip.shadowRoot!.querySelector('.ripple')!;
    const animations = () => ripple.getAnimations({ subtree: true }).length;

    await commands.pointerPress(...pointAt(chip, 'primary'));
    const pressed = animations();
    await commands.pointerMove(...pointAt(chip, 'remove'), 4);
    await commands.pointerRelease();

    expect(pressed).toBeGreaterThan(0);
    await expect.poll(animations, { timeout: 2000 }).toBe(0);
  });
});

describe('chips outside a set', () => {
  it('should make each button a tab stop, and the input chip two', async () => {
    const fixture = mount(`
      <button id="before">Before</button>
      <mx-filter-chip>Filter</mx-filter-chip>
      <mx-input-chip removelabel="Remove Input">Input</mx-input-chip>
      <mx-assist-chip>Assist</mx-assist-chip>
      <button id="after">After</button>
    `);
    await slotChanged();
    await nextFrame();
    const [filter, input, assist] = ['filter', 'input', 'assist'].map((name) =>
      fixture.querySelector(`mx-${name}-chip`)!,
    );
    const stops: Array<Element | null> = [];

    fixture.querySelector<HTMLElement>('#before')!.focus();

    for (let index = 0; index < 5; index++) {
      // oxlint-disable-next-line no-await-in-loop -- each Tab follows the last
      await userEvent.keyboard(TAB);
      stops.push(focused());
    }

    expect(stops).toEqual([
      buttonOf(filter!),
      buttonOf(input!),
      removeButtonOf(input!),
      buttonOf(assist!),
      fixture.querySelector('#after'),
    ]);
  });

  it.each([
    ['ltr', 'ArrowRight', 'ArrowLeft'],
    ['rtl', 'ArrowLeft', 'ArrowRight'],
  ])(
    "should move between the input chip's buttons with the arrows in %s",
    async (dir, forward, backward) => {
      const chip = await createChip('mx-input-chip', `dir="${dir}"`);
      const stops: Array<Element | null> = [];

      chip.focus();
      await userEvent.keyboard(`{${forward}}`);
      stops.push(focused());
      await userEvent.keyboard(`{${backward}}`);
      stops.push(focused());

      expect(stops).toEqual([removeButtonOf(chip), buttonOf(chip)]);
    },
  );
});

describe('mx-filter-chip change of selected', () => {
  /** The button's width and colours. */
  function lookOf(chip: HTMLElement) {
    const { width } = buttonOf(chip).getBoundingClientRect();
    const { backgroundColor, color, borderColor } = getComputedStyle(
      buttonOf(chip),
    );

    return { width, backgroundColor, color, borderColor };
  }

  it.each([false, true])(
    'should draw its final width and colours in the next frame, from selected %s',
    async (selected) => {
      const chip = await createChip<FilterChip>(
        'mx-filter-chip',
        selected ? 'selected' : '',
      );

      // Firefox starts no transition from a style it hasn't resolved yet.
      lookOf(chip);
      chip.selected = !selected;
      await nextFrame();
      const next = lookOf(chip);
      await settleAnimations(chip);

      expect(next).toEqual(lookOf(chip));
    },
  );

  it.each([false, true])(
    'should run no animation after a change from selected %s',
    async (selected) => {
      const chip = await createChip<FilterChip>(
        'mx-filter-chip',
        selected ? 'selected' : '',
      );

      lookOf(chip);
      chip.selected = !selected;
      await nextFrame();

      expect([
        ...chip.getAnimations({ subtree: true }),
        ...chip.shadowRoot!.getAnimations(),
      ]).toEqual([]);
    },
  );
});

/**
 * The properties of each running animation in the chip's trees that takes
 * time, other than opacity's and the colours', which keep their time under
 * reduced motion (`repo:RD-148` property 3).
 */
function timedMotion(chip: HTMLElement): string[] {
  return [
    ...chip.getAnimations({ subtree: true }),
    ...chip.shadowRoot!.getAnimations(),
  ].flatMap((animation) => {
    const duration = Number(
      animation.effect?.getComputedTiming().duration ?? 0,
    );
    const properties: readonly string[] =
      animation instanceof CSSTransition
        ? [animation.transitionProperty]
        : (animation.effect as KeyframeEffect)
            .getKeyframes()
            .flatMap((keyframe) =>
              Object.keys(keyframe)
                .map(String)
                .filter(
                  (key) =>
                    ![
                      'offset',
                      'easing',
                      'composite',
                      'computedOffset',
                    ].includes(key),
                ),
            );

    return duration > 0
      ? properties.filter(
          (property) =>
            property !== 'opacity' &&
            property !== 'color' &&
            !property.endsWith('-color') &&
            !property.endsWith('Color'),
        )
      : [];
  });
}

describe(
  'elevated chips under reduced motion',
  { tags: ['playwright'] },
  () => {
    it.each(BUTTON_CHIPS)(
      "should draw %s's hovered level at once",
      async (tag) => {
        await setReducedMotion(true);
        const chip = await createChip(tag, 'elevated');
        const button = buttonOf(chip);

        await userEvent.hover(button);
        const level = getComputedStyle(button).getPropertyValue('--_level');
        const motion = timedMotion(chip);
        await settleAnimations(chip);

        expect({ level, motion }).toEqual({
          level: getComputedStyle(button).getPropertyValue('--_level'),
          motion: [],
        });
      },
    );

    it.each(BUTTON_CHIPS)(
      'should run no motion that takes time while %s is pressed',
      async (tag) => {
        await setReducedMotion(true);
        const chip = await createChip(tag, 'elevated');

        await commands.pointerPress(...centreOf(buttonOf(chip)));
        await nextFrame();

        expect(timedMotion(chip)).toEqual([]);
      },
    );
  },
);

describe('elevated chips without reduced motion', () => {
  it('should run the ripple in time while a chip is pressed', async () => {
    const chip = await createChip('mx-assist-chip', 'elevated');

    await commands.pointerPress(...centreOf(buttonOf(chip)));
    await nextFrame();

    expect(timedMotion(chip)).not.toEqual([]);
  });
});

describe('mx-input-chip removeonly', () => {
  async function createRemoveOnly(label = 'Ping Qiang'): Promise<InputChip> {
    return await createChip<InputChip>('mx-input-chip', 'removeonly', label);
  }

  /** The elements that Tab reaches from a page button before `html`. */
  async function tabStops(html: string, count: number) {
    const fixture = mount(
      `<button id="before">Before</button>${html}<button id="after">After</button>`,
    );
    await slotChanged();
    await nextFrame();
    const stops: Array<Element | null> = [];

    fixture.querySelector<HTMLElement>('#before')!.focus();

    for (let index = 0; index < count; index++) {
      // oxlint-disable-next-line no-await-in-loop -- each Tab follows the last
      await userEvent.keyboard(TAB);
      stops.push(focused());
    }

    return { fixture, stops };
  }

  it('should reach the remove button by Tab, and the next page button by the next Tab', async () => {
    const { fixture, stops } = await tabStops(
      '<mx-input-chip removeonly removelabel="Remove Ping">Ping</mx-input-chip>',
      2,
    );
    const chip = fixture.querySelector('mx-input-chip')!;

    expect(stops).toEqual([
      removeButtonOf(chip),
      fixture.querySelector('#after'),
    ]);
  });

  it('should give back both buttons by Tab without removeonly', async () => {
    const fixture = mount(
      '<button id="before">Before</button><mx-input-chip removeonly removelabel="Remove Ping">Ping</mx-input-chip>',
    );
    const chip = fixture.querySelector<InputChip>('mx-input-chip')!;
    await slotChanged();
    chip.removeonly = false;
    await nextFrame();
    const stops: Array<Element | null> = [];

    fixture.querySelector<HTMLElement>('#before')!.focus();
    await userEvent.keyboard(TAB);
    stops.push(focused());
    await userEvent.keyboard(TAB);
    stops.push(focused());

    expect(stops).toEqual([buttonOf(chip), removeButtonOf(chip)]);
  });

  it('should stop the arrows on the chip once in a set', async () => {
    const fixture = mount(`
      <mx-chip-set aria-label="Chips">
        <mx-filter-chip>Filter</mx-filter-chip>
        <mx-input-chip removeonly removelabel="Remove Ping">Ping</mx-input-chip>
        <mx-suggestion-chip>Suggestion</mx-suggestion-chip>
      </mx-chip-set>
    `);
    await slotChanged();
    await nextFrame();
    const [filter, input, suggestion] = fixture.querySelector('mx-chip-set')!
      .children as unknown as readonly HTMLElement[];
    const stops: Array<Element | null> = [];

    filter!.focus();

    for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowLeft']) {
      // oxlint-disable-next-line no-await-in-loop -- each key follows the last
      await userEvent.keyboard(`{${key}}`);
      stops.push(focused());
    }

    expect(stops).toEqual([
      removeButtonOf(input!),
      buttonOf(suggestion!),
      removeButtonOf(input!),
      buttonOf(filter!),
    ]);
  });

  it('should focus the remove button at focus()', async () => {
    const chip = await createRemoveOnly();

    chip.focus();

    expect(focused()).toBe(removeButtonOf(chip));
  });

  it('should fire no click at a real press on the label', async () => {
    const chip = await createRemoveOnly();
    const { left, top, height } = buttonOf(chip).getBoundingClientRect();
    const log = recordEvents(chip);

    await pressAt(left + 16, top + height / 2);

    expect(log.filter((type) => type === 'click')).toEqual([]);
  });

  it('should fire nothing at the host and the document at click() on the host', async () => {
    const chip = await createRemoveOnly();
    const log = recordEvents(chip);
    const pageLog = recordEvents(document);

    chip.click();

    expect({ host: log, page: pageLog }).toEqual({ host: [], page: [] });
  });

  it('should fire one remove at a real click on the remove icon', async () => {
    const chip = await createRemoveOnly();
    const log = recordEvents(chip);

    await pressAt(...centreOf(removeButtonOf(chip)));

    expect(log).toEqual(['remove']);
  });

  it.each([
    ['Enter', '{Enter}'],
    ['Space', ' '],
    ['Backspace', '{Backspace}'],
    ['Delete', '{Delete}'],
  ])('should fire one remove at %s on the remove button', async (_, keys) => {
    const chip = await createRemoveOnly();
    const log = recordEvents(chip);

    chip.focus();
    await userEvent.keyboard(keys);

    expect(log).toEqual(['remove']);
  });

  it('should be narrower than 88px with a one-letter label', async () => {
    const chip = await createRemoveOnly('A');

    expect(chip.getBoundingClientRect().width).toBeLessThan(88);
  });
});

describe('the aria-label of a chip', () => {
  it.each(CHIPS)('should name the button of %s', async (tag) => {
    const chip = await createChip(tag, 'aria-label="Own name"');

    expect(buttonOf(chip).ariaLabel).toBe('Own name');
  });

  it('should name the primary button of a remove-only input chip, and not the remove button', async () => {
    const chip = await createChip(
      'mx-input-chip',
      'removeonly aria-label="Own name"',
    );

    expect([buttonOf(chip).ariaLabel, removeButtonOf(chip).ariaLabel]).toEqual([
      'Own name',
      'Remove Ping Qiang',
    ]);
  });
});

describe('mx-input-chip references', () => {
  const RELATIONS = [
    ['aria-labelledby', 'ariaLabelledByElements'],
    ['aria-describedby', 'ariaDescribedByElements'],
  ] as const;

  type Relation = (typeof RELATIONS)[number];

  const [, DESCRIBED] = RELATIONS;

  /** An input chip after two texts of the page, `first` and `second`. */
  async function createBesideTexts(attributes = '') {
    const texts = mount('<p id="first">First</p><p id="second">Second</p>');
    const chip = await createChip<InputChip>('mx-input-chip', attributes);

    return {
      chip,
      first: texts.querySelector('#first')!,
      second: texts.querySelector('#second')!,
    };
  }

  /** The elements that a button references, or `null` without the attribute. */
  function referencesOf(
    button: HTMLButtonElement,
    name: Relation[0],
    property: Relation[1],
  ): readonly Element[] | null {
    return button.hasAttribute(name) ? [...(button[property] ?? [])] : null;
  }

  /** The descriptions of the primary and the remove button, in this order. */
  function descriptionsOf(chip: InputChip) {
    return [
      referencesOf(buttonOf(chip), ...DESCRIBED),
      referencesOf(removeButtonOf(chip), ...DESCRIBED),
    ];
  }

  it.each(RELATIONS)(
    "should not give the remove button the elements that the host's %s names",
    async (name, property) => {
      const { chip } = await createBesideTexts(`${name}="first"`);

      expect(referencesOf(removeButtonOf(chip), name, property)).toBeNull();
    },
  );

  it.each(RELATIONS)(
    "should not give the remove button the elements of the host's property for %s",
    async (name, property) => {
      const { chip, first } = await createBesideTexts();
      chip[property] = [first];
      await nextFrame();

      expect(referencesOf(removeButtonOf(chip), name, property)).toBeNull();
    },
  );

  describe('with removeonly', () => {
    it("should describe the remove button alone by the elements that the host's aria-describedby names", async () => {
      const { chip, first, second } = await createBesideTexts(
        'removeonly aria-describedby="first second"',
      );

      expect(descriptionsOf(chip)).toEqual([null, [first, second]]);
    });

    it("should describe the remove button alone by the host's ariaDescribedByElements", async () => {
      const { chip, first } = await createBesideTexts('removeonly');
      chip.ariaDescribedByElements = [first];
      await nextFrame();

      expect(descriptionsOf(chip)).toEqual([null, [first]]);
    });

    it('should describe neither button once the host has no description', async () => {
      const { chip, first } = await createBesideTexts('removeonly');
      chip.ariaDescribedByElements = [first];
      await nextFrame();
      chip.ariaDescribedByElements = null;
      await nextFrame();

      expect(descriptionsOf(chip)).toEqual([null, null]);
    });

    it("should not name the remove button by the host's aria-labelledby", async () => {
      const { chip } = await createBesideTexts(
        'removeonly aria-labelledby="first"',
      );

      expect(referencesOf(removeButtonOf(chip), ...RELATIONS[0])).toBeNull();
    });
  });

  describe('at a change of removeonly', () => {
    it('should move the description to the remove button, and back', async () => {
      const { chip, first } = await createBesideTexts(
        'aria-describedby="first"',
      );
      const before = descriptionsOf(chip);
      chip.removeonly = true;
      await nextFrame();
      const removeOnly = descriptionsOf(chip);
      chip.removeonly = false;
      await nextFrame();

      expect([before, removeOnly, descriptionsOf(chip)]).toEqual([
        [[first], null],
        [null, [first]],
        [[first], null],
      ]);
    });

    it('should move the description while the chip is out of the document', async () => {
      const { chip, first } = await createBesideTexts(
        'aria-describedby="first"',
      );
      const parent = chip.parentElement!;
      chip.remove();
      chip.removeonly = true;
      parent.append(chip);
      await nextFrame();

      expect(descriptionsOf(chip)).toEqual([null, [first]]);
    });

    it('should give the button that takes focus a description that the page sets after it', async () => {
      const { chip, first, second } = await createBesideTexts();
      chip.removeonly = true;
      chip.ariaDescribedByElements = [first];
      await nextFrame();
      const removeOnly = descriptionsOf(chip);
      chip.removeonly = false;
      chip.ariaDescribedByElements = [second];
      await nextFrame();

      expect([removeOnly, descriptionsOf(chip)]).toEqual([
        [null, [first]],
        [[second], null],
      ]);
    });
  });
});

describe('mx-assist-chip menu', () => {
  // The page's rule and listeners of the chip page's section "Opening a menu"
  // (#428): the chip's host has no box, so the anchor is its part `impl`.
  async function createWithMenu() {
    const fixture = mount(`${ANCHOR_RULE}
      <mx-chip-set aria-label="Event actions" style="${AWAY}">
        <mx-assist-chip id="opener">Remind me</mx-assist-chip>
      </mx-chip-set>
      ${MENU}`);
    const chip = fixture.querySelector<HTMLElement>('#opener')!;
    const menu = fixture.querySelector<HTMLElement>('#menu')!;
    addMenuListeners(chip, menu, 'click');
    await slotChanged();
    await nextFrame();

    return { chip, menu };
  }

  it("should open at a press, at the lower edge of the chip's part impl and its inline start", async () => {
    const { chip, menu } = await createWithMenu();

    await press(buttonOf(chip));

    expect({ open: isOpen(menu), ...cornerOf(menu) }).toEqual({
      open: true,
      ...lowerCornerOf(buttonOf(chip)),
    });
  });

  it('should return focus into the chip at Escape', async () => {
    const { chip, menu } = await createWithMenu();

    await pressEnter(buttonOf(chip));
    const focusedWhileOpen = focused() === buttonOf(chip);
    await userEvent.keyboard('{Escape}');
    await nextFrame();

    expect({
      focusedWhileOpen,
      open: isOpen(menu),
      focused: focused(),
    }).toEqual({
      focusedWhileOpen: false,
      open: false,
      focused: buttonOf(chip),
    });
  });

  it('should return focus into the chip at Escape after a press, where a press focuses a native button', async () => {
    const isFocused = await pressFocuses('<button>Native</button>');
    const { chip, menu } = await createWithMenu();

    await press(buttonOf(chip));
    const whileOpen = {
      open: isOpen(menu),
      focused: focused() === buttonOf(chip),
    };
    await userEvent.keyboard('{Escape}');
    await nextFrame();

    expect({
      whileOpen,
      open: isOpen(menu),
      focused: focused() === buttonOf(chip),
    }).toEqual({
      whileOpen: { open: true, focused: false },
      open: false,
      focused: isFocused,
    });
  });

  it('should close the menu at a second press, and open it at a third', async () => {
    const { chip, menu } = await createWithMenu();

    expect(await openAfterPresses(buttonOf(chip), menu, 3)).toEqual([
      true,
      false,
      true,
    ]);
  });

  it('should open the menu at Enter after a press that begins on the chip with the menu open and ends away from it', async () => {
    const { chip, menu } = await createWithMenu();

    await press(buttonOf(chip));
    const before = isOpen(menu);
    await pressAndLeave(buttonOf(chip));
    const after = isOpen(menu);
    chip.focus();
    await userEvent.keyboard('{Enter}');
    await nextFrame();

    expect({ before, after, atEnter: isOpen(menu) }).toEqual({
      before: true,
      after: false,
      atEnter: true,
    });
  });

  it('should open the menu at a click() after a second press, and close it at the next click()', async () => {
    const { chip, menu } = await createWithMenu();

    const presses = await openAfterPresses(buttonOf(chip), menu, 2);
    const clicks = await openAfterClicks(buttonOf(chip), menu, 2);

    expect({ presses, clicks }).toEqual({
      presses: [true, false],
      clicks: [true, false],
    });
  });
});

// Only Chromium exposes its accessibility tree to the test.
describe.runIf(server.browser === 'chromium')(
  'chips in the accessibility tree',
  () => {
    function collect(
      node: AccessibilityNode,
      role: string,
    ): AccessibilityNode[] {
      return [
        ...(node.role === role ? [node] : []),
        ...node.children.flatMap((child) => collect(child, role)),
      ];
    }

    /** The roles of every node below `node`, text nodes included. */
    function rolesBelow(node: AccessibilityNode): string[] {
      return node.children.flatMap((child) => [
        child.role,
        ...rolesBelow(child),
      ]);
    }

    async function readTree(html: string): Promise<AccessibilityNode> {
      mount(html);
      await slotChanged();
      await nextFrame();

      return await commands.readAccessibilityTree('#fixture', true);
    }

    it.each([
      ['', 'false'],
      [' selected', 'true'],
    ])(
      'should expose a filter chip%s as a button pressed %s, named by its label',
      async (attribute, pressed) => {
        const tree = await readTree(
          `<mx-filter-chip${attribute}>Filter</mx-filter-chip>`,
        );

        expect(
          collect(tree, 'button').map(({ name, properties }) => ({
            name,
            pressed: properties['pressed'],
          })),
        ).toEqual([{ name: 'Filter', pressed }]);
      },
    );

    // The button holds the same nodes with and without the checkmark.
    it('should expose no node for the checkmark of a selected filter chip', async () => {
      const unselected = rolesBelow(
        collect(
          await readTree('<mx-filter-chip>Filter</mx-filter-chip>'),
          'button',
        )[0]!,
      );
      document.body.replaceChildren();
      const selected = rolesBelow(
        collect(
          await readTree('<mx-filter-chip selected>Filter</mx-filter-chip>'),
          'button',
        )[0]!,
      );

      expect(selected).toEqual(unselected);
    });

    it('should expose an input chip as two buttons, named by the label and by removelabel', async () => {
      const tree = await readTree(
        '<mx-input-chip removelabel="Remove Ping Qiang">Ping Qiang</mx-input-chip>',
      );

      expect(collect(tree, 'button').map(({ name }) => name)).toEqual([
        'Ping Qiang',
        'Remove Ping Qiang',
      ]);
    });

    it('should expose a remove-only input chip as one button, named by removelabel', async () => {
      const tree = await readTree(
        '<mx-input-chip removeonly removelabel="Remove Ping Qiang">Ping Qiang</mx-input-chip>',
      );

      expect(collect(tree, 'button').map(({ name }) => name)).toEqual([
        'Remove Ping Qiang',
      ]);
    });

    it.each<
      readonly [
        state: string,
        tag: ChipTag,
        attributes: string,
        names: string[],
      ]
    >([
      ['mx-assist-chip', 'mx-assist-chip', '', ['Label']],
      ['mx-suggestion-chip', 'mx-suggestion-chip', '', ['Label']],
      ['mx-filter-chip', 'mx-filter-chip', '', ['Label']],
      [
        'mx-input-chip',
        'mx-input-chip',
        'removelabel="Remove"',
        ['Label', 'Remove'],
      ],
      [
        'a remove-only mx-input-chip',
        'mx-input-chip',
        'removelabel="Remove" removeonly',
        ['Remove'],
      ],
    ])(
      'should describe the first button of %s by the text of a tooltip around it',
      async (_, tag, attributes, names) => {
        const tree = await readTree(
          `<mx-tooltip>
            <${tag} ${attributes}>Label</${tag}>
            <span slot="supporting-text">Tip text</span>
          </mx-tooltip>`,
        );

        expect(
          collect(tree, 'button').map(({ name, description }) => [
            name,
            description,
          ]),
        ).toEqual(names.map((name, index) => [name, index ? '' : 'Tip text']));
      },
    );

    it("should expose no text of a remove-only input chip's label", async () => {
      const tree = await readTree(
        '<mx-input-chip removeonly removelabel="Remove">Ping Qiang</mx-input-chip>',
      );

      expect(JSON.stringify(tree)).not.toContain('Ping Qiang');
    });
  },
);

describe('mx-filter-chip out of the document', () => {
  it('should report no error at a click()', () => {
    const element = document.createElement('mx-filter-chip');
    document.body.append(element);
    element.remove();

    expect(
      recordErrors(() => {
        element.click();
      }),
    ).toStrictEqual([]);
  });

  it('should fire one click and no input or change at a click()', () => {
    const element = document.createElement('mx-filter-chip');
    document.body.append(element);
    element.remove();
    const types: string[] = [];

    for (const type of ['click', 'input', 'change']) {
      element.addEventListener(type, () => {
        types.push(type);
      });
    }

    element.click();

    expect(types).toStrictEqual(['click']);
  });
});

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

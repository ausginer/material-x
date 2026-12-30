/**
 * `mx-chip-set`'s behaviour (`repo:RD-154` properties 7 to 10): its role and
 * the page's name and layout, its keyboard, selection that stays the page's,
 * and focus after the page removes a focused input chip.
 */
import { internals } from '@ydinjs/core/element.js';
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/button/button.ts';
import '../../src/chip/chip-set.ts';
import type ChipSet from '../../src/chip/chip-set.ts';
import '../../src/chip/filter-chip.ts';
import type FilterChip from '../../src/chip/filter-chip.ts';
import '../../src/chip/input-chip.ts';
import '../../src/dialog/dialog.ts';
import { clickCentre, nextFrame, slotChanged } from '../browser.ts';
import { SHIFT_TAB, TAB } from '../focus-indicator.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';

let listeners = new AbortController();

afterEach(() => {
  listeners.abort();
  listeners = new AbortController();
});

/**
 * Connects page buttons `#before` and `#after` around a set named "Chips"
 * that holds `chips`, and returns the set.
 */
async function createSet(chips: string, attributes = ''): Promise<ChipSet> {
  const fixture = document.createElement('div');
  fixture.id = 'fixture';
  fixture.innerHTML = `<button id="before">Before</button><mx-chip-set aria-label="Chips" ${attributes}>${chips}</mx-chip-set><button id="after">After</button>`;
  document.body.append(fixture);
  await slotChanged();
  await nextFrame();

  return fixture.querySelector('mx-chip-set')!;
}

function pageButton(id: 'before' | 'after'): HTMLButtonElement {
  return document.querySelector<HTMLButtonElement>(`#${id}`)!;
}

/** The chip's button: the input chip's primary one. */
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

/** The elements that each of `keys` focuses, pressed in turn. */
async function focusAfter(keys: readonly string[]): Promise<Element[]> {
  const stops: Element[] = [];

  for (const key of keys) {
    // oxlint-disable-next-line no-await-in-loop -- each key follows the last
    await userEvent.keyboard(key);
    stops.push(focused()!);
  }

  return stops;
}

/**
 * The fixture of `repo:RD-154`'s keyboard rows: a filter chip, an input chip,
 * a disabled filter chip and a last filter chip.
 */
const KEYBOARD_CHIPS = `
  <mx-filter-chip>Filter</mx-filter-chip>
  <mx-input-chip removelabel="Remove Input">Input</mx-input-chip>
  <mx-filter-chip disabled>Disabled</mx-filter-chip>
  <mx-filter-chip>Last</mx-filter-chip>
`;

async function createKeyboardSet(attributes = '') {
  const set = await createSet(KEYBOARD_CHIPS, attributes);
  const [filter, input, , last] = [...set.children] as HTMLElement[];

  return {
    set,
    filter: buttonOf(filter!),
    primary: buttonOf(input!),
    remove: removeButtonOf(input!),
    last: buttonOf(last!),
    chips: { filter: filter!, input: input!, last: last! },
  };
}

describe('mx-chip-set role and the page', () => {
  it('should have the role toolbar through its internals', async () => {
    const set = await createSet('<mx-filter-chip>Filter</mx-filter-chip>');

    expect([internals(set).role, set.getAttribute('role')]).toEqual([
      'toolbar',
      null,
    ]);
  });

  it("should keep the page's aria-label on its host", async () => {
    const set = await createSet('<mx-filter-chip>Filter</mx-filter-chip>');

    expect(set.ariaLabel).toBe('Chips');
  });

  it("should lay its chips out in one row that scrolls with the page's flex-wrap: nowrap and overflow-x: auto", async () => {
    const set = await createSet(
      Array.from(
        { length: 6 },
        (_, index) => `<mx-filter-chip>Chip ${index}</mx-filter-chip>`,
      ).join(''),
      'style="inline-size: 200px; flex-wrap: nowrap; overflow-x: auto"',
    );
    const tops = new Set(
      [...set.children].map(
        (chip) => buttonOf(chip).getBoundingClientRect().top,
      ),
    );

    set.scrollLeft = 40;

    expect({ rows: tops.size, scrollLeft: set.scrollLeft }).toEqual({
      rows: 1,
      scrollLeft: 40,
    });
  });
});

describe('mx-chip-set keyboard', () => {
  it('should be one tab stop between the page buttons', async () => {
    const { filter } = await createKeyboardSet();

    pageButton('before').focus();

    expect(await focusAfter([TAB, TAB])).toEqual([filter, pageButton('after')]);
  });

  it.each([
    ['ltr', 'ArrowRight'],
    ['rtl', 'ArrowLeft'],
  ])(
    "should move forward through the chips' actions and wrap in %s with %s",
    async (dir, key) => {
      const { filter, primary, remove, last } = await createKeyboardSet(
        `dir="${dir}"`,
      );

      filter.focus();

      expect(await focusAfter(Array(4).fill(`{${key}}`))).toEqual([
        primary,
        remove,
        last,
        filter,
      ]);
    },
  );

  it.each([
    ['ltr', 'ArrowLeft'],
    ['rtl', 'ArrowRight'],
  ])(
    "should move backward through the chips' actions and wrap in %s with %s, landing on the input chip's remove button",
    async (dir, key) => {
      const { filter, primary, remove, last } = await createKeyboardSet(
        `dir="${dir}"`,
      );

      filter.focus();

      expect(await focusAfter(Array(4).fill(`{${key}}`))).toEqual([
        last,
        remove,
        primary,
        filter,
      ]);
    },
  );

  // The set reads the direction of an arrow before the roving controller moves
  // focus, so the first arrow of a new direction already lands by it.
  it('should enter an input chip at its remove button by the first ArrowLeft after an ArrowRight', async () => {
    const { remove, last } = await createKeyboardSet();

    remove.focus();

    expect(await focusAfter(['{ArrowRight}', '{ArrowLeft}'])).toEqual([
      last,
      remove,
    ]);
  });

  it('should enter an input chip at its primary button by the first ArrowRight after an ArrowLeft', async () => {
    const { filter, primary } = await createKeyboardSet();

    primary.focus();

    expect(await focusAfter(['{ArrowLeft}', '{ArrowRight}'])).toEqual([
      filter,
      primary,
    ]);
  });

  it('should be entered at the remove button of a remove-only chip that is its tab stop', async () => {
    const set = await createSet(
      '<mx-input-chip removeonly removelabel="Remove A">A</mx-input-chip>',
    );

    pageButton('before').focus();

    expect(await focusAfter([TAB])).toEqual([
      removeButtonOf(set.firstElementChild!),
    ]);
  });

  it('should move to the last and the first chip with End and Home', async () => {
    const { filter, primary, last } = await createKeyboardSet();

    primary.focus();

    expect(await focusAfter(['{End}', '{Home}'])).toEqual([last, filter]);
  });

  it.each(['ArrowUp', 'ArrowDown'])(
    'should move nothing with %s',
    async (key) => {
      const { primary } = await createKeyboardSet();

      primary.focus();

      expect(await focusAfter([`{${key}}`])).toEqual([primary]);
    },
  );

  it.each([
    ['the last chip', ['{End}'], 'last'],
    [
      "the input chip's remove button",
      ['{ArrowRight}', '{ArrowRight}'],
      'remove',
    ],
  ] as const)(
    'should enter at the chip that had focus last by Shift+Tab: %s',
    async (_, keys, to) => {
      const fixture = await createKeyboardSet();

      fixture.filter.focus();
      await focusAfter(keys);
      await userEvent.keyboard(TAB);
      const left = focused();
      await userEvent.keyboard(`{Shift>}${TAB}{/Shift}`);

      expect([left, focused()]).toEqual([pageButton('after'), fixture[to]]);
    },
  );

  it("should leave the set by Shift+Tab from the input chip's remove button that ArrowRight reached", async () => {
    const { primary } = await createKeyboardSet();

    primary.focus();
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard(`{Shift>}${TAB}{/Shift}`);

    expect(focused()).toBe(pageButton('before'));
  });

  it('should skip a chip with hidden', async () => {
    const { filter, remove, chips } = await createKeyboardSet();
    chips.last.hidden = true;
    await nextFrame();

    remove.focus();

    expect(await focusAfter(['{ArrowRight}'])).toEqual([filter]);
  });
});

describe('mx-chip-set with a button', () => {
  // A button is no item of the set (`repo:RD-287` property 2).
  async function createWithButton() {
    const set = await createSet(`
      <mx-filter-chip>First</mx-filter-chip>
      <mx-button size="xsmall" shape="square" color="outlined">Button</mx-button>
      <mx-filter-chip>Last</mx-filter-chip>
    `);
    const [first, button, last] = [...set.children] as HTMLElement[];

    return {
      first: buttonOf(first!),
      button: buttonOf(button!),
      last: buttonOf(last!),
    };
  }

  it('should pass the button by with the arrow keys', async () => {
    const { first, last } = await createWithButton();

    first.focus();

    expect(
      await focusAfter(['{ArrowRight}', '{ArrowRight}', '{ArrowLeft}']),
    ).toEqual([last, first, last]);
  });

  it('should reach the button by Tab as a stop of its own', async () => {
    const { first, button } = await createWithButton();

    pageButton('before').focus();

    expect(await focusAfter([TAB, TAB, TAB])).toEqual([
      first,
      button,
      pageButton('after'),
    ]);
  });
});

describe('mx-chip-set selection', () => {
  async function createFilterSet() {
    const set = await createSet(
      ['One', 'Two', 'Three']
        .map((label) => `<mx-filter-chip>${label}</mx-filter-chip>`)
        .join(''),
    );
    const log: string[] = [];

    for (const type of ['input', 'change']) {
      set.addEventListener(
        type,
        () => {
          log.push(type);
        },
        { signal: listeners.signal },
      );
    }

    return { chips: [...set.children] as FilterChip[], log, set };
  }

  it('should fire no input or change at the arrows', async () => {
    const { chips, log } = await createFilterSet();

    chips[0]!.focus();
    await focusAfter(['{ArrowRight}', '{ArrowRight}', '{ArrowLeft}', '{End}']);

    expect(log).toEqual([]);
  });

  it('should select no chip at the arrows', async () => {
    const { chips } = await createFilterSet();

    chips[0]!.focus();
    await focusAfter(['{ArrowRight}', '{ArrowRight}']);

    expect(chips.map(({ selected }) => selected)).toEqual([
      false,
      false,
      false,
    ]);
  });

  it.each([
    ['Space', ' '],
    ['Enter', '{Enter}'],
  ])(
    'should fire input and change at %s and change no selected',
    async (_, key) => {
      const { chips, log } = await createFilterSet();

      chips[1]!.focus();
      await userEvent.keyboard(key);

      expect({ log, selected: chips.map(({ selected }) => selected) }).toEqual({
        log: ['input', 'change'],
        selected: [false, false, false],
      });
    },
  );

  it('should keep one chip selected with a page handler that unselects the others', async () => {
    const { chips, set } = await createFilterSet();
    set.addEventListener(
      'change',
      (event) => {
        for (const chip of chips) {
          chip.selected = chip === event.target && !chip.selected;
        }
      },
      { signal: listeners.signal },
    );

    await userEvent.click(buttonOf(chips[0]!));
    await userEvent.click(buttonOf(chips[2]!));

    expect(chips.map(({ selected }) => selected)).toEqual([false, false, true]);
  });
});

describe('mx-chip-set focus after a removal', () => {
  function inputChips(...labels: readonly string[]): string {
    return labels
      .map(
        (label) =>
          `<mx-input-chip removelabel="Remove ${label}">${label}</mx-input-chip>`,
      )
      .join('');
  }

  const INPUT_CHIPS = inputChips('A', 'B', 'C');

  /** Removes the chip that fires `remove`, in the handler or `later`. */
  function removeOnRemove(
    set: HTMLElement,
    later?: (remove: () => void) => void,
  ): void {
    set.addEventListener(
      'remove',
      (event) => {
        const chip = event.target as HTMLElement;
        const remove = () => {
          chip.remove();
        };

        if (later) {
          later(remove);
        } else {
          remove();
        }
      },
      { signal: listeners.signal },
    );
  }

  /** Resolves after the timeout of `ms` and the set's read of its slot. */
  async function afterTimeout(ms: number): Promise<void> {
    await new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
    await slotChanged();
    await nextFrame();
  }

  /**
   * Keeps the removal of each chip that fires `remove`, for the row to run
   * later.
   */
  function collectRemovals(set: HTMLElement): ReadonlyArray<() => void> {
    const removals: Array<() => void> = [];
    removeOnRemove(set, (remove) => {
      removals.push(remove);
    });

    return removals;
  }

  function delay(ms: number) {
    return (remove: () => void) => {
      setTimeout(remove, ms);
    };
  }

  it("should focus the next chip's first action after a removal in the handler", async () => {
    const set = await createSet(INPUT_CHIPS);
    const [, b, c] = [...set.children];
    removeOnRemove(set);

    buttonOf(b!).focus();
    await userEvent.keyboard('{Backspace}');
    await nextFrame();

    expect(focused()).toBe(buttonOf(c!));
  });

  it("should focus the next chip's first action after a removal in the chip's own remove listener", async () => {
    const set = await createSet(INPUT_CHIPS);
    const [, b, c] = [...set.children];
    b!.addEventListener('remove', () => b!.remove(), {
      signal: listeners.signal,
    });

    buttonOf(b!).focus();
    await userEvent.keyboard('{Delete}');
    await nextFrame();

    expect([b!.isConnected, focused()]).toEqual([false, buttonOf(c!)]);
  });

  it("should focus the next chip's first action after Delete on the remove button", async () => {
    const set = await createSet(INPUT_CHIPS);
    const [, b, c] = [...set.children];
    removeOnRemove(set);

    removeButtonOf(b!).focus();
    await userEvent.keyboard('{Delete}');
    await nextFrame();

    expect(focused()).toBe(buttonOf(c!));
  });

  it("should focus the previous chip's first action after the removal of the last chip", async () => {
    const set = await createSet(INPUT_CHIPS);
    const [, b, c] = [...set.children];
    removeOnRemove(set);

    buttonOf(c!).focus();
    await userEvent.keyboard('{Backspace}');
    await nextFrame();

    expect(focused()).toBe(buttonOf(b!));
  });

  it.each(
    ['disabled', 'hidden', 'style="display: none"'].flatMap((attribute) => [
      { attribute, removed: 0, target: 2 },
      { attribute, removed: 2, target: 0 },
    ]),
  )(
    'should focus chip $target after the removal of chip $removed, past a chip with $attribute',
    async ({ attribute, removed, target }) => {
      const set = await createSet(
        INPUT_CHIPS.replace('Remove B"', `Remove B" ${attribute}`),
      );
      const chips = [...set.children];
      removeOnRemove(set);

      buttonOf(chips[removed]!).focus();
      await userEvent.keyboard('{Delete}');
      await nextFrame();

      expect(focused()).toBe(buttonOf(chips[target]!));
    },
  );

  it('should focus an mx-filter-chip after the removal of the input chip before it', async () => {
    const set = await createSet(
      `${INPUT_CHIPS}<mx-filter-chip>Filter</mx-filter-chip>`,
    );
    const [, , c, filter] = [...set.children];
    removeOnRemove(set);

    buttonOf(c!).focus();
    await userEvent.keyboard('{Delete}');
    await nextFrame();

    expect(focused()).toBe(buttonOf(filter!));
  });

  it("should focus the next chip's first action after a removal in a 50 ms timeout", async () => {
    const set = await createSet(INPUT_CHIPS);
    const [, b, c] = [...set.children];
    removeOnRemove(set, delay(50));

    buttonOf(b!).focus();
    await userEvent.keyboard('{Backspace}');
    await afterTimeout(100);

    expect([b!.isConnected, focused()]).toEqual([false, buttonOf(c!)]);
  });

  it('should leave focus on the page element after a real Tab out of the set before a removal in a timeout', async () => {
    const set = await createSet(INPUT_CHIPS);
    const [, b] = [...set.children];
    removeOnRemove(set, delay(50));

    buttonOf(b!).focus();
    await userEvent.keyboard('{Backspace}');
    await userEvent.keyboard(TAB);
    await afterTimeout(100);

    expect([b!.isConnected, focused()]).toEqual([false, pageButton('after')]);
  });

  it.each<{ when: string; answer: (remove: () => void) => void }>([
    {
      when: 'before it removes the chip',
      answer: (remove) => {
        pageButton('after').focus();
        remove();
      },
    },
    {
      when: 'after it sets a 0 ms timeout for the removal',
      answer: (remove) => {
        setTimeout(remove, 0);
        pageButton('after').focus();
      },
    },
  ])(
    'should leave focus on the element that the page focuses $when',
    async ({ answer }) => {
      const set = await createSet(INPUT_CHIPS);
      const [a] = [...set.children];
      removeOnRemove(set, answer);

      buttonOf(a!).focus();
      await userEvent.keyboard('{Delete}');
      await afterTimeout(20);

      expect([a!.isConnected, focused()]).toEqual([false, pageButton('after')]);
    },
  );

  it("should leave focus on the element that the page focuses in the next chip's focus listener", async () => {
    const set = await createSet(INPUT_CHIPS);
    const [a, b] = [...set.children];
    removeOnRemove(set);
    b!.addEventListener(
      'focus',
      () => {
        pageButton('after').focus();
      },
      { signal: listeners.signal },
    );

    buttonOf(a!).focus();
    await userEvent.keyboard('{Delete}');
    await nextFrame();

    expect([a!.isConnected, focused()]).toEqual([false, pageButton('after')]);
  });

  /** Connects an `<iframe>` with a button after the set, and returns both. */
  async function createFrame(set: HTMLElement) {
    const frame = document.createElement('iframe');
    frame.srcdoc = '<button>Frame</button>';
    const loaded = new Promise((resolve) => {
      frame.addEventListener('load', resolve, { once: true });
    });
    set.after(frame);
    await loaded;

    return { frame, inner: frame.contentDocument!.querySelector('button')! };
  }

  it("should leave focus on a button in an iframe that the next chip's focus listener focuses", async () => {
    const set = await createSet(INPUT_CHIPS);
    const [a, b] = [...set.children];
    const { frame, inner } = await createFrame(set);
    removeOnRemove(set);
    b!.addEventListener(
      'focus',
      () => {
        inner.focus();
      },
      { signal: listeners.signal },
    );

    buttonOf(a!).focus();
    await userEvent.keyboard('{Delete}');
    await nextFrame();

    expect([a!.isConnected, focused()]).toEqual([false, frame]);
  });

  it("should focus the chip after the next when the next chip's focus listener takes focus off it to no element", async () => {
    const set = await createSet(INPUT_CHIPS);
    const [a, b, c] = [...set.children];
    removeOnRemove(set);
    b!.addEventListener(
      'focus',
      () => {
        buttonOf(b!).blur();
      },
      { signal: listeners.signal },
    );

    buttonOf(a!).focus();
    await userEvent.keyboard('{Delete}');
    await nextFrame();

    expect([a!.isConnected, focused()]).toEqual([false, buttonOf(c!)]);
  });

  it.each<{
    when: string;
    act: (chip: Element, element: HTMLElement) => void;
  }>([
    {
      when: 'after it removes the chip',
      act: (chip, element) => {
        chip.remove();
        element.focus();
      },
    },
    {
      when: 'before it removes the chip',
      act: (chip, element) => {
        element.focus();
        chip.remove();
      },
    },
    {
      when: 'after it takes focus off the chip and before it removes the chip',
      act: (chip, element) => {
        buttonOf(chip).blur();
        element.focus();
        chip.remove();
      },
    },
  ])(
    'should leave focus on a page button and on an iframe that the page focuses $when, in one task',
    async ({ act }) => {
      const ends: Array<Element | null> = [];
      const set = await createSet(inputChips('A', 'B', 'C', 'D'));
      const { frame, inner } = await createFrame(set);

      for (const element of [pageButton('after'), inner]) {
        const chip = set.children[1]!;
        buttonOf(chip).focus();
        // oxlint-disable-next-line no-await-in-loop -- the second removal follows the first
        await userEvent.keyboard('{Delete}');
        act(chip, element);
        // oxlint-disable-next-line no-await-in-loop -- the second removal follows the first
        await nextFrame();
        ends.push(focused());
      }

      expect(ends).toEqual([pageButton('after'), frame]);
    },
  );

  // Chromium and Firefox fire such an event when the window loses focus, and
  // the chip stays the document's focused element.
  it("should focus the next chip's first action after a removal in a later task than a focusout that names no element, while the chip has focus", async () => {
    const set = await createSet(INPUT_CHIPS);
    const [, b, c] = [...set.children];

    buttonOf(b!).focus();
    await userEvent.keyboard('{Delete}');
    buttonOf(b!).dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, composed: true }),
    );
    await afterTimeout(20);
    b!.remove();
    await nextFrame();

    expect(focused()).toBe(buttonOf(c!));
  });

  it.each(['dialog', 'mx-dialog'] as const)(
    "should focus the next chip's first action after a removal that a person confirmed in a modal %s",
    async (tag) => {
      const set = await createSet(INPUT_CHIPS);
      const [, b, c] = [...set.children];
      const dialog = document.createElement(tag);
      const confirm = document.createElement('button');
      confirm.textContent = 'Remove';
      confirm.addEventListener('click', () => dialog.close());
      dialog.append(confirm);
      set.after(dialog);
      await nextFrame();
      const closed = new Promise<void>((resolve) => {
        removeOnRemove(set, (remove) => {
          dialog.addEventListener(
            'close',
            () => {
              remove();
              resolve();
            },
            { once: true },
          );
          dialog.showModal();
        });
      });

      buttonOf(b!).focus();
      await userEvent.keyboard('{Delete}');
      const asked = focused();
      await userEvent.keyboard('{Enter}');
      await closed;
      await nextFrame();

      expect([asked, b!.isConnected, focused()]).toEqual([
        confirm,
        false,
        buttonOf(c!),
      ]);
    },
  );

  it("should focus the next chip's first action after a real Tab out of the set and back before the removal", async () => {
    const set = await createSet(INPUT_CHIPS);
    const [, b, c] = [...set.children];
    const removals = collectRemovals(set);

    buttonOf(b!).focus();
    const stops = await focusAfter(['{Delete}', TAB, SHIFT_TAB]);
    removals[0]!();
    await nextFrame();

    expect([...stops, focused()]).toEqual([
      buttonOf(b!),
      pageButton('after'),
      buttonOf(b!),
      buttonOf(c!),
    ]);
  });

  it("should focus the next chip's first action after the page moved focus off the chip and back in the task of the removal", async () => {
    const set = await createSet(INPUT_CHIPS);
    const [, b, c] = [...set.children];
    removeOnRemove(set, (remove) => {
      pageButton('after').focus();
      buttonOf(b!).focus();
      remove();
    });

    buttonOf(b!).focus();
    await userEvent.keyboard('{Delete}');
    await nextFrame();

    expect([b!.isConnected, focused()]).toEqual([false, buttonOf(c!)]);
  });

  it.each([
    { when: 'one after the other', together: false },
    { when: 'in one task', together: true },
  ])(
    'should focus the third chip after the page removes the first two, which both asked before, $when',
    async ({ together }) => {
      const set = await createSet(inputChips('A', 'B', 'C', 'D'));
      const [a, b, c] = [...set.children];
      const removals = collectRemovals(set);

      buttonOf(a!).focus();
      const stops = await focusAfter([
        '{Delete}',
        '{ArrowRight}',
        '{ArrowRight}',
        '{Delete}',
      ]);

      for (const remove of removals) {
        remove();

        if (!together) {
          // oxlint-disable-next-line no-await-in-loop -- each removal follows the last
          await nextFrame();
        }
      }

      await nextFrame();

      expect([...stops, focused()]).toEqual([
        buttonOf(a!),
        removeButtonOf(a!),
        buttonOf(b!),
        buttonOf(b!),
        buttonOf(c!),
      ]);
    },
  );

  it('should focus the third chip after the removal of the second, which asked before and got focus from the removal of the first', async () => {
    const set = await createSet(inputChips('A', 'B', 'C', 'D'));
    const [a, b, c] = [...set.children];
    const removals = collectRemovals(set);

    buttonOf(b!).focus();
    await focusAfter(['{Delete}', '{ArrowLeft}', '{Delete}']);
    removals[1]!();
    await afterTimeout(20);
    const between = focused();
    removals[0]!();
    await nextFrame();

    expect([a!.isConnected, between, b!.isConnected, focused()]).toEqual([
      false,
      buttonOf(b!),
      false,
      buttonOf(c!),
    ]);
  });

  it("should focus the next chip's first action after the page took focus off the chip in the task of the removal", async () => {
    const set = await createSet(INPUT_CHIPS);
    const [, b, c] = [...set.children];
    removeOnRemove(set, (remove) => {
      buttonOf(b!).blur();
      remove();
    });

    buttonOf(b!).focus();
    await userEvent.keyboard('{Delete}');
    await nextFrame();

    expect([b!.isConnected, focused()]).toEqual([false, buttonOf(c!)]);
  });

  it("should focus the next chip's first action after the page took focus off the chip and gave it back in one task before the removal", async () => {
    const set = await createSet(INPUT_CHIPS);
    const [, b, c] = [...set.children];
    const removals = collectRemovals(set);

    buttonOf(b!).focus();
    await userEvent.keyboard('{Delete}');
    buttonOf(b!).blur();
    buttonOf(b!).focus();
    await afterTimeout(20);
    removals[0]!();
    await nextFrame();

    expect([b!.isConnected, focused()]).toEqual([false, buttonOf(c!)]);
  });

  it('should leave focus where the platform puts it after the removal of a chip that lost focus to no element in an earlier task', async () => {
    const set = await createSet(INPUT_CHIPS);
    const [, b] = [...set.children];
    const removals = collectRemovals(set);

    buttonOf(b!).focus();
    await userEvent.keyboard('{Delete}');
    buttonOf(b!).blur();
    await afterTimeout(20);
    removals[0]!();
    await nextFrame();

    expect([b!.isConnected, focused()]).toEqual([false, document.body]);
  });

  it('should leave focus where the platform puts it after the removal of a focused chip that fired no remove', async () => {
    const set = await createSet(INPUT_CHIPS);
    const [, b] = [...set.children];

    buttonOf(b!).focus();
    b!.remove();
    await nextFrame();

    expect(focused()).toBe(document.body);
  });

  it('should pass over a disabled chip after an arrow key moved focus to the chip that is removed', async () => {
    const set = await createSet(
      inputChips('A', 'B', 'C', 'D').replace('Remove C"', 'Remove C" disabled'),
    );
    const [a, b, , d] = [...set.children];
    removeOnRemove(set);

    removeButtonOf(a!).focus();
    const stops = await focusAfter(['{ArrowRight}', '{Delete}']);
    await nextFrame();

    expect([stops[0], b!.isConnected, focused()]).toEqual([
      buttonOf(b!),
      false,
      buttonOf(d!),
    ]);
  });

  it("should focus the next chip's first action when the chip had focus before the set was created", async () => {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = INPUT_CHIPS;
    document.body.append(wrapper);
    const [, b, c] = [...wrapper.children];
    buttonOf(b!).focus();
    wrapper.attachShadow({ mode: 'open' }).innerHTML =
      '<mx-chip-set aria-label="Chips"><slot></slot></mx-chip-set>';
    await slotChanged();
    await nextFrame();
    removeOnRemove(wrapper);
    const before = focused();

    await userEvent.keyboard('{Delete}');
    await nextFrame();

    expect([before, b!.isConnected, focused()]).toEqual([
      buttonOf(b!),
      false,
      buttonOf(c!),
    ]);
  });

  it('should leave focus on the page element after the page moved the chip to another place in the set, which took its focus, before the removal', async () => {
    const set = await createSet(INPUT_CHIPS);
    const [, b] = [...set.children];
    const removals = collectRemovals(set);

    buttonOf(b!).focus();
    await userEvent.keyboard('{Delete}');
    set.prepend(b!);
    await nextFrame();
    const between = focused();
    pageButton('after').focus();
    removals[0]!();
    await nextFrame();

    expect([between, b!.isConnected, focused()]).toEqual([
      document.body,
      false,
      pageButton('after'),
    ]);
  });

  /** The ways in which a page draws chips again, at the end of the set. */
  const DRAWINGS = {
    'createElement()': (set: HTMLElement, labels: readonly string[]) => {
      set.append(
        ...labels.map((label) => {
          const chip = document.createElement('mx-input-chip');
          chip.removelabel = `Remove ${label}`;
          chip.append(label);
          return chip;
        }),
      );
    },
    'HTML text': (set: HTMLElement, labels: readonly string[]) => {
      set.insertAdjacentHTML('beforeend', inputChips(...labels));
    },
  };

  const WAYS = Object.entries(DRAWINGS).map(([way, draw]) => ({ way, draw }));

  /** The label of the chip that has focus on its first action. */
  function focusedLabel(set: HTMLElement): string | null | undefined {
    return [...set.children].find((chip) => buttonOf(chip) === focused())
      ?.textContent;
  }

  it.each(
    WAYS.flatMap((drawing) => [
      { ...drawing, asked: 'B', labels: ['A', 'C', 'D'], next: 'C' },
      { ...drawing, asked: 'D', labels: ['A', 'B', 'C'], next: 'C' },
    ]),
  )(
    'should focus $next when the page answers the remove of $asked, of A to D, with all chips drawn again from $way',
    async ({ draw, asked, labels, next }) => {
      const set = await createSet(inputChips('A', 'B', 'C', 'D'));
      const chip = [...set.children].find(
        ({ textContent }) => textContent === asked,
      )!;
      set.addEventListener(
        'remove',
        () => {
          set.replaceChildren();
          draw(set, labels);
        },
        { signal: listeners.signal },
      );

      buttonOf(chip).focus();
      await userEvent.keyboard('{Delete}');
      await nextFrame();

      expect([chip.isConnected, focusedLabel(set)]).toEqual([false, next]);
    },
  );

  it.each(WAYS)(
    'should focus the new third chip when the page keeps the first and draws the others again from $way in place of the third',
    async ({ draw }) => {
      const set = await createSet(inputChips('A', 'B', 'C', 'D'));
      const [a, , c] = [...set.children];
      set.addEventListener(
        'remove',
        () => {
          set.replaceChildren(a!);
          draw(set, ['B', 'D']);
        },
        { signal: listeners.signal },
      );

      buttonOf(c!).focus();
      await userEvent.keyboard('{Delete}');
      await nextFrame();

      expect(focusedLabel(set)).toBe('D');
    },
  );

  it.each(WAYS)(
    'should focus the first new chip when the first two of four chips asked before and the page draws the last two again from $way',
    async ({ draw }) => {
      const set = await createSet(inputChips('A', 'B', 'C', 'D'));

      buttonOf(set.firstElementChild!).focus();
      await focusAfter([
        '{Delete}',
        '{ArrowRight}',
        '{ArrowRight}',
        '{Delete}',
      ]);
      set.replaceChildren();
      draw(set, ['C', 'D']);
      await nextFrame();

      expect(focusedLabel(set)).toBe('C');
    },
  );

  it.each(WAYS)(
    'should focus the third chip when the page kept the first after its remove and draws all but the second again from $way in the remove handler of the second',
    async ({ draw }) => {
      const set = await createSet(inputChips('A', 'B', 'C', 'D'));
      const [a, b] = [...set.children];
      set.addEventListener(
        'remove',
        ({ target }) => {
          if (target === b) {
            set.replaceChildren();
            draw(set, ['A', 'C', 'D']);
          }
        },
        { signal: listeners.signal },
      );

      buttonOf(a!).focus();
      await focusAfter([
        '{Delete}',
        '{ArrowRight}',
        '{ArrowRight}',
        '{Delete}',
      ]);
      await nextFrame();

      expect([b!.isConnected, focusedLabel(set)]).toEqual([false, 'C']);
    },
  );

  it.each(WAYS)(
    'should focus the third chip when the first two asked before and the page answers the second first and draws the others again from $way',
    async ({ draw }) => {
      const set = await createSet(inputChips('A', 'B', 'C', 'D'));

      buttonOf(set.firstElementChild!).focus();
      await focusAfter([
        '{Delete}',
        '{ArrowRight}',
        '{ArrowRight}',
        '{Delete}',
      ]);
      set.replaceChildren();
      draw(set, ['A', 'C', 'D']);
      await nextFrame();

      expect(focusedLabel(set)).toBe('C');
    },
  );

  it.each(WAYS)(
    'should focus the fourth chip when the third and then the second asked before and the page draws the first and the fourth again from $way',
    async ({ draw }) => {
      const set = await createSet(inputChips('A', 'B', 'C', 'D'));

      buttonOf(set.children[2]!).focus();
      await focusAfter(['{Delete}', '{ArrowLeft}', '{ArrowLeft}', '{Delete}']);
      set.replaceChildren();
      draw(set, ['A', 'D']);
      await nextFrame();

      expect(focusedLabel(set)).toBe('D');
    },
  );

  it.each(WAYS)(
    'should focus the chip in the place when the page draws the new chips from $way before it removes the old ones',
    async ({ draw }) => {
      const set = await createSet(inputChips('A', 'B', 'C', 'D'));
      const old = [...set.children];

      buttonOf(old[1]!).focus();
      await userEvent.keyboard('{Delete}');
      draw(set, ['A', 'C', 'D']);

      for (const chip of old) {
        chip.remove();
      }

      await nextFrame();

      expect(focusedLabel(set)).toBe('C');
    },
  );

  it.each(WAYS)(
    'should focus the chip in the place when the page draws all chips again from $way twice in one task',
    async ({ draw }) => {
      const set = await createSet(inputChips('A', 'B', 'C', 'D'));

      buttonOf(set.children[1]!).focus();
      await userEvent.keyboard('{Delete}');

      for (let i = 0; i < 2; i += 1) {
        set.replaceChildren();
        draw(set, ['A', 'C', 'D']);
      }

      await nextFrame();

      expect(focusedLabel(set)).toBe('C');
    },
  );

  it('should focus the next chip when a chip before it left without a remove in the same task and no chip is new', async () => {
    const set = await createSet(inputChips('A', 'B', 'C', 'D'));
    const [a, b] = [...set.children];

    buttonOf(b!).focus();
    await userEvent.keyboard('{Delete}');
    a!.remove();
    b!.remove();
    await nextFrame();

    expect(focusedLabel(set)).toBe('C');
  });

  it('should leave focus on the chip that has it when the page adds a chip in a later task', async () => {
    const set = await createSet(INPUT_CHIPS);
    const [a, b] = [...set.children];
    removeOnRemove(set);

    buttonOf(b!).focus();
    await userEvent.keyboard('{Delete}');
    await afterTimeout(20);
    a!.insertAdjacentHTML('afterend', inputChips('E'));
    await nextFrame();

    expect(focusedLabel(set)).toBe('C');
  });

  it.each([
    { first: 'can take focus', attribute: '' },
    { first: 'is disabled', attribute: ' disabled' },
  ])(
    'should leave focus on the page element that the page focuses after it drew the chips again from HTML text in the same task, when the first $first',
    async ({ attribute }) => {
      const set = await createSet(inputChips('A', 'B', 'C', 'D'));

      buttonOf(set.children[1]!).focus();
      await userEvent.keyboard('{Delete}');
      set.innerHTML = inputChips('A', 'C', 'D').replace(
        'Remove A"',
        `Remove A"${attribute}`,
      );
      pageButton('after').focus();
      await afterTimeout(20);

      expect(focused()).toBe(pageButton('after'));
    },
  );

  /** Keeps the `types` of events from the set, as an inactive window does. */
  function silence(...types: readonly string[]): void {
    for (const type of types) {
      window.addEventListener(
        type,
        (event) => {
          event.stopImmediatePropagation();
        },
        { capture: true, signal: listeners.signal },
      );
    }
  }

  // WebKit fires no `focus` at an element while another window has focus.
  it('should focus the third chip after the removal of the second when the set hears no focus event', async () => {
    const set = await createSet(inputChips('A', 'B', 'C', 'D'));
    const [, b, c] = [...set.children];

    buttonOf(b!).focus();
    await userEvent.keyboard('{Delete}');
    silence('focus');
    b!.remove();
    await nextFrame();

    expect(focused()).toBe(buttonOf(c!));
  });

  // Chromium and Firefox fire none of these while another window has focus.
  it('should focus the fourth chip after the removals of the second and then the third, which both asked before, when the set hears no focus events', async () => {
    const set = await createSet(inputChips('A', 'B', 'C', 'D'));
    const [, b, c, d] = [...set.children];

    buttonOf(c!).focus();
    await userEvent.keyboard('{Delete}');
    buttonOf(b!).focus();
    await userEvent.keyboard('{Delete}');
    silence('focus', 'focusin', 'focusout', 'blur');
    b!.remove();
    await afterTimeout(20);
    c!.remove();
    await nextFrame();

    expect(focused()).toBe(buttonOf(d!));
  });

  it('should leave focus where the platform puts it after the removal of the only chip', async () => {
    const set = await createSet(
      '<mx-input-chip removelabel="Remove A">A</mx-input-chip>',
    );
    removeOnRemove(set);

    buttonOf(set.firstElementChild!).focus();
    await userEvent.keyboard('{Backspace}');
    await nextFrame();

    expect(document.activeElement).toBe(document.body);
  });

  it('should leave focus on the page element after the removal of a chip that a press fired remove from without focus', async () => {
    const set = await createSet(INPUT_CHIPS);
    const [, b] = [...set.children];
    removeOnRemove(set);
    // The page keeps focus where it is at a press in the set.
    set.addEventListener(
      'mousedown',
      (event) => {
        event.preventDefault();
      },
      { signal: listeners.signal },
    );

    pageButton('before').focus();
    await clickCentre(removeButtonOf(b!));
    await slotChanged();
    await nextFrame();

    expect([b!.isConnected, focused()]).toEqual([false, pageButton('before')]);
  });

  it('should leave focus on the chip after a remove that the page does not answer', async () => {
    const set = await createSet(INPUT_CHIPS);
    const [, b] = [...set.children];

    buttonOf(b!).focus();
    await userEvent.keyboard('{Backspace}');
    await nextFrame();

    expect(focused()).toBe(buttonOf(b!));
  });
});

// Only Chromium exposes its accessibility tree to the test.
describe.runIf(server.browser === 'chromium')(
  'mx-chip-set accessibility tree',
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

    it("should expose a toolbar named by the page with the chips' buttons below it", async () => {
      await createSet(
        '<mx-filter-chip>Filter</mx-filter-chip><mx-input-chip removelabel="Remove Input">Input</mx-input-chip>',
      );
      const toolbars = collect(
        await commands.readAccessibilityTree('#fixture'),
        'toolbar',
      );

      expect(
        toolbars.map((toolbar) => ({
          name: toolbar.name,
          buttons: collect(toolbar, 'button').map(({ name }) => name),
        })),
      ).toEqual([
        { name: 'Chips', buttons: ['Filter', 'Input', 'Remove Input'] },
      ]);
    });
  },
);

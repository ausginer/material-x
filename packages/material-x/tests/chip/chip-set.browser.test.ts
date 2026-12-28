/**
 * `mx-chip-set`'s behaviour (`repo:RD-154` properties 7 to 10): its role and
 * the page's name and layout, its keyboard, selection that stays the page's,
 * and focus after the page removes a focused input chip.
 */
import { internals } from '@ydinjs/core/element.js';
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/chip/assist-chip.ts';
import '../../src/chip/chip-set.ts';
import type ChipSet from '../../src/chip/chip-set.ts';
import '../../src/chip/filter-chip.ts';
import type FilterChip from '../../src/chip/filter-chip.ts';
import '../../src/chip/input-chip.ts';
import '../../src/chip/suggestion-chip.ts';
import { clickCentre, nextFrame, slotChanged } from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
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
 * a disabled assist chip and a suggestion chip.
 */
const KEYBOARD_CHIPS = `
  <mx-filter-chip>Filter</mx-filter-chip>
  <mx-input-chip removelabel="Remove Input">Input</mx-input-chip>
  <mx-assist-chip disabled>Assist</mx-assist-chip>
  <mx-suggestion-chip>Suggestion</mx-suggestion-chip>
`;

async function createKeyboardSet(attributes = '') {
  const set = await createSet(KEYBOARD_CHIPS, attributes);
  const [filter, input, , suggestion] = [...set.children] as HTMLElement[];

  return {
    set,
    filter: buttonOf(filter!),
    primary: buttonOf(input!),
    remove: removeButtonOf(input!),
    suggestion: buttonOf(suggestion!),
    chips: { filter: filter!, input: input!, suggestion: suggestion! },
  };
}

describe('mx-chip-set role and the page', () => {
  it('should have the role toolbar through its internals', async () => {
    const set = await createSet('<mx-assist-chip>Assist</mx-assist-chip>');

    expect([internals(set).role, set.getAttribute('role')]).toEqual([
      'toolbar',
      null,
    ]);
  });

  it("should keep the page's aria-label on its host", async () => {
    const set = await createSet('<mx-assist-chip>Assist</mx-assist-chip>');

    expect(set.ariaLabel).toBe('Chips');
  });

  it("should lay its chips out in one row that scrolls with the page's flex-wrap: nowrap and overflow-x: auto", async () => {
    const set = await createSet(
      Array.from(
        { length: 6 },
        (_, index) => `<mx-assist-chip>Chip ${index}</mx-assist-chip>`,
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
      const { filter, primary, remove, suggestion } = await createKeyboardSet(
        `dir="${dir}"`,
      );

      filter.focus();

      expect(await focusAfter(Array(4).fill(`{${key}}`))).toEqual([
        primary,
        remove,
        suggestion,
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
      const { filter, primary, remove, suggestion } = await createKeyboardSet(
        `dir="${dir}"`,
      );

      filter.focus();

      expect(await focusAfter(Array(4).fill(`{${key}}`))).toEqual([
        suggestion,
        remove,
        primary,
        filter,
      ]);
    },
  );

  // The set reads the direction of an arrow before the roving controller moves
  // focus, so the first arrow of a new direction already lands by it.
  it('should enter an input chip at its remove button by the first ArrowLeft after an ArrowRight', async () => {
    const { remove, suggestion } = await createKeyboardSet();

    remove.focus();

    expect(await focusAfter(['{ArrowRight}', '{ArrowLeft}'])).toEqual([
      suggestion,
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
    const { filter, primary, suggestion } = await createKeyboardSet();

    primary.focus();

    expect(await focusAfter(['{End}', '{Home}'])).toEqual([suggestion, filter]);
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
    ['the suggestion chip', ['{End}'], 'suggestion'],
    [
      "the input chip's remove button",
      ['{ArrowRight}', '{ArrowRight}'],
      'remove',
    ],
  ] as const)(
    'should enter at the chip that had focus last by Shift+Tab: %s',
    async (_, keys, last) => {
      const fixture = await createKeyboardSet();

      fixture.filter.focus();
      await focusAfter(keys);
      await userEvent.keyboard(TAB);
      const left = focused();
      await userEvent.keyboard(`{Shift>}${TAB}{/Shift}`);

      expect([left, focused()]).toEqual([pageButton('after'), fixture[last]]);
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
    chips.suggestion.hidden = true;
    await nextFrame();

    remove.focus();

    expect(await focusAfter(['{ArrowRight}'])).toEqual([filter]);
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
  const INPUT_CHIPS = ['A', 'B', 'C']
    .map(
      (label) =>
        `<mx-input-chip removelabel="Remove ${label}">${label}</mx-input-chip>`,
    )
    .join('');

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

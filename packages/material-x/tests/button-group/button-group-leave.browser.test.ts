import { afterEach, describe, expect, it } from 'vitest';
import '../../src/button-group/button-group.ts';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/link-button.ts';
import '../../src/button/switch-button.ts';
import '../../src/button/switch-icon-button.ts';
import { nextFrame, slotChanged } from '../browser.ts';
import { focusFirst } from '../focus-indicator.ts';

// A button taken out of a group keeps none of what the group gave it: outside a
// group, its disabled state, colour, size and shape come from its own
// attributes only (#413). In a group, its own colour, size and shape win over
// the group's, and the group's apply where it sets none (#802).

const GROUPS = ['mx-button-group', 'mx-connected-button-group'] as const;

const ELEMENTS = [
  'mx-button',
  'mx-icon-button',
  'mx-switch-button',
  'mx-switch-icon-button',
  'mx-link-button',
] as const;

const HREF = '#button-group-leave';

/** Every custom state that a value of `color`, `size` or `shape` names. */
const LOOK_STATES = [
  'filled',
  'outlined',
  'elevated',
  'text',
  'tonal',
  'xsmall',
  'small',
  'medium',
  'large',
  'xlarge',
  'round',
  'square',
] as const;

/** The group's colour, size and shape, and the same values as own attributes. */
const LOOK = { color: 'tonal', size: 'large', shape: 'square' } as const;

afterEach(() => {
  document.body.replaceChildren();
});

function setAttributes(
  element: HTMLElement,
  attributes: Readonly<Record<string, string>>,
): void {
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }
}

function removeAttributes(
  element: HTMLElement,
  attributes: Readonly<Record<string, string>>,
): void {
  for (const name of Object.keys(attributes)) {
    element.removeAttribute(name);
  }
}

/** Connects a group that has `groupAttributes`, with no element in it. */
function connectGroup(
  groupName: string,
  groupAttributes: Readonly<Record<string, string>>,
): HTMLElement {
  const group = document.createElement(groupName);
  setAttributes(group, groupAttributes);
  document.body.append(group);

  return group;
}

/**
 * Connects the element in a group that has `groupAttributes`, and waits for
 * the group's values to reach it.
 */
async function connectInGroup(
  groupName: string,
  elementName: string,
  groupAttributes: Readonly<Record<string, string>>,
  ownAttributes: Readonly<Record<string, string>> = {},
): Promise<readonly [group: HTMLElement, element: HTMLElement]> {
  const group = connectGroup(groupName, groupAttributes);
  const element = document.createElement(elementName);
  setAttributes(element, ownAttributes);

  if (elementName === 'mx-link-button') {
    element.setAttribute('href', HREF);
  }

  element.textContent = 'Button';
  group.append(element);
  await slotChanged();

  return [group, element];
}

/**
 * Connects the element in a group that has `groupAttributes`, then moves the
 * element to `document.body`, where no group answers its context lookup.
 */
async function connectAndLeave(
  groupName: string,
  elementName: string,
  groupAttributes: Readonly<Record<string, string>>,
  ownAttributes: Readonly<Record<string, string>> = {},
): Promise<HTMLElement> {
  const [, element] = await connectInGroup(
    groupName,
    elementName,
    groupAttributes,
    ownAttributes,
  );

  document.body.append(element);
  await slotChanged();

  return element;
}

/**
 * The disabled custom state, and the target's treatment: a `<button>`'s
 * `disabled`, or an anchor's `aria-disabled`, `tabindex` and `href`.
 */
function readDisabled(element: HTMLElement) {
  const target = element.shadowRoot!.querySelector<HTMLElement>('.host')!;
  const treatment =
    target instanceof HTMLButtonElement
      ? target.disabled
      : [
          target.getAttribute('aria-disabled'),
          target.getAttribute('tabindex'),
          target.getAttribute('href'),
        ];

  return [element.matches(':state(disabled)'), treatment] as const;
}

function expectedDisabled(elementName: string, disabled: boolean) {
  if (elementName !== 'mx-link-button') {
    return [disabled, disabled] as const;
  }

  return [
    disabled,
    disabled ? ['true', null, null] : [null, null, HREF],
  ] as const;
}

function readLookStates(element: HTMLElement): string[] {
  return LOOK_STATES.filter((state) => element.matches(`:state(${state})`));
}

describe.each(GROUPS)('a button moved out of a disabled %s', (groupName) => {
  describe.each(ELEMENTS)('%s', (elementName) => {
    it('should be disabled exactly when its own disabled is set, after the move, own on and own off (#413)', async () => {
      const element = await connectAndLeave(groupName, elementName, {
        disabled: '',
      });
      const afterMove = readDisabled(element);
      element.toggleAttribute('disabled', true);
      const afterOwnOn = readDisabled(element);
      element.toggleAttribute('disabled', false);
      const afterOwnOff = readDisabled(element);

      expect([afterMove, afterOwnOn, afterOwnOff]).toEqual([
        expectedDisabled(elementName, false),
        expectedDisabled(elementName, true),
        expectedDisabled(elementName, false),
      ]);
    });
  });
});

describe.each(GROUPS)(
  'mx-button moved out of %s with a colour, size and shape',
  (groupName) => {
    it('should have no colour, size or shape state without its own (#413)', async () => {
      const element = await connectAndLeave(groupName, 'mx-button', LOOK);

      expect(readLookStates(element)).toEqual([]);
    });

    it("should keep the states of its own colour, size and shape when they equal the group's (#413)", async () => {
      const element = await connectAndLeave(groupName, 'mx-button', LOOK, LOOK);

      expect(readLookStates(element)).toEqual(['tonal', 'large', 'square']);
    });
  },
);

describe.each(GROUPS)(
  "mx-button in %s with its own colour, size and shape equal to the group's",
  (groupName) => {
    it("should keep the three states when the group's are removed, and when its own are removed after the group's are set again (#413)", async () => {
      const [group, element] = await connectInGroup(
        groupName,
        'mx-button',
        LOOK,
        LOOK,
      );
      removeAttributes(group, LOOK);
      const afterGroupRemoved = readLookStates(element);
      setAttributes(group, LOOK);
      removeAttributes(element, LOOK);
      const afterOwnRemoved = readLookStates(element);

      expect([afterGroupRemoved, afterOwnRemoved]).toEqual([
        ['tonal', 'large', 'square'],
        ['tonal', 'large', 'square'],
      ]);
    });
  },
);

describe.each(GROUPS)(
  'mx-button moved from %s straight into the other group element',
  (groupName) => {
    it("should have only the second group's colour once its values have reached it (#413)", async () => {
      const [, element] = await connectInGroup(groupName, 'mx-button', LOOK);
      const second = connectGroup(
        GROUPS.find((name) => name !== groupName)!,
        { color: 'outlined' },
      );
      second.append(element);
      await slotChanged();

      expect(readLookStates(element)).toEqual(['outlined']);
    });
  },
);

const COLORS = ['filled', 'outlined', 'elevated', 'text', 'tonal'] as const;
const SIZES = ['xsmall', 'small', 'medium', 'large', 'xlarge'] as const;

/** Every pair of two different values of `values`. */
function pairs<T>(values: readonly T[]): ReadonlyArray<readonly [T, T]> {
  return values.flatMap((own) =>
    values
      .filter((value) => value !== own)
      .map((group) => [own, group] as const),
  );
}

const DIFFERENT_LOOKS = [
  ...pairs(COLORS).map(([own, group]) => ({ attr: 'color', own, group })),
  ...pairs(SIZES).map(([own, group]) => ({ attr: 'size', own, group })),
] as const;

describe.each(GROUPS)(
  "mx-button in %s with its own colour or size different from the group's",
  (groupName) => {
    it.each(DIFFERENT_LOOKS)(
      'should have only the state of its own $attr $own in a group with $group (#802)',
      async ({ attr, own, group }) => {
        const [, element] = await connectInGroup(
          groupName,
          'mx-button',
          { [attr]: group },
          { [attr]: own },
        );

        expect(readLookStates(element)).toEqual([own]);
      },
    );
  },
);

describe.each(GROUPS)(
  "mx-button in %s whose own value and the group's change",
  (groupName) => {
    it.each([
      {
        attr: 'size',
        values: {
          own: 'xsmall',
          group: 'large',
          ownNext: 'medium',
          groupNext: 'xlarge',
        },
      },
      {
        attr: 'color',
        values: {
          own: 'elevated',
          group: 'tonal',
          ownNext: 'outlined',
          groupNext: 'text',
        },
      },
    ] as const)(
      "should have the state of its own $attr while it is set, and the group's while it isn't (#802)",
      async ({ attr, values: { own, group, ownNext, groupNext } }) => {
        const [groupElement, element] = await connectInGroup(
          groupName,
          'mx-button',
          { [attr]: group },
          { [attr]: own },
        );
        const joined = readLookStates(element);
        element.removeAttribute(attr);
        const ownRemoved = readLookStates(element);
        element.setAttribute(attr, ownNext);
        const ownSet = readLookStates(element);
        groupElement.removeAttribute(attr);
        const groupRemoved = readLookStates(element);
        groupElement.setAttribute(attr, groupNext);
        const groupSet = readLookStates(element);

        expect([joined, ownRemoved, ownSet, groupRemoved, groupSet]).toEqual([
          [own],
          [group],
          [ownNext],
          [ownNext],
          [ownNext],
        ]);
      },
    );

    it("should keep the group's square shape once its own is removed, and lose it once the group's is (#802)", async () => {
      const [group, element] = await connectInGroup(
        groupName,
        'mx-button',
        { shape: 'square' },
        { shape: 'square' },
      );
      element.removeAttribute('shape');
      const ownRemoved = readLookStates(element);
      group.removeAttribute('shape');
      const groupRemoved = readLookStates(element);

      expect([ownRemoved, groupRemoved]).toEqual([['square'], []]);
    });

    it("should have only the state of its own round shape in a square group, and the group's square once its own is removed (#802)", async () => {
      const [, element] = await connectInGroup(
        groupName,
        'mx-button',
        { shape: 'square' },
        { shape: 'round' },
      );
      const joined = readLookStates(element);
      element.removeAttribute('shape');

      expect([joined, readLookStates(element)]).toEqual([
        ['round'],
        ['square'],
      ]);
    });
  },
);

describe.each(GROUPS)(
  'mx-button with its own colour moved from %s into the other group element',
  (groupName) => {
    it('should have only the state of its own colour in both groups (#802)', async () => {
      const [, element] = await connectInGroup(
        groupName,
        'mx-button',
        { color: 'outlined' },
        { color: 'tonal' },
      );
      const inFirst = readLookStates(element);
      const second = connectGroup(
        GROUPS.find((name) => name !== groupName)!,
        { color: 'text' },
      );
      second.append(element);
      await slotChanged();

      expect([inFirst, readLookStates(element)]).toEqual([
        ['tonal'],
        ['tonal'],
      ]);
    });
  },
);

describe.each(GROUPS)('%s', (groupName) => {
  it.each(ELEMENTS.filter((name) => name !== 'mx-button'))(
    'should give %s with its own xsmall size in a large group only the xsmall state (#802)',
    async (elementName) => {
      const [, element] = await connectInGroup(
        groupName,
        elementName,
        { size: 'large' },
        { size: 'xsmall' },
      );

      expect(readLookStates(element)).toEqual(['xsmall']);
    },
  );
});

// A switch takes itself in or out of the tab order as its connected group's
// tab stop, and drops it when it leaves the group (#574).
describe('a switch that leaves a connected group', () => {
  const WAYS = [
    {
      way: 'removal',
      leave: (element: HTMLElement) => {
        element.remove();
      },
    },
    {
      way: 'a move',
      leave: (element: HTMLElement) => {
        const container = document.createElement('div');
        document.body.append(container);
        container.append(element);
      },
    },
    {
      way: 'a change of its slot attribute',
      leave: (element: HTMLElement) => {
        element.slot = 'elsewhere';
      },
    },
  ] as const;

  const MEMBERS = [
    { member: 'the tab stop', index: 0 },
    { member: 'another member', index: 1 },
  ] as const;

  const OWN = [
    { own: 'no tabindex', tabindex: null },
    { own: "the page's tabindex", tabindex: '0' },
  ] as const;

  /**
   * Connects three switches in a connected group, the one at `index` with
   * `tabindex`, and takes it out of the group by `leave`.
   */
  async function joinAndLeave(
    index: number,
    tabindex: string | null,
    leave: (element: HTMLElement) => void,
  ): Promise<HTMLElement> {
    const group = connectGroup('mx-connected-button-group', {});
    const switches = ['a', 'b', 'c'].map((value) => {
      const element = document.createElement('mx-switch-button');
      element.setAttribute('value', value);
      element.textContent = value;
      return element;
    });
    const element = switches[index]!;

    if (tabindex !== null) {
      element.setAttribute('tabindex', tabindex);
    }

    group.append(...switches);
    await nextFrame();
    leave(element);
    await nextFrame();

    return element;
  }

  describe.each(WAYS)('by $way', ({ leave }) => {
    it.each(
      MEMBERS.flatMap((member) => OWN.map((own) => ({ ...member, ...own }))),
    )(
      'should have the tabindex it had before it joined, as $member with $own',
      async ({ index, tabindex }) => {
        const element = await joinAndLeave(index, tabindex, leave);

        expect(element.getAttribute('tabindex')).toBe(tabindex);
      },
    );

    it.each(MEMBERS)(
      'should be reached by Tab, as $member',
      async ({ index }) => {
        const element = await joinAndLeave(index, null, leave);

        // A removed or unassigned switch is drawn nowhere until it is placed.
        if (!element.parentElement || element.slot) {
          document.body.append(element);
        }

        await focusFirst(element);

        expect(document.activeElement).toBe(element);
      },
    );
  });
});

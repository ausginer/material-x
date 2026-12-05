import { afterEach, describe, expect, it } from 'vitest';
import '../../src/button-group/button-group.ts';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/link-button.ts';
import '../../src/button/switch-button.ts';
import '../../src/button/switch-icon-button.ts';
import { contextResolved } from '../browser.ts';

// A button taken out of a group keeps none of what the group gave it: outside a
// group, its disabled state, colour, size and shape come from its own
// attributes only (#413).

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
  'outlined',
  'elevated',
  'text',
  'tonal',
  'xsmall',
  'medium',
  'large',
  'xlarge',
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
  await contextResolved();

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
  await contextResolved();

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
      await contextResolved();

      expect(readLookStates(element)).toEqual(['outlined']);
    });
  },
);

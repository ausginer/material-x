import { afterEach, describe, expect, it } from 'vitest';
import '../../src/button-group/button-group.ts';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/link-button.ts';
import '../../src/button/link-icon-button.ts';
import '../../src/button/switch-button.ts';
import '../../src/button/switch-icon-button.ts';
import { contextResolved } from '../browser.ts';

// A button in a group has two sources of its disabled state, its own
// `disabled` and its group's. It's disabled exactly when either is set.

const GROUPS = ['mx-button-group', 'mx-connected-button-group'] as const;

const NATIVE_BUTTON_ELEMENTS = [
  'mx-button',
  'mx-icon-button',
  'mx-switch-button',
  'mx-switch-icon-button',
] as const;

const LINK_ELEMENTS = ['mx-link-button', 'mx-link-icon-button'] as const;

const ELEMENTS = [...NATIVE_BUTTON_ELEMENTS, ...LINK_ELEMENTS] as const;

/** Each link element in each group. */
const LINKS_IN_GROUPS = LINK_ELEMENTS.flatMap((elementName) =>
  GROUPS.map((groupName) => [elementName, groupName] as const),
);

const HREF = '#button-group-disabled';

type Source = 'own' | 'group';
type Step = readonly [source: Source, disabled: boolean];

const SEQUENCES: ReadonlyArray<
  readonly [name: string, steps: readonly Step[]]
> = [
  [
    'own on, group on, own off, group off',
    [
      ['own', true],
      ['group', true],
      ['own', false],
      ['group', false],
    ],
  ],
  [
    'group on, own on, group off, own off',
    [
      ['group', true],
      ['own', true],
      ['group', false],
      ['own', false],
    ],
  ],
];

/** Whether the element is disabled after each step of either sequence. */
const DISABLED_AFTER_EACH_STEP = [true, true, true, false];

type Fixture = Readonly<{
  group: HTMLElement;
  element: HTMLElement;
  target: HTMLElement;
}>;

afterEach(() => {
  document.body.replaceChildren();
});

/**
 * Connects the element in a group. With `groupDisabled`, the group has
 * `disabled` before the element connects, so the element reads it from the
 * context's first delivery.
 */
async function createFixture(
  groupName: string,
  elementName: string,
  groupDisabled = false,
): Promise<Fixture> {
  const group = document.createElement(groupName);
  const element = document.createElement(elementName);
  group.toggleAttribute('disabled', groupDisabled);

  if ((LINK_ELEMENTS as readonly string[]).includes(elementName)) {
    element.setAttribute('href', HREF);
  }

  element.textContent = 'Button';
  group.append(element);
  document.body.append(group);
  await contextResolved();

  return {
    group,
    element,
    target: element.shadowRoot!.querySelector<HTMLElement>('.host')!,
  };
}

/** Runs each step and reads the fixture after it. */
function readAfterEachStep<T>(
  fixture: Fixture,
  steps: readonly Step[],
  read: (fixture: Fixture) => T,
): T[] {
  return steps.map(([source, disabled]) => {
    (source === 'own' ? fixture.element : fixture.group).toggleAttribute(
      'disabled',
      disabled,
    );

    return read(fixture);
  });
}

/** The anchor's link treatment: `aria-disabled`, `tabindex` and `href`. */
function readAnchor(anchor: HTMLElement) {
  return [
    anchor.getAttribute('aria-disabled'),
    anchor.getAttribute('tabindex'),
    anchor.getAttribute('href'),
  ] as const;
}

function expectedAnchor(disabled: boolean) {
  return disabled
    ? (['true', '-1', null] as const)
    : ([null, null, HREF] as const);
}

/** Clicks the anchor, and reads whether it was prevented and reached the group. */
function clickAnchor({ group, target }: Fixture): readonly [boolean, boolean] {
  let propagated = false;
  group.addEventListener('click', () => {
    propagated = true;
  });
  const click = new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    composed: true,
  });

  target.dispatchEvent(click);

  return [click.defaultPrevented, propagated];
}

const DISABLED_GROUP_CASES: ReadonlyArray<
  readonly [
    name: string,
    connect: (groupName: string, elementName: string) => Promise<Fixture>,
  ]
> = [
  [
    'connected in a disabled group',
    async (groupName, elementName) =>
      await createFixture(groupName, elementName, true),
  ],
  [
    'disabled by its group after it connected',
    async (groupName, elementName) => {
      const fixture = await createFixture(groupName, elementName);
      fixture.group.toggleAttribute('disabled', true);
      return fixture;
    },
  ],
];

describe.each(LINKS_IN_GROUPS)(
  '%s in a disabled %s',
  (elementName, groupName) => {
    describe.each(DISABLED_GROUP_CASES)('%s', (_, connect) => {
      it('should remove its anchor from navigation and the tab order', async () => {
        const fixture = await connect(groupName, elementName);

        expect(readAnchor(fixture.target)).toEqual(expectedAnchor(true));
      });

      it('should prevent the default of a click on its anchor and stop it', async () => {
        const fixture = await connect(groupName, elementName);

        expect(clickAnchor(fixture)).toEqual([true, false]);
      });
    });

    it('should keep a changed href off its anchor', async () => {
      const fixture = await createFixture(groupName, elementName, true);
      fixture.element.setAttribute('href', '#changed');

      expect(fixture.target.getAttribute('href')).toBeNull();
    });
  },
);

describe.each(LINKS_IN_GROUPS)('%s in %s', (elementName, groupName) => {
  it.each(SEQUENCES)(
    'should give its anchor the link treatment of its disabled state after each step: %s',
    async (_, steps) => {
      const fixture = await createFixture(groupName, elementName);
      const anchors = readAfterEachStep(fixture, steps, ({ target }) =>
        readAnchor(target),
      );

      expect(anchors).toEqual(DISABLED_AFTER_EACH_STEP.map(expectedAnchor));
    },
  );
});

describe.each(GROUPS)('%s', (groupName) => {
  describe.each(ELEMENTS)('%s', (elementName) => {
    it.each(SEQUENCES)(
      'should have the disabled state exactly when disabled after each step: %s',
      async (_, steps) => {
        const fixture = await createFixture(groupName, elementName);
        const states = readAfterEachStep(fixture, steps, ({ element }) =>
          element.matches(':state(disabled)'),
        );

        expect(states).toEqual(DISABLED_AFTER_EACH_STEP);
      },
    );
  });

  describe.each(NATIVE_BUTTON_ELEMENTS)('%s', (elementName) => {
    it.each(SEQUENCES)(
      'should disable its native button exactly when disabled after each step: %s',
      async (_, steps) => {
        const fixture = await createFixture(groupName, elementName);
        const disabled = readAfterEachStep(
          fixture,
          steps,
          ({ target }) => (target as HTMLButtonElement).disabled,
        );

        expect(disabled).toEqual(DISABLED_AFTER_EACH_STEP);
      },
    );
  });
});

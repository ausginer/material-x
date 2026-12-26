import { describe, expect, it, onTestFinished } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/button-group/button-group.ts';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/switch-button.ts';
import { nextFrame, settleAnimations, slotChanged } from '../browser.ts';
import { focusFirst, TAB } from '../focus-indicator.ts';
import { countDrawnSizes } from '../support/drawn-sizes.ts';

const SIZE_STATE_CASES = [
  { attribute: 'xsmall' },
  { attribute: 'medium' },
  { attribute: 'large' },
  { attribute: 'xlarge' },
] as const;

function createStandard(count = 3): HTMLElement {
  const group = document.createElement('mx-button-group');

  for (let index = 0; index < count; index++) {
    const button = document.createElement('mx-button');
    button.textContent = `Button ${index}`;
    group.append(button);
  }

  document.body.append(group);
  return group;
}

function createSwitch(value: string): HTMLElement {
  const button = document.createElement('mx-switch-button');
  button.setAttribute('value', value);
  button.textContent = value;
  return button;
}

function createConnected(values: readonly string[]): HTMLElement {
  const group = document.createElement('mx-connected-button-group');
  group.append(...values.map(createSwitch));
  document.body.append(group);
  return group;
}

/**
 * The member that Tab reaches from an element before the group: its tab stop.
 * A member's host reads `tabIndex` -1 whether or not it is the tab stop.
 */
async function tabInto(group: HTMLElement): Promise<Element | null> {
  await focusFirst(group);

  return document.activeElement;
}

/** The member that Shift+Tab reaches from an element after the group. */
async function shiftTabInto(group: HTMLElement): Promise<Element | null> {
  const after = document.createElement('button');
  group.after(after);
  after.focus();
  await userEvent.keyboard(`{Shift>}${TAB}{/Shift}`);
  after.remove();
  await nextFrame();

  return document.activeElement;
}

function getNativeButton(element: Element): HTMLButtonElement {
  const button = (
    element as HTMLElement
  ).shadowRoot!.querySelector<HTMLButtonElement>('.host');

  if (!button) {
    throw new Error('Missing internal native button');
  }

  return button;
}

describe('mx-button-group host size state', () => {
  it.each(SIZE_STATE_CASES)(
    'should expose $attribute as a host custom state',
    ({ attribute }) => {
      const group = createStandard();
      group.setAttribute('size', attribute);

      expect(group.matches(`:state(${attribute})`)).toBe(true);
    },
  );

  it('should expose no size custom state at the default size', () => {
    const group = createStandard();

    for (const { attribute } of SIZE_STATE_CASES) {
      expect(group.matches(`:state(${attribute})`)).toBe(false);
    }
  });

  it('should switch the host custom state when the size changes', () => {
    const group = createStandard();
    group.setAttribute('size', 'large');

    group.setAttribute('size', 'medium');

    expect(group.matches(':state(large)')).toBe(false);
    expect(group.matches(':state(medium)')).toBe(true);
  });
});

describe('mx-button-group context forwarding', () => {
  it('should forward the size to child buttons as a custom state', async () => {
    const group = createStandard();
    await slotChanged();
    group.setAttribute('size', 'large');

    expect(group.children[0]!.matches(':state(large)')).toBe(true);
  });

  it('should forward the color to child buttons as a custom state', async () => {
    const group = createStandard();
    await slotChanged();
    group.setAttribute('color', 'elevated');

    expect(group.children[0]!.matches(':state(elevated)')).toBe(true);
  });

  it('should forward the shape to child buttons as a custom state', async () => {
    const group = createStandard();
    await slotChanged();
    group.setAttribute('shape', 'square');

    expect(group.children[0]!.matches(':state(square)')).toBe(true);
  });

  it('should forward disabled to the native child buttons', async () => {
    const group = createStandard();
    await slotChanged();
    group.toggleAttribute('disabled', true);

    expect(getNativeButton(group.children[0]!).disabled).toBe(true);
  });

  it('should re-enable child buttons when the group clears disabled', async () => {
    const group = createStandard();
    group.toggleAttribute('disabled', true);
    await slotChanged();

    group.toggleAttribute('disabled', false);

    expect(getNativeButton(group.children[0]!).disabled).toBe(false);
  });

  it('should forward the current context to a late-added child button', async () => {
    const group = createStandard(0);
    group.setAttribute('size', 'large');

    const button = document.createElement('mx-button');
    group.append(button);
    await slotChanged();

    expect(button.matches(':state(large)')).toBe(true);
  });
});

// Line breaks, indentation and a comment between the buttons: the slot
// assigns each of them to the group as a node of its own.
const SEPARATED_BUTTONS = `
  <mx-button>One</mx-button>
  <!-- separator -->
  <mx-button>Two</mx-button>
  <mx-button>Three</mx-button>
`;

function collectErrors(): readonly unknown[] {
  const errors: unknown[] = [];
  const controller = new AbortController();
  window.addEventListener(
    'error',
    (event) => {
      errors.push(event.error);
    },
    {
      signal: controller.signal,
    },
  );
  onTestFinished(() => controller.abort());
  return errors;
}

describe('mx-button-group with whitespace between its buttons', () => {
  // `repo:RD-156` property 5. S2-10, in the spec rows, reads the widths.
  it('should narrow the neighbours of the pressed button', async () => {
    document.body.innerHTML = `<mx-button-group>${SEPARATED_BUTTONS}</mx-button-group>`;
    await nextFrame();
    const [first, middle, last] = [
      ...document.querySelectorAll<HTMLElement>('mx-button'),
    ];
    const rect = middle!
      .shadowRoot!.querySelector('.host')!
      .getBoundingClientRect();
    await commands.pointerPress(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    );
    onTestFinished(async () => {
      await commands.pointerRelease();
    });
    await settleAnimations(document.body);
    // The press and the squeezes move on each member's `.host`
    // (`repo:RD-168` properties 2 and 3).
    const read = (element: HTMLElement, name: string) =>
      getComputedStyle(
        element.shadowRoot!.querySelector('.host')!,
      ).getPropertyValue(name);

    expect([
      read(first!, '--_squeeze-after'),
      read(last!, '--_squeeze-before'),
      read(middle!, '--_press'),
    ]).toEqual(['1', '1', '1']);
  });

  it('should press and release without an error', async () => {
    document.body.innerHTML = `<mx-button-group>${SEPARATED_BUTTONS}</mx-button-group>`;
    await nextFrame();
    const group = document.querySelector('mx-button-group')!;
    const middle = group.querySelectorAll('mx-button')[1]!;
    const errors = collectErrors();

    const rect = middle
      .shadowRoot!.querySelector('.host')!
      .getBoundingClientRect();
    await commands.pointerPress(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    );
    await commands.pointerRelease();
    await settleAnimations(group);

    expect(errors).toEqual([]);
  });
});

describe('mx-connected-button-group with whitespace between its buttons', () => {
  it('should mark the first and last buttons', async () => {
    document.body.innerHTML = `<mx-connected-button-group>${SEPARATED_BUTTONS}</mx-connected-button-group>`;
    await nextFrame();
    const buttons = [...document.querySelectorAll<HTMLElement>('mx-button')];

    expect(
      buttons.map((button) => [
        button.matches(':state(group-first)'),
        button.matches(':state(group-last)'),
      ]),
    ).toEqual([
      [true, false],
      [false, false],
      [false, true],
    ]);
  });

  it('should take a slot change without an error', async () => {
    document.body.innerHTML = `<mx-connected-button-group>${SEPARATED_BUTTONS}</mx-connected-button-group>`;
    await nextFrame();
    const errors = collectErrors();

    document
      .querySelector('mx-connected-button-group')!
      .append('\n  ', document.createElement('mx-button'), '\n');
    await nextFrame();

    expect(errors).toEqual([]);
  });
});

describe('mx-connected-button-group slot bookkeeping', () => {
  it('should mark the first and last children', async () => {
    const group = createConnected(['one', 'two', 'three']);
    await nextFrame();
    const [first, middle, last] = [...group.children] as HTMLElement[];

    expect(
      [first, middle, last].map((member) => [
        member!.matches(':state(group-first)'),
        member!.matches(':state(group-last)'),
      ]),
    ).toEqual([
      [true, false],
      [false, false],
      [false, true],
    ]);
  });

  it('should re-mark the edges when the children change', async () => {
    const group = createConnected(['one', 'two']);
    await nextFrame();
    const originalFirst = group.children[0] as HTMLElement;

    const prepended = document.createElement('mx-switch-button');
    prepended.setAttribute('value', 'zero');
    group.prepend(prepended);
    await nextFrame();

    expect([
      prepended.matches(':state(group-first)'),
      originalFirst.matches(':state(group-first)'),
    ]).toEqual([true, false]);
  });
});

describe('mx-connected-button-group with buttons cloned from a template', () => {
  async function createFromTemplate(): Promise<HTMLElement> {
    const template = document.createElement('template');
    template.innerHTML = ['a', 'b', 'c']
      .map(
        (value) =>
          `<mx-switch-button value="${value}">${value}</mx-switch-button>`,
      )
      .join('');
    const group = document.createElement('mx-connected-button-group');
    group.append(template.content.cloneNode(true));
    await nextFrame();
    document.body.append(group);
    await nextFrame();

    return group;
  }

  it('should have one tab stop', async () => {
    const group = await createFromTemplate();

    expect(await tabInto(group)).toBe(group.firstElementChild);
  });

  it('should move focus with an arrow key', async () => {
    const group = await createFromTemplate();

    (group.firstElementChild as HTMLElement).focus();
    await userEvent.keyboard('{ArrowRight}');

    expect(document.activeElement).toBe(group.children[1]);
  });
});

describe('mx-connected-button-group roving tabindex', () => {
  it('should make only the first enabled item tabbable', async () => {
    const group = createConnected(['one', 'two', 'three']);
    await nextFrame();

    expect(await tabInto(group)).toBe(group.children[0]);
  });

  it('should move the tab stop to the next item on ArrowRight', async () => {
    const group = createConnected(['one', 'two', 'three']);
    await nextFrame();
    const [first, second] = [...group.children] as HTMLElement[];

    first!.focus();
    await userEvent.keyboard('{ArrowRight}');
    first!.blur();

    expect(await tabInto(group)).toBe(second);
  });

  it('should move the tab stop to the last item on End', async () => {
    const group = createConnected(['one', 'two', 'three']);
    await nextFrame();
    const [first, , third] = [...group.children] as HTMLElement[];

    first!.focus();
    await userEvent.keyboard('{End}');
    third!.blur();

    expect(await tabInto(group)).toBe(third);
  });
});

/**
 * Counts the reads of `activeElement` on a document or a shadow root other
 * than `own` while `action` runs.
 */
function countForeignActiveElementReads(
  own: ShadowRoot,
  action: () => void,
): number {
  let reads = 0;
  const restores = [Document.prototype, ShadowRoot.prototype].map(
    (prototype) => {
      const descriptor = Object.getOwnPropertyDescriptor(
        prototype,
        'activeElement',
      )!;
      Object.defineProperty(prototype, 'activeElement', {
        ...descriptor,
        get(this: DocumentOrShadowRoot) {
          if (this !== own) {
            reads += 1;
          }

          return descriptor.get!.call(this);
        },
      });

      return () => {
        Object.defineProperty(prototype, 'activeElement', descriptor);
      };
    },
  );

  try {
    action();
  } finally {
    for (const restore of restores) {
      restore();
    }
  }

  return reads;
}

// The controller asks its items whether focus is in them, and reads the
// focused element of no tree around the group (#554).
describe.each(['document', 'shadow tree'] as const)(
  'mx-connected-button-group value changed while a member has focus, in a %s (#554)',
  (place) => {
    async function mountGroup(): Promise<HTMLElement> {
      const group = document.createElement('mx-connected-button-group');
      group.append(...['one', 'two', 'three'].map(createSwitch));
      group.setAttribute('value', 'one');

      if (place === 'document') {
        document.body.append(group);
      } else {
        const page = document.createElement('div');
        page.attachShadow({ mode: 'open' }).append(group);
        document.body.append(page);
      }

      await nextFrame();
      (group.children[1] as HTMLElement).focus();

      return group;
    }

    it('should read the focused element of no tree around the group', async () => {
      const group = await mountGroup();

      expect(
        countForeignActiveElementReads(group.shadowRoot!, () => {
          group.setAttribute('value', 'three');
        }),
      ).toBe(0);
    });

    it('should keep the tab stop on the focused member', async () => {
      const group = await mountGroup();

      group.setAttribute('value', 'three');

      expect(
        [...group.children].map((member) => getNativeButton(member).tabIndex),
      ).toEqual([-1, 0, -1]);
    });
  },
);

// With more than one tab stop among the members, Tab from before the group
// reaches the first of them and Shift+Tab from after it the last. Shift+Tab
// reads first: focus entering a member gives it the tab stop and takes it from
// every other member.
describe('mx-connected-button-group with one tab stop', () => {
  it('should be entered at the same member by Tab and Shift+Tab after members join it while connected', async () => {
    const group = createConnected(['one', 'two']);
    await nextFrame();
    group.append(createSwitch('three'), createSwitch('four'));
    await nextFrame();

    expect([await shiftTabInto(group), await tabInto(group)]).toEqual([
      group.children[0],
      group.children[0],
    ]);
  });

  it('should be entered at the same member by Tab and Shift+Tab after a member joins it by the removal of its slot attribute', async () => {
    const group = createConnected(['one', 'two', 'three']);
    group.children[2]!.slot = 'none';
    await nextFrame();
    group.children[2]!.removeAttribute('slot');
    await slotChanged();
    await nextFrame();

    expect([await shiftTabInto(group), await tabInto(group)]).toEqual([
      group.children[0],
      group.children[0],
    ]);
  });

  it('should be entered at the same member by Tab and Shift+Tab after a member that is not its current one moves in from another group', async () => {
    const source = createConnected(['a1', 'a2']);
    const group = createConnected(['b1', 'b2']);
    await nextFrame();
    group.append(source.children[0]!);
    await nextFrame();

    expect([await shiftTabInto(group), await tabInto(group)]).toEqual([
      group.children[0],
      group.children[0],
    ]);
  });
});

describe('mx-connected-button-group selection following focus', () => {
  async function mountGroup(value?: string) {
    const group = createConnected(['one', 'two', 'three']);
    const outside = document.createElement('input');
    document.body.append(outside);

    if (value) {
      group.setAttribute('value', value);
    }

    await slotChanged();

    return {
      group,
      members: [...group.children] as HTMLElement[],
      outside,
    };
  }

  function recordSelection(target: HTMLElement): Event[] {
    const events: Event[] = [];

    for (const type of ['input', 'change']) {
      target.addEventListener(type, (event) => {
        events.push(event);
      });
    }

    return events;
  }

  it('should dispatch input and then change at a button that an arrow focuses', async () => {
    const { members } = await mountGroup();
    const events = recordSelection(members[1]!);

    members[0]!.focus();
    await userEvent.keyboard('{ArrowRight}');

    expect(
      events.map(({ type, bubbles, composed }) => ({
        type,
        bubbles,
        composed,
      })),
    ).toEqual([
      { type: 'input', bubbles: true, composed: true },
      { type: 'change', bubbles: true, composed: false },
    ]);
  });

  it('should dispatch nothing at the checked button that an arrow focuses', async () => {
    const { members } = await mountGroup('two');
    const events = recordSelection(members[1]!);

    members[0]!.focus();
    await userEvent.keyboard('{ArrowRight}');

    expect([document.activeElement, events]).toEqual([members[1], []]);
  });

  it('should keep the tab stop on the button of the value that the page sets', async () => {
    const { group, members, outside } = await mountGroup('one');

    group.addEventListener('change', (event) => {
      group.setAttribute(
        'value',
        (event.target as HTMLElement).getAttribute('value')!,
      );
    });
    members[0]!.focus();
    await userEvent.keyboard('{ArrowRight}');
    outside.focus();

    expect(await tabInto(group)).toBe(members[1]);
  });

  it('should give the tab stop back to the button of the value when focus leaves', async () => {
    const { group, members, outside } = await mountGroup('one');

    members[0]!.focus();
    await userEvent.keyboard('{ArrowRight}');
    outside.focus();

    expect(await tabInto(group)).toBe(members[0]);
  });

  it('should move the tab stop to the button of a value that the page sets while focus is outside', async () => {
    const { group, members } = await mountGroup('one');

    group.setAttribute('value', 'three');

    expect(await tabInto(group)).toBe(members[2]);
  });
});

describe('mx-connected-button-group with members that cannot take focus', () => {
  it.each(['hidden', 'disabled'] as const)(
    'should be entered at the second member when the first is %s',
    async (attribute) => {
      const group = createConnected(['one', 'two', 'three']);
      await nextFrame();

      (group.children[0] as HTMLElement).toggleAttribute(attribute, true);
      await nextFrame();

      expect(await tabInto(group)).toBe(group.children[1]);
    },
  );

  it('should be entered at the second member when the first is hidden while an ancestor is hidden', async () => {
    const ancestor = document.createElement('div');
    document.body.append(ancestor);
    const group = createConnected(['one', 'two', 'three']);
    ancestor.append(group);
    await nextFrame();
    const members = [...group.children] as HTMLElement[];

    ancestor.hidden = true;
    await nextFrame();
    members[0]!.hidden = true;
    await nextFrame();
    ancestor.hidden = false;
    await nextFrame();
    const ends = members.map((member) => [
      member.matches(':state(group-first)'),
      member.matches(':state(group-last)'),
    ]);

    expect([await tabInto(group), ends]).toEqual([
      members[1],
      [
        [false, false],
        [true, false],
        [false, true],
      ],
    ]);
  });

  it('should move past a hidden member with an arrow key', async () => {
    const group = createConnected(['one', 'two', 'three']);
    await nextFrame();
    const [first, second, third] = [...group.children] as HTMLElement[];
    second!.hidden = true;
    await nextFrame();

    first!.focus();
    await userEvent.keyboard('{ArrowRight}');

    expect(document.activeElement).toBe(third);
  });
});

// `repo:RD-204` property 6.
describe('mx-connected-button-group with a button that takes no value', () => {
  it('should leave that button out of its keys and its tab stop', async () => {
    const group = createConnected(['one', 'two']);
    const plain = document.createElement('mx-button');
    plain.textContent = 'Plain';
    group.prepend(plain);
    await nextFrame();
    const [, first, second] = [...group.children] as HTMLElement[];

    second!.focus();
    await userEvent.keyboard('{Home}');

    expect([
      document.activeElement,
      plain.shadowRoot!.querySelector('.host')!.getAttribute('tabindex'),
    ]).toEqual([first, null]);
  });
});

describe('mx-connected-button-group selection', () => {
  it('should check the child whose value matches the group value', async () => {
    const group = createConnected(['one', 'two', 'three']);
    await slotChanged();

    group.setAttribute('value', 'two');

    expect(group.children[1]!.matches(':state(checked)')).toBe(true);
  });
});

// `repo:RD-204` property 8.
describe('the neighbours of a pressed member of mx-button-group', () => {
  const boxOf = (member: Element) =>
    member.shadowRoot!.querySelector<HTMLElement>('.host')!;
  const squeezesOf = (member: Element) =>
    ['--_squeeze-before', '--_squeeze-after'].map((name) =>
      getComputedStyle(boxOf(member)).getPropertyValue(name),
    );

  /** A group whose middle member is held pressed, with its springs settled. */
  async function createPressed(): Promise<
    readonly [group: HTMLElement, members: readonly Element[]]
  > {
    const group = createStandard();
    await nextFrame();
    const members = [...group.children];
    const rect = boxOf(members[1]!).getBoundingClientRect();
    await commands.pointerPress(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    );
    onTestFinished(async () => {
      await commands.pointerRelease();
    });
    await settleAnimations(group);

    return [group, members];
  }

  it.each([
    ['before', 0, ['0', '1']],
    ['after', 2, ['1', '0']],
  ] as const)(
    'should be at rest at once when the one %s it leaves the group',
    async (_side, index, narrowed) => {
      const [, members] = await createPressed();
      const neighbour = members[index]!;
      const before = squeezesOf(neighbour);

      document.body.append(neighbour);
      await slotChanged();

      expect([before, squeezesOf(neighbour)]).toEqual([narrowed, ['0', '0']]);
    },
  );

  it('should be narrowed when it joins the group while it is pressed', async () => {
    const [group, [first, middle, last]] = await createPressed();

    // A change of the slot attribute takes it out of the group without a
    // disconnection, which would end its press.
    middle!.slot = 'none';
    await slotChanged();
    await settleAnimations(group);
    const out = [squeezesOf(first!), squeezesOf(last!)];
    middle!.removeAttribute('slot');
    await slotChanged();
    await settleAnimations(group);

    expect([out, [squeezesOf(first!), squeezesOf(last!)]]).toEqual([
      [
        ['0', '0'],
        ['0', '0'],
      ],
      [
        ['0', '1'],
        ['1', '0'],
      ],
    ]);
  });

  it('should narrow a member that joins beside it, and release the one that it separates', async () => {
    const [group, [first, middle]] = await createPressed();
    const joined = document.createElement('mx-button');

    group.insertBefore(joined, middle!);
    await slotChanged();
    await settleAnimations(group);

    expect([squeezesOf(first!), squeezesOf(joined)]).toEqual([
      ['0', '0'],
      ['0', '1'],
    ]);
  });
});

describe('#728: a standard group’s widths drawn at each frame', () => {
  // `repo:RD-168` properties 1 and 3. The squeezes move on each member's
  // native element, which has a box, so Firefox draws the neighbours' widths
  // at each frame, as the other engines do. The count starts once the pressed
  // member's own animations have ended: while its press runs, Firefox draws
  // the squeezes at each frame wherever they move. Nothing reads style during
  // the count.
  it('should draw the first and the last members’ widths in at least 20 of 40 frames of their squeezes, after the middle member’s press settles', async () => {
    const group = createStandard();
    const [first, middle, last] = [
      ...group.querySelectorAll<HTMLElement>('mx-button'),
    ];

    for (const member of [first!, last!]) {
      // A slowed spring, about 4.6 s to settle. The middle member's spring
      // is as it ships.
      member.style.setProperty('--_press-stiffness', '4');
      member.style.setProperty('--_press-damping', '1');
    }

    await nextFrame();
    await settleAnimations(group);
    const boxOf = (member: HTMLElement) =>
      member.shadowRoot!.querySelector<HTMLElement>('.host')!;
    const rect = boxOf(middle!).getBoundingClientRect();
    onTestFinished(async () => {
      await commands.pointerRelease();
    });
    const runningOf = (member: HTMLElement) =>
      [...member.getAnimations(), ...member.shadowRoot!.getAnimations()].filter(
        ({ playState }) => playState === 'running',
      );

    await commands.pointerPress(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    );

    while (runningOf(middle!).length > 0) {
      // oxlint-disable-next-line no-await-in-loop -- each frame follows the last
      await nextFrame();
    }

    // What runs now is the first and the last members' squeezes alone,
    // wherever they move.
    const squeezes = [first!, middle!, last!]
      .flatMap(runningOf)
      .map((animation) => {
        const { target } = animation.effect as KeyframeEffect;
        const member = [first!, last!].find(
          (candidate) =>
            candidate === target || candidate.shadowRoot!.contains(target),
        );
        const names = Object.keys(
          (animation.effect as KeyframeEffect).getKeyframes()[0]!,
        )
          .map(String)
          .filter((name) => name.startsWith('--'));

        return (
          member !== undefined &&
          names.length > 0 &&
          names.every(
            (name) =>
              name === '--_squeeze-before' || name === '--_squeeze-after',
          )
        );
      });

    expect(squeezes.length > 0 && squeezes.every(Boolean)).toBe(true);

    const counts = await countDrawnSizes(
      [boxOf(first!), boxOf(last!)],
      async () => {},
      40,
    );

    expect(counts.map((count) => count >= 20)).toEqual([true, true]);
  });
});

import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../../src/checkbox/checkbox.ts';
import '../../../src/radio/radio.ts';
import '../../../src/switch/switch.ts';
import { nextFrame } from '../../browser.ts';

/**
 * The shared behavior contract of `CheckableCore`: `mx-checkbox`, `mx-radio`
 * and `mx-switch` are each the control, with the same focus, `Space`, events
 * and form participation (`repo:RD-133`). Their own suites cover only their
 * deltas: the switch's `Enter`, the radio's inert checked activation, and the
 * checkbox's mixed state.
 */
const CHECKABLE_TAGS = ['mx-checkbox', 'mx-radio', 'mx-switch'] as const;

/** The elements that no key but `Space` activates. */
const SPACE_ONLY_TAGS = ['mx-checkbox', 'mx-radio'] as const;

type CheckableTag = (typeof CHECKABLE_TAGS)[number];

type CheckableHost = HTMLElement & {
  checked: boolean;
  disabled: boolean;
  value: string | null;
};

function createCheckable(
  tag: CheckableTag,
  parent: Element = document.body,
): CheckableHost {
  const element = document.createElement(tag) as CheckableHost;
  element.setAttribute('aria-label', 'Choice');
  element.style.margin = '24px';
  parent.append(element);
  return element;
}

/** The names of the events of an activation that reach `element`. */
function recordEvents(element: HTMLElement): string[] {
  const events: string[] = [];

  for (const type of ['click', 'input', 'change']) {
    element.addEventListener(type, () => {
      events.push(type);
    });
  }

  return events;
}

/** Adds a window capture `click` listener for the test. */
function atWindowCapture(listener: (event: MouseEvent) => void): void {
  addEventListener('click', listener, { capture: true });
  onTestFinished(() => {
    removeEventListener('click', listener, { capture: true });
  });
}

async function pressCentre(element: Element): Promise<void> {
  const { left, top, width, height } = element.getBoundingClientRect();
  await commands.pointerPress(
    Math.round(left + width / 2),
    Math.round(top + height / 2),
  );
  await commands.pointerRelease();
}

function addLabel(element: HTMLElement): HTMLLabelElement {
  const label = document.createElement('label');
  label.htmlFor = 'control';
  label.textContent = 'Choice';
  element.id = 'control';
  element.before(label);
  return label;
}

/** Waits until a frame leaves the page's scroll where it was, then resets it. */
async function settleScroll(): Promise<void> {
  const before = scrollY;
  await nextFrame();
  await nextFrame();

  if (scrollY !== before) {
    await settleScroll();
    return;
  }

  scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

afterEach(() => {
  document.body.replaceChildren();
});

describe.each(CHECKABLE_TAGS)('%s state', (tag) => {
  it('should expose checked as a host custom state', () => {
    const element = createCheckable(tag);

    element.toggleAttribute('checked', true);

    expect(element.matches(':state(checked)')).toBe(true);
  });

  it('should clear the checked custom state when unchecked', () => {
    const element = createCheckable(tag);
    element.toggleAttribute('checked', true);

    element.toggleAttribute('checked', false);

    expect(element.matches(':state(checked)')).toBe(false);
  });

  it('should match the disabled pseudo-class when disabled', () => {
    const element = createCheckable(tag);

    element.toggleAttribute('disabled', true);

    expect(element.matches(':disabled')).toBe(true);
  });
});

describe.each(CHECKABLE_TAGS)('%s focus', (tag) => {
  it('should be reached by Tab', async () => {
    const before = document.createElement('button');
    document.body.append(before);
    const element = createCheckable(tag);

    before.focus();
    await userEvent.tab();

    expect(document.activeElement).toBe(element);
  });

  it('should take focus by focus(), with no focused element in its shadow root', () => {
    const element = createCheckable(tag);

    element.focus();

    expect([
      document.activeElement === element,
      element.shadowRoot!.activeElement,
    ]).toStrictEqual([true, null]);
  });

  it('should not delegate focus', () => {
    expect(createCheckable(tag).shadowRoot!.delegatesFocus).toBe(false);
  });

  it('should take focus on a press with no ring', async () => {
    const element = createCheckable(tag);

    await pressCentre(element);

    expect([
      document.activeElement === element,
      element.shadowRoot!.activeElement,
      element.matches(':focus-visible'),
    ]).toStrictEqual([true, null, false]);
  });

  it("should keep the consumer's tabindex", () => {
    const element = document.createElement(tag);
    element.setAttribute('tabindex', '-1');
    document.body.append(element);

    expect(element.getAttribute('tabindex')).toBe('-1');
  });

  it.each([
    [
      'its own disabled',
      (element: CheckableHost) => {
        element.disabled = true;
      },
    ],
    [
      'a disabled fieldset',
      (element: CheckableHost) => {
        const fieldset = document.createElement('fieldset');
        element.replaceWith(fieldset);
        fieldset.append(element);
        fieldset.disabled = true;
      },
    ],
  ])('should not be reached by Tab with %s', async (_, disable) => {
    const before = document.createElement('button');
    document.body.append(before);
    const element = createCheckable(tag);
    disable(element);

    before.focus();
    await userEvent.tab();

    expect(document.activeElement).not.toBe(element);
  });
});

describe.each(CHECKABLE_TAGS)('%s Space', (tag) => {
  it('should match :state(pressed) while Space is held down', async () => {
    const element = createCheckable(tag);

    element.focus();
    await userEvent.keyboard('{Space>}');
    const held = element.matches(':state(pressed)');
    await userEvent.keyboard('{/Space}');

    expect([held, element.matches(':state(pressed)')]).toStrictEqual([
      true,
      false,
    ]);
  });

  it('should fire click, input and change at its keyup', async () => {
    const element = createCheckable(tag);
    const events = recordEvents(element);

    element.focus();
    await userEvent.keyboard('{Space>}');
    const atKeydown = [...events];
    await userEvent.keyboard('{/Space}');

    expect([atKeydown, events]).toStrictEqual([
      [],
      ['click', 'input', 'change'],
    ]);
  });

  it('should fire nothing when Space went down elsewhere', async () => {
    const before = document.createElement('button');
    document.body.append(before);
    const element = createCheckable(tag);
    const events = recordEvents(element);

    before.focus();
    await userEvent.keyboard('{Space>}');
    element.focus();
    await userEvent.keyboard('{/Space}');

    expect(events).toStrictEqual([]);
  });

  it('should fire nothing at the keyup after a blur while Space is held', async () => {
    const after = document.createElement('button');
    const element = createCheckable(tag);
    document.body.append(after);
    const events = recordEvents(element);

    element.focus();
    await userEvent.keyboard('{Space>}');
    after.focus();
    element.focus();
    await userEvent.keyboard('{/Space}');

    expect(events).toStrictEqual([]);
  });
});

describe.each(CHECKABLE_TAGS)('%s at a canceled Space (#1311)', (tag) => {
  it.each([
    ['keydown', false],
    ['keyup', true],
  ] as const)(
    'should fire nothing when its %s is canceled, and match :state(pressed) while it is held: %s',
    async (type, pressed) => {
      const element = createCheckable(tag);
      const events = recordEvents(element);
      element.addEventListener(type, (event) => event.preventDefault(), {
        capture: true,
      });

      element.focus();
      await userEvent.keyboard('{Space>}');
      const held = element.matches(':state(pressed)');
      await userEvent.keyboard('{/Space}');

      expect([held, element.matches(':state(pressed)'), events]).toStrictEqual([
        pressed,
        false,
        [],
      ]);
    },
  );
});

describe.each(SPACE_ONLY_TAGS)('%s other keys', (tag) => {
  it.each([
    'Enter',
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'Home',
    'End',
  ])('should fire nothing on %s', async (key) => {
    // The key scrolls the page, as it does on a native control, and the smooth
    // scroll would move the next row's element under its press.
    onTestFinished(settleScroll);
    const element = createCheckable(tag);
    // A same-named sibling, which a native radio would move to.
    const sibling = createCheckable(tag);
    element.setAttribute('name', 'group');
    sibling.setAttribute('name', 'group');
    const events: string[] = [];

    for (const control of [element, sibling]) {
      for (const type of ['click', 'input', 'change']) {
        control.addEventListener(type, () => {
          events.push(type);
        });
      }
    }

    element.focus();
    await userEvent.keyboard(`{${key}}`);

    expect(events).toStrictEqual([]);
  });

  it('should not submit its form on Enter', async () => {
    const form = document.createElement('form');
    document.body.append(form);
    const element = createCheckable(tag, form);
    form.append(document.createElement('button'));
    let submitted = false;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submitted = true;
    });

    element.focus();
    await userEvent.keyboard('{Enter}');

    expect(submitted).toBe(false);
  });
});

describe.each(CHECKABLE_TAGS)('%s activation', (tag) => {
  it.each([
    [
      'a press',
      async (element: CheckableHost) => {
        await pressCentre(element);
      },
    ],
    [
      'Space',
      async (element: CheckableHost) => {
        element.focus();
        await userEvent.keyboard(' ');
      },
    ],
    [
      'a click on its <label for>',
      async (element: CheckableHost) => {
        await userEvent.click(addLabel(element));
      },
    ],
  ])('should fire click, input and change on %s', async (_, activate) => {
    const element = createCheckable(tag);
    const events = recordEvents(element);

    await activate(element);

    expect(events).toStrictEqual(['click', 'input', 'change']);
  });

  it('should fire click, input and change before click() returns', () => {
    const element = createCheckable(tag);
    const events = recordEvents(element);

    element.click();

    expect(events).toStrictEqual(['click', 'input', 'change']);
  });

  it('should fire neither input nor change when a listener cancels the click', () => {
    const element = createCheckable(tag);
    const events = recordEvents(element);
    element.addEventListener('click', (event) => {
      event.preventDefault();
    });

    element.click();

    expect(events).toStrictEqual(['click']);
  });

  it('should give a window capture listener a click aimed at the host and then its replacement', () => {
    const element = createCheckable(tag);
    const origins: string[] = [];
    atWindowCapture((event) => {
      origins.push(
        event.composedPath()[0] === element ? 'host' : 'shadow tree',
      );
    });

    element.click();

    expect(origins).toStrictEqual(['host', 'shadow tree']);
  });

  it('should leave checked unset after a click without a handler', () => {
    const element = createCheckable(tag);

    element.click();

    expect(element.checked).toBe(false);
  });

  it('should leave checked unset after a Space press without a handler', async () => {
    const element = createCheckable(tag);

    element.focus();
    await userEvent.keyboard(' ');

    expect(element.checked).toBe(false);
  });

  it('should keep checked when a change handler sets it', () => {
    const element = createCheckable(tag);
    element.addEventListener('change', () => {
      element.checked = true;
    });

    element.click();

    expect(element.checked).toBe(true);
  });

  it('should preserve the native event interfaces', () => {
    const element = createCheckable(tag);
    const events: Event[] = [];

    for (const type of ['click', 'input', 'change']) {
      element.addEventListener(type, (event) => {
        events.push(event);
      });
    }

    element.click();

    expect([
      events[0] instanceof PointerEvent,
      events[1]?.constructor,
      events[2]?.constructor,
    ]).toStrictEqual([true, Event, Event]);
  });

  it('should preserve the native event flags', () => {
    const element = createCheckable(tag);
    const events: Event[] = [];

    for (const type of ['click', 'input', 'change']) {
      element.addEventListener(type, (event) => {
        events.push(event);
      });
    }

    element.click();

    expect(
      events.map(({ bubbles, cancelable, composed }) => ({
        bubbles,
        cancelable,
        composed,
      })),
    ).toStrictEqual([
      { bubbles: true, cancelable: true, composed: true },
      { bubbles: true, cancelable: false, composed: true },
      { bubbles: true, cancelable: false, composed: false },
    ]);
  });

  it('should fire nothing on a click when disabled', () => {
    const element = createCheckable(tag);
    element.disabled = true;
    const events = recordEvents(element);

    element.click();

    expect(events).toStrictEqual([]);
  });
});

describe.each(['mx-checkbox', 'mx-switch'] as const)(
  '%s checked activation',
  (tag) => {
    it('should fire click, input and change while checked', () => {
      const element = createCheckable(tag);
      element.checked = true;
      const events = recordEvents(element);

      element.click();

      expect(events).toStrictEqual(['click', 'input', 'change']);
    });
  },
);

describe('mx-radio checked activation', () => {
  it('should fire click and neither input nor change while checked', () => {
    const element = createCheckable('mx-radio');
    element.checked = true;
    const events = recordEvents(element);

    element.click();

    expect(events).toStrictEqual(['click']);
  });
});

describe.each(CHECKABLE_TAGS)('%s form participation', (tag) => {
  it('should contribute its value to the form data when checked', () => {
    const form = document.createElement('form');
    const element = createCheckable(tag);
    element.setAttribute('name', 'choice');
    element.setAttribute('value', 'yes');
    element.toggleAttribute('checked', true);
    form.append(element);
    document.body.append(form);

    expect([...new FormData(form).entries()]).toContainEqual(['choice', 'yes']);
  });

  it('should contribute the default "on" value when checked without a value', () => {
    const form = document.createElement('form');
    const element = createCheckable(tag);
    element.setAttribute('name', 'choice');
    element.toggleAttribute('checked', true);
    form.append(element);
    document.body.append(form);

    expect([...new FormData(form).entries()]).toContainEqual(['choice', 'on']);
  });

  it('should omit its value from the form data when unchecked', () => {
    const form = document.createElement('form');
    const element = createCheckable(tag);
    element.setAttribute('name', 'choice');
    element.setAttribute('value', 'yes');
    form.append(element);
    document.body.append(form);

    expect([...new FormData(form).keys()]).not.toContain('choice');
  });

  it('should contribute "on" when checked after its value is removed', () => {
    const form = document.createElement('form');
    const element = createCheckable(tag);
    element.setAttribute('name', 'choice');
    element.setAttribute('value', 'yes');
    element.toggleAttribute('checked', true);
    form.append(element);
    document.body.append(form);

    element.removeAttribute('value');

    expect(new FormData(form).get('choice')).toBe('on');
  });

  it('should contribute a value set again after its removal when checked', () => {
    const form = document.createElement('form');
    const element = createCheckable(tag);
    element.setAttribute('name', 'choice');
    element.setAttribute('value', 'yes');
    element.toggleAttribute('checked', true);
    form.append(element);
    document.body.append(form);
    element.removeAttribute('value');

    element.setAttribute('value', 'again');

    expect(new FormData(form).get('choice')).toBe('again');
  });
});

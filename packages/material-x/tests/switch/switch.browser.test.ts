import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/icon/icon.ts';
import '../../src/switch/switch.ts';
import type Switch from '../../src/switch/switch.ts';
import { nextFrame, pixels } from '../browser.ts';
import { TAB } from '../focus-indicator.ts';

function createSwitch(
  attributes: Readonly<Record<string, string>> = {},
  parent: Element = document.body,
): Switch {
  const element = document.createElement('mx-switch');

  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }

  element.setAttribute('aria-label', 'Wi-Fi');
  parent.append(element);

  return element;
}

function handleOf(element: Switch): HTMLElement {
  return element.shadowRoot!.querySelector<HTMLElement>('.handle')!;
}

/** The names of the events of an activation that reach `element`. */
function recordEvents(element: Switch): string[] {
  const events: string[] = [];

  for (const type of ['click', 'input', 'change']) {
    element.addEventListener(type, () => {
      events.push(type);
    });
  }

  return events;
}

/**
 * Finishes the animations of the shadow tree and the press's spring on the
 * host, so the handle's place and size are final.
 */
function settle(element: Switch): void {
  for (const animation of [
    ...element.getAnimations(),
    ...element.shadowRoot!.getAnimations(),
  ]) {
    animation.finish();
  }
}

/** The handle's drawn size, in px, as the browser resolves it. */
function handleSize(element: Switch): readonly [number, number] {
  const style = getComputedStyle(handleOf(element), '::before');

  return [parseFloat(style.inlineSize), parseFloat(style.blockSize)];
}

async function resolveSwitchTokens(
  tokens: readonly string[],
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract: 'switch',
    state: 'default',
    tokens,
  });

  return values;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('mx-switch activation', () => {
  it.each([
    [
      'a press',
      async (element: Switch) => {
        await userEvent.click(element);
      },
    ],
    [
      'Space',
      async (element: Switch) => {
        element.focus();
        await userEvent.keyboard(' ');
      },
    ],
    [
      'Enter',
      async (element: Switch) => {
        element.focus();
        await userEvent.keyboard('{Enter}');
      },
    ],
    [
      'a click on its <label for>',
      async (element: Switch) => {
        const label = document.createElement('label');
        label.htmlFor = 'switch';
        label.textContent = 'Wi-Fi';
        element.id = 'switch';
        element.before(label);
        await userEvent.click(label);
      },
    ],
  ])('should fire click, input and change on %s', async (_, activate) => {
    const element = createSwitch();
    const events = recordEvents(element);

    await activate(element);

    expect(events).toStrictEqual(['click', 'input', 'change']);
  });

  it('should change neither checked nor its state when activated', async () => {
    const element = createSwitch();

    await userEvent.click(element);

    expect([element.checked, element.matches(':state(checked)')]).toStrictEqual(
      [false, false],
    );
  });

  it('should fire neither input nor change when a listener cancels the click', async () => {
    const element = createSwitch();
    const events = recordEvents(element);

    document.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
      },
      { once: true },
    );

    await userEvent.click(element);

    expect(events).toStrictEqual(['click']);
  });

  it('should fire input and change when a listener stops the click', () => {
    const element = createSwitch();
    const events: string[] = [];

    for (const type of ['input', 'change']) {
      element.addEventListener(type, () => {
        events.push(type);
      });
    }

    element.addEventListener('click', (event) => {
      event.stopImmediatePropagation();
    });

    element.click();

    expect(events).toStrictEqual(['input', 'change']);
  });

  /*
   * A native checkbox's activation behaviour fires `input` and `change` once
   * the `click`'s dispatch has ended, in its task: after the window's
   * listeners, and before the call that dispatched it returns.
   */
  it.each([
    [
      'click()',
      (element: Switch) => {
        element.click();
      },
    ],
    [
      'dispatchEvent()',
      (element: Switch) => {
        element.dispatchEvent(
          new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            composed: true,
          }),
        );
      },
    ],
  ])(
    "should fire input and change after the window's click listeners and before %s returns",
    (_, activate) => {
      const element = createSwitch();
      const events = recordEvents(element);
      const record = () => {
        events.push('window click');
      };
      addEventListener('click', record);

      try {
        activate(element);
      } finally {
        removeEventListener('click', record);
      }

      expect(events).toStrictEqual([
        'click',
        'window click',
        'input',
        'change',
      ]);
    },
  );

  it('should fire composed input and uncomposed change, both bubbling', async () => {
    const element = createSwitch();
    const flags: string[] = [];

    for (const type of ['input', 'change']) {
      element.addEventListener(type, (event) => {
        flags.push(`${type} ${event.bubbles} ${event.composed}`);
      });
    }

    await userEvent.click(element);

    expect(flags).toStrictEqual(['input true true', 'change true false']);
  });

  // Scrolling is the default action of `Space`'s `keydown`. The page scrolls
  // after the key's events, so the row reads the prevention, which the window
  // sees after the host's listener.
  it("should prevent Space's keydown default, which scrolls the page", async () => {
    const element = createSwitch();
    const prevented: boolean[] = [];
    const record = (event: KeyboardEvent) => {
      if (event.key === ' ') {
        prevented.push(event.defaultPrevented);
      }
    };
    addEventListener('keydown', record);

    try {
      element.focus();
      await userEvent.keyboard(' ');
    } finally {
      removeEventListener('keydown', record);
    }

    expect(prevented).toStrictEqual([true]);
  });

  it('should match :state(pressed) while Space is held down', async () => {
    const element = createSwitch();

    element.focus();
    await userEvent.keyboard('{Space>}');
    const held = element.matches(':state(pressed)');
    await userEvent.keyboard('{/Space}');

    expect([held, element.matches(':state(pressed)')]).toStrictEqual([
      true,
      false,
    ]);
  });

  it('should fire nothing on an Enter whose keydown is canceled (#1311)', async () => {
    const element = createSwitch();
    const events = recordEvents(element);
    element.addEventListener('keydown', (event) => event.preventDefault(), {
      capture: true,
    });

    element.focus();
    await userEvent.keyboard('{Enter}');

    expect(events).toStrictEqual([]);
  });

  // Chromium blurs a switch that is disabled while focused. Firefox and WebKit
  // keep it focused, so the key is still held on it.
  it('should neither be pressed nor draw a pressed handle once disabled while Space is held', async () => {
    const values = await resolveSwitchTokens([
      'unselected.handle.width',
      'unselected.handle.height',
    ]);
    const element = createSwitch();

    element.focus();
    await userEvent.keyboard('{Space>}');

    try {
      element.disabled = true;
      await nextFrame();
      settle(element);

      expect([
        element.matches(':state(pressed)'),
        handleSize(element),
      ]).toStrictEqual([
        false,
        [
          pixels(values['unselected.handle.width']!),
          pixels(values['unselected.handle.height']!),
        ],
      ]);
    } finally {
      await userEvent.keyboard('{/Space}');
    }
  });
});

/*
 * Which `click` a listener sees (`RD-93` property 3). A press's own `click` is
 * the one: a capture listener on the window, a host listener and a bubble
 * listener on the document each see it once, trusted, with the press's
 * coordinates, `detail` and modifier keys. The keys dispatch one `click`.
 */
describe('mx-switch click', () => {
  type Seen = Readonly<{
    at: string;
    isTrusted: boolean;
    clientX: number;
    detail: number;
    shiftKey: boolean;
  }>;

  /** Records each `click` at the window's capture, the host and the document. */
  function recordClicks(element: Switch): Seen[] {
    const seen: Seen[] = [];
    const listener =
      (at: string) =>
      ({ isTrusted, clientX, detail, shiftKey }: MouseEvent) => {
        seen.push({ at, isTrusted, clientX, detail, shiftKey });
      };
    const atWindow = listener('window capture');
    const atDocument = listener('document');

    addEventListener('click', atWindow, { capture: true });
    element.addEventListener('click', listener('host'));
    document.addEventListener('click', atDocument);
    onTestFinished(() => {
      removeEventListener('click', atWindow, { capture: true });
      document.removeEventListener('click', atDocument);
    });

    return seen;
  }

  /** Adds a window capture `click` listener for the test. */
  function atWindowCapture(listener: (event: MouseEvent) => void): void {
    addEventListener('click', listener, { capture: true });
    onTestFinished(() => {
      removeEventListener('click', listener, { capture: true });
    });
  }

  /** A whole-pixel point on the track's centre, or 7px above its top edge. */
  function pointOf(element: Switch, on: 'track' | 'target'): [number, number] {
    const { left, top, width, height } = element.getBoundingClientRect();
    const x = Math.round(left + width / 2);

    return [x, Math.round(on === 'track' ? top + height / 2 : top - 7)];
  }

  async function press(
    element: Switch,
    on: 'track' | 'target',
  ): Promise<number> {
    const [x, y] = pointOf(element, on);
    await commands.pointerPress(x, y);
    await commands.pointerRelease();
    return x;
  }

  function createSpaced(): Switch {
    const element = createSwitch();
    element.style.margin = '24px';
    return element;
  }

  it.each(['track', 'target'] as const)(
    'should give each listener the press’s own click once, with Shift held, on the %s',
    async (on) => {
      const element = createSpaced();
      const seen = recordClicks(element);
      const events = recordEvents(element);

      await userEvent.keyboard('{Shift>}');
      let x: number;

      try {
        x = await press(element, on);
      } finally {
        await userEvent.keyboard('{/Shift}');
      }

      const click = { isTrusted: true, clientX: x, detail: 1, shiftKey: true };

      expect([seen, events]).toStrictEqual([
        [
          { at: 'window capture', ...click },
          { at: 'host', ...click },
          { at: 'document', ...click },
        ],
        ['click', 'input', 'change'],
      ]);
    },
  );

  it.each(['track', 'target'] as const)(
    'should fire neither input nor change when a window capture listener cancels a press on the %s',
    async (on) => {
      const element = createSpaced();
      const events = recordEvents(element);
      atWindowCapture((event) => {
        event.preventDefault();
      });

      await press(element, on);

      expect(events).toStrictEqual(['click']);
    },
  );

  it.each(['track', 'target'] as const)(
    'should fire input and change when a window capture listener stops a press on the %s',
    async (on) => {
      const element = createSpaced();
      const events = recordEvents(element);
      atWindowCapture((event) => {
        event.stopPropagation();
      });

      await press(element, on);

      expect(events).toStrictEqual(['input', 'change']);
    },
  );

  it.each([
    ['Space', ' '],
    ['Enter', '{Enter}'],
  ])(
    'should give a window capture listener one click on %s, and fire input and change when it stops it',
    async (_, key) => {
      const element = createSwitch();
      const events = recordEvents(element);
      let clicks = 0;
      atWindowCapture((event) => {
        clicks += 1;
        event.stopPropagation();
      });

      element.focus();
      await userEvent.keyboard(key);

      expect([clicks, events]).toStrictEqual([1, ['input', 'change']]);
    },
  );

  it('should fire neither input nor change when a window capture listener cancels a <label>’s click', async () => {
    const element = createSwitch();
    const label = document.createElement('label');
    label.htmlFor = 'switch';
    label.textContent = 'Wi-Fi';
    element.id = 'switch';
    element.before(label);
    const events: string[] = [];

    for (const type of ['input', 'change']) {
      element.addEventListener(type, () => {
        events.push(type);
      });
    }

    // The `<label>`'s activation aims its `click` at the host. A replacement's
    // path starts in the host's shadow tree.
    atWindowCapture((event) => {
      if (event.composedPath()[0] === element) {
        event.preventDefault();
      }
    });

    await userEvent.click(label);

    expect(events).toStrictEqual([]);
  });

  it('should take focus on a press where a native checkbox with tabindex="0" does, with no ring', async () => {
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.tabIndex = 0;
    checkbox.style.margin = '24px';
    document.body.append(checkbox);
    const element = createSpaced();

    const pressCentre = async (target: Element) => {
      const { left, top, width, height } = target.getBoundingClientRect();
      await commands.pointerPress(left + width / 2, top + height / 2);
      await commands.pointerRelease();
    };

    await pressCentre(checkbox);
    const checkboxFocused = document.activeElement === checkbox;
    checkbox.blur();
    await pressCentre(element);

    expect([
      document.activeElement === element,
      element.shadowRoot!.activeElement,
      element.matches(':focus-visible'),
    ]).toStrictEqual([checkboxFocused, null, false]);
  });

  it('should fire focus and focusin on a press, at itself and the document, as a native checkbox with tabindex="0" does', async () => {
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.tabIndex = 0;
    checkbox.style.margin = '24px';
    document.body.append(checkbox);
    const element = createSpaced();

    const pressCentre = async (target: Element) => {
      const { left, top, width, height } = target.getBoundingClientRect();
      await commands.pointerPress(left + width / 2, top + height / 2);
      await commands.pointerRelease();
    };
    const recordFocus = async (target: Element) => {
      const events: string[] = [];
      const controller = new AbortController();

      for (const type of ['focus', 'focusin']) {
        document.addEventListener(
          type,
          (event) => {
            if (event.target === target) {
              events.push(`document:${type}`);
            }
          },
          { capture: true, signal: controller.signal },
        );
        target.addEventListener(
          type,
          () => {
            events.push(`target:${type}`);
          },
          { signal: controller.signal },
        );
      }

      await pressCentre(target);
      controller.abort();

      return events;
    };

    const checkboxEvents = await recordFocus(checkbox);
    checkbox.blur();

    expect(await recordFocus(element)).toStrictEqual(checkboxEvents);
  });
});

describe('mx-switch form', () => {
  function createForm(): HTMLFormElement {
    const form = document.createElement('form');
    document.body.append(form);
    return form;
  }

  it('should submit its value under its name while checked', () => {
    const form = createForm();
    createSwitch({ name: 'wifi', value: 'yes', checked: '' }, form);

    expect(new FormData(form).getAll('wifi')).toStrictEqual(['yes']);
  });

  it('should submit "on" without a value while checked', () => {
    const form = createForm();
    createSwitch({ name: 'wifi', checked: '' }, form);

    expect(new FormData(form).getAll('wifi')).toStrictEqual(['on']);
  });

  it('should submit nothing while unchecked, from the start or after checked', () => {
    const form = createForm();
    const element = createSwitch({ name: 'wifi', value: 'yes' }, form);
    const entries = [new FormData(form).has('wifi')];

    element.checked = true;
    element.checked = false;
    entries.push(new FormData(form).has('wifi'));

    expect(entries).toStrictEqual([false, false]);
  });

  it('should keep checked on a form reset', () => {
    const form = createForm();
    const element = createSwitch({ name: 'wifi', checked: '' }, form);

    form.reset();

    expect([element.checked, new FormData(form).getAll('wifi')]).toStrictEqual([
      true,
      ['on'],
    ]);
  });

  describe.each([
    [
      'its own disabled',
      (element: Switch) => {
        element.disabled = true;
      },
    ],
    [
      'a disabled fieldset',
      (element: Switch) => {
        const fieldset = document.createElement('fieldset');
        element.replaceWith(fieldset);
        fieldset.append(element);
        fieldset.disabled = true;
      },
    ],
  ])('with %s', (_, disable) => {
    function createDisabled(): [HTMLFormElement, Switch] {
      const form = createForm();
      const element = createSwitch({ name: 'wifi', checked: '' }, form);
      disable(element);
      return [form, element];
    }

    it('should submit nothing', () => {
      const [form] = createDisabled();

      expect(new FormData(form).has('wifi')).toBe(false);
    });

    it('should take no focus', () => {
      const [, element] = createDisabled();

      element.focus();

      expect(document.activeElement).not.toBe(element);
    });

    it('should fire nothing on a press', async () => {
      const [, element] = createDisabled();
      const events = recordEvents(element);
      const { left, top, width, height } = element.getBoundingClientRect();

      await commands.pointerPress(left + width / 2, top + height / 2);
      await commands.pointerRelease();

      expect(events).toStrictEqual([]);
    });
  });
});

describe('mx-switch focus', () => {
  it('should write tabindex="0" while the consumer has set none', () => {
    expect(createSwitch().getAttribute('tabindex')).toBe('0');
  });

  it("should keep the consumer's tabindex", () => {
    expect(createSwitch({ tabindex: '-1' }).getAttribute('tabindex')).toBe(
      '-1',
    );
  });

  it('should be reached by Tab', async () => {
    const before = document.createElement('button');
    document.body.append(before);
    const element = createSwitch();

    before.focus();
    await userEvent.tab();

    expect(document.activeElement).toBe(element);
  });

  it('should pass focus on with Tab', async () => {
    const after = document.createElement('button');
    const element = createSwitch();
    document.body.append(after);

    element.focus();
    await userEvent.keyboard(TAB);

    expect(document.activeElement).toBe(after);
  });
});

describe('mx-switch states', () => {
  it('should follow checked with :state(checked) both ways', () => {
    const element = createSwitch();
    const states = [element.matches(':state(checked)')];

    element.checked = true;
    states.push(element.matches(':state(checked)'));
    element.removeAttribute('checked');
    states.push(element.matches(':state(checked)'));

    expect(states).toStrictEqual([false, true, false]);
  });

  it('should follow error with :state(error) both ways', () => {
    const element = createSwitch();
    const states = [element.matches(':state(error)')];

    element.error = true;
    states.push(element.matches(':state(error)'));
    element.removeAttribute('error');
    states.push(element.matches(':state(error)'));

    expect(states).toStrictEqual([false, true, false]);
  });

  it('should set its validity by setCustomValidity()', () => {
    const element = createSwitch();

    element.setCustomValidity('Turn it on');

    expect([element.validity.valid, element.validationMessage]).toStrictEqual([
      false,
      'Turn it on',
    ]);
  });

  it('should stay valid when required', () => {
    expect(createSwitch({ required: '' }).validity.valid).toBe(true);
  });
});

/*
 * Every state's colour of a part is the same token in `md.comp.switch`, so the
 * rows give the hover, focus and pressed track colours distinct values on the
 * host to read which state's rule wins.
 */
describe.each(['unselected', 'selected'])(
  'mx-switch interaction states, %s',
  (selection) => {
    const COLORS = {
      hover: 'rgb(255, 0, 0)',
      focus: 'rgb(0, 128, 0)',
      pressed: 'rgb(0, 0, 255)',
    };

    function createDistinct(): Switch {
      const element = createSwitch(
        selection === 'selected' ? { checked: '' } : {},
      );

      for (const [state, color] of Object.entries(COLORS)) {
        element.style.setProperty(
          `--_${selection}-${state}-track-color`,
          color,
        );
      }

      return element;
    }

    async function focusByTab(element: Switch): Promise<void> {
      const before = document.createElement('button');
      element.before(before);
      before.focus();
      await userEvent.tab();
    }

    it('should draw the focused track over the hovered one', async () => {
      const element = createDistinct();

      await focusByTab(element);
      await userEvent.hover(element);

      expect(getComputedStyle(element).backgroundColor).toBe(COLORS.focus);
    });

    it('should draw the pressed track over the hovered and focused one', async () => {
      const element = createDistinct();

      await focusByTab(element);
      await userEvent.hover(element);
      await userEvent.keyboard('{Space>}');
      const color = getComputedStyle(element).backgroundColor;
      await userEvent.keyboard('{/Space}');

      expect(color).toBe(COLORS.pressed);
    });
  },
);

describe('mx-switch icons', () => {
  function createWithIcons(): Switch {
    const element = createSwitch();
    element.innerHTML =
      '<mx-icon slot="selected-icon">check</mx-icon><mx-icon slot="unselected-icon">close</mx-icon>';
    return element;
  }

  function shown(element: Switch): readonly string[] {
    return [...element.querySelectorAll('mx-icon')]
      .filter((icon) => icon.checkVisibility())
      .map((icon) => icon.slot);
  }

  it('should show the selected icon while checked and the unselected one while not, both ways', () => {
    const element = createWithIcons();
    const states = [shown(element)];

    element.checked = true;
    states.push(shown(element));
    element.checked = false;
    states.push(shown(element));

    expect(states).toStrictEqual([
      ['unselected-icon'],
      ['selected-icon'],
      ['unselected-icon'],
    ]);
  });

  it('should size the unselected handle by whether unselected-icon has content', async () => {
    const values = await resolveSwitchTokens([
      'unselected.handle.width',
      'with-icon.handle.width',
    ]);
    const element = createSwitch();
    const icon = document.createElement('mx-icon');
    icon.slot = 'unselected-icon';
    icon.textContent = 'close';

    await nextFrame();
    settle(element);
    const sizes = [handleSize(element)[0]];
    element.append(icon);
    await nextFrame();
    settle(element);
    sizes.push(handleSize(element)[0]);
    icon.remove();
    await nextFrame();
    settle(element);
    sizes.push(handleSize(element)[0]);

    const without = pixels(values['unselected.handle.width']!);
    const withIcon = pixels(values['with-icon.handle.width']!);

    expect(sizes).toStrictEqual([without, withIcon, without]);
  });
});

describe.each(['ltr', 'rtl'])('mx-switch handle place, %s', (dir) => {
  /** The handle's centre from the track's inline start, in px. */
  function centreFromStart(element: Switch): number {
    const track = element.getBoundingClientRect();
    const handle = handleOf(element).getBoundingClientRect();
    const centre = handle.left + handle.width / 2;

    return dir === 'rtl' ? track.right - centre : centre - track.left;
  }

  it.each([
    ['unselected', false],
    ['selected', true],
  ])(
    'should centre the %s handle half the track height from its inline edge',
    async (_, checked) => {
      const values = await resolveSwitchTokens(['track.width', 'track.height']);
      const element = createSwitch(checked ? { checked: '' } : {});
      element.dir = dir;
      await nextFrame();
      settle(element);

      const width = pixels(values['track.width']!);
      const halfHeight = pixels(values['track.height']!) / 2;

      expect(centreFromStart(element)).toBe(
        checked ? width - halfHeight : halfHeight,
      );
    },
  );
});

describe('mx-switch press target', () => {
  /** A press at a viewport point, and the events that reach the switch. */
  async function pressAt(element: Switch, x: number, y: number) {
    const events = recordEvents(element);

    await commands.pointerPress(x, y);
    await commands.pointerRelease();

    return events;
  }

  it('should have the track as its layout box', async () => {
    const values = await resolveSwitchTokens(['track.width', 'track.height']);
    const { width, height } = createSwitch().getBoundingClientRect();

    expect([width, height]).toStrictEqual([
      pixels(values['track.width']!),
      pixels(values['track.height']!),
    ]);
  });

  it.each([
    ['7px above its top edge', (rect: DOMRect) => rect.top - 7],
    ['7px below its bottom edge', (rect: DOMRect) => rect.bottom + 7],
  ])('should take a press %s', async (_, y) => {
    const element = createSwitch();
    element.style.margin = '24px';
    const rect = element.getBoundingClientRect();

    expect(
      await pressAt(element, rect.left + rect.width / 2, y(rect)),
    ).toStrictEqual(['click', 'input', 'change']);
  });

  it.each([
    ['9px above its top edge', (rect: DOMRect) => rect.top - 9],
    ['9px below its bottom edge', (rect: DOMRect) => rect.bottom + 9],
  ])('should take no press %s', async (_, y) => {
    const element = createSwitch();
    element.style.margin = '24px';
    const rect = element.getBoundingClientRect();

    expect(
      await pressAt(element, rect.left + rect.width / 2, y(rect)),
    ).toStrictEqual([]);
  });

  it('should match :hover with the pointer 7px above its top edge', async () => {
    const element = createSwitch();
    element.style.margin = '24px';
    const rect = element.getBoundingClientRect();

    await commands.pointerMove(rect.left + rect.width / 2, rect.top - 7, 1);

    expect(element.matches(':hover')).toBe(true);
  });
});

import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/icon/icon.ts';
import '../../src/switch/switch.ts';
import type Switch from '../../src/switch/switch.ts';
import { nextFrame, pixels } from '../browser.ts';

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

/** The task after the one that a `click`'s dispatch queued. */
async function afterActivation(): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve);
  });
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

/** The handle's transitions finished, so its place and size are final. */
function settle(element: Switch): void {
  for (const animation of element.shadowRoot!.getAnimations()) {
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
    await afterActivation();

    expect(events).toStrictEqual(['click', 'input', 'change']);
  });

  it('should change neither checked nor its state when activated', async () => {
    const element = createSwitch();

    await userEvent.click(element);
    await afterActivation();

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
    await afterActivation();

    expect(events).toStrictEqual(['click']);
  });

  it('should fire input and change when a listener stops the click', async () => {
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

    await userEvent.click(element);
    await afterActivation();

    expect(events).toStrictEqual(['input', 'change']);
  });

  it('should fire composed input and uncomposed change, both bubbling', async () => {
    const element = createSwitch();
    const flags: string[] = [];

    for (const type of ['input', 'change']) {
      element.addEventListener(type, (event) => {
        flags.push(`${type} ${event.bubbles} ${event.composed}`);
      });
    }

    await userEvent.click(element);
    await afterActivation();

    expect(flags).toStrictEqual(['input true true', 'change true false']);
  });

  it('should not scroll the page on Space', async () => {
    const spacer = document.createElement('div');
    spacer.style.blockSize = '300vh';
    document.body.append(spacer);
    const element = createSwitch({}, document.body);
    document.body.prepend(element);

    element.focus();
    const before = scrollY;
    await userEvent.keyboard(' ');

    expect(scrollY).toBe(before);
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
      await afterActivation();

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
    await afterActivation();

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

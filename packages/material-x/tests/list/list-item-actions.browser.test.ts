/**
 * An item's `actions` slot holds its secondary actions beside the native
 * element of an interactive item, and after the primary area of a static one
 * (`repo:RD-146`, #279).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cdp, commands, server, userEvent } from 'vitest/browser';
import '../../src/button/icon-button.ts';
import '../../src/button/link-button.ts';
import '../../src/button/split-button.ts';
import '../../src/button-group/button-group.ts';
import '../../src/chip/input-chip.ts';
// An undefined mx-icon shows its name as text, which takes `actions` to its
// cap and leaves `trail`'s width to the flex row rather than to its own rule.
import '../../src/icon/icon.ts';
import '../../src/list/list.ts';
import '../../src/list/list-item.ts';
import '../../src/list/list-button-item.ts';
import '../../src/list/list-link-item.ts';
import '../../src/text-field/text-field.ts';
import { nextFrame } from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import {
  pressAcross,
  putInSummary,
  recordPresses,
  type Point,
} from '../support/press-across.ts';

const INTERACTIVE = ['mx-list-button-item', 'mx-list-link-item'] as const;
const ITEMS = ['mx-list-item', ...INTERACTIVE] as const;

type ItemTag = (typeof ITEMS)[number];

afterEach(async () => {
  // A row that fails mid-press leaves the button down.
  await commands.pointerRelease().catch(() => {});
});

function iconButton(label = 'More'): HTMLElement {
  const button = document.createElement('mx-icon-button');
  button.slot = 'actions';
  button.setAttribute('aria-label', label);
  button.innerHTML = '<mx-icon aria-hidden="true">more_vert</mx-icon>';

  return button;
}

/** An item with a label, a text in `trail` and `actions`, in a list. */
async function createItem(
  tag: ItemTag,
  actions: readonly HTMLElement[],
  {
    trail = 'Trail',
    width = '360px',
    attributes = {},
  }: Readonly<{
    trail?: string;
    width?: string;
    attributes?: Readonly<Record<string, string>>;
  }> = {},
): Promise<HTMLElement> {
  const list = document.createElement('mx-list');
  list.style.inlineSize = width;
  const item = document.createElement(tag);

  if (tag === 'mx-list-link-item') {
    item.setAttribute('href', '#target');
  }

  for (const [name, value] of Object.entries(attributes)) {
    item.setAttribute(name, value);
  }

  const text = document.createElement('span');
  text.slot = 'trail';
  text.className = 'trail-text';
  text.textContent = trail;
  item.append('Label', text, ...actions);
  list.append(item);
  document.body.append(list);
  await nextFrame();

  return item;
}

function controlOf(item: HTMLElement): HTMLElement {
  return item.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

/** An element's box: the shadow `.host` of a `display: contents` host. */
function boxOf(element: HTMLElement): HTMLElement {
  return element.shadowRoot?.querySelector<HTMLElement>('.host') ?? element;
}

function centerOf(element: Element): readonly [number, number] {
  const { left, top, width, height } = element.getBoundingClientRect();

  return [left + width / 2, top + height / 2];
}

/** A point on the item's label. */
function labelPointOf(item: HTMLElement): readonly [number, number] {
  return [
    controlOf(item).getBoundingClientRect().left + 30,
    centerOf(controlOf(item))[1],
  ];
}

/** The targets of the `click` events that reach the item's host. */
function recordClicks(item: HTMLElement): EventTarget[] {
  const targets: EventTarget[] = [];
  item.addEventListener('click', (event) => {
    event.preventDefault();
    targets.push(event.target!);
  });

  return targets;
}

/** Presses and releases the pointer at a point. */
async function pressAt(x: number, y: number): Promise<void> {
  await commands.pointerPress(x, y);
  await commands.pointerRelease();
}

describe.each(INTERACTIVE)('%s with an action', (tag) => {
  it('should reach its native element and then the action with Tab', async () => {
    const before = document.createElement('button');
    document.body.append(before);
    const action = iconButton();
    const item = await createItem(tag, [action]);
    before.focus();
    const reached: Array<Element | null> = [];

    for (let step = 0; step < 2; step += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one key press per step
      await userEvent.keyboard(TAB);
      reached.push(
        document.activeElement === item
          ? item.shadowRoot!.activeElement
          : document.activeElement,
      );
    }

    expect({
      reached,
      nativeFocusWithin: controlOf(item).matches(':focus-within'),
    }).toEqual({
      reached: [controlOf(item), action],
      nativeFocusWithin: false,
    });
  });

  it('should fire the action’s click alone on a press and on Enter', async () => {
    const action = iconButton();
    const item = await createItem(tag, [action]);
    const targets = recordClicks(item);

    await userEvent.click(boxOf(action));
    const pressed = [...targets];
    targets.length = 0;
    boxOf(action).focus();
    await userEvent.keyboard('{Enter}');

    expect({ pressed, entered: targets }).toEqual({
      pressed: [action],
      entered: [action],
    });
  });

  it('should fire the item’s click on a press on its trail and its label', async () => {
    const item = await createItem(tag, [iconButton()]);
    const targets = recordClicks(item);
    const text = item.querySelector<HTMLElement>('.trail-text')!;

    await pressAt(...centerOf(text));
    const { left } = controlOf(item).getBoundingClientRect();
    const [, y] = centerOf(controlOf(item));
    // The label's text node is the host's child, so the click's target is
    // the host. A slotted element's own click has that element as its target.
    await pressAt(left + 60, y);

    expect(targets).toEqual([text, item]);
  });

  it('should fire no click on a press in its trailing space', async () => {
    const action = iconButton();
    const item = await createItem(tag, [action]);
    const targets = recordClicks(item);
    const { right } = item.getBoundingClientRect();
    const [, y] = centerOf(boxOf(action));

    await pressAt(right - 4, y);

    expect(targets).toEqual([]);
  });

  it('should draw a selected item’s container behind the action', async () => {
    const reference = await createItem(tag, [], {
      attributes: { selected: '' },
    });
    const action = iconButton();
    const item = await createItem(tag, [action], {
      attributes: { selected: '' },
    });
    const container = getComputedStyle(controlOf(reference)).backgroundColor;
    const [x, y] = centerOf(boxOf(action));
    const { left, right, top, bottom } = item.getBoundingClientRect();

    expect({
      host: getComputedStyle(item).backgroundColor,
      coversAction: x > left && x < right && y > top && y < bottom,
      native: getComputedStyle(controlOf(item)).backgroundColor,
    }).toEqual({
      host: container,
      coversAction: true,
      native: 'rgba(0, 0, 0, 0)',
    });
    expect(container).not.toBe('rgba(0, 0, 0, 0)');
  });

  it('should draw no state layer while the pointer is over the action', async () => {
    const action = iconButton();
    const item = await createItem(tag, [action]);
    // The layer's fade would hide a drawn layer from an immediate read.
    const instant = new CSSStyleSheet();
    instant.replaceSync('.ripple::before { transition: none !important; }');
    item.shadowRoot!.adoptedStyleSheets.push(instant);
    const layer = (): string =>
      getComputedStyle(item.shadowRoot!.querySelector('.ripple')!, '::before')
        .opacity;

    await userEvent.hover(boxOf(action));
    const overAction = layer();
    await userEvent.hover(controlOf(item));
    const overNative = layer();

    expect({ overAction, overNativeIsDrawn: Number(overNative) > 0 }).toEqual({
      overAction: '0',
      overNativeIsDrawn: true,
    });
  });

  it('should start no ripple on a press and on Enter on the action', async () => {
    const action = iconButton();
    const item = await createItem(tag, [action]);
    recordClicks(item);
    const ripple = item.shadowRoot!.querySelector<HTMLElement>('.ripple')!;
    const animations = (): number =>
      ripple.getAnimations({ subtree: true }).length;

    await commands.pointerPress(...centerOf(boxOf(action)));
    const pressed = animations();
    await commands.pointerRelease();
    boxOf(action).focus();
    await userEvent.keyboard('{Enter}');
    const entered = animations();
    await commands.pointerPress(...centerOf(controlOf(item)));
    const pressedNative = animations();

    expect({
      pressed,
      entered,
      pressedNativeStarts: pressedNative > 0,
    }).toEqual({ pressed: 0, entered: 0, pressedNativeStarts: true });
  });

  it('should keep the action enabled and focusable in a disabled item', async () => {
    const action = iconButton();
    const item = await createItem(tag, [action], {
      attributes: { disabled: '' },
    });

    boxOf(action).focus();

    expect({
      itemDisabled: item.matches(':state(disabled)'),
      active: document.activeElement,
      actionDisabled: action.matches(':disabled, [disabled]'),
    }).toEqual({ itemDisabled: true, active: action, actionDisabled: false });
  });
});

/** A text field with focus, outside the list. */
function focusField(): HTMLElement {
  const field = document.createElement('input');
  document.body.append(field);
  field.focus();

  return field;
}

/** Two native buttons for `actions`, with a gap between them. */
function buttonsWithGap(): readonly [HTMLElement, HTMLElement] {
  const create = (text: string): HTMLElement => {
    const button = document.createElement('button');
    button.slot = 'actions';
    button.textContent = text;

    return button;
  };
  const first = create('One');
  first.style.marginInlineEnd = '20px';

  return [first, create('Two')];
}

/**
 * Records the events of `types` that a listener on the item hears, in the
 * capture phase too.
 */
function recordEvents(
  item: HTMLElement,
  types: readonly string[],
): ReadonlySet<string> {
  const heard = new Set<string>();

  for (const type of types) {
    for (const capture of [true, false]) {
      item.addEventListener(
        type,
        (event) => {
          event.preventDefault();
          heard.add(type);
        },
        { capture },
      );
    }
  }

  return heard;
}

/** Presses the user's access key for `accesskey="k"`. */
async function pressAccessKey(): Promise<void> {
  if (server.browser === 'firefox') {
    await userEvent.keyboard('{Alt>}{Shift>}k{/Shift}{/Alt}');
    return;
  }

  // A key that `userEvent` presses with Alt reaches no access key in Chromium.
  const key = { modifiers: 1, key: 'k', code: 'KeyK' };
  const session = cdp();
  await session.send('Input.dispatchKeyEvent', {
    ...key,
    type: 'rawKeyDown',
    windowsVirtualKeyCode: 75,
  });
  await session.send('Input.dispatchKeyEvent', {
    ...key,
    type: 'char',
    text: 'k',
    unmodifiedText: 'k',
  });
  await session.send('Input.dispatchKeyEvent', {
    ...key,
    type: 'keyUp',
    windowsVirtualKeyCode: 75,
  });
}

describe.each(INTERACTIVE)('%s with actions and the pointer', (tag) => {
  /** The places of the space around the actions, one in each of its boxes. */
  const SPACES = ['trailing space', 'gap between the actions'] as const;

  const pointIn = (
    space: (typeof SPACES)[number],
    item: HTMLElement,
    [first, second]: readonly [HTMLElement, HTMLElement],
  ): readonly [number, number] => {
    const [, y] = centerOf(first);

    return space === 'trailing space'
      ? [item.getBoundingClientRect().right - 4, y]
      : [
          (first.getBoundingClientRect().right +
            second.getBoundingClientRect().left) /
            2,
          y,
        ];
  };

  it.each(['the item', 'an ancestor'])(
    'should take no press with pointer-events: none on %s',
    async (place) => {
      const [action] = buttonsWithGap();
      const item = await createItem(tag, [action]);
      const styled = place === 'the item' ? item : item.parentElement!;
      styled.style.pointerEvents = 'none';
      const heard = recordEvents(item, ['pointerdown', 'click']);
      const focused: Array<Element | null> = [];

      await pressAt(...centerOf(controlOf(item)));
      focused.push(document.activeElement);
      await pressAt(...centerOf(action));
      focused.push(document.activeElement);

      expect({ heard: [...heard], focused }).toEqual({
        heard: [],
        focused: [document.body, document.body],
      });
    },
  );

  it.each(SPACES)(
    'should give the click of a press in its %s to the list',
    async (space) => {
      const actions = buttonsWithGap();
      const item = await createItem(tag, actions);
      const list = item.parentElement!;
      const heard = recordEvents(item, ['click']);
      const targets = recordClicks(list);

      await pressAt(...pointIn(space, item, actions));

      expect({ heard: [...heard], targets }).toEqual({
        heard: [],
        targets: [list],
      });
    },
  );

  it.each(SPACES)(
    'should move no focus on a press in its %s',
    async (space) => {
      const actions = buttonsWithGap();
      const item = await createItem(tag, actions);
      const field = focusField();

      await pressAt(...pointIn(space, item, actions));

      expect(document.activeElement).toBe(field);
    },
  );

  it('should give the list a click with the values of the press', async () => {
    const actions = buttonsWithGap();
    const item = await createItem(tag, actions);
    const list = item.parentElement!;
    const read = ({
      bubbles,
      button,
      cancelable,
      clientX,
      clientY,
      composed,
      detail,
      pointerType,
    }: PointerEvent) => ({
      bubbles,
      button,
      cancelable,
      clientX,
      clientY,
      composed,
      detail,
      pointerType,
    });
    // The list's capture listener hears the browser's click and then the other.
    const clicks: Array<ReturnType<typeof read>> = [];
    list.addEventListener(
      'click',
      (event) => {
        clicks.push(read(event));
      },
      { capture: true },
    );

    await pressAt(...pointIn('trailing space', item, actions));

    expect(clicks).toHaveLength(2);
    expect(clicks[1]).toEqual(clicks[0]);
  });

  it.each([
    ['open', 'the page lets the click be', false],
    ['keep closed', 'the list cancels the click', true],
  ] as const)(
    'should %s the details whose summary holds the list on a press in its trailing space when %s',
    async (_, __, isCancelled) => {
      const actions = buttonsWithGap();
      const item = await createItem(tag, actions);
      const list = item.parentElement!;
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      details.append(summary);
      document.body.append(details);
      summary.append(list);
      await nextFrame();

      if (isCancelled) {
        list.addEventListener('click', (event) => {
          event.preventDefault();
        });
      }

      await pressAt(...pointIn('trailing space', item, actions));

      expect(details.open).toBe(!isCancelled);
    },
  );

  it.each(['the action', 'the trailing space'])(
    'should end its ripple after a press from its label to %s',
    async (place) => {
      const [action] = buttonsWithGap();
      const item = await createItem(tag, [action]);
      const ripple = item.shadowRoot!.querySelector('.ripple')!;
      const animations = (): number =>
        ripple.getAnimations({ subtree: true }).length;
      const { left } = controlOf(item).getBoundingClientRect();
      const [, y] = centerOf(controlOf(item));
      const end =
        place === 'the action'
          ? centerOf(action)
          : ([item.getBoundingClientRect().right - 4, y] as const);

      await commands.pointerPress(left + 30, y);
      const pressed = animations();
      await commands.pointerMove(...end, 4);
      await commands.pointerRelease();

      expect(pressed).toBeGreaterThan(0);
      // The pointer stays on the item, so nothing but the release ends the wave.
      await expect.poll(animations, { timeout: 2000 }).toBe(0);
    },
  );

  it('should fire its click on click()', async () => {
    const item = await createItem(tag, buttonsWithGap());
    const targets = recordClicks(item);

    item.click();

    expect(targets).toEqual([item]);
  });

  it('should fire its click on a dispatched click with the detail of a press', async () => {
    const item = await createItem(tag, buttonsWithGap());
    const targets = recordClicks(item);

    item.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));

    expect(targets).toEqual([item]);
  });

  // The test's keys reach no access key in the other engines.
  it.runIf(['chromium', 'firefox'].includes(server.browser)).each([
    ['an element in actions', buttonsWithGap],
    ['no actions', () => []],
  ] as const)(
    'should fire its click on its access key with %s',
    async (_, createActions) => {
      const item = await createItem(tag, createActions(), {
        attributes: { accesskey: 'k' },
      });
      const clicks: Array<readonly [EventTarget | null, boolean]> = [];
      item.addEventListener('click', (event) => {
        event.preventDefault();
        clicks.push([event.target, event.isTrusted]);
      });

      await pressAccessKey();

      await expect.poll(() => clicks).toEqual([[item, true]]);
    },
  );

  it("should fire its click on a press on the page's padding without actions", async () => {
    const item = await createItem(tag, []);
    item.style.display = 'block';
    item.style.paddingInlineEnd = '40px';
    const targets = recordClicks(item);
    const { right } = item.getBoundingClientRect();
    const [, y] = centerOf(item);

    await pressAt(right - 10, y);

    expect(targets).toEqual([item]);
  });
});

describe('a press that moves between an interactive item and its action', () => {
  // A link's own drag takes a press that starts on a link in Firefox and
  // WebKit, so only the button item has a press from its label.
  it.each([
    ['mx-list-button-item', 'label'],
    ['mx-list-button-item', 'action'],
    ['mx-list-link-item', 'action'],
  ] as const)(
    'should fire no click on an %s on a press that starts on its %s and ends on the other one',
    async (tag, from) => {
      const [action] = buttonsWithGap();
      const item = await createItem(tag, [action]);
      const heard = recordEvents(item, ['click']);
      const { left } = controlOf(item).getBoundingClientRect();
      const [, y] = centerOf(controlOf(item));
      const label = [left + 30, y] as const;
      const [start, end] =
        from === 'label'
          ? [label, centerOf(action)]
          : [centerOf(action), label];

      await commands.pointerPress(...start);
      await commands.pointerMove(...end, 4);
      await commands.pointerRelease();

      expect([...heard]).toEqual([]);
    },
  );
});

/** The components whose shadow tree has two buttons, in reading order. */
const TWO_BUTTONS = {
  'mx-split-button': {
    label: 'secondarylabel',
    first: 'mx-button',
    second: 'mx-icon-button',
  },
  'mx-input-chip': {
    label: 'removelabel',
    first: '.primary',
    second: '.remove',
  },
} as const;

type TwoButtonTag = keyof typeof TWO_BUTTONS;

function createTwoButtons(component: TwoButtonTag): HTMLElement {
  const element = document.createElement(component);
  element.textContent = 'Go';
  element.setAttribute(TWO_BUTTONS[component].label, 'More');

  return element;
}

/** The box of one button of the component in the item. */
function buttonBox(
  item: HTMLElement,
  component: TwoButtonTag,
  button: 'first' | 'second',
): HTMLElement {
  const root = item.querySelector(component)!.shadowRoot!;

  return boxOf(
    root.querySelector<HTMLElement>(TWO_BUTTONS[component][button])!,
  );
}

describe.each(INTERACTIVE)(
  '%s with a press across the two buttons of a component in actions',
  (tag) => {
    const ACROSS = [
      ['mx-split-button', 'first', 'second'],
      ['mx-split-button', 'second', 'first'],
      ['mx-input-chip', 'first', 'second'],
      ['mx-input-chip', 'second', 'first'],
    ] as const;

    async function createWith(
      component: TwoButtonTag,
      attributes: Readonly<Record<string, string>> = {},
    ): Promise<HTMLElement> {
      const action = createTwoButtons(component);
      action.slot = 'actions';

      return await createItem(tag, [action], { width: '600px', attributes });
    }

    function pointOn(
      item: HTMLElement,
      component: TwoButtonTag,
      button: 'first' | 'second',
    ): Point {
      return centerOf(buttonBox(item, component, button));
    }

    /** Presses one button of the item's component and releases on the other. */
    async function slide(
      item: HTMLElement,
      component: TwoButtonTag,
      from: 'first' | 'second',
    ): Promise<void> {
      await pressAcross(
        pointOn(item, component, from),
        pointOn(item, component, from === 'first' ? 'second' : 'first'),
      );
    }

    it.each(ACROSS)(
      'should give the list the click of a press on an %s from its %s button to its %s one',
      async (component, from) => {
        const item = await createWith(component);
        const log = recordPresses(item, ['click', 'secondaryaction', 'remove']);

        await slide(item, component, from);

        expect(log).toEqual({ host: [], above: [item.parentElement] });
      },
    );

    it('should leave the click of such a press to the element in actions around the component', async () => {
      const wrapper = document.createElement('span');
      wrapper.slot = 'actions';
      wrapper.append(createTwoButtons('mx-split-button'));
      const item = await createItem(tag, [wrapper], { width: '600px' });
      const { above } = recordPresses(item, ['click']);
      const targets = recordClicks(item);

      await slide(item, 'mx-split-button', 'first');

      expect({ targets, above }).toEqual({
        targets: [wrapper],
        above: [wrapper],
      });
    });

    it('should give the list the click of such a press while it is disabled', async () => {
      const item = await createWith('mx-split-button', { disabled: '' });
      const log = recordPresses(item, ['click']);

      await slide(item, 'mx-split-button', 'second');

      expect(log).toEqual({ host: [], above: [item.parentElement] });
    });

    it.each([
      ['open', 'the page lets the click be', false],
      ['keep closed', 'a capture listener above cancels the clicks', true],
    ] as const)(
      'should %s the details whose summary holds the list on such a press when %s',
      async (_, __, isCancelled) => {
        const item = await createWith('mx-split-button');
        const details = await putInSummary(item.parentElement!, isCancelled);

        await slide(item, 'mx-split-button', 'second');

        expect(details.open).toBe(!isCancelled);
      },
    );

    it.each([
      [
        'click()',
        (item: HTMLElement) => {
          item.click();
        },
      ],
      [
        'a dispatched click with the detail of a press',
        (item: HTMLElement) => {
          item.dispatchEvent(
            new PointerEvent('click', {
              bubbles: true,
              cancelable: true,
              composed: true,
              detail: 1,
            }),
          );
        },
      ],
    ] as const)(
      'should fire its click on %s after such a press',
      async (_, activate) => {
        const item = await createWith('mx-split-button');
        await slide(item, 'mx-split-button', 'second');
        const targets = recordClicks(item);

        activate(item);

        expect(targets).toEqual([item]);
      },
    );
  },
);

describe.each(INTERACTIVE)(
  '%s and the focus after a press on an element in actions',
  (tag) => {
    async function createWithSplit(): Promise<
      Readonly<{ item: HTMLElement; split: HTMLElement; gap: Point }>
    > {
      const split = createTwoButtons('mx-split-button');
      split.slot = 'actions';
      const item = await createItem(tag, [split], { width: '600px' });
      const { right } = buttonBox(
        item,
        'mx-split-button',
        'first',
      ).getBoundingClientRect();
      const second = buttonBox(item, 'mx-split-button', 'second');
      const { left } = second.getBoundingClientRect();

      return { item, split, gap: [(right + left) / 2, centerOf(second)[1]] };
    }

    it('should not have the focus after a press in the gap of a split button', async () => {
      const { item, gap } = await createWithSplit();
      focusField();

      await pressAt(...gap);

      expect(document.activeElement).not.toBe(item);
    });

    it('should take the focus from focus() after a press in the gap of a split button', async () => {
      const { item, gap } = await createWithSplit();
      focusField();
      await pressAt(...gap);

      item.focus();

      expect(document.activeElement).toBe(item);
    });

    it.each(['first', 'second'] as const)(
      'should leave the focus to a split button on a press on its %s button',
      async (button) => {
        const { item, split } = await createWithSplit();
        focusField();

        await pressAt(...centerOf(buttonBox(item, 'mx-split-button', button)));

        expect(document.activeElement).toBe(split);
      },
    );

    it.each([
      ['native button', () => buttonsWithGap()[0]],
      ['mx-icon-button', iconButton],
    ] as const)(
      'should move no focus on a press on a disabled %s',
      async (_, createAction) => {
        const action = createAction();
        action.setAttribute('disabled', '');
        await createItem(tag, [action]);
        const field = focusField();

        await pressAt(...centerOf(boxOf(action)));

        expect(document.activeElement).toBe(field);
      },
    );

    it('should have the focus after a press on its label', async () => {
      const item = await createItem(tag, [iconButton()]);
      recordClicks(item);
      focusField();

      await pressAt(...labelPointOf(item));

      expect(document.activeElement).toBe(item);
    });
  },
);

describe('mx-list-button-item and the focus after a press on something disabled', () => {
  /** A page's own form-associated element. */
  const FORM_ELEMENT = 'test-form-element';

  customElements.define(
    FORM_ELEMENT,
    class extends HTMLElement {
      static readonly formAssociated = true;
    },
  );

  const inDisabledElement = (html: string): string =>
    `<${FORM_ELEMENT} disabled>${html}</${FORM_ELEMENT}>`;

  /** An item with `html` in an element in `actions`. */
  async function createWith(html: string): Promise<HTMLElement> {
    const wrapper = document.createElement('span');
    wrapper.slot = 'actions';
    wrapper.innerHTML = html;

    return await createItem('mx-list-button-item', [wrapper], {
      width: '600px',
    });
  }

  it.each([
    [
      'a button in trail of a disabled mx-text-field',
      '<mx-text-field disabled style="width: 200px">Name<button slot="trail" class="focused">Go</button></mx-text-field>',
    ],
    [
      'a link in a disabled form-associated element',
      inDisabledElement('<a href="#other" class="focused">Link</a>'),
    ],
    [
      'a checkbox in a disabled form-associated element',
      inDisabledElement('<input type="checkbox" class="focused">'),
    ],
    [
      'a read-only textarea in a disabled form-associated element',
      inDisabledElement('<textarea readonly class="focused"></textarea>'),
    ],
    [
      'a summary in a disabled form-associated element',
      inDisabledElement(
        '<details><summary class="focused">Summary</summary></details>',
      ),
    ],
    [
      'an element with tabindex="-1" in a disabled form-associated element',
      inDisabledElement('<b tabindex="-1" class="focused">Text</b>'),
    ],
    [
      'an editable element in a disabled form-associated element',
      inDisabledElement('<b contenteditable class="focused">Text</b>'),
    ],
  ])('should leave the focus to %s', async (_, html) => {
    const item = await createWith(html);
    const element = item.querySelector('.focused')!;
    focusField();

    await pressAt(...centerOf(element));

    expect(document.activeElement).toBe(element);
  });

  it.each([
    [
      'a focusable span around a disabled button',
      '<span tabindex="0" class="focused"><button disabled class="pressed">Go</button></span>',
    ],
    [
      'an mx-text-field with a disabled button in trail',
      '<mx-text-field class="focused" style="width: 200px">Name<button slot="trail" disabled class="pressed">Go</button></mx-text-field>',
    ],
    [
      // The middle of the select is the middle of its second option.
      'a select drawn as a list, on its disabled option',
      '<select size="3" class="focused pressed"><option>One<option disabled>Two<option>Three</select>',
    ],
    [
      'a link with a disabled attribute around a disabled button',
      '<a href="#other" disabled class="focused"><button disabled class="pressed">Go</button></a>',
    ],
    [
      'a link with aria-disabled and an href, on a text in it',
      '<a href="#other" aria-disabled="true" class="focused"><b class="pressed">Text</b></a>',
    ],
  ])('should leave the focus to %s', async (_, html) => {
    const item = await createWith(html);
    focusField();

    await pressAt(...centerOf(item.querySelector('.pressed')!));

    expect(document.activeElement).toBe(item.querySelector('.focused'));
  });

  it('should leave the focus to an input that a root around a disabled button delegates to through another root', async () => {
    const inner = 'test-inner-delegate';
    const outer = 'test-outer-delegate';

    for (const [name, content] of [
      [inner, '<input>'],
      [outer, `<slot></slot><${inner}></${inner}>`],
    ] as const) {
      customElements.define(
        name,
        class extends HTMLElement {
          constructor() {
            super();
            this.attachShadow({
              mode: 'open',
              delegatesFocus: true,
            }).innerHTML = content;
          }
        },
      );
    }

    const item = await createWith(
      `<${outer}><button disabled>Go</button></${outer}>`,
    );
    const nested = item
      .querySelector(outer)!
      .shadowRoot!.querySelector(inner)!.shadowRoot!;
    focusField();

    await pressAt(...centerOf(item.querySelector('button')!));

    expect(nested.activeElement).toBe(nested.querySelector('input'));
  });

  it('should take the focus from the text field and not have it after a press on a disabled button in a disabled fieldset with a tabindex', async () => {
    const item = await createWith(
      '<fieldset disabled tabindex="0"><button disabled>Go</button></fieldset>',
    );
    const field = focusField();

    await pressAt(...centerOf(item.querySelector('button')!));

    // Firefox gives the focus of such a press to nothing, also outside a list.
    expect([field, item]).not.toContain(document.activeElement);
  });

  it('should not have the focus after a press on a disabled button in a span whose tabindex is empty', async () => {
    const item = await createWith(
      '<span tabindex=""><button disabled>Go</button></span>',
    );
    focusField();

    await pressAt(...centerOf(item.querySelector('button')!));

    expect(document.activeElement).not.toBe(item);
  });

  it('should move no focus on a press on a disabled mx-input-chip', async () => {
    const item = await createWith(
      '<mx-input-chip disabled removelabel="Remove">Chip</mx-input-chip>',
    );
    const field = focusField();

    await pressAt(...centerOf(item.querySelector('mx-input-chip')!));

    expect(document.activeElement).toBe(field);
  });

  it.each([
    [
      'an mx-icon-button in a disabled mx-button-group',
      '<mx-button-group disabled><mx-icon-button aria-label="More" class="pressed">x</mx-icon-button></mx-button-group>',
    ],
    [
      'a disabled mx-link-button',
      '<mx-link-button href="#other" disabled class="pressed">Go</mx-link-button>',
    ],
  ])('should move no focus on a press on %s', async (_, html) => {
    const item = await createWith(html);
    const field = focusField();

    await pressAt(
      ...centerOf(boxOf(item.querySelector<HTMLElement>('.pressed')!)),
    );

    expect(document.activeElement).toBe(field);
  });

  it('should move no focus on a press on the first button of a disabled mx-split-button', async () => {
    const split = createTwoButtons('mx-split-button');
    split.slot = 'actions';
    split.setAttribute('disabled', '');
    const item = await createItem('mx-list-button-item', [split], {
      width: '600px',
    });
    const field = focusField();

    await pressAt(...centerOf(buttonBox(item, 'mx-split-button', 'first')));

    expect(document.activeElement).toBe(field);
  });

  it('should leave the focus to nothing on a press on a text in a disabled fieldset', async () => {
    const item = await createWith('<fieldset disabled><b>Text</b></fieldset>');
    focusField();

    await pressAt(...centerOf(item.querySelector('b')!));

    expect(document.activeElement).toBe(document.body);
  });

  it('should leave the focus to nothing on a press on a text in a toolbar with aria-disabled', async () => {
    const item = await createWith(
      '<div role="toolbar" aria-disabled="true"><b>Text</b></div>',
    );
    focusField();

    await pressAt(...centerOf(item.querySelector('b')!));

    expect(document.activeElement).toBe(document.body);
  });

  it('should leave the focus to nothing on a press on its label while it is disabled', async () => {
    const item = await createItem('mx-list-button-item', [iconButton()], {
      attributes: { disabled: '' },
    });
    focusField();

    await pressAt(...labelPointOf(item));

    expect(document.activeElement).toBe(document.body);
  });
});

describe("an interactive item and the focus after a press in a page's own element in actions", () => {
  it.each([
    ['a text', 'span'],
    ['a disabled button', 'button'],
  ] as const)(
    'should not have the focus after a press on %s in an element that stops the events of the press',
    async (_, name) => {
      const content = document.createElement(name);
      content.textContent = 'Text';
      content.toggleAttribute('disabled', name === 'button');
      const wrapper = document.createElement('span');
      wrapper.slot = 'actions';
      wrapper.append(content);

      for (const type of ['pointerdown', 'mousedown']) {
        wrapper.addEventListener(type, (event) => {
          event.stopPropagation();
        });
      }

      const item = await createItem('mx-list-link-item', [wrapper]);
      focusField();

      await pressAt(...centerOf(content));

      expect(document.activeElement).not.toBe(item);
    },
  );

  it('should leave the focus to a link in a disabled fieldset', async () => {
    const link = document.createElement('a');
    link.href = '#other';
    link.textContent = 'Link';
    const fieldset = document.createElement('fieldset');
    fieldset.slot = 'actions';
    fieldset.disabled = true;
    fieldset.append(link);
    await createItem('mx-list-button-item', [fieldset]);
    focusField();

    await pressAt(...centerOf(link));

    expect(document.activeElement).toBe(link);
  });
});

describe.each(ITEMS)('%s actions layout', (tag) => {
  /** The primary area: the native element, or the static item's wrapper. */
  const primaryOf = (item: HTMLElement): HTMLElement =>
    item.shadowRoot!.querySelector<HTMLElement>('.host, .primary')!;

  it('should keep trail within half of the primary area and the actions’ size', async () => {
    const reference = iconButton();
    document.body.append(reference);
    await nextFrame();
    const size = boxOf(reference).getBoundingClientRect().width;
    const actions = [iconButton('One'), iconButton('Two')];
    const item = await createItem(tag, actions, {
      trail: 'A trailing text long enough to wrap across several lines',
    });
    const { width } = item.getBoundingClientRect();
    const slot = item.shadowRoot!.querySelector('.actions')!;
    const trail = item.shadowRoot!.querySelector('.trail')!;

    expect({
      trailWithinHalf:
        trail.getBoundingClientRect().width <=
        (width - slot.getBoundingClientRect().width) / 2,
      sizes: actions.map(
        (action) => boxOf(action).getBoundingClientRect().width,
      ),
      primaryBeforeActions:
        primaryOf(item).getBoundingClientRect().right <=
        slot.getBoundingClientRect().left,
    }).toEqual({
      trailWithinHalf: true,
      sizes: [size, size],
      primaryBeforeActions: true,
    });
  });

  it('should keep actions within half of the item', async () => {
    const button = document.createElement('button');
    button.slot = 'actions';
    button.textContent =
      'An action with a label long enough to take more than half of the item';
    const item = await createItem(tag, [button]);
    const slot = item.shadowRoot!.querySelector('.actions')!;

    expect(slot.getBoundingClientRect().width).toBeLessThanOrEqual(
      item.getBoundingClientRect().width / 2,
    );
    expect(button.getBoundingClientRect().width).toBeLessThanOrEqual(
      slot.getBoundingClientRect().width,
    );
  });
});

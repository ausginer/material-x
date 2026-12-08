/**
 * An item's `actions` slot holds its secondary actions beside the native
 * element of an interactive item, and after the primary area of a static one
 * (`repo:RD-146`, #279).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/button/icon-button.ts';
// An undefined mx-icon shows its name as text, which takes `actions` to its
// cap and leaves `trail`'s width to the flex row rather than to its own rule.
import '../../src/icon/icon.ts';
import '../../src/list/list.ts';
import '../../src/list/list-item.ts';
import '../../src/list/list-button-item.ts';
import '../../src/list/list-link-item.ts';
import { nextFrame } from '../browser.ts';
import { TAB } from '../focus-indicator.ts';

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

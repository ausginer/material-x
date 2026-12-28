import userEvent from '@testing-library/user-event';
import {
  afterEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
  type Mock,
} from 'vitest';
import { userEvent as browserUserEvent } from 'vitest/browser';
import { useAttributes } from '../../src/controllers/useAttributes.ts';
import {
  useRovingTabindex,
  type RovingTabindexOptions,
  type RovingTabStopUpdate,
} from '../../src/controllers/useRovingTabindex.ts';
import { ControlledElement } from '../../src/element.ts';
import { Checkable } from '../../src/traits/checkable.ts';
import { compose, type Composed } from '../../src/traits/composition.ts';
import { Disableable } from '../../src/traits/disableable.ts';
import { Valuable } from '../../src/traits/valuable.ts';
import {
  type SlottedItemsOptions,
  trackSlottedItems,
} from '../../src/utils/slottedItems.ts';
import { cleanupDOM, defineCE, host, nameCE, nextFrame } from '../browser.ts';

const HostComposition: Composed<typeof ControlledElement, [typeof Valuable]> =
  compose(ControlledElement);

class HostBase extends HostComposition {}

const ItemComposition: Composed<
  typeof ControlledElement,
  [typeof Checkable, typeof Valuable, typeof Disableable]
> = compose(ControlledElement);

class ItemBase extends ItemComposition {}

type Item = InstanceType<typeof ItemBase>;

class TestItem extends ItemBase {
  constructor() {
    super();
    this.tabIndex = -1;
  }
}

class ShadowItem extends ItemBase {
  readonly target: HTMLButtonElement;

  constructor() {
    super();
    this.tabIndex = -1;

    const root = this.attachShadow({ mode: 'open' });
    const target = document.createElement('button');

    target.type = 'button';
    root.append(target);

    this.target = target;
  }
}

/** The guard of a radio-like group, as the connected button group's. */
function isItem(element: Element): element is Item {
  return (
    element instanceof ControlledElement &&
    element instanceof Valuable &&
    element instanceof Checkable &&
    element instanceof Disableable
  );
}

afterEach(() => {
  cleanupDOM();
});

let isTestItemDefined = false;
let isShadowItemDefined = false;

type TestHost = InstanceType<typeof HostBase> &
  Readonly<{
    slotElement: HTMLSlotElement;
    /** A focusable element in the host's shadow root, after its slot. */
    shadowControl: HTMLButtonElement;
    update: RovingTabStopUpdate;
  }>;

/** What a host of {@link createHost} gives the two functions. */
type SlottedRoving = RovingTabindexOptions<HTMLElement> &
  SlottedItemsOptions<HTMLElement>;

/**
 * A host that finds its items with `trackSlottedItems` in its slot
 * `slotSelector`, by default its first. It gives `roving`, or else a radio-like group's guard and its
 * current item, the item of the host's `value`, which it signals on `value`.
 */
function createHost(options?: {
  readonly dir?: 'ltr' | 'rtl';
  readonly slotName?: string;
  readonly slotSelector?: string;
  readonly roving?: SlottedRoving;
}): TestHost {
  let slotElement!: HTMLSlotElement;
  let shadowControl!: HTMLButtonElement;
  let update!: RovingTabStopUpdate;

  const el = host((h) => {
    const root = h.attachShadow({ mode: 'open' });

    slotElement = document.createElement('slot');
    shadowControl = document.createElement('button');
    // Out of the Tab order, so Tab from the items leaves the host.
    shadowControl.tabIndex = -1;

    if (options?.slotName) {
      slotElement.name = options.slotName;
    }

    root.append(slotElement, shadowControl);

    if (options?.dir) {
      h.dir = options.dir;
    }

    const {
      isItem: guard,
      nested,
      ...roving
    }: SlottedRoving = options?.roving ?? {
      isItem,
      getCurrent: (items) =>
        items.find((item) => isItem(item) && item.value === h.value),
    };

    update = useRovingTabindex(
      h,
      trackSlottedItems(
        root.querySelector<HTMLSlotElement>(options?.slotSelector ?? 'slot')!,
        () => update(),
        { isItem: guard, nested },
      ),
      roving,
    );
    useAttributes(h, { value: update });
  }, HostBase);

  return Object.assign(el, { slotElement, shadowControl, update });
}

function createItem(options?: {
  readonly checked?: boolean;
  readonly disabled?: boolean;
  readonly slot?: string;
  readonly value?: string | null;
}): TestItem {
  if (!isTestItemDefined) {
    defineCE(nameCE(), TestItem);
    isTestItemDefined = true;
  }

  const item = new TestItem();

  if (options?.slot) {
    item.slot = options.slot;
  }

  if (options?.value !== undefined) {
    item.value = options.value;
  }

  if (options?.checked !== undefined) {
    item.checked = options.checked;
  }

  if (options?.disabled !== undefined) {
    item.disabled = options.disabled;
  }

  return item;
}

function createShadowItem(options?: {
  readonly checked?: boolean;
  readonly disabled?: boolean;
  readonly slot?: string;
  readonly value?: string | null;
}): ShadowItem {
  if (!isShadowItemDefined) {
    defineCE(nameCE(), ShadowItem);
    isShadowItemDefined = true;
  }

  const item = new ShadowItem();

  if (options?.slot) {
    item.slot = options.slot;
  }

  if (options?.value !== undefined) {
    item.value = options.value;
  }

  if (options?.checked !== undefined) {
    item.checked = options.checked;
  }

  if (options?.disabled !== undefined) {
    item.disabled = options.disabled;
  }

  return item;
}

function createInertElement(slot?: string): HTMLDivElement {
  const element = document.createElement('div');

  element.tabIndex = -1;

  if (slot) {
    element.slot = slot;
  }

  return element;
}

async function mountHost(
  host: HTMLElement,
  ...children: HTMLElement[]
): Promise<void> {
  host.append(...children);
  document.body.append(host);
  await nextFrame();
}

function expectTabStop(
  items: readonly HTMLElement[],
  target?: HTMLElement,
): void {
  for (const item of items) {
    expect(item.tabIndex).toBe(item === target ? 0 : -1);
  }
}

/** Resolves once the choice that a component asked for before it is made. */
async function tabStopChosen(): Promise<void> {
  await Promise.resolve();
}

function createButtons(count: number): HTMLButtonElement[] {
  return Array.from({ length: count }, (_, index) => {
    const button = document.createElement('button');
    button.textContent = `Item ${index}`;
    return button;
  });
}

function watchSelection(target: HTMLElement) {
  const input: Mock<EventListener> = vi.fn();
  const change: Mock<EventListener> = vi.fn();

  target.addEventListener('input', input);
  target.addEventListener('change', change);

  return { change, input };
}

function watchDefaultPrevented(
  target: Pick<Document, 'addEventListener'> | HTMLElement,
): boolean[] {
  const states: boolean[] = [];

  target.addEventListener('keydown', (event) => {
    states.push(event.defaultPrevented);
  });

  return states;
}

async function press(
  host: HTMLElement,
  text: string,
): Promise<boolean | undefined> {
  const user = userEvent.setup();
  const prevented = watchDefaultPrevented(host);

  await user.keyboard(text);

  return prevented.at(-1);
}

describe('useRovingTabindex', () => {
  describe('slot and tab stop management', () => {
    it('should leave a slotted element that the guard rejects alone', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const rejected = document.createElement('div');

      await mountHost(host, first, rejected);

      expectTabStop([first], first);
      expect(rejected.hasAttribute('tabindex')).toBe(false);
    });

    it('should set the tab stop to the enabled item matching host value', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });

      host.value = 'second';

      await mountHost(host, first, second);

      expectTabStop([first, second], second);
    });

    it('should fall back to the active item when host value does not match any enabled item', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });

      await mountHost(host, first, second);

      second.focus();
      host.value = 'missing';
      await tabStopChosen();

      expectTabStop([first, second], second);
    });

    it('should fall back to the first enabled item when neither value nor active item is usable', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });
      const third = createItem({ value: 'third' });

      await mountHost(host, first, second, third);

      second.focus();
      second.disabled = true;
      host.value = 'missing';
      await tabStopChosen();

      expectTabStop([first, second, third], first);
    });

    it('should clear the tab stop when no enabled items are available', async () => {
      const host = createHost();
      const first = createItem({ disabled: true, value: 'first' });
      const second = createItem({ disabled: true, value: 'second' });

      await mountHost(host, first, second);

      expectTabStop([first, second]);
    });

    it('should recompute the tab stop when slot contents change', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });

      host.value = 'second';

      await mountHost(host, first);

      expectTabStop([first], first);

      const second = createItem({ value: 'second' });

      host.append(second);
      await nextFrame();

      expectTabStop([first, second], second);
    });

    it('should give the tab stop to an item put first when focus chose none', async () => {
      const host = createHost();
      const item = createItem({ value: 'item' });
      const added = createItem({ value: 'added' });

      await mountHost(host, item);
      host.prepend(added);
      await nextFrame();

      expectTabStop([added, item], added);
    });

    it('should keep the tab stop that focus chose when an item is put first', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });
      const added = createItem({ value: 'added' });

      await mountHost(host, first, second);
      second.focus();
      second.blur();
      host.prepend(added);
      await nextFrame();

      expectTabStop([added, first, second], second);
    });

    it('should keep the tab stop that the last focus chose when an item is put first', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });
      const third = createItem({ value: 'third' });
      const added = createItem({ value: 'added' });

      await mountHost(host, first, second, third);
      second.focus();
      third.focus();
      third.blur();
      host.prepend(added);
      await nextFrame();

      expectTabStop([added, first, second, third], third);
    });

    it('should move the tab stop to the first item when the host value stops matching and focus chose none', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });

      host.value = 'second';
      await mountHost(host, first, second);
      host.value = 'missing';
      await tabStopChosen();

      expectTabStop([first, second], first);
    });

    it('should move the tab stop to the item that focus chose when the host value stops matching', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });
      const third = createItem({ value: 'third' });

      await mountHost(host, first, second, third);
      second.focus();
      second.blur();
      host.value = 'third';
      await tabStopChosen();
      host.value = 'missing';
      await tabStopChosen();

      expectTabStop([first, second, third], second);
    });

    it('should forget the item that focus chose when it leaves the slot', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });

      await mountHost(host, first, second);
      second.focus();
      second.remove();
      await nextFrame();
      host.append(second);
      await nextFrame();

      expectTabStop([first, second], first);
    });

    describe('with an item focused in the task that adds it', () => {
      async function mountFocused() {
        const host = createHost();
        const first = createItem({ value: 'first' });
        const second = createItem({ value: 'second' });

        await mountHost(host, first);
        host.append(second);
        second.focus();
        await nextFrame();

        return { host, first, second };
      }

      it('should give the tab stop to it', async () => {
        const { first, second } = await mountFocused();

        expectTabStop([first, second], second);
      });

      it('should keep the tab stop on it after it is blurred', async () => {
        const { host, first, second } = await mountFocused();
        const added = createItem({ value: 'added' });

        second.blur();
        host.prepend(added);
        await nextFrame();

        expectTabStop([added, first, second], second);
      });

      it('should give the tab stop to it when focus chose another earlier', async () => {
        const host = createHost();
        const first = createItem({ value: 'first' });
        const second = createItem({ value: 'second' });
        const third = createItem({ value: 'third' });

        await mountHost(host, first, second);
        second.focus();
        host.append(third);
        third.focus();
        await nextFrame();

        expectTabStop([first, second, third], third);
      });

      it('should keep the tab stop that focus chose earlier when the added item is disabled', async () => {
        const host = createHost();
        const first = createItem({ value: 'first' });
        const second = createItem({ value: 'second' });
        const third = createItem({ disabled: true, value: 'third' });

        await mountHost(host, first, second);
        second.focus();
        host.append(third);
        third.focus();
        await nextFrame();

        expect(document.activeElement).toBe(third);
        expectTabStop([first, second, third], second);
      });
    });

    it('should observe a custom slot selector when provided', async () => {
      const host = createHost({
        slotName: 'items',
        slotSelector: 'slot[name="items"]',
      });
      const first = createItem({ slot: 'items', value: 'first' });
      const second = createItem({ slot: 'items', value: 'second' });
      const ignored = createItem({ value: 'ignored' });

      await mountHost(host, first, second, ignored);

      expectTabStop([first, second], first);
      expect(ignored.tabIndex).toBe(-1);
    });
  });

  describe('focus synchronization', () => {
    it('should update the tab stop when an enabled item receives focus', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });

      await mountHost(host, first, second);

      second.focus();

      expectTabStop([first, second], second);
    });

    it('should update the tab stop when focus enters a composed descendant of an item', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const second = createShadowItem({ value: 'second' });

      await mountHost(host, first, second);

      second.target.focus();

      expectTabStop([first, second], second);
    });

    it('should ignore focus entering a disabled item', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const second = createItem({ disabled: true, value: 'second' });

      await mountHost(host, first, second);

      second.focus();

      expectTabStop([first, second], first);
    });

    it('should ignore focus events from elements outside the managed item set', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const external = createInertElement();

      external.tabIndex = 0;

      await mountHost(host, first, external);

      external.focus();

      expectTabStop([first], first);
    });
  });

  describe('items upgraded after the slot change', () => {
    class LateItem extends ItemBase {
      constructor() {
        super();
        this.tabIndex = -1;
      }
    }

    /** Elements of `tag` cloned from a template, so not upgraded. */
    function cloneItems(tag: string, ...values: readonly string[]) {
      const template = document.createElement('template');
      template.innerHTML = values
        .map((value) => `<${tag} value="${value}"></${tag}>`)
        .join('');
      const fragment = template.content.cloneNode(true);

      return Array.from(fragment.childNodes).filter(
        (node) => node instanceof HTMLElement,
      );
    }

    /** A tag whose definition creates items. */
    function defineItemTag(): string {
      const tag = nameCE();
      defineCE(tag, class extends LateItem {});

      return tag;
    }

    const WAYS = [
      { way: 'before the first connect', isConnectedFirst: false },
      { way: 'while the host is out', isConnectedFirst: true },
    ] as const;

    describe.each(WAYS)('cloned $way', ({ isConnectedFirst }) => {
      /** A host that isn't in the document, and gets `children` there. */
      async function connectWith(...children: readonly HTMLElement[]) {
        const host = createHost();

        if (isConnectedFirst) {
          document.body.append(host);
          await nextFrame();
          host.remove();
          await nextFrame();
        }

        host.append(...children);
        await nextFrame();
        document.body.append(host);
        await nextFrame();
      }

      it('should manage every clone', async () => {
        const clones = cloneItems(defineItemTag(), 'a', 'b', 'c');

        await connectWith(...clones);

        expect(clones.map((item) => item.tabIndex)).toEqual([0, -1, -1]);
      });

      it('should move between the clones with an arrow key', async () => {
        const clones = cloneItems(defineItemTag(), 'a', 'b', 'c');

        await connectWith(...clones);
        clones[0]!.focus();
        await userEvent.setup().keyboard('{ArrowRight}');

        expect(document.activeElement).toBe(clones[1]);
      });

      it('should manage a clone after a created item', async () => {
        const [clone] = cloneItems(defineItemTag(), 'clone');
        const first = createItem({ value: 'first' });

        await connectWith(first, clone!);
        first.focus();
        await userEvent.setup().keyboard('{ArrowRight}');

        expect(document.activeElement).toBe(clone);
      });

      it('should give the tab stop to a clone before a created item', async () => {
        const [clone] = cloneItems(defineItemTag(), 'clone');
        const last = createItem({ value: 'last' });

        await connectWith(clone!, last);

        expectTabStop([clone!, last], clone);
      });
    });

    it('should manage items defined after the host is connected', async () => {
      const tag = nameCE();
      const host = createHost();
      const late = cloneItems(tag, 'a', 'b');

      await mountHost(host, ...late);
      defineCE(tag, class extends LateItem {});
      await nextFrame();

      expect(late.map((item) => item.getAttribute('tabindex'))).toEqual([
        '0',
        '-1',
      ]);
    });

    it('should move between items defined after the host is connected', async () => {
      const tag = nameCE();
      const host = createHost();
      const late = cloneItems(tag, 'a', 'b');

      await mountHost(host, ...late);
      defineCE(tag, class extends LateItem {});
      await nextFrame();
      late[0]!.focus();
      await userEvent.setup().keyboard('{ArrowRight}');

      expect(document.activeElement).toBe(late[1]);
    });

    describe('next to a created item', () => {
      /** The created item is second, and the late one is defined by `define`. */
      async function mountMixed() {
        const tag = nameCE();
        const host = createHost();
        const [late] = cloneItems(tag, 'late');
        const item = createItem({ value: 'item' });

        await mountHost(host, late!, item);

        return {
          host,
          late: late!,
          item,
          define: async () => {
            defineCE(tag, class extends LateItem {});
            await nextFrame();
          },
        };
      }

      it('should give the tab stop to the late item when it is first', async () => {
        const { late, item, define } = await mountMixed();

        await define();

        expectTabStop([late, item], late);
      });

      it('should give the tab stop to the late item when it is first and another item was added', async () => {
        const { host, late, item, define } = await mountMixed();
        const added = createItem({ value: 'added' });

        host.append(added);
        await nextFrame();
        await define();

        expectTabStop([late, item, added], late);
      });

      it('should give the tab stop to the late item that matches the host value', async () => {
        const { host, late, item, define } = await mountMixed();

        host.value = 'late';
        await define();

        expectTabStop([late, item], late);
      });

      it('should keep the tab stop that the host value chose', async () => {
        const { host, late, item, define } = await mountMixed();

        host.value = 'item';
        await define();

        expectTabStop([late, item], item);
      });

      it('should keep the tab stop that focus chose', async () => {
        const { late, item, define } = await mountMixed();

        item.focus();
        item.blur();
        await define();

        expectTabStop([late, item], item);
      });

      it('should keep the tab stop that focus chose when the host value matches no item', async () => {
        const { host, late, item, define } = await mountMixed();

        item.focus();
        item.blur();
        host.value = 'missing';
        await define();

        expectTabStop([late, item], item);
      });

      it('should keep the tab stop on the focused item rather than the item of the host value', async () => {
        const { host, late, item, define } = await mountMixed();
        const matching = createItem({ value: 'matching' });

        host.append(matching);
        host.value = 'matching';
        await nextFrame();
        item.focus();
        await define();

        expectTabStop([late, item, matching], item);
      });

      it('should give the tab stop to the late item when an item was there before it', async () => {
        const tag = nameCE();
        const host = createHost();
        const [late] = cloneItems(tag, 'late');
        const item = createItem({ value: 'item' });

        await mountHost(host, item);
        host.prepend(late!);
        await nextFrame();
        defineCE(tag, class extends LateItem {});
        await nextFrame();

        expectTabStop([late!, item], late);
      });
    });

    it('should give the tab stop to the first of the late items defined in reverse order', async () => {
      const [firstTag, lastTag] = [nameCE(), nameCE()];
      const host = createHost();
      const [first] = cloneItems(firstTag, 'first');
      const [last] = cloneItems(lastTag, 'last');

      await mountHost(host, first!, last!);
      defineCE(lastTag, class extends LateItem {});
      await nextFrame();
      defineCE(firstTag, class extends LateItem {});
      await nextFrame();

      expectTabStop([first!, last!], first);
    });

    it('should keep the tab stop of an item put first when a late item behind it is defined', async () => {
      const tag = nameCE();
      const host = createHost();
      const item = createItem({ value: 'item' });
      const [late] = cloneItems(tag, 'late');
      const added = createItem({ value: 'added' });

      await mountHost(host, item, late!);
      host.prepend(added);
      await nextFrame();
      defineCE(tag, class extends LateItem {});
      await nextFrame();

      expectTabStop([added, item, late!], added);
    });

    it('should manage an item added in the task of the definition', async () => {
      const tag = nameCE();
      const host = createHost();
      const [late] = cloneItems(tag, 'late');
      const added = createItem({ value: 'added' });

      await mountHost(host, late!);
      // The slot change finds the late item defined, so only the wait of the
      // first one reads after it.
      host.append(added);
      defineCE(tag, class extends LateItem {});
      await nextFrame();
      late!.focus();
      await userEvent.setup().keyboard('{ArrowRight}');

      expect(document.activeElement).toBe(added);
    });

    it('should not manage an item that left the slot before its definition', async () => {
      const tag = nameCE();
      const host = createHost();
      const [late] = cloneItems(tag, 'late');
      const item = createItem({ value: 'item' });

      await mountHost(host, late!, item);
      late!.remove();
      await nextFrame();
      document.body.append(late!);
      defineCE(
        tag,
        // Without a `tabindex` of its own.
        class extends ItemBase {},
      );
      await nextFrame();

      expect(late!.hasAttribute('tabindex')).toBe(false);
      expectTabStop([item], item);
    });

    it('should not upgrade an item that left the slot before its definition', async () => {
      const tag = nameCE();
      const host = createHost();
      const [late] = cloneItems(tag, 'late');

      await mountHost(host, late!);
      late!.remove();
      await nextFrame();
      defineCE(tag, class extends LateItem {});
      await nextFrame();

      expect(late!.matches(':defined')).toBe(false);
    });

    it('should not reject for a customized built-in element that is not defined', async () => {
      const reasons: unknown[] = [];
      const onRejection = (event: PromiseRejectionEvent) => {
        event.preventDefault();
        reasons.push(event.reason);
      };
      const host = createHost();
      const template = document.createElement('template');
      template.innerHTML = `<button is="${nameCE()}"></button>`;

      addEventListener('unhandledrejection', onRejection);
      host.append(template.content);
      document.body.append(host);
      await nextFrame();
      await nextFrame();
      removeEventListener('unhandledrejection', onRejection);

      expect(reasons).toEqual([]);
    });
  });

  describe('items that cannot take focus', () => {
    const WAYS = [
      { attribute: 'hidden', way: 'hidden' },
      { attribute: 'disabled', way: 'disabled' },
    ] as const;

    async function mountThree(hostValue?: string) {
      const host = createHost({ dir: 'ltr' });
      const items = ['first', 'second', 'third'].map((value) =>
        createItem({ value }),
      );

      if (hostValue) {
        host.value = hostValue;
      }

      await mountHost(host, ...items);

      return [host, items as [TestItem, TestItem, TestItem]] as const;
    }

    describe.each(WAYS)('$way', ({ attribute }) => {
      it('should move the tab stop off the item that has it', async () => {
        const [, items] = await mountThree();

        items[0][attribute] = true;
        await nextFrame();

        expectTabStop(items, items[1]);
      });

      it('should move the tab stop off the item of the host value', async () => {
        const [, items] = await mountThree('second');

        items[1][attribute] = true;
        await nextFrame();

        expectTabStop(items, items[0]);
      });

      it('should give the tab stop back to the first item', async () => {
        const [, items] = await mountThree();

        items[0][attribute] = true;
        await nextFrame();
        items[0][attribute] = false;
        await nextFrame();

        expectTabStop(items, items[0]);
      });

      it('should give the tab stop back to the item that focus chose', async () => {
        const [, items] = await mountThree();

        items[1].focus();
        items[1].blur();
        items[1][attribute] = true;
        await nextFrame();
        const between = items.map((item) => item.tabIndex);
        items[1][attribute] = false;
        await nextFrame();

        expect(between).toEqual([0, -1, -1]);
        expectTabStop(items, items[1]);
      });

      it('should keep the tab stop that focus chose when the first item is available again', async () => {
        const [, items] = await mountThree();

        items[0][attribute] = true;
        await nextFrame();
        items[2].focus();
        items[0][attribute] = false;
        await nextFrame();

        expectTabStop(items, items[2]);
      });

      it('should choose the tab stop again for an item added later', async () => {
        const [host, items] = await mountThree();
        const added = createItem({ value: 'added' });
        host.prepend(added);
        await nextFrame();

        added[attribute] = true;
        await nextFrame();

        expectTabStop([added, ...items], items[0]);
      });

      it('should ignore an item that left the slot', async () => {
        const [, items] = await mountThree('second');
        const [left] = items;
        left.remove();
        await nextFrame();
        items[2].focus();

        left[attribute] = true;
        await nextFrame();

        // Another choice would give it back to the item of the host value.
        expectTabStop(items.slice(1), items[2]);
      });

      it('should have no tab stop when no item can take focus', async () => {
        const [, items] = await mountThree();

        for (const item of items) {
          item[attribute] = true;
        }

        await nextFrame();

        expectTabStop(items);
      });

      it('should choose the tab stop in a host that was built while out', async () => {
        const host = createHost();
        const first = createItem({ value: 'first' });
        const second = createItem({ value: 'second' });
        first[attribute] = true;
        host.append(first, second);
        await nextFrame();

        document.body.append(host);
        await nextFrame();

        expectTabStop([first, second], second);
      });

      it('should choose the tab stop in a host that was changed while out', async () => {
        const [host, items] = await mountThree();
        host.remove();
        await nextFrame();
        items[0][attribute] = true;
        await nextFrame();

        document.body.append(host);
        await nextFrame();

        expectTabStop(items, items[1]);
      });
    });

    it('should not give the tab stop to an item hidden in the markup', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });
      first.hidden = true;

      await mountHost(host, first, second);

      expectTabStop([first, second], second);
    });

    it('should not give the tab stop to a hidden item of a later definition', async () => {
      const tag = nameCE();
      const host = createHost();
      const late = document.createElement(tag);
      const second = createItem({ value: 'second' });
      late.hidden = true;
      await mountHost(host, late, second);

      defineCE(tag, class extends TestItem {});
      await nextFrame();

      expectTabStop([late, second], second);
    });

    it.each([
      { from: 0, key: '{ArrowRight}', off: 1, to: 2 },
      { from: 2, key: '{ArrowLeft}', off: 1, to: 0 },
      { from: 2, key: '{ArrowRight}', off: 0, to: 1 },
      { from: 2, key: '{Home}', off: 0, to: 1 },
      { from: 0, key: '{End}', off: 2, to: 1 },
    ])(
      'should skip a hidden item $off on $key from item $from',
      async ({ from, key, off, to }) => {
        const [, items] = await mountThree();
        items[off]!.hidden = true;
        await nextFrame();

        items[from]!.focus();
        await userEvent.setup().keyboard(key);

        expect(document.activeElement).toBe(items[to]);
        expectTabStop(items, items[to]);
      },
    );

    it('should skip an item on an arrow key that a style alone hides', async () => {
      const [, items] = await mountThree();

      items[0].focus();
      items[1].style.display = 'none';
      await userEvent.setup().keyboard('{ArrowRight}');

      expect(document.activeElement).toBe(items[2]);
    });

    describe('that a computed display alone hides, all of them', () => {
      /** Hides each item by its style, and asks for a choice of the tab stop. */
      async function hideByStyle(
        host: TestHost,
        items: readonly TestItem[],
      ): Promise<void> {
        for (const item of items) {
          item.style.display = 'none';
        }

        host.update();
        await tabStopChosen();
      }

      it('should give the tab stop to the item of the host value', async () => {
        const [host, items] = await mountThree('second');

        await hideByStyle(host, items);

        expectTabStop(items, items[1]);
      });

      it('should give the tab stop to the item of the host value rather than the focused one', async () => {
        const [host, items] = await mountThree('second');
        items[2].focus();

        await hideByStyle(host, items);

        expectTabStop(items, items[1]);
      });

      it('should give the tab stop to the item that focus was in last without a current item', async () => {
        const [host, items] = await mountThree();
        items[2].focus();
        items[2].blur();

        await hideByStyle(host, items);

        expectTabStop(items, items[2]);
      });

      it.each(WAYS)(
        'should give the tab stop to the first item without $way',
        async ({ attribute }) => {
          const [host, items] = await mountThree('first');
          items[0][attribute] = true;

          await hideByStyle(host, items);

          expectTabStop(items, items[1]);
        },
      );
    });

    describe("hidden and shown by a page's display", () => {
      it('should not give the tab stop to the item', async () => {
        const [, items] = await mountThree();

        items[0].style.display = 'block';
        items[0].hidden = true;
        await nextFrame();

        expectTabStop(items, items[1]);
      });

      it('should pass the item on an arrow key', async () => {
        const [, items] = await mountThree();

        items[1].style.display = 'block';
        items[1].hidden = true;
        await nextFrame();
        items[0].focus();
        await userEvent.setup().keyboard('{ArrowRight}');

        expect(document.activeElement).toBe(items[2]);
      });
    });

    describe.each(['ancestor', 'host'] as const)(
      'hidden while the %s is hidden',
      (where) => {
        it('should give the tab stop to the next item once the host is shown', async () => {
          // A `display: contents` host, as a component whose own element is
          // the box. In a subtree that isn't rendered, an engine can keep its
          // former computed `display` after `hidden` is set.
          class ContentsItem extends TestItem {
            constructor() {
              super();
              this.attachShadow({ mode: 'open' }).innerHTML =
                '<style>:host { display: contents; } :host([hidden]) { display: none; }</style>';
            }
          }
          defineCE(nameCE(), ContentsItem);
          const ancestor = document.createElement('div');
          const host = createHost();
          const items = ['first', 'second', 'third'].map((value) => {
            const item = new ContentsItem();
            item.value = value;
            return item;
          });
          document.body.append(ancestor);
          ancestor.append(host);
          host.append(...items);
          await nextFrame();
          const hiding = where === 'host' ? host : ancestor;

          hiding.hidden = true;
          await nextFrame();
          items[0]!.hidden = true;
          await nextFrame();
          hiding.hidden = false;
          await nextFrame();

          expectTabStop(items, items[1]);
        });
      },
    );
  });

  describe('keyboard navigation', () => {
    it('should focus the first enabled item on Home', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });
      const third = createItem({ value: 'third' });

      await mountHost(host, first, second, third);

      third.focus();
      await userEvent.setup().keyboard('{Home}');

      expect(document.activeElement).toBe(first);
      expectTabStop([first, second, third], first);
    });

    it('should focus the last enabled item on End', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });
      const third = createItem({ value: 'third' });

      await mountHost(host, first, second, third);

      first.focus();
      await userEvent.setup().keyboard('{End}');

      expect(document.activeElement).toBe(third);
      expectTabStop([first, second, third], third);
    });

    it('should move to the previous enabled item on ArrowLeft in LTR', async () => {
      const host = createHost({ dir: 'ltr' });
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });
      const third = createItem({ value: 'third' });

      await mountHost(host, first, second, third);

      second.focus();
      await userEvent.setup().keyboard('{ArrowLeft}');

      expect(document.activeElement).toBe(first);
      expectTabStop([first, second, third], first);
    });

    it('should move to the next enabled item on ArrowRight in LTR', async () => {
      const host = createHost({ dir: 'ltr' });
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });
      const third = createItem({ value: 'third' });

      await mountHost(host, first, second, third);

      second.focus();
      await userEvent.setup().keyboard('{ArrowRight}');

      expect(document.activeElement).toBe(third);
      expectTabStop([first, second, third], third);
    });

    it('should wrap around when step navigation reaches an edge', async () => {
      const host = createHost({ dir: 'ltr' });
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });
      const third = createItem({ value: 'third' });

      await mountHost(host, first, second, third);

      third.focus();
      await userEvent.setup().keyboard('{ArrowRight}');

      expect(document.activeElement).toBe(first);
      expectTabStop([first, second, third], first);
    });

    it('should skip disabled items during step navigation', async () => {
      const host = createHost({ dir: 'ltr' });
      const first = createItem({ value: 'first' });
      const second = createItem({ disabled: true, value: 'second' });
      const third = createItem({ value: 'third' });

      await mountHost(host, first, second, third);

      first.focus();
      await userEvent.setup().keyboard('{ArrowRight}');

      expect(document.activeElement).toBe(third);
      expectTabStop([first, second, third], third);
    });

    it('should prevent default when Home or End handles navigation', async () => {
      const host = createHost();
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });
      const third = createItem({ value: 'third' });

      await mountHost(host, first, second, third);

      third.focus();
      const homeDefaultPrevented = await press(host, '{Home}');

      expect(homeDefaultPrevented).toBeTruthy();

      first.focus();
      const endDefaultPrevented = await press(host, '{End}');

      expect(endDefaultPrevented).toBeTruthy();
    });

    it('should prevent default when arrow navigation resolves to an already checked item', async () => {
      const host = createHost({ dir: 'ltr' });
      const first = createItem({ value: 'first' });
      const second = createItem({ checked: true, value: 'second' });

      await mountHost(host, first, second);

      first.focus();
      const defaultPrevented = await press(host, '{ArrowRight}');

      expect(defaultPrevented).toBeTruthy();
      expect(document.activeElement).toBe(second);
      expectTabStop([first, second], second);
    });

    it('should not prevent default when there is no enabled navigation target', async () => {
      const host = createHost();
      const first = createItem({ disabled: true, value: 'first' });
      const second = createItem({ disabled: true, value: 'second' });
      const user = userEvent.setup();

      await mountHost(host, first, second);

      host.tabIndex = 0;
      await user.tab();

      const prevented = watchDefaultPrevented(document);

      await user.keyboard('{Home}');

      expect(document.activeElement).toBe(host);
      expect(prevented.at(-1)).toBeFalsy();
      expectTabStop([first, second]);
    });

    it.each([
      ['Shift', '{Shift>}{ArrowRight}{/Shift}'],
      ['Alt', '{Alt>}{ArrowRight}{/Alt}'],
      ['Ctrl', '{Control>}{ArrowRight}{/Control}'],
      ['Meta', '{Meta>}{ArrowRight}{/Meta}'],
    ])(
      'should ignore modified key combo: %s',
      async (_modifierName, shortcut) => {
        const host = createHost({ dir: 'ltr' });
        const first = createItem({ value: 'first' });
        const second = createItem({ value: 'second' });

        await mountHost(host, first, second);

        first.focus();

        const defaultPrevented = await press(host, shortcut);

        expect(defaultPrevented).toBeFalsy();
        expect(document.activeElement).toBe(first);
        expectTabStop([first, second], first);
      },
    );
  });

  describe('RTL behavior', () => {
    it('should mirror ArrowLeft to next-item navigation in RTL', async () => {
      const host = createHost({ dir: 'rtl' });
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });
      const third = createItem({ value: 'third' });

      await mountHost(host, first, second, third);

      second.focus();
      await userEvent.setup().keyboard('{ArrowLeft}');

      expect(document.activeElement).toBe(third);
      expectTabStop([first, second, third], third);
    });

    it('should mirror ArrowRight to previous-item navigation in RTL', async () => {
      const host = createHost({ dir: 'rtl' });
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });
      const third = createItem({ value: 'third' });

      await mountHost(host, first, second, third);

      second.focus();
      await userEvent.setup().keyboard('{ArrowRight}');

      expect(document.activeElement).toBe(first);
      expectTabStop([first, second, third], first);
    });

    it('should not mirror ArrowUp in RTL', async () => {
      const host = createHost({ dir: 'rtl' });
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });
      const third = createItem({ value: 'third' });

      await mountHost(host, first, second, third);

      second.focus();
      await userEvent.setup().keyboard('{ArrowUp}');

      expect(document.activeElement).toBe(first);
      expectTabStop([first, second, third], first);
    });

    it('should not mirror ArrowDown in RTL', async () => {
      const host = createHost({ dir: 'rtl' });
      const first = createItem({ value: 'first' });
      const second = createItem({ value: 'second' });
      const third = createItem({ value: 'third' });

      await mountHost(host, first, second, third);

      second.focus();
      await userEvent.setup().keyboard('{ArrowDown}');

      expect(document.activeElement).toBe(third);
      expectTabStop([first, second, third], third);
    });
  });

  describe('items without a guard', () => {
    it('should give the slotted elements one tab stop', async () => {
      const host = createHost({ roving: {} });
      const items = createButtons(3);

      await mountHost(host, ...items);

      expectTabStop(items, items[0]);
    });

    it('should move between the slotted elements with an arrow key', async () => {
      const host = createHost({ dir: 'ltr', roving: {} });
      const items = createButtons(3);

      await mountHost(host, ...items);
      items[0]!.focus();
      await userEvent.setup().keyboard('{ArrowRight}');

      expect(document.activeElement).toBe(items[1]);
      expectTabStop(items, items[1]);
    });
  });

  describe('the tab stop while focus is in an item', () => {
    it('should be the focused item rather than the current one', async () => {
      const host = createHost();
      const items = ['first', 'second', 'third'].map((value) =>
        createItem({ value }),
      );

      host.value = 'first';
      await mountHost(host, ...items);
      items[2]!.focus();

      expectTabStop(items, items[2]);
    });

    it('should stay on the focused item when the current item changes', async () => {
      const host = createHost();
      const items = ['first', 'second', 'third'].map((value) =>
        createItem({ value }),
      );

      await mountHost(host, ...items);
      items[1]!.focus();
      host.value = 'third';
      await tabStopChosen();

      expect(document.activeElement).toBe(items[1]);
      expectTabStop(items, items[1]);
    });
  });

  describe('focus leaving the items', () => {
    async function mountBetweenFields(hostValue?: string) {
      const host = createHost({ dir: 'ltr' });
      const items = ['first', 'second', 'third'].map((value) =>
        createItem({ value }),
      );
      // Text fields, which every engine's Tab reaches.
      const [before, after] = [
        document.createElement('input'),
        document.createElement('input'),
      ];

      if (hostValue) {
        host.value = hostValue;
      }

      document.body.append(before);
      await mountHost(host, ...items);
      document.body.append(after);

      return { items, after };
    }

    it('should give the tab stop back to the current item', async () => {
      const { items, after } = await mountBetweenFields('first');

      items[0]!.focus();
      await browserUserEvent.keyboard('{ArrowRight}');
      await browserUserEvent.keyboard('{Tab}');
      const outside = document.activeElement;
      await browserUserEvent.keyboard('{Shift>}{Tab}{/Shift}');

      expect([outside, document.activeElement]).toEqual([after, items[0]]);
    });

    it('should keep the tab stop on the item that focus was in last without a current item', async () => {
      const { items, after } = await mountBetweenFields();

      items[0]!.focus();
      await browserUserEvent.keyboard('{ArrowRight}');
      await browserUserEvent.keyboard('{Tab}');
      const outside = document.activeElement;
      await browserUserEvent.keyboard('{Shift>}{Tab}{/Shift}');

      expect([outside, document.activeElement]).toEqual([after, items[1]]);
    });
  });

  describe("the component's signal", () => {
    it('should move the tab stop to the new current item in a microtask', async () => {
      let current: HTMLElement | undefined;
      const host = createHost({ roving: { getCurrent: () => current } });
      const items = createButtons(3);

      await mountHost(host, ...items);
      current = items.at(-1);
      host.update();
      await tabStopChosen();

      expectTabStop(items, items[2]);
    });
  });

  describe('a component that applies the tab stop', () => {
    function mountApplying() {
      let current: HTMLElement | undefined;
      const applyTabStop: Mock<
        (item: HTMLElement, isTabStop: boolean) => void
      > = vi.fn();
      const host = createHost({
        dir: 'ltr',
        roving: { getCurrent: () => current, applyTabStop },
      });
      const items = createButtons(3);
      const setCurrent = (item: HTMLElement) => {
        current = item;
        host.update();
      };

      return { applyTabStop, host, items, setCurrent };
    }

    it('should write no attribute on the items through a key, a change of the current item and a slot change', async () => {
      const { host, items, setCurrent } = mountApplying();
      const added = createButtons(1)[0]!;
      const names: string[] = [];
      const observer = new MutationObserver((records) => {
        names.push(...records.map(({ attributeName }) => attributeName!));
      });

      for (const item of [...items, added]) {
        observer.observe(item, { attributes: true });
      }

      onTestFinished(() => {
        observer.disconnect();
      });

      await mountHost(host, ...items);
      items[0]!.focus();
      await userEvent.setup().keyboard('{ArrowRight}');
      items[1]!.blur();
      setCurrent(items[2]!);
      host.append(added);
      await nextFrame();
      names.push(
        ...observer.takeRecords().map(({ attributeName }) => attributeName!),
      );

      expect(names).toEqual([]);
    });

    it.each([
      {
        change: 'a key',
        run: async ({ items }: ReturnType<typeof mountApplying>) => {
          items[0]!.focus();
          await userEvent.setup().keyboard('{ArrowRight}');
        },
        tabStop: 1,
      },
      {
        change: 'a change of the current item',
        run: async ({
          items,
          setCurrent,
        }: ReturnType<typeof mountApplying>) => {
          setCurrent(items[2]!);
          await nextFrame();
        },
        tabStop: 2,
      },
      {
        change: 'a slot change',
        run: async ({ host, items }: ReturnType<typeof mountApplying>) => {
          host.prepend(items[2]!);
          await nextFrame();
        },
        tabStop: 2,
      },
    ])(
      'should call the function for each item, in slot order, with whether it is the tab stop, through $change',
      async ({ run, tabStop }) => {
        const applying = mountApplying();
        const { applyTabStop, host, items } = applying;

        await mountHost(host, ...items);
        applyTabStop.mockClear();
        await run(applying);
        const ordered = [...host.children] as HTMLElement[];

        expect(applyTabStop.mock.calls.slice(-ordered.length)).toEqual(
          ordered.map((item) => [item, item === items[tabStop]]),
        );
      },
    );

    it.each([
      {
        way: 'removal',
        leave: (item: HTMLElement) => {
          item.remove();
        },
      },
      {
        way: 'a move',
        leave: (item: HTMLElement) => {
          const container = document.createElement('div');
          document.body.append(container);
          container.append(item);
        },
      },
      {
        way: 'a change of its slot attribute',
        leave: (item: HTMLElement) => {
          item.slot = 'elsewhere';
        },
      },
    ])(
      'should not call the function for an element from the first read of the slot after it stops being an item by $way',
      async ({ leave }) => {
        const { applyTabStop, host, items, setCurrent } = mountApplying();

        await mountHost(host, ...items);
        items[1]!.focus();
        leave(items[1]!);
        // The calls during the leave aren't counted: in Chromium, the removal
        // of a focused item fires `focusout` while it is still assigned. The
        // controller's read of the slot comes after, at `slotchange`.
        applyTabStop.mockClear();
        await nextFrame();
        setCurrent(items[2]!);
        items[0]!.focus();

        expect([
          applyTabStop.mock.calls.length > 0,
          applyTabStop.mock.calls.filter(([item]) => item === items[1]),
        ]).toEqual([true, []]);
      },
    );
  });

  describe('an element that stops being an item', () => {
    const LEAVES = [
      {
        way: 'removal',
        leave: (item: HTMLElement) => {
          item.remove();
        },
      },
      {
        way: 'a move',
        leave: (item: HTMLElement) => {
          const container = document.createElement('div');
          document.body.append(container);
          container.append(item);
        },
      },
      {
        way: 'a change of its slot attribute',
        leave: (item: HTMLElement) => {
          item.slot = 'elsewhere';
        },
      },
    ];

    const CASES = LEAVES.flatMap((leave) =>
      [
        { index: 0, position: 'the tab stop' },
        { index: 1, position: 'not the tab stop' },
      ].flatMap((position) =>
        [
          { own: '2', tabindex: 'its own tabindex' },
          { own: null, tabindex: 'no tabindex' },
        ].map((own) => ({ ...leave, ...position, ...own })),
      ),
    );

    it.each(CASES)(
      'should give an item that is $position and had $tabindex that attribute back when it leaves by $way',
      async ({ index, leave, own }) => {
        const host = createHost({ dir: 'ltr', roving: {} });
        const items = createButtons(3);

        if (own !== null) {
          items[index]!.setAttribute('tabindex', own);
        }

        await mountHost(host, ...items);
        leave(items[index]!);
        await nextFrame();

        expect(items[index]!.getAttribute('tabindex')).toBe(own);
      },
    );

    it.each([
      { own: '2', tabindex: 'its own tabindex' },
      { own: null, tabindex: 'no tabindex' },
    ])(
      'should give an item that had $tabindex that attribute back when it is removed while focus is in it',
      async ({ own }) => {
        const host = createHost({ dir: 'ltr', roving: {} });
        const items = createButtons(3);

        if (own !== null) {
          items[1]!.setAttribute('tabindex', own);
        }

        await mountHost(host, ...items);
        items[1]!.focus();
        items[1]!.remove();
        await nextFrame();

        expect(items[1]!.getAttribute('tabindex')).toBe(own);
      },
    );

    it('should give an element that leaves again the tabindex that it had just before it became an item again', async () => {
      const host = createHost({ dir: 'ltr', roving: {} });
      const items = createButtons(3);
      const container = document.createElement('div');

      items[1]!.setAttribute('tabindex', '2');
      document.body.append(container);
      await mountHost(host, ...items);
      container.append(items[1]!);
      await nextFrame();
      items[1]!.setAttribute('tabindex', '5');
      host.append(items[1]!);
      await nextFrame();
      container.append(items[1]!);
      await nextFrame();

      expect(items[1]!.getAttribute('tabindex')).toBe('5');
    });

    it.each(LEAVES)(
      'should write nothing on an element that leaves by $way when the component applies the tab stop',
      async ({ leave }) => {
        const host = createHost({
          dir: 'ltr',
          roving: { applyTabStop: () => {} },
        });
        const items = createButtons(3);
        const names: string[] = [];
        const observer = new MutationObserver((records) => {
          names.push(...records.map(({ attributeName }) => attributeName!));
        });

        items[1]!.setAttribute('tabindex', '2');
        await mountHost(host, ...items);
        observer.observe(items[1]!, { attributes: true });
        onTestFinished(() => {
          observer.disconnect();
        });
        items[1]!.focus();
        leave(items[1]!);
        await nextFrame();
        names.push(
          ...observer.takeRecords().map(({ attributeName }) => attributeName!),
        );

        expect(names.filter((name) => name !== 'slot')).toEqual([]);
      },
    );
  });

  describe("a component's own items", () => {
    /**
     * A host whose items are three buttons of its own shadow tree. `setItems`
     * replaces what the host's function returns, and tells the controller
     * nothing.
     */
    async function mountOwn(
      applyTabStop?: (item: HTMLElement, isTabStop: boolean) => void,
    ) {
      const items = createButtons(3);
      let current: readonly HTMLElement[] = items;
      let update!: RovingTabStopUpdate;

      const el = host((h) => {
        h.attachShadow({ mode: 'open' }).append(...items);
        update = useRovingTabindex(h, () => current, { applyTabStop });
      }, ControlledElement);

      document.body.append(el);
      await nextFrame();

      return {
        items,
        root: el.shadowRoot!,
        setItems: (next: readonly HTMLElement[]) => {
          current = next;
        },
        update,
      };
    }

    it('should have one tab stop', async () => {
      const { items } = await mountOwn();

      expectTabStop(items, items[0]);
    });

    it('should move focus and the tab stop with an arrow key', async () => {
      const { items, root } = await mountOwn();

      items[0]!.focus();
      await browserUserEvent.keyboard('{ArrowRight}');

      expect(root.activeElement).toBe(items[1]);
      expectTabStop(items, items[1]);
    });

    it('should give the tab stop to an item that a script focuses from another item', async () => {
      const { items } = await mountOwn();

      items[0]!.focus();
      items[2]!.focus();

      expectTabStop(items, items[2]);
    });

    it.each(['hidden', 'disabled'])(
      'should keep the tab stop on an item that gets %s until the component asks for a choice',
      async (attribute) => {
        const { items, update } = await mountOwn();

        items[0]!.toggleAttribute(attribute, true);
        await nextFrame();
        const before = items.map(({ tabIndex }) => tabIndex);
        update();
        await tabStopChosen();

        expect([before, items.map(({ tabIndex }) => tabIndex)]).toEqual([
          [0, -1, -1],
          [-1, 0, -1],
        ]);
      },
    );

    it('should make one choice for the calls of one task, after the task', async () => {
      const applyTabStop: Mock<
        (item: HTMLElement, isTabStop: boolean) => void
      > = vi.fn();
      const { items, update } = await mountOwn(applyTabStop);
      const readStyle = vi.spyOn(globalThis, 'getComputedStyle');
      onTestFinished(() => {
        readStyle.mockRestore();
      });
      applyTabStop.mockClear();

      update();
      update();
      update();
      const inTask = [
        applyTabStop.mock.calls.length,
        readStyle.mock.calls.length,
      ];
      await tabStopChosen();

      expect([inTask, applyTabStop.mock.calls]).toEqual([
        [0, 0],
        items.map((item, index) => [item, index === 0]),
      ]);
    });

    it('should not call the function for an element that left when focus leaves in the same task', async () => {
      const applyTabStop: Mock<
        (item: HTMLElement, isTabStop: boolean) => void
      > = vi.fn();
      const { items, setItems } = await mountOwn(applyTabStop);

      items[1]!.focus();
      applyTabStop.mockClear();
      setItems([items[1]!, items[2]!]);
      items[1]!.blur();

      expect(applyTabStop.mock.calls).toEqual([
        [items[1], true],
        [items[2], false],
      ]);
    });

    it('should give the tab stop to an item when the element that focus leaves is no longer one', async () => {
      const { items, setItems } = await mountOwn();

      items[1]!.focus();
      setItems([items[0]!, items[2]!]);
      items[1]!.blur();

      expectTabStop([items[0]!, items[2]!], items[0]);
    });

    it.each([
      { own: '2', tabindex: 'its own tabindex' },
      { own: null, tabindex: 'no tabindex' },
    ])(
      'should give an element that had $tabindex that attribute back when the component no longer returns it',
      async ({ own }) => {
        const { items, setItems, update } = await mountOwn();
        const [added] = createButtons(1);

        if (own !== null) {
          added!.setAttribute('tabindex', own);
        }

        items[2]!.after(added!);
        setItems([...items, added!]);
        update();
        await tabStopChosen();
        const during = added!.getAttribute('tabindex');
        setItems(items);
        update();
        await tabStopChosen();

        expect([during, added!.getAttribute('tabindex')]).toEqual(['-1', own]);
      },
    );

    describe('with slotted content that takes focus', () => {
      /**
       * A host with three items of its own shadow tree, each with a slot that
       * shows one of the page's buttons. The first item is the current one.
       */
      async function mountSlotted() {
        const contents = createButtons(3);
        const items = contents.map((content, index) => {
          const item = document.createElement('div');
          const slot = document.createElement('slot');
          // Out of the Tab order, so that Tab stops at the items alone.
          content.tabIndex = -1;
          content.slot = `${index}`;
          slot.name = `${index}`;
          item.append(slot);
          return item;
        });
        const before = document.createElement('input');

        const el = host((h) => {
          h.attachShadow({ mode: 'open' }).append(...items);
          useRovingTabindex(h, () => items, { getCurrent: () => items[0] });
        }, ControlledElement);

        el.append(...contents);
        document.body.append(before, el);
        await nextFrame();

        return { before, contents, items, root: el.shadowRoot! };
      }

      it('should give the tab stop to the item whose content focus enters', async () => {
        const { contents, items } = await mountSlotted();

        contents[1]!.focus();

        expectTabStop(items, items[1]);
      });

      it("should give the tab stop to the item whose content focus enters from another item's content", async () => {
        const { contents, items } = await mountSlotted();

        contents[1]!.focus();
        contents[2]!.focus();

        expectTabStop(items, items[2]);
      });

      it('should give the tab stop back to the current item when focus leaves the content', async () => {
        const { before, contents, items } = await mountSlotted();

        contents[1]!.focus();
        before.focus();

        expectTabStop(items, items[0]);
      });

      it("should be left with Shift+Tab from the content's item", async () => {
        const { before, contents, items, root } = await mountSlotted();

        contents[1]!.focus();
        await browserUserEvent.keyboard('{Shift>}{Tab}{/Shift}');
        const first = root.activeElement;
        await browserUserEvent.keyboard('{Shift>}{Tab}{/Shift}');

        expect([first, document.activeElement]).toEqual([items[1], before]);
      });
    });
  });

  describe('selection following focus', () => {
    it.each(['{ArrowRight}', '{Home}', '{End}'])(
      'should dispatch nothing at the item on %s without a function',
      async (key) => {
        const host = createHost({ dir: 'ltr' });
        const items = ['first', 'second', 'third'].map((value) =>
          createItem({ value }),
        );
        const selections = items.map(watchSelection);

        await mountHost(host, ...items);
        items[1]!.focus();
        await userEvent.setup().keyboard(key);

        expect(document.activeElement).not.toBe(items[1]);
        expect(
          selections.flatMap(({ change, input }) => [
            ...input.mock.calls,
            ...change.mock.calls,
          ]),
        ).toEqual([]);
      },
    );

    function mountFollowing() {
      const focusedAtCall: Array<Element | null> = [];
      const onKeyFocus: Mock<(item: HTMLElement) => void> = vi.fn(() => {
        focusedAtCall.push(document.activeElement);
      });
      const host = createHost({ dir: 'ltr', roving: { onKeyFocus } });
      const items = createButtons(3);

      return { focusedAtCall, host, items, onKeyFocus };
    }

    it.each([
      { key: '{ArrowRight}', to: 2 },
      { key: '{ArrowLeft}', to: 0 },
      { key: '{Home}', to: 0 },
      { key: '{End}', to: 2 },
    ])(
      'should call the function once with the item on $key',
      async ({ key, to }) => {
        const { host, items, onKeyFocus } = mountFollowing();

        await mountHost(host, ...items);
        items[1]!.focus();
        await userEvent.setup().keyboard(key);

        expect(onKeyFocus.mock.calls).toEqual([[items[to]]]);
      },
    );

    it('should call the function once focus is on the item', async () => {
      const { focusedAtCall, host, items } = mountFollowing();

      await mountHost(host, ...items);
      items[0]!.focus();
      await userEvent.setup().keyboard('{ArrowRight}');

      expect(focusedAtCall).toEqual([items[1]]);
    });

    it('should not call the function when Tab, a click or a script moves focus', async () => {
      const { host, items, onKeyFocus } = mountFollowing();
      const before = document.createElement('input');

      document.body.append(before);
      await mountHost(host, ...items);
      before.focus();
      await browserUserEvent.keyboard('{Tab}');
      const tabbed = document.activeElement;
      await browserUserEvent.click(items[2]!);
      items[1]!.focus();

      expect([tabbed, onKeyFocus.mock.calls]).toEqual([items[0], []]);
    });
  });

  describe('axis', () => {
    function mountAxis(
      dir: 'ltr' | 'rtl',
      getAxis: () => 'horizontal' | 'vertical',
    ) {
      const host = createHost({ dir, roving: { getAxis } });
      const items = createButtons(3);

      return { host, items };
    }

    it.each([
      { axis: 'horizontal', dir: 'ltr', key: '{ArrowRight}', to: 2 },
      { axis: 'horizontal', dir: 'ltr', key: '{ArrowLeft}', to: 0 },
      { axis: 'horizontal', dir: 'rtl', key: '{ArrowRight}', to: 0 },
      { axis: 'horizontal', dir: 'rtl', key: '{ArrowLeft}', to: 2 },
      { axis: 'vertical', dir: 'ltr', key: '{ArrowDown}', to: 2 },
      { axis: 'vertical', dir: 'ltr', key: '{ArrowUp}', to: 0 },
      { axis: 'vertical', dir: 'rtl', key: '{ArrowDown}', to: 2 },
      { axis: 'vertical', dir: 'rtl', key: '{ArrowUp}', to: 0 },
    ] as const)(
      'should move to item $to on $key along a $axis axis in $dir',
      async ({ axis, dir, key, to }) => {
        const { host, items } = mountAxis(dir, () => axis);

        await mountHost(host, ...items);
        items[1]!.focus();
        const isPrevented = await press(host, key);

        expect([document.activeElement, isPrevented]).toEqual([
          items[to],
          true,
        ]);
      },
    );

    it.each([
      { axis: 'horizontal', key: '{ArrowDown}' },
      { axis: 'horizontal', key: '{ArrowUp}' },
      { axis: 'vertical', key: '{ArrowRight}' },
      { axis: 'vertical', key: '{ArrowLeft}' },
    ] as const)(
      'should leave $key to the page along a $axis axis',
      async ({ axis, key }) => {
        const { host, items } = mountAxis('ltr', () => axis);

        await mountHost(host, ...items);
        items[1]!.focus();
        const isPrevented = await press(host, key);

        expect([document.activeElement, isPrevented]).toEqual([
          items[1],
          false,
        ]);
      },
    );

    it('should read the axis at each key', async () => {
      let axis: 'horizontal' | 'vertical' = 'horizontal';
      const { host, items } = mountAxis('ltr', () => axis);

      await mountHost(host, ...items);
      items[0]!.focus();
      await userEvent.setup().keyboard('{ArrowDown}');
      axis = 'vertical';
      await userEvent.setup().keyboard('{ArrowDown}');

      expect(document.activeElement).toBe(items[1]);
    });
  });

  describe("keys that are not the controller's", () => {
    it('should leave an arrow that an item prevented to the item', async () => {
      const host = createHost({ dir: 'ltr', roving: {} });
      const items = createButtons(3);

      items[1]!.addEventListener('keydown', (event) => {
        event.preventDefault();
      });
      await mountHost(host, ...items);
      items[1]!.focus();
      await userEvent.setup().keyboard('{ArrowRight}');

      expect(document.activeElement).toBe(items[1]);
    });

    it("should ignore an arrow from the host's shadow root", async () => {
      const host = createHost({ dir: 'ltr' });
      const items = ['first', 'second'].map((value) => createItem({ value }));

      await mountHost(host, ...items);
      host.shadowControl.focus();
      const prevented = watchDefaultPrevented(document);
      await userEvent.setup().keyboard('{ArrowRight}');

      expect([host.shadowRoot!.activeElement, prevented]).toEqual([
        host.shadowControl,
        [false],
      ]);
    });

    it('should ignore an arrow from a slotted element that the guard rejects', async () => {
      const host = createHost({ dir: 'ltr' });
      const items = ['first', 'second'].map((value) => createItem({ value }));
      const [rejected] = createButtons(1);

      await mountHost(host, ...items, rejected!);
      rejected!.focus();
      const prevented = watchDefaultPrevented(document);
      await userEvent.setup().keyboard('{ArrowRight}');

      expect([document.activeElement, prevented]).toEqual([rejected, [false]]);
    });
  });

  describe('nested items', () => {
    function isButton(element: Element): element is HTMLButtonElement {
      return element instanceof HTMLButtonElement;
    }

    /** Two containers that the guard rejects, each with two buttons. */
    function createContainers() {
      const containers = [
        document.createElement('div'),
        document.createElement('div'),
      ];
      const items = containers.flatMap((container) => {
        const buttons = createButtons(2);
        container.append(...buttons);
        return buttons;
      });

      return { containers, items };
    }

    async function mountNested() {
      const host = createHost({
        roving: { getAxis: () => 'vertical', isItem: isButton, nested: true },
      });
      const { containers, items } = createContainers();

      await mountHost(host, ...containers);

      return { containers, items };
    }

    it('should leave the containers alone', async () => {
      const { containers } = await mountNested();

      expect(
        containers.map((container) => container.hasAttribute('tabindex')),
      ).toEqual([false, false]);
    });

    it("should give the containers' items one tab stop", async () => {
      const { items } = await mountNested();

      expectTabStop(items, items[0]);
    });

    it("should move from one container's last item to the next container's first", async () => {
      const { items } = await mountNested();

      items[1]!.focus();
      await userEvent.setup().keyboard('{ArrowDown}');

      expect(document.activeElement).toBe(items[2]);
    });

    it('should take only the slotted elements as items without the request', async () => {
      const host = createHost({ roving: { isItem: isButton } });
      const { containers, items } = createContainers();
      const [slotted] = createButtons(1);

      await mountHost(host, ...containers, slotted!);

      expect([
        slotted!.tabIndex,
        ...items.map((item) => item.hasAttribute('tabindex')),
      ]).toEqual([0, false, false, false, false]);
    });

    it('should give the tab stop to an item added first in a container', async () => {
      const { containers, items } = await mountNested();
      const [added] = createButtons(1);

      containers[0]!.prepend(added!);
      await nextFrame();

      expectTabStop([added!, ...items], added);
    });

    it('should take a removed item out of the group', async () => {
      const { items } = await mountNested();

      items[0]!.remove();
      await nextFrame();

      expectTabStop(items.slice(1), items[1]);
    });

    it('should take the items of a hidden container out of the tab stop', async () => {
      const { containers, items } = await mountNested();

      containers[0]!.hidden = true;
      await nextFrame();

      expectTabStop(items, items[2]);
    });

    it('should give the items of a container back when it is shown', async () => {
      const { containers, items } = await mountNested();

      containers[0]!.hidden = true;
      await nextFrame();
      containers[0]!.hidden = false;
      await nextFrame();

      expectTabStop(items, items[0]);
    });

    it('should pass the items of a hidden container on an arrow key', async () => {
      const { containers, items } = await mountNested();

      containers[1]!.hidden = true;
      await nextFrame();
      items[1]!.focus();
      await userEvent.setup().keyboard('{ArrowDown}');

      expect(document.activeElement).toBe(items[0]);
    });

    it('should pass the items of a container whose style hides it on an arrow key', async () => {
      const { containers, items } = await mountNested();

      containers[1]!.style.display = 'none';
      items[1]!.focus();
      await userEvent.setup().keyboard('{ArrowDown}');

      expect(document.activeElement).toBe(items[0]);
    });

    it('should take the items of a container whose style hides it out of the tab stop at the next change', async () => {
      const { containers, items } = await mountNested();

      containers[0]!.style.display = 'none';
      // A change that the controller observes.
      items[3]!.disabled = true;
      await nextFrame();

      expectTabStop(items, items[2]);
    });

    it('should have the tab stop past a container with hidden when a style hides the others', async () => {
      const { containers, items } = await mountNested();

      containers[1]!.style.display = 'none';
      containers[0]!.hidden = true;
      await nextFrame();

      expectTabStop(items, items[2]);
    });

    it('should take an item disabled in a container out of the tab stop', async () => {
      const { items } = await mountNested();

      items[0]!.disabled = true;
      await nextFrame();

      expectTabStop(items, items[1]);
    });

    describe("passed on by a page's own element", () => {
      /**
       * A host in the shadow tree of a page's element, around two containers
       * there. A slot in the first passes the page's items on.
       */
      async function mountForwarded(mode: ShadowRootMode = 'open') {
        const element = createHost({
          roving: { getAxis: () => 'vertical', isItem: isButton, nested: true },
        });
        const containers = [
          document.createElement('div'),
          document.createElement('div'),
        ];
        const items = createButtons(2);
        const [own] = createButtons(1);
        const page = document.createElement('div');

        containers[0]!.append(document.createElement('slot'));
        containers[1]!.append(own!);
        element.append(...containers);
        page.append(...items);
        document.body.append(page);
        page.attachShadow({ mode }).append(element);
        await nextFrame();

        return { page, containers, items: [...items, own!] };
      }

      it('should be in the group in place of the slot', async () => {
        const { items } = await mountForwarded();

        items[1]!.focus();
        await userEvent.setup().keyboard('{ArrowDown}');

        expect(items[2]!.matches(':focus')).toBe(true);
      });

      it.each(['open', 'closed'] as const)(
        'should have one tab stop with the shadow root %s',
        async (mode) => {
          const { items } = await mountForwarded(mode);

          expectTabStop(items, items[0]);
        },
      );

      it('should follow an item that the page adds and removes', async () => {
        const { page, items } = await mountForwarded();
        const [added] = createButtons(1);

        page.prepend(added!);
        await nextFrame();
        expectTabStop([added!, ...items], added);

        added!.remove();
        await nextFrame();
        expectTabStop(items, items[0]);
      });

      it('should follow a disabled attribute', async () => {
        const { items } = await mountForwarded();

        items[0]!.disabled = true;
        await nextFrame();

        expectTabStop(items, items[1]);
      });

      it('should be out of the tab stop while the container of the slot is hidden', async () => {
        const { containers, items } = await mountForwarded();

        containers[0]!.hidden = true;
        await nextFrame();

        expectTabStop(items, items[2]);
      });

      it.each(['open', 'closed'] as const)(
        'should be out of the tab stop while the slot is hidden, with the shadow root %s',
        async (mode) => {
          const { containers, items } = await mountForwarded(mode);
          const slot = containers[0]!.firstElementChild as HTMLSlotElement;

          slot.hidden = true;
          await nextFrame();
          expectTabStop(items, items[2]);

          slot.hidden = false;
          await nextFrame();
          expectTabStop(items, items[0]);
        },
      );

      it.each(['open', 'closed'] as const)(
        'should have a tab stop when the page shows the %s element after it was built hidden',
        async (mode) => {
          document.body.hidden = true;
          onTestFinished(() => {
            document.body.hidden = false;
          });
          const { items } = await mountForwarded(mode);

          document.body.hidden = false;
          await nextFrame();

          expectTabStop(items, items[0]);
        },
      );
    });

    it.each([false, true])(
      "should have one tab stop among the items that a slot of a page's own element passes on, with nested: %s",
      async (nested) => {
        const element = createHost({ roving: { isItem: isButton, nested } });
        const items = createButtons(2);
        const page = document.createElement('div');

        element.append(document.createElement('slot'));
        page.append(...items);
        document.body.append(page);
        page.attachShadow({ mode: 'open' }).append(element);
        await nextFrame();

        expectTabStop(items, items[0]);
      },
    );

    describe.each([false, true])(
      'that slots of two wrappers pass on straight to the host, with nested: %s',
      (nested) => {
        /** The first two of three items come through the slots `first`. */
        async function mountTwice(mode: ShadowRootMode) {
          const element = createHost({ roving: { isItem: isButton, nested } });
          const items = createButtons(3);
          const page = document.createElement('div');
          const inner = document.createElement('div');
          const slots = [0, 1, 2, 3].map(() => document.createElement('slot'));
          const [outerFirst, outerRest, innerFirst, innerRest] = slots;

          items[0]!.slot = 'first';
          items[1]!.slot = 'first';
          outerFirst!.name = 'first';
          outerFirst!.slot = 'first';
          innerFirst!.name = 'first';
          element.append(innerFirst!, innerRest!);
          inner.append(outerFirst!, outerRest!);
          page.append(...items);
          document.body.append(page);
          page.attachShadow({ mode }).append(inner);
          inner.attachShadow({ mode }).append(element);
          await nextFrame();

          return { items, outer: outerFirst!, inner: innerFirst! };
        }

        it.each([
          ['outer', 'open'],
          ['outer', 'closed'],
          ['inner', 'open'],
          ['inner', 'closed'],
        ] as const)(
          'should be out of the tab stop while the %s slot is hidden, with the shadow roots %s',
          async (which, mode) => {
            const { items, ...slots } = await mountTwice(mode);

            slots[which].hidden = true;
            await nextFrame();
            expectTabStop(items, items[2]);

            slots[which].hidden = false;
            await nextFrame();
            expectTabStop(items, items[0]);
          },
        );
      },
    );

    it.each(['open', 'closed'] as const)(
      'should be out of the tab stop while a slot inside an element that a further wrapper passes on is hidden, with the shadow roots %s',
      async (mode) => {
        const element = createHost({
          roving: { isItem: isButton, nested: true },
        });
        const items = createButtons(2);
        const page = document.createElement('div');
        const inner = document.createElement('div');
        const container = document.createElement('div');
        const slot = document.createElement('slot');

        slot.name = 'first';
        items[0]!.slot = 'first';
        container.append(slot);
        inner.append(container, document.createElement('slot'));
        element.append(document.createElement('slot'));
        page.append(...items);
        document.body.append(page);
        page.attachShadow({ mode }).append(inner);
        inner.attachShadow({ mode }).append(element);
        await nextFrame();
        slot.hidden = true;
        await nextFrame();

        expectTabStop(items, items[1]);
      },
    );

    it.each([false, true])(
      'should be the fallback content that a forwarded slot shows, with nested: %s',
      async (nested) => {
        const element = createHost({ roving: { isItem: isButton, nested } });
        const items = createButtons(2);
        const page = document.createElement('div');
        const slot = document.createElement('slot');

        slot.append(...items);
        element.append(slot);
        document.body.append(page);
        page.attachShadow({ mode: 'open' }).append(element);
        await nextFrame();

        expectTabStop(items, items[0]);
      },
    );

    it('should not be the content of a slot outside any shadow tree without nested', async () => {
      const element = createHost({ roving: { isItem: isButton } });
      const [inside, item] = createButtons(2);
      const slot = document.createElement('slot');

      slot.append(inside!);
      element.append(slot, item!);
      document.body.append(element);
      await nextFrame();

      expect([inside!, item!].map((button) => button.tabIndex)).toEqual([0, 0]);
    });

    it('should leave a slot outside any shadow tree an element like any other', async () => {
      const { containers, items } = await mountNested();
      const slot = document.createElement('slot');
      const [added] = createButtons(1);

      slot.append(added!);
      containers[0]!.prepend(slot);
      await nextFrame();

      expectTabStop([added!, ...items], added);
    });

    it('should manage a nested item defined after the host is connected', async () => {
      class LateItem extends HTMLElement {}
      const name = nameCE();
      const host = createHost({
        roving: {
          isItem: (element): element is LateItem => element instanceof LateItem,
          nested: true,
        },
      });
      const container = document.createElement('div');
      const late = document.createElement(name);

      container.append(late);
      await mountHost(host, container);
      defineCE(name, LateItem);
      await nextFrame();

      expect(late.tabIndex).toBe(0);
    });

    it('should await a name that is never defined once, whatever elements of it come and go', async () => {
      const { containers } = await mountNested();
      const name = nameCE();
      const whenDefined = vi.spyOn(customElements, 'whenDefined');
      onTestFinished(() => {
        whenDefined.mockRestore();
      });

      for (let i = 0; i < 5; i++) {
        containers[0]!.replaceChildren(document.createElement(name));
        // oxlint-disable-next-line no-await-in-loop -- each content is read before the next replaces it
        await nextFrame();
      }

      expect(
        whenDefined.mock.calls.filter(([awaited]) => awaited === name),
      ).toHaveLength(1);
    });
  });

  describe('ends that stop', () => {
    function mountStopping(
      axis: 'horizontal' | 'vertical',
      onEnd?: RovingTabindexOptions<HTMLElement>['onEnd'],
    ) {
      const host = createHost({
        dir: 'ltr',
        roving: { getAxis: () => axis, onEnd, stopAtEnds: true },
      });
      const items = createButtons(3);

      return { host, items };
    }

    const ends = [
      { axis: 'vertical', end: 'first', from: 0, key: '{ArrowUp}' },
      { axis: 'vertical', end: 'last', from: 2, key: '{ArrowDown}' },
      { axis: 'horizontal', end: 'first', from: 0, key: '{ArrowLeft}' },
      { axis: 'horizontal', end: 'last', from: 2, key: '{ArrowRight}' },
    ] as const;

    it.each(ends)(
      'should move nothing on $key at the $end end along a $axis axis',
      async ({ axis, from, key }) => {
        const { host, items } = mountStopping(axis);

        await mountHost(host, ...items);
        items[from]!.focus();
        const isPrevented = await press(host, key);

        expect([document.activeElement, isPrevented]).toEqual([
          items[from],
          false,
        ]);
      },
    );

    it.each(ends)(
      'should call the end function once with the $end end on $key along a $axis axis',
      async ({ axis, end, from, key }) => {
        const onEnd: Mock<(end: string, event: KeyboardEvent) => void> =
          vi.fn();
        const { host, items } = mountStopping(axis, onEnd);

        await mountHost(host, ...items);
        items[from]!.focus();
        await userEvent.setup().keyboard(key);

        expect(
          onEnd.mock.calls.map(([called, event]) => [called, event.key]),
        ).toEqual([[end, key.slice(1, -1)]]);
      },
    );

    it('should move focus only as the end function moves it', async () => {
      const outside = document.createElement('input');
      const { host, items } = mountStopping('vertical', () => {
        outside.focus();
      });

      document.body.append(outside);
      await mountHost(host, ...items);
      items[0]!.focus();
      await userEvent.setup().keyboard('{ArrowUp}');

      expect(document.activeElement).toBe(outside);
    });

    it('should leave the default to the end function', async () => {
      const { host, items } = mountStopping('vertical', (_, event) => {
        event.preventDefault();
      });

      await mountHost(host, ...items);
      items[2]!.focus();
      const isPrevented = await press(host, '{ArrowDown}');

      expect(isPrevented).toBe(true);
    });

    it.each([
      { from: 2, key: '{Home}', to: 0 },
      { from: 0, key: '{End}', to: 2 },
    ])('should move to item $to on $key', async ({ from, key, to }) => {
      const { host, items } = mountStopping('vertical');

      await mountHost(host, ...items);
      items[from]!.focus();
      await userEvent.setup().keyboard(key);

      expect(document.activeElement).toBe(items[to]);
    });
  });
});

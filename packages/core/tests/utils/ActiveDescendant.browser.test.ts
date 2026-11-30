import { afterEach, describe, expect, it, vi } from 'vitest';
import { ActiveDescendant } from '../../src/utils/ActiveDescendant.ts';
import { cleanupDOM } from '../browser.ts';

const ITEM_HEIGHT = 20;

type Fixture = Readonly<{
  owner: HTMLElement;
  container: HTMLElement;
  items: readonly HTMLElement[];
}>;

/**
 * A focusable owner and a container of `count` items, of which 5 fit in the
 * container's view, below a page that scrolls.
 */
function createFixture(count: number): Fixture {
  const owner = document.createElement('div');
  owner.tabIndex = 0;

  const container = document.createElement('div');
  container.style.cssText = `block-size: ${ITEM_HEIGHT * 5}px; overflow: auto; margin-block-start: 150vh;`;

  const items = Array.from({ length: count }, (_, index) => {
    const item = document.createElement('div');
    item.id = `item-${index}`;
    item.style.blockSize = `${ITEM_HEIGHT}px`;
    return item;
  });

  container.append(...items);
  document.body.append(owner, container);

  return { owner, container, items };
}

afterEach(() => {
  cleanupDOM();
  window.scrollTo(0, 0);
});

describe('ActiveDescendant', () => {
  it('should have no active item at first', () => {
    const { owner, container } = createFixture(3);

    expect(new ActiveDescendant(owner, container).active).toBeNull();
  });

  it('should give the owner the active item as its active descendant', () => {
    const { owner, container, items } = createFixture(3);
    const active = new ActiveDescendant(owner, container);

    active.set(items[1]!);

    expect(owner.ariaActiveDescendantElement).toBe(items[1]);
  });

  it('should clear the active descendant when none is active', () => {
    const { owner, container, items } = createFixture(3);
    const active = new ActiveDescendant(owner, container);

    active.set(items[1]!);
    active.set(null);

    expect(owner.ariaActiveDescendantElement).toBeNull();
  });

  it('should report each change with the previous and the next item', () => {
    const { owner, container, items } = createFixture(3);
    const onChange = vi.fn<(previous: unknown, next: unknown) => void>();
    const active = new ActiveDescendant(owner, container, onChange);

    active.set(items[0]!);
    active.set(items[2]!);

    expect(onChange.mock.calls).toEqual([
      [null, items[0]],
      [items[0], items[2]],
    ]);
  });

  it('should not report setting the active item again', () => {
    const { owner, container, items } = createFixture(3);
    const onChange = vi.fn<(previous: unknown, next: unknown) => void>();
    const active = new ActiveDescendant(owner, container, onChange);

    active.set(items[0]!);
    active.set(items[0]!);

    expect(onChange).toHaveBeenCalledOnce();
  });

  it('should move to the next item', () => {
    const { owner, container, items } = createFixture(3);
    const active = new ActiveDescendant(owner, container);

    active.set(items[0]!);

    expect(active.move(items, 1)).toBe(items[1]);
  });

  it('should move to the previous item', () => {
    const { owner, container, items } = createFixture(3);
    const active = new ActiveDescendant(owner, container);

    active.set(items[1]!);

    expect(active.move(items, -1)).toBe(items[0]);
  });

  it('should not wrap past the last item', () => {
    const { owner, container, items } = createFixture(3);
    const active = new ActiveDescendant(owner, container);

    active.set(items[2]!);

    expect(active.move(items, 1)).toBe(items[2]);
  });

  it('should not wrap past the first item', () => {
    const { owner, container, items } = createFixture(3);
    const active = new ActiveDescendant(owner, container);

    active.set(items[0]!);

    expect(active.move(items, -1)).toBe(items[0]);
  });

  it('should move ten items for a page', () => {
    const { owner, container, items } = createFixture(30);
    const active = new ActiveDescendant(owner, container);

    active.set(items[3]!);

    expect(active.move(items, 10)).toBe(items[13]);
  });

  it('should stop a page at the last item', () => {
    const { owner, container, items } = createFixture(12);
    const active = new ActiveDescendant(owner, container);

    active.set(items[5]!);

    expect(active.move(items, 10)).toBe(items[11]);
  });

  it('should move to the first and the last item by infinite offsets', () => {
    const { owner, container, items } = createFixture(5);
    const active = new ActiveDescendant(owner, container);

    active.set(items[2]!);

    expect([
      active.move(items, -Infinity),
      active.move(items, Infinity),
    ]).toEqual([items[0], items[4]]);
  });

  it('should skip the items it is not given, such as disabled ones', () => {
    const { owner, container, items } = createFixture(4);
    const active = new ActiveDescendant(owner, container);
    const enabled = items.filter((_, index) => index !== 1);

    active.set(items[0]!);

    expect(active.move(enabled, 1)).toBe(items[2]);
  });

  it('should move to the first item from none by a positive offset', () => {
    const { owner, container, items } = createFixture(3);

    expect(new ActiveDescendant(owner, container).move(items, 1)).toBe(
      items[0],
    );
  });

  it('should move to the last item from none by a negative offset', () => {
    const { owner, container, items } = createFixture(3);

    expect(new ActiveDescendant(owner, container).move(items, -1)).toBe(
      items[2],
    );
  });

  it('should make none active in an empty list', () => {
    const { owner, container } = createFixture(0);

    expect(new ActiveDescendant(owner, container).move([], 1)).toBeNull();
  });

  it('should scroll an item below the view to the view’s end', () => {
    const { owner, container, items } = createFixture(30);
    const active = new ActiveDescendant(owner, container);

    active.set(items[29]!);

    expect(container.scrollTop).toBe(ITEM_HEIGHT * 25);
  });

  it('should scroll an item above the view to the view’s start', () => {
    const { owner, container, items } = createFixture(30);
    const active = new ActiveDescendant(owner, container);

    container.scrollTop = ITEM_HEIGHT * 20;
    active.set(items[3]!);

    expect(container.scrollTop).toBe(ITEM_HEIGHT * 3);
  });

  it('should not scroll for an item in the view', () => {
    const { owner, container, items } = createFixture(30);
    const active = new ActiveDescendant(owner, container);

    container.scrollTop = ITEM_HEIGHT * 2;
    active.set(items[4]!);

    expect(container.scrollTop).toBe(ITEM_HEIGHT * 2);
  });

  it('should not scroll the page or an ancestor', () => {
    const { owner, container, items } = createFixture(30);
    const active = new ActiveDescendant(owner, container);

    active.set(items[29]!);

    expect(window.scrollY).toBe(0);
  });

  it('should reveal the item at the scroll position of an unscaled container', () => {
    const { owner, container, items } = createFixture(30);
    const active = new ActiveDescendant(owner, container);

    container.style.scale = '1 0.5';
    active.set(items[29]!);

    expect(container.scrollTop).toBe(ITEM_HEIGHT * 25);
  });
});

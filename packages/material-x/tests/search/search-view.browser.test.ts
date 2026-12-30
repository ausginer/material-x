import {
  afterEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
  type Mock,
} from 'vitest';
import { cdp, commands, page, server, userEvent } from 'vitest/browser';
import { nextFrame, nextPaint } from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import {
  CLOSED,
  keepsModal,
  LAYOUT_READING_MOVE,
  moveBefore,
  MOVES,
  OPEN,
  openAndMove,
  readDialog,
  recordClosing,
} from '../moved-dialog.fixtures.ts';
import {
  createLongText,
  isAtEnd,
  stopsAtScroller,
} from '../scroller.fixtures.ts';
import { findRole } from './search.a11y.ts';
import {
  createPageText,
  createResults,
  createView,
  open,
  type View,
} from './search.fixtures.ts';

/** The element that has focus, through the shadow roots that hold it. */
function deepActiveElement(): Element | null {
  let active = document.activeElement;

  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }

  return active;
}

/** The host of the shadow tree that holds focus, such as an icon button. */
function focusedHost(): Element {
  const active = deepActiveElement()!;
  const root = active.getRootNode();
  return root instanceof ShadowRoot ? root.host : active;
}

describe('mx-search-view opening', () => {
  it('should open as a modal dialog', async () => {
    const view = await createView();
    await open(view);

    expect(view.dialog.matches(':modal')).toBe(true);
  });

  it('should focus the field', async () => {
    const view = await createView();
    await open(view);

    expect(deepActiveElement()).toBe(view.field);
  });

  it('should focus the field with a focusable lead', async () => {
    const view = await createView({ lead: 'button' });
    await open(view);

    expect(deepActiveElement()).toBe(view.field);
  });

  it('should keep focus from a button of the page outside the view', async () => {
    const view = await createView();
    const outside = document.createElement('button');
    document.body.append(outside);
    await open(view);
    outside.focus();

    expect([outside.matches(':focus'), deepActiveElement()]).toEqual([
      false,
      view.field,
    ]);
  });

  it('should focus the field on the host’s focus()', async () => {
    const view = await createView();
    await open(view);
    view.field.blur();
    view.view.focus();

    expect(deepActiveElement()).toBe(view.field);
  });
});

async function closeBy(
  how: 'Escape' | 'close()' | 'scrim',
  view: View,
): Promise<void> {
  if (how === 'Escape') {
    await userEvent.keyboard('{Escape}');
  } else if (how === 'close()') {
    view.view.close();
  } else {
    // A point of the scrim, below the docked view and beside the anchor.
    await commands.pointerPress(4, innerHeight - 4);
    await commands.pointerRelease();
  }

  await nextFrame();
}

const CLOSINGS = [
  [undefined, 'Escape'],
  [undefined, 'close()'],
  ['docked', 'Escape'],
  ['docked', 'close()'],
  ['docked', 'scrim'],
] as const;

describe.each(CLOSINGS)(
  'mx-search-view closing, %s layout, by %s',
  (layout, how) => {
    afterEach(async () => {
      await commands.pointerRelease().catch(() => {});
    });

    it('should close the view', async () => {
      const view = await createView({ layout });
      await open(view);
      await userEvent.keyboard('abc');
      await closeBy(how, view);

      expect(view.dialog.open).toBe(false);
    });

    it('should keep the text', async () => {
      const view = await createView({ layout });
      await open(view);
      await userEvent.keyboard('abc');
      await closeBy(how, view);

      expect(view.view.value).toBe('abc');
    });

    it('should return focus to the element that had it', async () => {
      const view = await createView({ layout });
      await open(view);
      await userEvent.keyboard('abc');
      await closeBy(how, view);

      expect(document.activeElement).toBe(view.opener);
    });

    it('should fire close once at the host', async () => {
      const view = await createView({ layout });
      const close: Mock<EventListener> = vi.fn();
      // The browser fires a dialog's `close` in a task of its own, which can
      // come after any number of frames.
      const closed = new Promise<void>((resolve) => {
        view.view.addEventListener('close', (event) => {
          close(event);
          resolve();
        });
      });
      await open(view);
      await userEvent.keyboard('abc');
      await closeBy(how, view);
      await closed;
      // A second `close` would come in these.
      await nextPaint();

      expect(close).toHaveBeenCalledOnce();
    });
  },
);

describe('mx-search-view close and cancel events (#1118)', () => {
  it.each([
    [undefined, 'Escape'],
    ['docked', 'Escape'],
    ['docked', 'scrim'],
  ] as const)(
    'should close, %s layout, by %s, with no cancel at the host',
    async (layout, how) => {
      const view = await createView({ layout });
      const cancel: Mock<EventListener> = vi.fn();
      view.view.addEventListener('cancel', cancel);
      await open(view);
      await closeBy(how, view);

      expect([view.dialog.open, cancel.mock.calls.length]).toEqual([false, 0]);
    },
  );

  it('should fire no close of its own for a close that bubbles from a slotted element', async () => {
    const view = await createView();
    const notice = createPageText('notice', 'Results may be out of date');
    view.view.append(notice);
    const targets: Array<EventTarget | null> = [];
    view.view.addEventListener('close', ({ target }) => {
      targets.push(target);
    });
    await open(view);

    notice.dispatchEvent(new Event('close', { bubbles: true }));

    expect([targets, view.dialog.open]).toEqual([[notice], true]);
  });

  it('should fire no close of its own, once closed, for a close that bubbles from a slotted element', async () => {
    const view = await createView();
    const notice = createPageText('notice', 'Results may be out of date');
    view.view.append(notice);
    const targets: Array<EventTarget | null> = [];
    view.view.addEventListener('close', ({ target }) => {
      targets.push(target);
    });
    await open(view);
    await new Promise((resolve) => {
      view.view.addEventListener('close', resolve, { once: true });
      view.view.close();
    });

    notice.dispatchEvent(new Event('close', { bubbles: true }));

    expect([targets, view.dialog.open]).toEqual([[view.view, notice], false]);
  });
});

describe('mx-search-view light dismiss', () => {
  it('should stay open on a click outside the full-screen view', async () => {
    const view = await createView();
    await open(view);
    await commands.pointerPress(4, innerHeight - 4);
    await commands.pointerRelease();
    await nextFrame();

    expect(view.dialog.open).toBe(true);
  });

  it('should stay open on a click in the docked view', async () => {
    const view = await createView({ layout: 'docked', results: 3 });
    await open(view);
    await userEvent.click(view.field);

    expect(view.dialog.open).toBe(true);
  });
});

describe('mx-search-view field', () => {
  it('should be a text input with the searchbox role', async () => {
    const { field } = await createView();

    expect([field.type, field.getAttribute('role')]).toEqual([
      'text',
      'searchbox',
    ]);
  });

  it('should take the placeholder', async () => {
    const { field } = await createView({ placeholder: 'Search the site' });

    expect(field.placeholder).toBe('Search the site');
  });

  it('should be named by the placeholder', async () => {
    const { field, dialog } = await createView({
      placeholder: 'Search the site',
    });

    expect([
      field.getAttribute('aria-label'),
      dialog.getAttribute('aria-label'),
    ]).toEqual(['Search the site', 'Search the site']);
  });

  it('should be named by the host’s aria-label', async () => {
    const { view, field, dialog } = await createView();
    view.setAttribute('aria-label', 'Site search');
    await nextFrame();

    expect([
      field.getAttribute('aria-label'),
      dialog.getAttribute('aria-label'),
    ]).toEqual(['Site search', 'Site search']);
  });

  it('should be named by the elements that the host’s aria-labelledby references', async () => {
    const { view, opener, field, dialog } = await createView();
    const heading = createPageText('view-heading', 'Site search', 'h2');
    opener.before(heading);
    view.setAttribute('aria-labelledby', heading.id);
    await nextFrame();

    expect([
      field.ariaLabelledByElements,
      dialog.ariaLabelledByElements,
    ]).toEqual([[heading], [heading]]);
  });

  it('should be described by the elements that the host’s aria-describedby references', async () => {
    const { view, opener, field } = await createView();
    const text = createPageText('view-description', 'Search the docs');
    opener.before(text);
    view.setAttribute('aria-describedby', text.id);
    await nextFrame();

    expect(field.ariaDescribedByElements).toEqual([text]);
  });

  it('should read the typed text as value', async () => {
    const view = await createView();
    await open(view);
    await userEvent.keyboard('tokens');

    expect(view.view.value).toBe('tokens');
  });

  it('should set the text through value', async () => {
    const view = await createView();
    view.view.value = 'tokens';

    expect(view.field.value).toBe('tokens');
  });

  it('should fire input at the host’s listeners as the user types', async () => {
    const view = await createView();
    const input: Mock<EventListener> = vi.fn();
    view.view.addEventListener('input', input);
    await open(view);
    await userEvent.keyboard('ab');

    expect(input).toHaveBeenCalledTimes(2);
  });

  it('should neither close nor fire anything of the view’s on Enter', async () => {
    const view = await createView();
    const close: Mock<EventListener> = vi.fn();
    view.view.addEventListener('close', close);
    await open(view);
    await userEvent.keyboard('ab{Enter}');
    await nextFrame();

    expect([view.dialog.open, close.mock.calls.length]).toEqual([true, 0]);
  });

  it('should give the page Enter as keydown', async () => {
    const view = await createView();
    const keys: string[] = [];
    view.view.addEventListener('keydown', (event) => {
      keys.push(event.key);
    });
    await open(view);
    await userEvent.keyboard('{Enter}');

    expect(keys).toEqual(['Enter']);
  });
});

describe('mx-search-view closedby', () => {
  it.each([
    [undefined, 'closerequest'],
    ['docked', 'any'],
  ] as const)('should close a %s view by %s', async (layout, closedby) => {
    const { dialog } = await createView({ layout });

    expect(dialog.getAttribute('closedby')).toBe(closedby);
  });
});

describe('mx-search-view results', () => {
  it('should lay out the slotted content in the results, in order', async () => {
    const view = await createView();
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = '3 results';
    const list = createResults(3);
    view.view.append(status, list);
    await open(view);
    const results = view.results.getBoundingClientRect();
    const statusBox = status.getBoundingClientRect();
    const listBox = list.getBoundingClientRect();

    expect([
      view.results.querySelector('slot')!.assignedElements(),
      statusBox.top >= results.top,
      listBox.top >= statusBox.bottom,
    ]).toEqual([[status, list], true, true]);
  });

  it('should move Tab from the field through the trail to the results', async () => {
    const view = await createView({ trail: 'button', results: 2 });
    await open(view);
    const stops: Element[] = [];

    for (let index = 0; index < 2; index += 1) {
      // Each Tab moves from where the one before left focus.
      // oxlint-disable-next-line no-await-in-loop
      await userEvent.keyboard(TAB);
      stops.push(focusedHost());
    }

    // The results' items are one tab stop (S12).
    const items = view.list!.querySelectorAll('mx-list-link-item');
    expect(stops).toEqual([
      view.view.querySelector('mx-icon-button'),
      items[0],
    ]);
  });
});

describe.each([
  ['full-screen', undefined],
  ['docked', 'docked'],
] as const)('mx-search-view long text, %s (#1051)', (_, layout) => {
  it('should scroll from the keyboard after Tab from the field, where the browser stops at a scroller', async ({
    skip,
  }) => {
    skip(!(await stopsAtScroller()), 'the browser stops at no scroller');
    const view = await createView({ layout });
    view.view.append(createLongText());
    await open(view);
    await userEvent.keyboard(TAB);

    expect(deepActiveElement()).toBe(view.results);

    await userEvent.keyboard('{End}');
    await expect.poll(() => isAtEnd(view.results)).toBe(true);
  });

  it('should move Tab from the field to a text with tabindex="0", and scroll from the keyboard', async () => {
    const text = createLongText();
    text.tabIndex = 0;
    const view = await createView({ layout });
    view.view.append(text);
    await open(view);
    await userEvent.keyboard(TAB);

    // Firefox makes the scroller a stop also when an element in it takes focus.
    if (deepActiveElement() === view.results) {
      await userEvent.keyboard(TAB);
    }

    expect(deepActiveElement()).toBe(text);

    await userEvent.keyboard('{End}');
    await expect.poll(() => isAtEnd(view.results)).toBe(true);
  });
});

/** An open view whose results are two lists of three link items. */
async function openWithTwoLists(): Promise<
  Readonly<{ view: View; items: readonly HTMLElement[] }>
> {
  const view = await createView();
  const first = createResults(3);
  const second = createResults(3);
  view.view.append(first, second);
  await open(view);

  return {
    view,
    items: [...view.view.querySelectorAll<HTMLElement>('mx-list-link-item')],
  };
}

/** Presses `key` `times` times, and records the focused host after each. */
async function pressEach(key: string, times: number): Promise<Element[]> {
  const stops: Element[] = [];

  for (let index = 0; index < times; index += 1) {
    // Each key moves from where the one before left focus.
    // oxlint-disable-next-line no-await-in-loop
    await userEvent.keyboard(`{${key}}`);
    stops.push(focusedHost());
  }

  return stops;
}

describe('mx-search-view arrow keys (S12)', () => {
  it('should focus the first item of the results on ArrowDown in the field', async () => {
    const { items } = await openWithTwoLists();

    await userEvent.keyboard('{ArrowDown}');

    expect(focusedHost()).toBe(items[0]);
  });

  it('should move ArrowDown through the items of both lists, as one group, and stop at the last', async () => {
    const { items } = await openWithTwoLists();
    await userEvent.keyboard('{ArrowDown}');

    expect(await pressEach('ArrowDown', 6)).toEqual([
      ...items.slice(1),
      items[5],
    ]);
  });

  it('should move ArrowUp back through both lists, and return to the field from the first item', async () => {
    const { view, items } = await openWithTwoLists();
    await userEvent.keyboard('{ArrowDown}');
    await pressEach('ArrowDown', 5);

    const stops = await pressEach('ArrowUp', 5);
    await userEvent.keyboard('{ArrowUp}');

    expect([stops, deepActiveElement()]).toEqual([
      items.slice(0, 5).reverse(),
      view.field,
    ]);
  });

  it('should skip a disabled first item on ArrowDown in the field', async () => {
    const { items } = await openWithTwoLists();
    items[0]!.setAttribute('disabled', '');
    await nextFrame();

    await userEvent.keyboard('{ArrowDown}');

    expect(focusedHost()).toBe(items[1]);
  });

  it('should keep focus in the field on an ArrowDown that the page cancels', async () => {
    const { view } = await openWithTwoLists();
    view.view.addEventListener('keydown', (event) => event.preventDefault(), {
      capture: true,
    });

    await userEvent.keyboard('{ArrowDown}');

    expect(deepActiveElement()).toBe(view.field);
  });

  it('should leave an ArrowDown of a composition to the input method (#1096)', async () => {
    const { view } = await openWithTwoLists();
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      isComposing: true,
      bubbles: true,
      cancelable: true,
      composed: true,
    });

    view.field.dispatchEvent(event);

    expect([deepActiveElement(), event.defaultPrevented]).toEqual([
      view.field,
      false,
    ]);
  });

  // A composition is driven through CDP, which only Chromium has.
  it.runIf(server.browser === 'chromium')(
    'should keep focus in the field and the composition open on ArrowDown (#1096)',
    async () => {
      const { view } = await openWithTwoLists();
      const events: string[] = [];
      view.field.addEventListener('keydown', ({ key, isComposing }) => {
        events.push(`${key}, ${isComposing ? 'composing' : 'not composing'}`);
      });
      view.field.addEventListener('compositionend', ({ type }) => {
        events.push(type);
      });
      onTestFinished(() => {
        view.field.blur();
      });
      await cdp().send('Input.imeSetComposition', {
        text: 'にほ',
        selectionStart: 2,
        selectionEnd: 2,
      });

      await userEvent.keyboard('{ArrowDown}');
      await nextFrame();

      expect([deepActiveElement(), events]).toEqual([
        view.field,
        ['ArrowDown, composing'],
      ]);
    },
  );

  it('should have one tab stop in the results before focus was in any, the first item', async () => {
    const { items } = await openWithTwoLists();

    expect(items.map((item) => item.tabIndex)).toEqual([0, -1, -1, -1, -1, -1]);
  });

  it('should keep one tab stop in the results, the item that focus was in last', async () => {
    const { view, items } = await openWithTwoLists();
    await userEvent.keyboard('{ArrowDown}');
    await pressEach('ArrowDown', 3);
    view.field.focus();

    expect(items.map((item) => item.tabIndex)).toEqual([-1, -1, -1, 0, -1, -1]);
  });
});

/** Presses Tab from `start` `times` times, and returns the focused host. */
async function tabFrom(start: HTMLElement, times: number): Promise<Element> {
  start.focus();

  for (let index = 0; index < times; index += 1) {
    // Each Tab moves from where the one before left focus.
    // oxlint-disable-next-line no-await-in-loop
    await userEvent.keyboard(TAB);
  }

  return focusedHost();
}

/*
 * A closed view's results take no focus, so Tab from the opener reaches an item
 * that left the view after the view, or the items of a list moved there in
 * order.
 */
const LEAVES = [
  {
    way: 'a move of the item out of the view',
    leave: ({ view }: View, item: HTMLElement) => {
      view.after(item);
    },
    show: () => {},
    tabs: () => 1,
  },
  {
    way: 'a move of its list out of the view',
    leave: ({ view, list }: View) => {
      view.after(list!);
    },
    show: () => {},
    tabs: (index: number) => index + 1,
  },
  {
    way: "a change of its list's slot attribute",
    leave: ({ list }: View) => {
      list!.slot = 'elsewhere';
    },
    // A list in a slot that the view doesn't have isn't rendered, so the list
    // goes after the view, where the page can reach it.
    show: ({ view, list }: View) => {
      view.after(list!);
    },
    tabs: (index: number) => index + 1,
  },
] as const;

const POSITIONS = [
  { index: 0, position: 'the tab stop' },
  { index: 1, position: 'not the tab stop' },
] as const;

describe('mx-search-view results that scroll (#780)', () => {
  /** A docked view of 30 one-line button items in a 1280x760 window, open. */
  async function openLong(): Promise<
    Readonly<{ view: View; items: readonly HTMLElement[] }>
  > {
    await import('../../src/list/list-button-item.ts');
    onTestFinished(async () => {
      await page.viewport(1280, 720);
    });
    await page.viewport(1280, 760);
    const view = await createView({ layout: 'docked' });
    const list = document.createElement('mx-list');

    for (let index = 0; index < 30; index += 1) {
      const item = document.createElement('mx-list-button-item');
      item.textContent = `Result ${index + 1}`;
      list.append(item);
    }

    view.view.append(list);
    await open(view);

    return {
      view,
      items: [...list.querySelectorAll<HTMLElement>('mx-list-button-item')],
    };
  }

  /** Whether the item's box is within the results' view, to within 1px. */
  function isWithin(item: HTMLElement, { results }: View): boolean {
    const { top, bottom } = item.getBoundingClientRect();
    const box = results.getBoundingClientRect();
    return top >= box.top - 1 && bottom <= box.bottom + 1;
  }

  it('should keep the whole item that each ArrowDown and ArrowUp focuses within the results', async () => {
    const { view, items } = await openLong();
    await userEvent.keyboard('{ArrowDown}');
    const outside: string[] = [];

    for (const key of ['ArrowDown', 'ArrowUp']) {
      for (let step = 1; step < items.length; step += 1) {
        // Each key moves from where the one before left focus.
        // oxlint-disable-next-line no-await-in-loop
        await userEvent.keyboard(`{${key}}`);
        const item = focusedHost() as HTMLElement;

        if (!isWithin(item, view)) {
          outside.push(`${key} to ${item.textContent}`);
        }
      }
    }

    expect(outside).toEqual([]);
  });

  it('should keep the whole first item within the results on ArrowDown in the field, with the results scrolled by 30px', async () => {
    const { view, items } = await openLong();
    view.results.scrollTop = 30;
    await nextFrame();

    await userEvent.keyboard('{ArrowDown}');

    expect([focusedHost(), isWithin(items[0]!, view)]).toEqual([
      items[0],
      true,
    ]);
  });
});

describe('mx-search-view result items that leave the results (#594)', () => {
  describe.each(LEAVES)('by $way', ({ leave, show, tabs }) => {
    it.each(POSITIONS)(
      'should leave an item that was $position with no tabindex',
      async ({ index }) => {
        const view = await createView({ results: 3 });
        const item = view.list!.children[index] as HTMLElement;

        leave(view, item);
        await nextFrame();

        expect(item.getAttribute('tabindex')).toBeNull();
      },
    );

    it.each(POSITIONS)(
      'should let Tab reach an item that was $position, with the view closed',
      async ({ index }) => {
        const view = await createView({ results: 3 });
        const item = view.list!.children[index] as HTMLElement;

        leave(view, item);
        await nextFrame();
        show(view);
        await nextFrame();

        expect(await tabFrom(view.opener, tabs(index))).toBe(item);
      },
    );
  });

  describe('a link item disabled and enabled again while it is not the tab stop', () => {
    async function mountReenabled() {
      const view = await createView({ results: 3 });
      const item = view.list!.children[1] as HTMLElement;

      await open(view);
      item.setAttribute('disabled', '');
      await nextFrame();
      item.removeAttribute('disabled');
      await nextFrame();
      // Two keys give the item focus, and so the tab stop.
      await pressEach('ArrowDown', 2);
      view.field.focus();

      return { view, item };
    }

    it('should let Tab from the field reach it once it is the tab stop', async () => {
      const { view, item } = await mountReenabled();

      expect(await tabFrom(view.field, 1)).toBe(item);
    });

    it('should let Tab reach it after it leaves the results, with the view closed', async () => {
      const { view, item } = await mountReenabled();

      view.view.close();
      await nextFrame();
      view.view.after(item);
      await nextFrame();

      expect(await tabFrom(view.opener, 1)).toBe(item);
    });
  });
});

/*
 * The rows read Chromium's tree, the only one a row can read. It puts an open
 * modal dialog under the document, beside the inert page, and not under its
 * host, so the rows read the tree from the root.
 */
describe.runIf(server.browser === 'chromium')(
  'mx-search-view accessibility tree',
  () => {
    it('should expose a dialog and a searchbox named by the placeholder', async () => {
      const view = await createView({ placeholder: 'Search the site' });
      await open(view);
      const tree = await commands.readAccessibilityTree('html');
      const dialog = findRole(tree, 'dialog')!;
      const field = findRole(tree, 'searchbox')!;

      expect([dialog.name, field.name]).toEqual([
        'Search the site',
        'Search the site',
      ]);
    });

    // The open view makes the page inert, and Chromium names it by no element
    // there, so the heading is slotted into the view.
    it('should name the dialog and the searchbox by a heading in the view that the host’s aria-labelledby references', async () => {
      const view = await createView({ results: 1 });
      view.view.prepend(createPageText('view-heading', 'Site search', 'h2'));
      view.view.setAttribute('aria-labelledby', 'view-heading');
      await open(view);
      const tree = await commands.readAccessibilityTree('html');
      const dialog = findRole(tree, 'dialog')!;
      const field = findRole(tree, 'searchbox')!;

      expect([dialog.name, field.name]).toEqual(['Site search', 'Site search']);
    });

    it('should keep the lists and the links of the results inside the dialog', async () => {
      const view = await createView({ results: 2 });
      await open(view);
      const dialog = findRole(
        await commands.readAccessibilityTree('html'),
        'dialog',
      )!;
      const list = findRole(dialog, 'list')!;
      const links = list.children.flatMap(
        (item) => findRole(item, 'link') ?? [],
      );

      expect(links.map((link) => link.name)).toEqual(['Result 1', 'Result 2']);
    });
  },
);

describe.each([
  ['full-screen', undefined],
  ['docked', 'docked'],
] as const)(
  'mx-search-view moved or removed while open, %s layout (#1045)',
  (_, layout) => {
    describe.each(MOVES)('when it is appended elsewhere $way', (move) => {
      it('should be closed with no box as the call returns', async () => {
        const view = await createView({ layout });
        await openAndMove(view.view, move);

        expect(readDialog(view.dialog)).toEqual(CLOSED);
      });

      it('should fire one close at the host, and no cancel', async () => {
        const view = await createView({ layout });
        const events = recordClosing(view.view);
        await openAndMove(view.view, move);
        await nextPaint();

        expect(events).toEqual(['close']);
      });

      it('should open as a modal dialog again on showModal()', async () => {
        const view = await createView({ layout });
        await openAndMove(view.view, move);
        view.view.showModal();

        expect(readDialog(view.dialog)).toEqual(OPEN);
      });
    });

    it('should be closed as remove() returns, and fire one close', async () => {
      const view = await createView({ layout });
      const events = recordClosing(view.view);
      await open(view);
      view.view.remove();
      const removed = readDialog(view.dialog);
      await nextPaint();

      expect([removed, events]).toEqual([CLOSED, ['close']]);
    });

    it('should fire one close and return the focus when the page closes it before the removal', async () => {
      const view = await createView({ layout });
      const events = recordClosing(view.view);
      await open(view);
      view.view.close();
      view.view.remove();
      await nextPaint();

      expect([events, document.activeElement]).toEqual([
        ['close'],
        view.opener,
      ]);
    });

    // The browsers differ: Chromium keeps the dialog modal, and Firefox doesn't.
    it.runIf('moveBefore' in Element.prototype)(
      'should stay open after moveBefore() where the browser keeps a dialog modal, and otherwise close',
      async () => {
        const kept = keepsModal();
        const view = await createView({ layout });
        const events = recordClosing(view.view);
        await open(view);
        moveBefore(view.view);
        const moved = readDialog(view.dialog);
        await nextPaint();
        const fired = [...events];
        view.view.showModal();

        expect([moved, fired, readDialog(view.dialog)]).toEqual([
          kept ? OPEN : CLOSED,
          kept ? [] : ['close'],
          OPEN,
        ]);
      },
    );

    it('should throw nothing when it moves with an infinite animation of the page on its part', async () => {
      const view = await createView({ layout });
      const style = document.createElement('style');
      style.textContent = `
        @keyframes page-pulse { to { outline-color: red; } }
        mx-search-view::part(impl) { animation: page-pulse 1s infinite; }
      `;
      document.body.append(style);
      const failed: Mock<(event: ErrorEvent) => void> = vi.fn(
        (event: ErrorEvent) => event.preventDefault(),
      );
      window.addEventListener('error', failed);
      onTestFinished(() => window.removeEventListener('error', failed));
      await openAndMove(view.view, LAYOUT_READING_MOVE);

      expect([failed.mock.calls.length, readDialog(view.dialog)]).toEqual([
        0,
        CLOSED,
      ]);
    });
  },
);

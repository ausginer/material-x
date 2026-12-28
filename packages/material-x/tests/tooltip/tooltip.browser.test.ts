/**
 * `repo:RD-155`: the tooltips' behaviour, rows T5, T8, T9, T11, T13, T18 and
 * T20 to T22 of `.plan/tooltip-1/tooltip-plan.md`.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/menu/menu.ts';
import '../../src/menu/menu-item.ts';
import { nextFrame, nextPaint, settleAnimations } from '../browser.ts';
import {
  clickTargetOf,
  PRESSABLE,
  SELF_FOCUSED,
  TEXT_FIELDS,
} from '../focusable.fixtures.ts';
import {
  anchorOf,
  boxOf,
  click,
  countCloses,
  countErrors,
  createAutofocusAnchor,
  createMenuAnchor,
  createRichTooltip,
  createTooltip,
  frameAndTask,
  HIDE_DELAY,
  hover,
  HOVER_DELAY,
  hoverAway,
  ICON_BUTTON,
  NATIVE_BUTTON,
  popoverOf,
  queuedTogglesFired,
  tab,
  tabOnto,
  type TooltipElement,
} from './tooltip.fixtures.ts';

afterEach(async () => {
  vi.useRealTimers();
  await commands.pointerRelease().catch(() => {});
  await hoverAway();
});

/** Fakes the timers that the tooltip waits on. */
function fakeTimers(): void {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
}

/** The box of `element` as `[x, y, width, height]`. */
function rectOf(element: Element): readonly number[] {
  const { x, y, width, height } = boxOf(element);

  return [x, y, width, height];
}

describe('mx-tooltip as a layout item (T5)', () => {
  const ANCHORS = [
    ['an mx-icon-button', ICON_BUTTON],
    ['a native <button>', NATIVE_BUTTON],
  ] as const;

  const CONTAINERS = [
    [
      'a flex row with a gap',
      'display: flex; gap: 12px; align-items: center',
      '<button>A</button>',
    ],
    // A line taller than the anchor, where a host with a line box of its own
    // would be taller than the anchor and start above it.
    ['a line of text', 'display: block; line-height: 48px', 'Some text '],
    [
      'a grid of fixed columns',
      'display: grid; grid-template-columns: 100px 100px',
      '<button>A</button>',
    ],
    [
      'a flex column that stretches its items',
      'display: flex; flex-direction: column; inline-size: 120px',
      '<button>A</button>',
    ],
  ] as const;

  describe.each(ANCHORS)('with %s', (_, anchor) => {
    it.each(CONTAINERS)(
      "should keep the anchor's box, and make the host's box the anchor's, in %s",
      async (__, style, before) => {
        const bare = document.createElement('div');
        bare.style.cssText = style;
        bare.innerHTML = `${before}${anchor}`;
        const wrapped = document.createElement('div');
        wrapped.style.cssText = style;
        wrapped.innerHTML = before;
        document.body.append(bare, wrapped);
        const host = await createTooltip(anchor, 'Text', wrapped);
        const bareAnchor = bare.lastElementChild!;
        const offset =
          wrapped.getBoundingClientRect().y - bare.getBoundingClientRect().y;
        const [x, y, width, height] = rectOf(bareAnchor);

        expect({
          anchor: rectOf(anchorOf(host)),
          host: rectOf(host),
        }).toEqual({
          anchor: [x, y! + offset, width, height],
          host: [x, y! + offset, width, height],
        });
      },
    );
  });

  it('should carry no role', async () => {
    const host = await createTooltip();

    expect(host.role).toBeNull();
  });
});

describe('mx-tooltip on hover (T8, T20)', () => {
  beforeEach(fakeTimers);

  it('should be closed at 249 ms and open at 250 ms of a pointer on the anchor', async () => {
    const host = await createTooltip();
    await hover(anchorOf(host));
    vi.advanceTimersByTime(HOVER_DELAY - 1);
    const before = host.open;
    vi.advanceTimersByTime(1);

    expect([before, host.open]).toEqual([false, true]);
  });

  it('should show nothing when the pointer leaves the anchor at 200 ms', async () => {
    const host = await createTooltip();
    await hover(anchorOf(host));
    vi.advanceTimersByTime(200);
    await hoverAway();
    vi.advanceTimersByTime(HIDE_DELAY * 2);

    expect(host.open).toBe(false);
  });

  it('should hide 1500 ms after the pointer leaves, with one close', async () => {
    const host = await createTooltip();
    const closes = countCloses(host);
    await hover(anchorOf(host));
    vi.advanceTimersByTime(HOVER_DELAY);
    await hoverAway();
    vi.advanceTimersByTime(HIDE_DELAY - 1);
    const before = host.open;
    vi.advanceTimersByTime(1);
    vi.useRealTimers();
    await queuedTogglesFired();

    expect([before, host.open, closes.count]).toEqual([true, false, 1]);
  });

  it('should stay open while the pointer is on the tooltip, across the gap', async () => {
    const host = await createTooltip();
    await hover(anchorOf(host));
    vi.advanceTimersByTime(HOVER_DELAY);
    const anchorBox = boxOf(anchorOf(host));
    const popoverBox = popoverOf(host).getBoundingClientRect();
    const x = anchorBox.x + anchorBox.width / 2;
    // Through the gap, then onto the tooltip.
    await commands.pointerMove(x, anchorBox.y - 2, 1);
    await commands.pointerMove(x, popoverBox.y + popoverBox.height / 2, 1);
    vi.advanceTimersByTime(3000);

    expect(host.open).toBe(true);
  });

  it('should stay open when the pointer comes back onto the anchor at 1000 ms', async () => {
    const host = await createTooltip();
    await hover(anchorOf(host));
    vi.advanceTimersByTime(HOVER_DELAY);
    await hoverAway();
    vi.advanceTimersByTime(1000);
    await hover(anchorOf(host));
    vi.advanceTimersByTime(3000);

    expect(host.open).toBe(true);
  });
});

describe('mx-tooltip on focus (T9, T20)', () => {
  beforeEach(fakeTimers);

  it.each([
    ['a native <button>', NATIVE_BUTTON],
    ['an mx-icon-button', ICON_BUTTON],
  ])('should show at once on a real Tab onto %s', async (_, anchor) => {
    const host = await createTooltip(anchor);
    await tabOnto(host);

    expect(host.open).toBe(true);
  });

  it.each([
    ['a native <button>', NATIVE_BUTTON],
    ['an mx-icon-button', ICON_BUTTON],
  ])('should not show on a real click that focuses %s', async (_, anchor) => {
    const host = await createTooltip(anchor);
    const openings: string[] = [];
    popoverOf(host).addEventListener('beforetoggle', ({ newState }) => {
      openings.push(newState);
    });
    await click(anchorOf(host));
    await hoverAway();

    // The click's own light dismiss would close a tooltip that its focus had
    // shown, so the row reads that none opened.
    expect([host.open, openings]).toEqual([false, []]);
  });

  it('should hide 1500 ms after Tab moves focus away', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    host.after(document.createElement('button'));
    await tabOnto(host);
    await tab();
    vi.advanceTimersByTime(HIDE_DELAY - 1);
    const before = host.open;
    vi.advanceTimersByTime(1);

    expect([before, host.open]).toEqual([true, false]);
  });

  it('should stay open while the anchor has focus and the pointer leaves', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    await tabOnto(host);
    await hover(anchorOf(host));
    await hoverAway();
    vi.advanceTimersByTime(3000);

    expect(host.open).toBe(true);
  });
});

describe('mx-tooltip on focus that another popover moves (#799)', () => {
  let listeners: AbortController;

  beforeEach(() => {
    listeners = new AbortController();
  });

  afterEach(() => {
    listeners.abort();
  });

  it('should show when a menu closes on Escape and returns focus to the anchor, with no error', async () => {
    const { host, menu } = await createMenuAnchor('mx-tooltip');
    const errors = countErrors(listeners.signal);
    await tabOnto(host);
    await userEvent.keyboard('{Enter}');
    await frameAndTask();
    const opened = menu.matches(':popover-open');
    await userEvent.keyboard('{Escape}');
    await frameAndTask();

    expect({
      menu: [opened, menu.matches(':popover-open')],
      focused: document.activeElement,
      open: host.open,
      errors: errors.count,
    }).toEqual({
      menu: [true, false],
      focused: anchorOf(host),
      open: true,
      errors: 0,
    });
  });

  it('should show when a popover opens with its autofocus on the anchor, with no error', async () => {
    const { host, opener } = await createAutofocusAnchor('mx-tooltip');
    const errors = countErrors(listeners.signal);
    await tabOnto(opener);
    await userEvent.keyboard('{Enter}');
    await frameAndTask();

    expect({
      focused: document.activeElement,
      open: host.open,
      errors: errors.count,
    }).toEqual({ focused: anchorOf(host), open: true, errors: 0 });
  });

  it('should stay closed when the anchor loses the returned focus in the same task, with no error', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    const other = document.createElement('div');
    other.popover = 'auto';
    other.innerHTML = '<button autofocus>Inside</button>';
    document.body.append(other);
    const errors = countErrors(listeners.signal);
    await tabOnto(host);
    other.showPopover();
    await frameAndTask();
    const before = [document.activeElement, host.open];
    let returned: Element | null = null;
    anchor.addEventListener('focus', () => {
      returned = document.activeElement;
    });
    other.hidePopover();
    anchor.blur();
    await frameAndTask();

    expect({
      before,
      returned,
      open: host.open,
      errors: errors.count,
    }).toEqual({
      before: [other.firstElementChild, false],
      returned: anchor,
      open: false,
      errors: 0,
    });
  });
});

describe('mx-tooltip, one at a time (T11)', () => {
  beforeEach(fakeTimers);

  it('should close the first tooltip, with one close, when a second shows', async () => {
    const first = await createTooltip(NATIVE_BUTTON);
    const second = await createTooltip(ICON_BUTTON);
    second.style.marginInlineStart = '200px';
    const closes = countCloses(first);
    await hover(anchorOf(first));
    vi.advanceTimersByTime(HOVER_DELAY);
    await hover(anchorOf(second));
    vi.advanceTimersByTime(HOVER_DELAY);
    vi.useRealTimers();
    await queuedTogglesFired();

    expect([first.open, second.open, closes.count]).toEqual([false, true, 1]);
  });

  it('should close on Escape with focus on a page element', async () => {
    const host = await createTooltip();
    const outside = document.createElement('button');
    document.body.append(outside);
    host.show();
    outside.focus();
    await userEvent.keyboard('{Escape}');

    expect(host.open).toBe(false);
  });

  it('should close on a press outside', async () => {
    const host = await createTooltip();
    host.show();
    await commands.pointerPress(window.innerWidth - 4, window.innerHeight - 4);
    await commands.pointerRelease();

    expect(host.open).toBe(false);
  });

  it('should leave an open mx-menu open while a tooltip shows and hides', async () => {
    const menu = document.createElement('mx-menu');
    menu.innerHTML = '<mx-menu-item>One</mx-menu-item>';
    const host = await createTooltip();
    document.body.append(menu);
    await nextFrame();
    menu.showPopover();
    host.show();
    host.close();

    expect(menu.matches(':popover-open')).toBe(true);
  });
});

describe('mx-tooltip open state (T13)', () => {
  it('should open on show() without moving focus', async () => {
    const host = await createTooltip();
    const outside = document.createElement('button');
    document.body.append(outside);
    outside.focus();
    host.show();

    expect([host.open, document.activeElement]).toEqual([true, outside]);
  });

  it('should fire nothing and change nothing on show() of an open tooltip', async () => {
    const host = await createTooltip();
    host.show();
    const toggles: string[] = [];
    popoverOf(host).addEventListener('beforetoggle', ({ newState }) => {
      toggles.push(newState);
    });
    host.show();

    expect([host.open, toggles]).toEqual([true, []]);
  });

  it('should do nothing on show() of a tooltip without an anchor', async () => {
    const host = document.createElement('mx-tooltip');
    host.innerHTML = '<span slot="supporting-text">Text</span>';
    document.body.append(host);
    await nextFrame();
    host.show();

    expect(host.open).toBe(false);
  });

  it('should close on close(), with one close', async () => {
    const host = await createTooltip();
    const closes = countCloses(host);
    host.show();
    host.close();
    await queuedTogglesFired();

    expect([host.open, closes.count]).toEqual([false, 1]);
  });

  it('should fire no close on close() of a closed tooltip', async () => {
    const host = await createTooltip();
    const closes = countCloses(host);
    host.close();
    await queuedTogglesFired();

    expect(closes.count).toBe(0);
  });

  it('should fire one close once closed and removed from the document in the same task (#840)', async () => {
    const host = await createTooltip();
    const closes = countCloses(host);
    host.show();
    await queuedTogglesFired();
    host.close();
    host.remove();
    await queuedTogglesFired();

    expect([host.open, closes.count]).toEqual([false, 1]);
  });

  it('should be closed with no close once removed from the document while open', async () => {
    const host = await createTooltip();
    const closes = countCloses(host);
    host.show();
    host.remove();
    await queuedTogglesFired();

    expect([host.open, closes.count]).toEqual([false, 0]);
  });
});

/**
 * WebKit closes a popover for a dialog without an event, and the tooltip learns
 * of it in the next frame. A tooltip that has left the document by then can't
 * tell the close from a removal while open.
 */
const itFailsInWebKit = server.browser === 'webkit' ? it.fails : it;

describe.each([
  ['mx-tooltip', createTooltip],
  ['mx-rich-tooltip', async () => await createRichTooltip()],
] as const)('%s that a dialog closes (#1169)', (_, create) => {
  it('should fire one close', async () => {
    const host = await create();
    const closes = countCloses(host);
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    host.show();
    await queuedTogglesFired();
    dialog.showModal();

    await expect.poll(() => closes.count).toBe(1);

    // A second `close` would come with the end of the popover's motion.
    await settleAnimations(popoverOf(host));
    dialog.close();
    await nextPaint();
    await queuedTogglesFired();

    expect([host.open, closes.count]).toEqual([false, 1]);
  });

  itFailsInWebKit(
    'should fire one close once removed in the task of showModal()',
    async () => {
      const host = await create();
      const closes = countCloses(host);
      const dialog = document.createElement('dialog');
      document.body.append(dialog);
      host.show();
      await queuedTogglesFired();
      dialog.showModal();
      host.remove();
      await nextPaint();
      await queuedTogglesFired();

      expect(closes.count).toBe(1);
    },
  );
});

describe('mx-rich-tooltip that a dialog closes with focus on its action (#1169)', () => {
  it('should fire one close while the dialog is open', async () => {
    const host = await createRichTooltip();
    const closes = countCloses(host);
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    host.show();
    await queuedTogglesFired();
    host.querySelector<HTMLElement>('[slot="action"]')!.focus();
    dialog.showModal();
    await expect.poll(() => closes.count).toBe(1);
    await settleAnimations(popoverOf(host));
    dialog.close();
    await nextPaint();
    await queuedTogglesFired();

    expect(closes.count).toBe(1);
  });
});

describe.each([
  ['mx-tooltip', createTooltip],
  ['mx-rich-tooltip', async () => await createRichTooltip()],
] as const)('%s hidden (T16)', (_, create) => {
  it('should stay open while hidden, draw neither the tooltip nor the anchor, and show again without it', async () => {
    const host = await create();
    host.show();
    await nextFrame();
    host.hidden = true;
    await nextFrame();
    const hidden = [
      host.open,
      popoverOf(host).checkVisibility(),
      anchorOf(host).getClientRects().length > 0 ||
        boxOf(anchorOf(host)).width > 0,
    ];
    host.hidden = false;
    await nextFrame();

    expect([...hidden, popoverOf(host).checkVisibility()]).toEqual([
      true,
      false,
      false,
      true,
    ]);
  });
});

describe('mx-tooltip listeners (T18, T21)', () => {
  /** Spies on the document's and the window's `addEventListener`. */
  function spyOnGlobalListeners(): () => readonly string[] {
    const added: string[] = [];
    for (const target of [document, window]) {
      const original = target.addEventListener.bind(target);
      vi.spyOn(target, 'addEventListener').mockImplementation(
        (type, ...rest) => {
          added.push(type);
          original(type, ...rest);
        },
      );
    }

    return () => added;
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** Shows and closes `host` by each input and by its methods. */
  async function exercise(host: TooltipElement): Promise<void> {
    fakeTimers();
    await hover(anchorOf(host));
    vi.advanceTimersByTime(HOVER_DELAY);
    await hoverAway();
    vi.advanceTimersByTime(HIDE_DELAY);
    await tabOnto(host);
    await tab();
    vi.advanceTimersByTime(HIDE_DELAY);
    host.show();
    host.close();
    vi.useRealTimers();
  }

  it('should add no listener to the document or the window', async () => {
    const added = spyOnGlobalListeners();
    const plain = await createTooltip(NATIVE_BUTTON);
    const rich = await createRichTooltip();
    await exercise(plain);
    rich.show();
    rich.close();

    expect(added()).toEqual([]);
  });

  it('should show and hide on the input and its methods when the popover is manual, and add no listener', async () => {
    const added = spyOnGlobalListeners();
    const host = document.createElement('mx-tooltip');
    host.innerHTML = `${NATIVE_BUTTON}<span slot="supporting-text">Text</span>`;
    popoverOf(host).popover = 'manual';
    document.body.append(host);
    await nextFrame();
    const states: boolean[] = [];
    fakeTimers();
    await hover(anchorOf(host));
    vi.advanceTimersByTime(HOVER_DELAY);
    states.push(host.open);
    await hoverAway();
    vi.advanceTimersByTime(HIDE_DELAY);
    states.push(host.open);
    await tabOnto(host);
    states.push(host.open);
    host.close();
    states.push(host.open);
    host.show();
    states.push(host.open);
    vi.useRealTimers();
    await nextFrame();

    expect({ states, added: added() }).toEqual({
      states: [true, false, true, false, true],
      added: [],
    });
  });
});

describe('mx-tooltip around each focusable element (T22, #902)', () => {
  it.each([...SELF_FOCUSED, ...PRESSABLE, ...TEXT_FIELDS])(
    'should show on a real Tab onto %s',
    async (_, anchor) => {
      const host = await createTooltip(anchor);
      await tabOnto(host);

      expect(host.open).toBe(true);
    },
  );

  it.each([...SELF_FOCUSED, ...PRESSABLE])(
    'should not show on a real click on %s',
    async (_, anchor) => {
      fakeTimers();
      const host = await createTooltip(anchor);
      const toggles: string[] = [];
      popoverOf(host).addEventListener('beforetoggle', ({ newState }) => {
        toggles.push(newState);
      });
      await click(clickTargetOf(anchorOf(host)));
      await hoverAway();

      // The click's own light dismiss closes a tooltip that the press opened,
      // so the row reads the toggles and not whether the tooltip is open.
      expect(toggles).toEqual([]);
    },
  );
});

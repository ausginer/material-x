/**
 * `repo:RD-155`: the long press, the persistent rich tooltip, the focus order,
 * the role and the description, rows T10, T12, T14, T15 and T19 of
 * `.plan/tooltip-1/tooltip-plan.md`.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/button/split-button.ts';
import '../../src/menu/menu.ts';
import '../../src/menu/menu-item.ts';
import {
  nextFrame,
  pressFocuses,
  settleAnimations,
  slotChanged,
} from '../browser.ts';
import { PRESSABLE, SELF_FOCUSED, TEXT_FIELDS } from '../focusable.fixtures.ts';
import { findRole } from '../search/search.a11y.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';
import {
  actionsOf,
  anchorOf,
  BUTTON,
  centreOf,
  click,
  countCloses,
  countErrors,
  createAutofocusAnchor,
  createMenuAnchor,
  createRichTooltip,
  createTooltip,
  dispatchTouch,
  dispatchTouchEnd,
  focusedHost,
  frameAndTask,
  HIDE_DELAY,
  hover,
  HOVER_DELAY,
  hoverAway,
  ICON_BUTTON,
  LONG_PRESS,
  NATIVE_BUTTON,
  type RichOptions,
  popoverOf,
  queuedTogglesFired,
  whenToggledClosed,
  tab,
  tabOnto,
} from './tooltip.fixtures.ts';

afterEach(async () => {
  vi.useRealTimers();
  await commands.pointerRelease().catch(() => {});
  await hoverAway();
});

/** A new element for a tooltip's `supporting-text` slot. */
function createText(): HTMLElement {
  const text = document.createElement('span');
  text.slot = 'supporting-text';
  text.textContent = 'New text';

  return text;
}

/** Fakes the timers that the tooltip waits on. */
function fakeTimers(): void {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
}

/** Counts the `click` events that reach `element`. */
function countClicks(element: Element): { count: number } {
  const counter = { count: 0 };
  element.addEventListener('click', () => {
    counter.count += 1;
  });

  return counter;
}

describe('mx-tooltip on a long press (T10)', () => {
  beforeEach(fakeTimers);

  it('should show at 500 ms of a touch on the anchor, and hide 1500 ms after it ends, on the pointer events', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    dispatchTouch(anchor, 'pointerdown');
    vi.advanceTimersByTime(LONG_PRESS - 1);
    const states = [host.open];
    vi.advanceTimersByTime(1);
    states.push(host.open);
    dispatchTouch(anchor, 'pointerup');
    vi.advanceTimersByTime(HIDE_DELAY - 1);
    states.push(host.open);
    vi.advanceTimersByTime(1);
    states.push(host.open);

    expect(states).toEqual([false, true, true, false]);
  });

  it('should show nothing for a touch shorter than 500 ms, on the pointer events', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    dispatchTouch(anchor, 'pointerdown');
    vi.advanceTimersByTime(LONG_PRESS - 1);
    dispatchTouch(anchor, 'pointerup');
    vi.advanceTimersByTime(HIDE_DELAY * 2);

    expect(host.open).toBe(false);
  });

  it("should prevent the default of the long press's touchend", async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    dispatchTouch(anchor, 'pointerdown');
    vi.advanceTimersByTime(LONG_PRESS);
    dispatchTouch(anchor, 'pointerup');

    expect(dispatchTouchEnd(anchor)).toBe(true);
  });

  it("should leave the default of a shorter touch's touchend", async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    dispatchTouch(anchor, 'pointerdown');
    vi.advanceTimersByTime(LONG_PRESS - 1);
    dispatchTouch(anchor, 'pointerup');

    expect(dispatchTouchEnd(anchor)).toBe(false);
  });

  it('should leave the default of the touchend of a touch after a long press', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    dispatchTouch(anchor, 'pointerdown');
    vi.advanceTimersByTime(LONG_PRESS);
    dispatchTouch(anchor, 'pointerup');
    dispatchTouchEnd(anchor);
    dispatchTouch(anchor, 'pointerdown');
    dispatchTouch(anchor, 'pointerup');

    expect(dispatchTouchEnd(anchor)).toBe(false);
  });

  // Only Chromium's touch input is held through CDP.
  describe.runIf(server.browser === 'chromium')('with real touch input', () => {
    it('should show at 500 ms of a held touch, not at 499 ms', async () => {
      const host = await createTooltip(ICON_BUTTON);
      const [x, y] = centreOf(anchorOf(host));
      await commands.touch('touchStart', [x, y]);
      vi.advanceTimersByTime(LONG_PRESS - 1);
      const states = [host.open];
      vi.advanceTimersByTime(1);
      states.push(host.open);
      await commands.touch('touchEnd');

      expect(states).toEqual([false, true]);
    });

    it('should not click the anchor at the release of a long press, and hide 1500 ms after it with one close', async () => {
      const host = await createTooltip(ICON_BUTTON);
      const anchor = anchorOf(host);
      const clicks = countClicks(anchor);
      const closes = countCloses(host);
      const [x, y] = centreOf(anchor);
      await commands.touch('touchStart', [x, y]);
      vi.advanceTimersByTime(LONG_PRESS);
      await commands.touch('touchEnd');
      await nextFrame();
      vi.advanceTimersByTime(HIDE_DELAY - 1);
      const states = [host.open];
      const closed = whenToggledClosed(host);
      vi.advanceTimersByTime(1);
      states.push(host.open);

      // The popover's `toggle`, which fires `close`, is a queued task.
      if (!host.open) {
        await closed;
      }

      expect({ states, clicks: clicks.count, closes: closes.count }).toEqual({
        states: [true, false],
        clicks: 0,
        closes: 1,
      });
    });

    it('should show nothing for a touch shorter than 500 ms, and click the anchor', async () => {
      const host = await createTooltip(ICON_BUTTON);
      const anchor = anchorOf(host);
      const clicks = countClicks(anchor);
      const [x, y] = centreOf(anchor);
      await commands.touch('touchStart', [x, y]);
      vi.advanceTimersByTime(LONG_PRESS - 1);
      await commands.touch('touchEnd');
      await nextFrame();
      vi.advanceTimersByTime(HIDE_DELAY * 2);

      expect({ open: host.open, clicks: clicks.count }).toEqual({
        open: false,
        clicks: 1,
      });
    });
  });
});

describe('mx-rich-tooltip on focus that another popover moves (#799)', () => {
  let listeners: AbortController;

  beforeEach(() => {
    listeners = new AbortController();
  });

  afterEach(() => {
    listeners.abort();
  });

  it('should show when a menu closes on Escape and returns focus to the anchor, with no error', async () => {
    const { host, menu } = await createMenuAnchor('mx-rich-tooltip');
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
    const { host, opener } = await createAutofocusAnchor('mx-rich-tooltip');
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
});

describe('mx-rich-tooltip, persistent (T12)', () => {
  beforeEach(fakeTimers);

  it('should show nothing on hover, focus or a long press', async () => {
    const host = await createRichTooltip({ persistent: true });
    const anchor = anchorOf(host);
    await hover(anchor);
    vi.advanceTimersByTime(HOVER_DELAY);
    await hoverAway();
    await tabOnto(host);
    dispatchTouch(anchor, 'pointerdown');
    vi.advanceTimersByTime(LONG_PRESS);
    dispatchTouch(anchor, 'pointerup');

    expect(host.open).toBe(false);
  });

  it('should show on a click on the anchor, and close on a second', async () => {
    const host = await createRichTooltip({ persistent: true });
    await click(anchorOf(host));
    const first = host.open;
    await click(anchorOf(host));

    expect([first, host.open]).toEqual([true, false]);
  });

  it('should close on a click on a page button outside, with one close, and the button should get the click', async () => {
    const host = await createRichTooltip({ persistent: true });
    const outside = document.createElement('button');
    outside.textContent = 'Outside';
    outside.style.cssText = 'position: fixed; inset-block-end: 0';
    document.body.append(outside);
    let clicks = 0;
    outside.addEventListener('click', () => {
      clicks += 1;
    });
    const closes = countCloses(host);
    await click(anchorOf(host));
    await click(outside);
    vi.useRealTimers();
    await queuedTogglesFired();

    expect([host.open, closes.count, clicks]).toEqual([false, 1, 1]);
  });

  it('should close on Escape', async () => {
    const host = await createRichTooltip({ persistent: true });
    await click(anchorOf(host));
    await userEvent.keyboard('{Escape}');

    expect(host.open).toBe(false);
  });

  it('should stay open when the pointer stays away for 3000 ms', async () => {
    const host = await createRichTooltip({ persistent: true });
    await click(anchorOf(host));
    await hoverAway();
    vi.advanceTimersByTime(3000);

    expect(host.open).toBe(true);
  });

  it('should keep a removal of persistent from an open tooltip until it closes, and then show on hover', async () => {
    const host = await createRichTooltip({ persistent: true });
    await click(anchorOf(host));
    host.persistent = false;
    await hoverAway();
    vi.advanceTimersByTime(3000);
    const before = host.open;
    host.close();
    await hover(anchorOf(host));
    vi.advanceTimersByTime(HOVER_DELAY);

    expect([before, host.open]).toEqual([true, true]);
  });
});

describe('mx-rich-tooltip around each focusable element (#902)', () => {
  it.each([...SELF_FOCUSED, ...PRESSABLE, ...TEXT_FIELDS])(
    'should show on a real Tab onto %s',
    async (_, anchor) => {
      const host = await createRichTooltip({ anchor });
      await tabOnto(host);

      expect(host.open).toBe(true);
    },
  );
});

describe('mx-rich-tooltip focus order (T14)', () => {
  beforeEach(fakeTimers);

  /** A rich tooltip with two actions and a page button after it. */
  async function setUp() {
    const host = await createRichTooltip({ actions: ['First', 'Second'] });
    const next = document.createElement('button');
    next.textContent = 'Next';
    host.after(next);

    return { host, next, actions: actionsOf(host) };
  }

  it('should reach the anchor, the two actions and the page button by Tab, and stay open until 1500 ms after focus leaves', async () => {
    const { host, next, actions } = await setUp();
    await tabOnto(host);
    const order = [focusedHost()];
    await tab();
    order.push(focusedHost());
    await tab();
    order.push(focusedHost());
    await tab();
    order.push(focusedHost());
    vi.advanceTimersByTime(HIDE_DELAY - 1);
    const before = host.open;
    vi.advanceTimersByTime(1);

    expect({ order, before, after: host.open }).toEqual({
      order: [anchorOf(host), actions[0], actions[1], next],
      before: true,
      after: false,
    });
  });

  it('should go back the same way by Shift+Tab', async () => {
    const { host, next, actions } = await setUp();
    await tabOnto(host);
    await tab();
    await tab();
    await tab();
    const order = [focusedHost()];
    await tab(true);
    order.push(focusedHost());
    await tab(true);
    order.push(focusedHost());
    await tab(true);
    order.push(focusedHost());

    expect(order).toEqual([next, actions[1], actions[0], anchorOf(host)]);
  });

  it('should close on Escape on an action and focus the anchor', async () => {
    const { host } = await setUp();
    await tabOnto(host);
    await tab();
    await userEvent.keyboard('{Escape}');

    expect([host.open, focusedHost()]).toEqual([false, anchorOf(host)]);
  });

  it('should focus the anchor on close() with focus on an action', async () => {
    const { host } = await setUp();
    await tabOnto(host);
    await tab();
    host.close();

    expect([host.open, focusedHost()]).toEqual([false, anchorOf(host)]);
  });

  it('should focus the anchor when a plain tooltip that opens on hover closes it with focus on an action', async () => {
    const { host } = await setUp();
    const plain = await createTooltip(NATIVE_BUTTON, 'Save the file');
    plain.style.marginInlineStart = '300px';
    await tabOnto(host);
    await tab();
    await hover(plain);
    vi.advanceTimersByTime(HOVER_DELAY);

    expect([host.open, plain.open, focusedHost()]).toEqual([
      false,
      true,
      anchorOf(host),
    ]);
  });

  it('should leave focus where the click puts it on a page button that closes a persistent tooltip with focus on an action', async () => {
    const isFocused = await pressFocuses(NATIVE_BUTTON);
    const host = await createRichTooltip({
      persistent: true,
      actions: ['First'],
    });
    const outside = document.createElement('button');
    outside.textContent = 'Outside';
    outside.style.cssText = 'position: fixed; inset-block-end: 0';
    document.body.append(outside);
    await click(anchorOf(host));
    actionsOf(host)[0]!.focus();
    await click(outside);

    expect([host.open, focusedHost()]).toEqual([
      false,
      isFocused ? outside : document.body,
    ]);
  });
});

describe('mx-rich-tooltip focus at the click of an action (#1170)', () => {
  /** An open rich tooltip, its action, and a modal dialog's opener. */
  async function setUp(options?: RichOptions) {
    const host = await createRichTooltip(options);
    const dialog = document.createElement('dialog');
    dialog.innerHTML = '<button>OK</button>';
    document.body.append(dialog);
    host.show();
    // The opening motion moves an action from under the pointer.
    await settleAnimations(popoverOf(host));

    return {
      host,
      dialog,
      action: actionsOf(host)[0]!,
      open: () => dialog.showModal(),
    };
  }

  const byEnter = async (action: HTMLElement) => {
    action.focus();
    await userEvent.keyboard('{Enter}');
  };

  it.each([
    ['Enter', 'the listener', byEnter, (open: () => void) => open()],
    [
      'Enter',
      'a task',
      byEnter,
      (open: () => void) => {
        setTimeout(open);
      },
    ],
    ['a press', 'the listener', click, (open: () => void) => open()],
  ] as const)(
    'should have focus on the anchor once a dialog that %s opened in %s has closed',
    async (_, _when, activate, run) => {
      const { host, dialog, action, open } = await setUp();
      action.addEventListener('click', () => run(open));
      await activate(action);
      await expect.poll(() => dialog.open).toBe(true);
      await frameAndTask();
      await userEvent.keyboard('{Escape}');
      await expect.poll(() => dialog.open).toBe(false);

      expect(focusedHost()).toBe(anchorOf(host));
    },
  );

  it('should have focus on the action again when its click leaves the tooltip open', async () => {
    const { host, action } = await setUp();
    const during: Array<Element | null> = [];
    action.addEventListener('click', () => {
      during.push(focusedHost());
    });
    await byEnter(action);
    await expect.poll(focusedHost).toBe(action);

    expect([host.open, during]).toEqual([true, [anchorOf(host)]]);
  });

  it('should leave focus where a listener of the click puts it', async () => {
    const { host, action } = await setUp();
    const field = document.createElement('input');
    document.body.append(field);
    action.addEventListener('click', () => field.focus());
    await byEnter(action);
    await frameAndTask();
    await frameAndTask();

    expect([host.open, focusedHost()]).toEqual([true, field]);
  });

  it('should move no focus at a click() of the action with focus outside the tooltip', async () => {
    const { action } = await setUp();
    const field = document.createElement('input');
    document.body.append(field);
    field.focus();
    const blur = vi.fn<EventListener>();
    field.addEventListener('blur', blur);
    action.click();
    await frameAndTask();

    expect([focusedHost(), blur.mock.calls.length]).toEqual([field, 0]);
  });

  it('should move no focus at a click() of the action after a press on it that ended outside', async () => {
    const { action } = await setUp();
    const field = document.createElement('input');
    document.body.append(field);
    await commands.pointerPress(...centreOf(action));
    await hoverAway();
    await commands.pointerRelease();
    field.focus();
    const blur = vi.fn<EventListener>();
    field.addEventListener('blur', blur);
    action.click();
    await frameAndTask();

    expect([focusedHost(), blur.mock.calls.length]).toEqual([field, 0]);
  });

  it.each([
    ['a field outside the tooltip', BUTTON],
    [
      'an anchor that is a text field',
      '<mx-text-field><span slot="label">Album</span></mx-text-field>',
    ],
  ] as const)(
    'should leave focus in %s at a press on the action whose mousedown the page cancels',
    async (where, anchor) => {
      const { host, action } = await setUp({ anchor });
      const outside = document.createElement('input');
      document.body.append(outside);
      const field = where.startsWith('an anchor') ? anchorOf(host) : outside;
      field.focus();
      const blur = vi.fn<EventListener>();
      field.addEventListener('blur', blur);
      const clicks = countClicks(action);
      action.addEventListener('mousedown', (event) => event.preventDefault());
      await click(action);
      await frameAndTask();
      await frameAndTask();

      expect([
        host.open,
        clicks.count,
        focusedHost(),
        blur.mock.calls.length,
      ]).toEqual([true, 1, field, 0]);
    },
  );

  it('should leave focus in a field at a press whose pointerdown and mousedown the page cancels, after another press', async () => {
    const { host, action } = await setUp();
    const field = document.createElement('input');
    document.body.append(field);
    await click(action);
    await frameAndTask();
    await frameAndTask();
    field.focus();
    action.addEventListener('pointerdown', (event) => event.preventDefault());
    action.addEventListener('mousedown', (event) => event.preventDefault());
    const clicks = countClicks(action);
    await click(action);
    await frameAndTask();
    await frameAndTask();

    expect([host.open, clicks.count, focusedHost()]).toEqual([true, 1, field]);
  });

  it('should have focus on the anchor once a dialog has closed that a press on an action that takes no focus opened', async () => {
    const { host, dialog, action, open } = await setUp();
    // A press gives it no focus in every engine, as a button's in Safari.
    const label = document.createElement('span');
    label.slot = 'action';
    label.textContent = 'More';
    action.replaceWith(label);
    label.addEventListener('click', open);
    await click(label);
    await expect.poll(() => dialog.open).toBe(true);
    await frameAndTask();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => dialog.open).toBe(false);

    expect(focusedHost()).toBe(anchorOf(host));
  });

  it('should have focus on a button inside an element in the action slot again when its click leaves the tooltip open', async () => {
    const { host, action } = await setUp();
    const wrapper = document.createElement('div');
    wrapper.slot = 'action';
    const button = document.createElement('button');
    button.textContent = 'More';
    wrapper.append(button);
    action.replaceWith(wrapper);
    const during: Array<Element | null> = [];
    button.addEventListener('click', () => {
      during.push(focusedHost());
    });
    await byEnter(button);
    await expect.poll(focusedHost).toBe(button);

    expect([host.open, during]).toEqual([true, [anchorOf(host)]]);
  });

  /** An open rich tooltip in a form, with focus on `action`, its one action. */
  async function setUpInForm(anchor: string, action: HTMLElement) {
    const form = document.createElement('form');
    document.body.append(form);
    const submit = vi.fn<EventListener>((event) => event.preventDefault());
    form.addEventListener('submit', submit);
    const host = await createRichTooltip({ anchor, actions: [] }, form);
    action.slot = 'action';
    action.textContent = 'More';
    host.append(action);
    host.show();
    await settleAnimations(popoverOf(host));
    action.focus();

    return { host, action, submit };
  }

  /**
   * The same with a page's own `<div>` as the action. A `keydown` listener,
   * which `listen` adds, clicks it and doesn't cancel the key.
   */
  async function setUpOwnAction(
    anchor: string,
    listen = (action: HTMLElement) => {
      action.addEventListener('keydown', () => action.click(), { once: true });
    },
  ) {
    const action = document.createElement('div');
    action.role = 'button';
    action.tabIndex = 0;
    listen(action);

    return await setUpInForm(anchor, action);
  }

  /** The same with a `<button>` as the action, and with the timers faked. */
  async function setUpButton(anchor: string) {
    const fixture = await setUpInForm(
      anchor,
      Object.assign(document.createElement('button'), { type: 'button' }),
    );
    // No task that a `click` queues runs, so each key comes before them.
    fakeTimers();

    return fixture;
  }

  const SUBMIT = '<button type="submit">Send</button>';

  it("should neither click a submit button that is the anchor nor send its form at Enter on a page's own action", async () => {
    const { host, action, submit } = await setUpOwnAction(SUBMIT);
    const clicks = [countClicks(action), countClicks(anchorOf(host))];
    await userEvent.keyboard('{Enter}');
    await frameAndTask();
    await frameAndTask();

    expect([
      ...clicks.map(({ count }) => count),
      submit.mock.calls.length,
    ]).toEqual([1, 0, 0]);
  });

  it.each([
    [
      'a capture listener on the document',
      (action: HTMLElement) => {
        document.addEventListener('keydown', () => action.click(), {
          capture: true,
          once: true,
        });
      },
    ],
    [
      'a capture listener on the document that stops the event',
      (action: HTMLElement) => {
        document.addEventListener(
          'keydown',
          (event) => {
            event.stopPropagation();
            action.click();
          },
          { capture: true, once: true },
        );
      },
    ],
    [
      'a passive listener on the action',
      (action: HTMLElement) => {
        action.addEventListener('keydown', () => action.click(), {
          once: true,
          passive: true,
        });
      },
    ],
  ] as const)(
    "should not click a submit button that is the anchor at Enter when %s clicks a page's own action",
    async (_, listen) => {
      const { host, action } = await setUpOwnAction(SUBMIT, listen);
      const clicks = [countClicks(action), countClicks(anchorOf(host))];
      await userEvent.keyboard('{Enter}');
      await frameAndTask();
      await frameAndTask();

      expect(clicks.map(({ count }) => count)).toEqual([1, 0]);
    },
  );

  it("should type nothing into an <input> that is the anchor at Space on a page's own action", async () => {
    const { host, action } = await setUpOwnAction('<input>');
    const clicks = countClicks(action);
    await userEvent.keyboard('[Space]');
    await frameAndTask();
    await frameAndTask();

    expect([clicks.count, host.querySelector('input')!.value]).toEqual([1, '']);
  });

  it("should not click a submit button that is the anchor at Enter on a page's own action whose click closes the tooltip", async () => {
    const { host, action } = await setUpOwnAction(SUBMIT);
    action.addEventListener('click', () => host.close());
    const clicks = countClicks(anchorOf(host));
    await userEvent.keyboard('{Enter}');
    await frameAndTask();
    await frameAndTask();

    expect([host.open, clicks.count]).toEqual([false, 0]);
  });

  it('should type a character into a field in the action slot that the click focuses, right after the Enter that clicked the action', async () => {
    const { host, action } = await setUp();
    const wrapper = document.createElement('div');
    wrapper.slot = 'action';
    const field = document.createElement('input');
    wrapper.append(field);
    host.append(wrapper);
    action.addEventListener('click', () => field.focus());
    // The character comes before the tasks that the `click` queues have run.
    fakeTimers();
    await byEnter(action);
    await userEvent.keyboard('x');

    expect(field.value).toBe('x');
  });

  it.each([
    ['a repeat of the Enter', ['{Enter>}', '{Enter>}', '{/Enter}']],
    ['a second Enter right after the first', ['{Enter}', '{Enter}']],
  ] as const)(
    'should not click a submit button that is the anchor at %s on the action',
    async (_, keys) => {
      const { host, action } = await setUpButton(SUBMIT);
      const clicks = [countClicks(action), countClicks(anchorOf(host))];

      for (const key of keys) {
        // oxlint-disable-next-line no-await-in-loop -- the keys come one after another
        await userEvent.keyboard(key);
      }

      expect(clicks.map(({ count }) => count)).toEqual([1, 0]);
    },
  );

  it("should not run the keydown listener of a page's own anchor at a repeat of the Enter that clicked the action", async () => {
    const { host, action } = await setUpButton(
      '<div role="button" tabindex="0">Share</div>',
    );
    const keydown = vi.fn<EventListener>(() => anchorOf(host).click());
    anchorOf(host).addEventListener('keydown', keydown);
    const clicks = countClicks(action);
    await userEvent.keyboard('{Enter>}');
    await userEvent.keyboard('{Enter>}');
    await userEvent.keyboard('{/Enter}');

    expect([clicks.count, keydown.mock.calls.length]).toEqual([1, 0]);
  });

  it('should click the anchor at Enter on it after the action has its focus again', async () => {
    const { host, action } = await setUpInForm(
      SUBMIT,
      Object.assign(document.createElement('button'), { type: 'button' }),
    );
    const clicks = countClicks(anchorOf(host));
    await userEvent.keyboard('{Enter}');
    await frameAndTask();
    await expect.poll(focusedHost).toBe(action);
    anchorOf(host).focus();
    await userEvent.keyboard('{Enter}');

    expect(clicks.count).toBe(1);
  });

  it('should close on Escape right after the Enter that clicked the action', async () => {
    const { host } = await setUpButton(SUBMIT);
    await userEvent.keyboard('{Enter}');
    const states = [host.open];
    await userEvent.keyboard('{Escape}');
    states.push(host.open);

    expect(states).toEqual([true, false]);
  });

  it('should type a character into an <input> that is the anchor right after the Enter whose click closed the tooltip', async () => {
    const { host, action } = await setUpButton('<input>');
    action.addEventListener('click', () => host.close());
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('x');

    expect(host.querySelector('input')!.value).toBe('x');
  });

  it("should close once on Escape and focus the anchor when a listener clicks a page's own action at that key", async () => {
    const { host, action } = await setUpOwnAction(SUBMIT);
    const clicks = countClicks(action);
    const closes = countCloses(host);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => closes.count).toBe(1);
    await frameAndTask();
    await frameAndTask();

    expect([clicks.count, host.open, closes.count, focusedHost()]).toEqual([
      1,
      false,
      1,
      anchorOf(host),
    ]);
  });
});

describe('mx-rich-tooltip role (T15)', () => {
  it.each([
    ['mx-tooltip', () => createTooltip()],
    ['mx-rich-tooltip', () => createRichTooltip()],
  ])('should give the popover of %s the role tooltip', async (_, create) => {
    const host = await create();

    expect(popoverOf(host).role).toBe('tooltip');
  });

  // The tree is read through CDP, which Playwright opens only in Chromium.
  describe.runIf(server.browser === 'chromium')(
    "Chromium's accessibility tree",
    () => {
      it('should expose an open plain tooltip as a tooltip node with its text', async () => {
        const host = await createTooltip(ICON_BUTTON, 'Settings');
        host.id = 'fixture';
        host.show();
        await nextFrame();
        const tooltip = findRole(
          await commands.readAccessibilityTree('#fixture', true),
          'tooltip',
        );

        expect(tooltip?.name).toBe('Settings');
      });

      it("should expose an open rich tooltip's actions as button nodes below its tooltip node", async () => {
        const host = await createRichTooltip({ actions: ['First', 'Second'] });
        host.id = 'fixture';
        host.show();
        await nextFrame();
        const tooltip = findRole(
          await commands.readAccessibilityTree('#fixture'),
          'tooltip',
        )!;

        const names = (node: AccessibilityNode): string[] =>
          node.children.flatMap((child) =>
            child.role === 'button' ? [child.name] : names(child),
          );

        expect(names(tooltip)).toEqual(['First', 'Second']);
      });
    },
  );
});

describe('mx-tooltip describes its anchor (T19)', () => {
  it("should set a plain tooltip's anchor's ariaDescribedByElements to its text elements, while closed", async () => {
    const host = await createTooltip(NATIVE_BUTTON);

    expect([host.open, anchorOf(host).ariaDescribedByElements]).toEqual([
      false,
      [...host.querySelectorAll('[slot="supporting-text"]')],
    ]);
  });

  it("should set a rich tooltip's anchor's list to its subhead, then its text, with no action", async () => {
    const host = await createRichTooltip({ anchor: NATIVE_BUTTON });

    expect(anchorOf(host).ariaDescribedByElements).toEqual([
      host.querySelector('[slot="subhead"]'),
      host.querySelector('[slot="supporting-text"]'),
    ]);
  });

  it('should change the list when the slotted text changes', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const second = document.createElement('span');
    second.slot = 'supporting-text';
    host.append(second);
    await slotChanged();

    expect(anchorOf(host).ariaDescribedByElements).toEqual([
      ...host.querySelectorAll('[slot="supporting-text"]'),
    ]);
  });

  it("should keep the page's aria-describedby set before the tooltip connects", async () => {
    const host = await createTooltip(
      '<button aria-describedby="own">Save</button><span id="own">Own</span>',
    );

    expect(anchorOf(host).getAttribute('aria-describedby')).toBe('own');
  });

  it("should keep the page's ariaDescribedByElements set before the tooltip connects", async () => {
    const own = document.createElement('span');
    document.body.append(own);
    const host = document.createElement('mx-tooltip');
    host.innerHTML = `${NATIVE_BUTTON}<span slot="supporting-text">Text</span>`;
    anchorOf(host).ariaDescribedByElements = [own];
    document.body.append(host);
    await nextFrame();

    expect(anchorOf(host).ariaDescribedByElements).toEqual([own]);
  });

  it("should keep the page's ariaDescribedByElements set after, when the text changes", async () => {
    const own = document.createElement('span');
    document.body.append(own);
    const host = await createTooltip(NATIVE_BUTTON);
    anchorOf(host).ariaDescribedByElements = [own];
    const second = document.createElement('span');
    second.slot = 'supporting-text';
    host.append(second);
    await slotChanged();

    expect(anchorOf(host).ariaDescribedByElements).toEqual([own]);
  });

  it("should keep the page's aria-describedby set after, when the text changes", async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    anchorOf(host).setAttribute('aria-describedby', 'own');
    const second = document.createElement('span');
    second.slot = 'supporting-text';
    host.append(second);
    await slotChanged();

    expect(anchorOf(host).getAttribute('aria-describedby')).toBe('own');
  });

  it('should clear the list from an anchor moved out of the default slot', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    document.body.append(anchor);
    await slotChanged();

    expect(anchor.ariaDescribedByElements).toBeNull();
  });

  it('should set the list on an anchor moved into the default slot', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    anchorOf(host).remove();
    const anchor = document.createElement('button');
    host.prepend(anchor);
    await slotChanged();

    expect(anchor.ariaDescribedByElements).toEqual([
      host.querySelector('[slot="supporting-text"]'),
    ]);
  });

  it('should set the list again when the page removes its own aria-describedby', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    anchor.setAttribute('aria-describedby', 'own');
    await slotChanged();
    anchor.removeAttribute('aria-describedby');
    await slotChanged();

    expect(anchor.ariaDescribedByElements).toEqual([
      host.querySelector('[slot="supporting-text"]'),
    ]);
  });

  it('should set the list again when the page sets its own ariaDescribedByElements to null', async () => {
    const own = document.createElement('span');
    document.body.append(own);
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    anchor.ariaDescribedByElements = [own];
    await slotChanged();
    anchor.ariaDescribedByElements = null;
    await slotChanged();

    expect(anchor.ariaDescribedByElements).toEqual([
      host.querySelector('[slot="supporting-text"]'),
    ]);
  });

  it("should set the list again when the page removes the attribute of the tooltip's own list", async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    anchor.removeAttribute('aria-describedby');
    await slotChanged();

    expect(anchor.ariaDescribedByElements).toEqual([
      host.querySelector('[slot="supporting-text"]'),
    ]);
  });

  it("should describe an mx-split-button's leading native button again when the page sets the host's list to null", async () => {
    const own = document.createElement('span');
    document.body.append(own);
    const host = await createTooltip(
      '<mx-split-button secondarylabel="More">Save</mx-split-button>',
    );
    const anchor = anchorOf(host);
    anchor.ariaDescribedByElements = [own];
    await nextFrame();
    anchor.ariaDescribedByElements = null;
    await nextFrame();

    expect(
      anchor
        .shadowRoot!.querySelector('mx-button')!
        .shadowRoot!.querySelector('.host')!.ariaDescribedByElements,
    ).toEqual([host.querySelector('[slot="supporting-text"]')]);
  });

  it('should add nothing to an anchor with an empty aria-describedby in its markup', async () => {
    const host = await createTooltip(
      '<button aria-describedby="">Save</button>',
    );

    // For an empty attribute, Firefox gives null and the others an empty list.
    expect(anchorOf(host).ariaDescribedByElements ?? []).toEqual([]);
  });

  it('should set the list to the new element when the page replaces the text', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const text = createText();
    host.querySelector('[slot="supporting-text"]')!.replaceWith(text);
    await slotChanged();

    expect(anchorOf(host).ariaDescribedByElements).toEqual([text]);
  });

  it('should set the list to a text that the page adds after it removed the first', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    host.querySelector('[slot="supporting-text"]')!.remove();
    await slotChanged();
    const text = createText();
    host.append(text);
    await slotChanged();

    expect(anchorOf(host).ariaDescribedByElements).toEqual([text]);
  });

  it('should clear the list from an anchor that leaves the document and returns outside the tooltip', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    anchor.remove();
    await nextFrame();
    document.body.append(anchor);
    await slotChanged();

    expect(anchor.hasAttribute('aria-describedby')).toBe(false);
  });

  it("should set a second tooltip's list on an anchor that leaves the document and enters it", async () => {
    const first = await createTooltip(NATIVE_BUTTON);
    const second = await createTooltip('', 'Delete');
    const anchor = anchorOf(first);
    anchor.remove();
    await nextFrame();
    second.prepend(anchor);
    await slotChanged();

    expect(anchor.ariaDescribedByElements).toEqual([
      second.querySelector('[slot="supporting-text"]'),
    ]);
  });

  it('should clear the list from an anchor that leaves in one task with the text', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    host.querySelector('[slot="supporting-text"]')!.remove();
    document.body.append(anchor);
    await slotChanged();

    expect(anchor.hasAttribute('aria-describedby')).toBe(false);
  });

  it("should keep the page's empty ariaDescribedByElements when the page replaces the text", async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    anchor.ariaDescribedByElements = [];
    await slotChanged();
    host.querySelector('[slot="supporting-text"]')!.replaceWith(createText());
    await slotChanged();

    expect(anchor.ariaDescribedByElements).toEqual([]);
  });

  it('should clear the list from an anchor that leaves the tooltip after the page set the same elements', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    anchor.ariaDescribedByElements = [
      host.querySelector('[slot="supporting-text"]')!,
    ];
    await nextFrame();
    document.body.append(anchor);
    await slotChanged();

    expect(anchor.hasAttribute('aria-describedby')).toBe(false);
  });

  it('should set the list to the new element when the page replaces the text after it set the same elements', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    const former = host.querySelector('[slot="supporting-text"]')!;
    anchor.ariaDescribedByElements = [former];
    await nextFrame();
    const text = createText();
    former.replaceWith(text);
    await slotChanged();

    expect(anchor.ariaDescribedByElements).toEqual([text]);
  });

  // In WebKit, the empty attribute leaves the tooltip's list as it was.
  it("should not leave the first tooltip's text on an anchor that enters a second tooltip after the page wrote an empty aria-describedby", async () => {
    const first = await createTooltip(NATIVE_BUTTON);
    const second = await createTooltip('', 'Delete');
    const anchor = anchorOf(first);
    anchor.setAttribute('aria-describedby', '');
    await nextFrame();
    second.prepend(anchor);
    await slotChanged();

    // For an empty attribute, Firefox gives null and the others an empty list.
    expect(anchor.ariaDescribedByElements ?? []).not.toContain(
      first.querySelector('[slot="supporting-text"]'),
    );
  });

  it('should set the list to the new element when the page writes on a former anchor and replaces the text in one task', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const former = anchorOf(host);
    const anchor = document.createElement('button');
    former.replaceWith(anchor);
    await nextFrame();
    const text = createText();
    former.setAttribute('aria-describedby', 'own');
    host.querySelector('[slot="supporting-text"]')!.replaceWith(text);
    await slotChanged();

    expect(anchor.ariaDescribedByElements).toEqual([text]);
  });

  it('should set the list to the new element after the page set the same elements in one task with a move of the tooltip', async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    const former = host.querySelector('[slot="supporting-text"]')!;
    anchor.ariaDescribedByElements = [former];
    document.body.append(host);
    await nextFrame();
    const text = createText();
    former.replaceWith(text);
    await slotChanged();

    expect(anchor.ariaDescribedByElements).toEqual([text]);
  });

  it("should keep the page's aria-describedby that names the text and an element that comes into the document later", async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    const text = host.querySelector('[slot="supporting-text"]')!;
    text.id = 'help';
    anchor.setAttribute('aria-describedby', 'help note');
    await nextFrame();
    const note = document.createElement('p');
    note.id = 'note';
    document.body.append(note);
    await slotChanged();

    expect(anchor.ariaDescribedByElements).toEqual([text, note]);
  });

  it("should keep the page's aria-describedby that names the text alone on an anchor that leaves the tooltip", async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    host.querySelector('[slot="supporting-text"]')!.id = 'help';
    anchor.setAttribute('aria-describedby', 'help');
    await nextFrame();
    document.body.append(anchor);
    await slotChanged();

    expect(anchor.getAttribute('aria-describedby')).toBe('help');
  });

  it("should keep the page's order of the elements on an anchor that leaves the tooltip", async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    const first = host.querySelector('[slot="supporting-text"]')!;
    const second = createText();
    host.append(second);
    await slotChanged();
    anchor.ariaDescribedByElements = [second, first];
    await nextFrame();
    document.body.append(anchor);
    await slotChanged();

    expect(anchor.ariaDescribedByElements).toEqual([second, first]);
  });

  it("should set the list again on an anchor that replaced the first when it loses the page's description", async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = document.createElement('button');
    anchorOf(host).replaceWith(anchor);
    await slotChanged();
    anchor.setAttribute('aria-describedby', 'own');
    await slotChanged();
    anchor.removeAttribute('aria-describedby');
    await slotChanged();

    expect(anchor.ariaDescribedByElements).toEqual([
      host.querySelector('[slot="supporting-text"]'),
    ]);
  });

  it("should keep the page's aria-describedby that it sets in one task with a move of the tooltip", async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    anchor.setAttribute('aria-describedby', 'own');
    document.body.append(host);
    await slotChanged();

    expect(anchor.getAttribute('aria-describedby')).toBe('own');
  });

  it("should keep the page's aria-describedby on an anchor that replaces the first", async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = document.createElement('button');
    anchor.setAttribute('aria-describedby', 'own');
    anchorOf(host).replaceWith(anchor);
    await slotChanged();

    expect(anchor.getAttribute('aria-describedby')).toBe('own');
  });

  it("should keep an empty ariaDescribedByElements that the page sets in place of the tooltip's list", async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    anchor.ariaDescribedByElements = [];
    await slotChanged();

    expect(anchor.ariaDescribedByElements).toEqual([]);
  });

  it("should add nothing to a button moved out of the tooltip when it loses the page's description", async () => {
    const host = await createTooltip(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    document.body.append(anchor);
    await slotChanged();
    anchor.setAttribute('aria-describedby', 'own');
    await slotChanged();
    anchor.removeAttribute('aria-describedby');
    await slotChanged();

    expect(anchor.hasAttribute('aria-describedby')).toBe(false);
  });

  // The tree is read through CDP, which Playwright opens only in Chromium.
  describe.runIf(server.browser === 'chromium')(
    "Chromium's accessibility tree",
    () => {
      /** The description of the `button` node below `#fixture`. */
      async function buttonDescription(): Promise<string | undefined> {
        const tree: AccessibilityNode =
          await commands.readAccessibilityTree('#fixture');

        return findRole(tree, 'button')?.description;
      }

      it.each([
        ['a native <button>', NATIVE_BUTTON],
        ['an mx-icon-button', ICON_BUTTON],
        ['an mx-button', BUTTON],
      ])(
        'should give the button node of %s the text as its description, while closed and while open',
        async (_, anchor) => {
          const host = await createTooltip(anchor, 'Opens the settings');
          host.id = 'fixture';
          await nextFrame();
          const closed = await buttonDescription();
          host.show();
          await nextFrame();

          expect([closed, await buttonDescription()]).toEqual([
            'Opens the settings',
            'Opens the settings',
          ]);
        },
      );
    },
  );
});

/** Records the errors that listeners report while `run` runs. */
function recordErrors(run: () => void): unknown[] {
  const errors: unknown[] = [];
  const onError = (event: ErrorEvent) => {
    errors.push(event.error);
  };

  window.addEventListener('error', onError);
  try {
    run();
  } finally {
    window.removeEventListener('error', onError);
  }

  return errors;
}

describe('a persistent rich tooltip out of the document', () => {
  it('should report no error at a click() of its anchor', async () => {
    const host = await createRichTooltip({ persistent: true });
    host.remove();
    const anchor = anchorOf(host);

    expect(
      recordErrors(() => {
        anchor.click();
      }),
    ).toStrictEqual([]);
  });
});

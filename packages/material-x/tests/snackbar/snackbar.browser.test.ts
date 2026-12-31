/**
 * `repo:RD-152`: `mx-snackbar`'s behaviour, rows S8 to S14, S17's change of
 * `layout`, and S18 to S20 of `.plan/snackbar-1/snackbar-plan.md`.
 */
import { internals } from '@ydinjs/core/element.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import { SHIFT_TAB, TAB } from '../focus-indicator.ts';
import { findRole } from '../search/search.a11y.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';
import {
  countCloses,
  createSnackbar,
  focusedHost,
  open,
  openSettled,
  part,
  type Snackbar,
} from './snackbar.fixtures.ts';

afterEach(async () => {
  vi.useRealTimers();
  await commands.pointerRelease().catch(() => {});
});

/** A real click at the centre of `element`'s box. */
async function clickOn(element: Element): Promise<void> {
  const box = (
    element.shadowRoot?.querySelector('.host') ?? element
  ).getBoundingClientRect();
  await commands.pointerPress(
    box.left + box.width / 2,
    box.top + box.height / 2,
  );
  await commands.pointerRelease();
  await nextFrame();
}

/** Whether `snackbar`'s container is the element drawn at its centre. */
function drawnAtCentre({ host, container }: Snackbar): boolean {
  const box = container.getBoundingClientRect();
  const element = document.elementFromPoint(
    box.left + box.width / 2,
    box.top + box.height / 2,
  );

  return element !== null && (element === host || host.contains(element));
}

describe('mx-snackbar host (S8)', () => {
  it('should have a box of no size', async () => {
    const { host } = await createSnackbar();
    const box = host.getBoundingClientRect();

    expect([box.width, box.height]).toEqual([0, 0]);
  });

  it('should add no gap in a flex container', async () => {
    const row = document.createElement('div');
    row.style.cssText = 'display: flex; gap: 10px;';
    const [before, after] = [0, 1].map(() => {
      const block = document.createElement('div');
      block.style.cssText = 'inline-size: 10px; block-size: 10px;';
      return block;
    });
    const { host } = await createSnackbar();
    row.append(before!, host, after!);
    document.body.append(row);
    await nextFrame();

    expect(after!.getBoundingClientRect().left).toBe(
      before!.getBoundingClientRect().right + 10,
    );
  });
});

describe('mx-snackbar opening (S9)', () => {
  it('should open as a popover on show()', async () => {
    const snackbar = await createSnackbar();
    await open(snackbar);

    expect([
      snackbar.host.open,
      snackbar.container.matches(':popover-open'),
    ]).toEqual([true, true]);
  });

  it('should be drawn in front of a page element with a large z-index', async () => {
    const cover = document.createElement('div');
    cover.style.cssText =
      'position: fixed; inset: 0; z-index: 2147483647; background: white;';
    document.body.append(cover);
    const snackbar = await createSnackbar();
    await open(snackbar);

    expect(drawnAtCentre(snackbar)).toBe(true);
  });

  it('should keep focus on the page element that had it', async () => {
    const snackbar = await createSnackbar();
    await open(snackbar);

    expect(document.activeElement).toBe(snackbar.opener);
  });

  it('should let a real click reach a page button, and stay open', async () => {
    const snackbar = await createSnackbar();
    let clicks = 0;
    snackbar.after.addEventListener('click', () => {
      clicks += 1;
    });
    await open(snackbar);
    await clickOn(snackbar.after);

    expect([clicks, snackbar.host.open]).toEqual([1, true]);
  });

  it('should read open as false before show()', async () => {
    const { host } = await createSnackbar();

    expect(host.open).toBe(false);
  });
});

describe('mx-snackbar closing (S10)', () => {
  it('should close on close(), and fire close once', async () => {
    const snackbar = await createSnackbar();
    const closes = countCloses(snackbar);
    await open(snackbar);
    snackbar.host.close();
    await nextFrame();

    expect([snackbar.host.open, closes.count]).toEqual([false, 1]);
  });

  it('should fire nothing on close() of a closed snackbar', async () => {
    const snackbar = await createSnackbar();
    const closes = countCloses(snackbar);
    snackbar.host.close();
    await open(snackbar);
    snackbar.host.close();
    snackbar.host.close();
    await nextFrame();

    expect(closes.count).toBe(1);
  });

  it('should stay open, and fire nothing, on show() of an open snackbar', async () => {
    const snackbar = await createSnackbar();
    const closes = countCloses(snackbar);
    await open(snackbar);
    snackbar.host.show();
    await nextFrame();

    expect([snackbar.host.open, closes.count]).toEqual([true, 0]);
  });

  it('should close on Escape with focus on its action, fire close once, and prevent the key', async () => {
    const snackbar = await createSnackbar();
    const closes = countCloses(snackbar);
    let prevented: boolean | undefined;
    const listener = (event: KeyboardEvent): void => {
      prevented = event.defaultPrevented;
    };
    window.addEventListener('keydown', listener);
    await open(snackbar);
    snackbar.action!.focus();
    await userEvent.keyboard('{Escape}');
    window.removeEventListener('keydown', listener);
    await nextFrame();

    expect([snackbar.host.open, closes.count, prevented]).toEqual([
      false,
      1,
      true,
    ]);
  });

  it.each([
    ['on its action', ({ action }: Snackbar) => action!, false],
    ['on it in the capture phase', ({ host }: Snackbar) => host, true],
  ] as const)(
    'should stay open, fire no close and keep focus on an Escape that a listener %s cancels (#1312)',
    async (_, targetOf, capture) => {
      const snackbar = await createSnackbar();
      const closes = countCloses(snackbar);
      targetOf(snackbar).addEventListener(
        'keydown',
        (event) => event.preventDefault(),
        { capture },
      );
      await open(snackbar);
      snackbar.action!.focus();
      await userEvent.keyboard('{Escape}');
      await nextFrame();

      expect([snackbar.host.open, closes.count, focusedHost()]).toEqual([
        true,
        0,
        snackbar.action,
      ]);
    },
  );

  it('should stay open on Escape with focus on a page element', async () => {
    const snackbar = await createSnackbar();
    await open(snackbar);
    await userEvent.keyboard('{Escape}');

    expect(snackbar.host.open).toBe(true);
  });

  it('should close on Escape on its action inside an open modal dialog, and leave the dialog open', async () => {
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    const snackbar = await createSnackbar();
    dialog.append(snackbar.host);
    dialog.showModal();
    await open(snackbar);
    snackbar.action!.focus();
    await userEvent.keyboard('{Escape}');
    await nextFrame();

    expect([snackbar.host.open, dialog.open]).toEqual([false, true]);
  });

  it('should close, and fire no close, when removed from the document', async () => {
    const snackbar = await createSnackbar();
    const closes = countCloses(snackbar);
    await open(snackbar);
    snackbar.host.remove();
    await nextFrame();

    expect([snackbar.host.open, closes.count]).toEqual([false, 0]);
  });

  it('should throw on show() outside the document, as showPopover() does', () => {
    const host = document.createElement('mx-snackbar');

    expect(() => host.show()).toThrow(DOMException);
  });
});

describe('mx-snackbar status region (S11)', () => {
  it('should give the host the role status through its internals', async () => {
    const { host } = await createSnackbar();

    expect(internals(host).role).toBe('status');
  });

  it('should give the container no role and no live region of its own', async () => {
    const { container } = await createSnackbar();

    expect([
      container.getAttribute('role'),
      container.getAttribute('aria-live'),
    ]).toEqual([null, null]);
  });
});

/** The roles and the text below `node`, in tree order. */
function below(node: AccessibilityNode): string[] {
  return node.children.flatMap((child) => [
    child.role === 'StaticText' ? JSON.stringify(child.name) : child.role,
    ...(child.role === 'StaticText' ? [] : below(child)),
  ]);
}

async function readStatus(): Promise<AccessibilityNode | undefined> {
  return findRole(await commands.readAccessibilityTree('body', true), 'status');
}

/*
 * The rows read Chromium's tree, the only one a row can read. The feature
 * proof reads Firefox's and WebKit's with a probe.
 */
describe.runIf(server.browser === 'chromium')(
  'mx-snackbar accessibility tree (S11)',
  () => {
    it('should expose the host as a polite status node with nothing below it while closed', async () => {
      await createSnackbar();
      const status = await readStatus();

      expect([status?.properties['live'], below(status!)]).toEqual([
        'polite',
        [],
      ]);
    });

    it('should expose the text and the action’s button below the status node while open', async () => {
      const snackbar = await createSnackbar();
      await open(snackbar);
      const status = await readStatus();

      expect(below(status!)).toEqual(
        expect.arrayContaining(['"Photo archived"', 'button']),
      );
    });

    it('should expose the new text after the page changes the text of an open snackbar', async () => {
      const snackbar = await createSnackbar();
      await open(snackbar);
      snackbar.host.firstChild!.textContent = 'Photo deleted';
      await nextFrame();
      const status = await readStatus();

      expect([snackbar.host.open, below(status!)]).toEqual([
        true,
        expect.arrayContaining(['"Photo deleted"']),
      ]);
    });
  },
);

describe('mx-snackbar focus order (S12)', () => {
  it('should move Tab from the page’s button through the action and the close button to the next page button', async () => {
    const snackbar = await createSnackbar({ close: true });
    await open(snackbar);
    const order = [focusedHost()];

    for (let step = 0; step < 3; step += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one key press at a time
      await userEvent.keyboard(TAB);
      order.push(focusedHost());
    }

    expect(order).toEqual([
      snackbar.opener,
      snackbar.action,
      snackbar.close,
      snackbar.after,
    ]);
  });

  it('should move Shift+Tab back the same way', async () => {
    const snackbar = await createSnackbar({ close: true });
    await open(snackbar);
    snackbar.after.focus();
    const order = [focusedHost()];

    for (let step = 0; step < 3; step += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one key press at a time
      await userEvent.keyboard(SHIFT_TAB);
      order.push(focusedHost());
    }

    expect(order).toEqual([
      snackbar.after,
      snackbar.close,
      snackbar.action,
      snackbar.opener,
    ]);
  });
});

describe('mx-snackbar the page acts (S13)', () => {
  it.each(['action', 'close'] as const)(
    'should stay open after a real click on its %s button',
    async (button) => {
      const snackbar = await createSnackbar({ close: true });
      await openSettled(snackbar);
      await clickOn(snackbar[button]!);

      expect(snackbar.host.open).toBe(true);
    },
  );
});

describe('mx-snackbar hidden (S14)', () => {
  it('should stay open and not be drawn while hidden, and show again without it', async () => {
    const snackbar = await createSnackbar();
    await open(snackbar);
    snackbar.host.hidden = true;
    await nextFrame();
    const hidden = [snackbar.host.open, snackbar.container.checkVisibility()];
    snackbar.host.hidden = false;
    await nextFrame();

    expect([...hidden, snackbar.container.checkVisibility()]).toEqual([
      true,
      false,
      true,
    ]);
  });

  it.runIf(server.browser === 'chromium')(
    'should have no status node in Chromium’s tree while hidden',
    async () => {
      const snackbar = await createSnackbar();
      await open(snackbar);
      snackbar.host.hidden = true;
      await nextFrame();

      expect(await readStatus()).toBeUndefined();
    },
  );
});

describe('mx-snackbar layout (S17)', () => {
  it('should draw the other layout when layout changes on an open snackbar, and stay open', async () => {
    const snackbar = await createSnackbar();
    await open(snackbar);
    const before = snackbar.container.getBoundingClientRect().width;
    snackbar.host.setAttribute('layout', 'stretch');
    await nextFrame();

    expect([
      snackbar.host.open,
      before,
      snackbar.container.getBoundingClientRect().width,
    ]).toEqual([true, expect.any(Number), innerWidth - 32]);
    expect(before).toBeLessThan(innerWidth - 48);
  });
});

describe('mx-snackbar timeout (S18)', () => {
  function fakeTimers(): void {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  }

  it('should be open at 3999 ms and closed at 4000 ms, with one close', async () => {
    const snackbar = await createSnackbar({ timeout: 4000 });
    const closes = countCloses(snackbar);
    fakeTimers();
    snackbar.host.show();
    vi.advanceTimersByTime(3999);
    const before = snackbar.host.open;
    vi.advanceTimersByTime(1);

    expect([before, snackbar.host.open, closes.count]).toEqual([
      true,
      false,
      1,
    ]);
  });

  it('should start the timer again on show() of an open snackbar', async () => {
    const snackbar = await createSnackbar({ timeout: 4000 });
    fakeTimers();
    snackbar.host.show();
    vi.advanceTimersByTime(3000);
    snackbar.host.show();
    vi.advanceTimersByTime(3999);
    const before = snackbar.host.open;
    vi.advanceTimersByTime(1);

    expect([before, snackbar.host.open]).toEqual([true, false]);
  });

  it('should start the timer again, and throw nothing, on show() of an open snackbar while another popover opens (#845)', async () => {
    const snackbar = await createSnackbar({ timeout: 4000 });
    const closes = countCloses(snackbar);
    const other = document.createElement('div');
    other.popover = 'manual';
    document.body.append(other);
    let error: unknown;
    other.addEventListener('beforetoggle', () => {
      try {
        snackbar.host.show();
      } catch (thrown) {
        error = thrown;
      }
    });
    fakeTimers();
    snackbar.host.show();
    vi.advanceTimersByTime(3000);
    other.showPopover();
    vi.advanceTimersByTime(3999);
    const before = snackbar.host.open;
    vi.advanceTimersByTime(1);

    expect([error, before, snackbar.host.open, closes.count]).toEqual([
      undefined,
      true,
      false,
      1,
    ]);
  });

  it('should fire one close on close() at 1000 ms, and none at 4000 ms', async () => {
    const snackbar = await createSnackbar({ timeout: 4000 });
    const closes = countCloses(snackbar);
    fakeTimers();
    snackbar.host.show();
    vi.advanceTimersByTime(1000);
    snackbar.host.close();
    vi.advanceTimersByTime(3000);

    expect(closes.count).toBe(1);
  });

  it('should time a show() after close() from that call: open at 5999 ms, closed at 6000 ms', async () => {
    const snackbar = await createSnackbar({ timeout: 4000 });
    fakeTimers();
    snackbar.host.show();
    vi.advanceTimersByTime(1000);
    snackbar.host.close();
    vi.advanceTimersByTime(1000);
    const closes = countCloses(snackbar);
    snackbar.host.show();
    vi.advanceTimersByTime(3999);
    const before = snackbar.host.open;
    vi.advanceTimersByTime(1);

    expect([before, snackbar.host.open, closes.count]).toEqual([
      true,
      false,
      1,
    ]);
  });

  it('should return focus when the timer ends with focus on its action', async () => {
    const snackbar = await createSnackbar({ timeout: 4000 });
    fakeTimers();
    snackbar.host.show();
    snackbar.action!.focus();
    vi.advanceTimersByTime(4000);

    expect(document.activeElement).toBe(snackbar.opener);
  });

  it('should take a change of timeout on an open snackbar at the next show()', async () => {
    const snackbar = await createSnackbar({ timeout: 4000 });
    fakeTimers();
    snackbar.host.show();
    snackbar.host.timeout = 8000;
    vi.advanceTimersByTime(4000);
    const first = snackbar.host.open;
    snackbar.host.show();
    vi.advanceTimersByTime(7999);
    const second = snackbar.host.open;
    vi.advanceTimersByTime(1);

    expect([first, second, snackbar.host.open]).toEqual([false, true, false]);
  });

  it('should stay open after 60 s without timeout', async () => {
    const snackbar = await createSnackbar();
    fakeTimers();
    snackbar.host.show();
    vi.advanceTimersByTime(60_000);

    expect(snackbar.host.open).toBe(true);
  });
});

describe('mx-snackbar return of focus (S19)', () => {
  it('should focus the page’s button on close() after the page focused its action', async () => {
    const snackbar = await createSnackbar();
    await open(snackbar);
    snackbar.action!.focus();
    snackbar.host.close();

    expect(document.activeElement).toBe(snackbar.opener);
  });

  it('should focus the page’s button on close() after a real Tab to its action', async () => {
    const snackbar = await createSnackbar();
    await open(snackbar);
    await userEvent.keyboard(TAB);
    const reached = focusedHost();
    snackbar.host.close();

    expect([reached, document.activeElement]).toEqual([
      snackbar.action,
      snackbar.opener,
    ]);
  });

  it('should focus the page’s button after a real Escape on its action', async () => {
    const snackbar = await createSnackbar();
    await open(snackbar);
    snackbar.action!.focus();
    await userEvent.keyboard('{Escape}');

    expect(document.activeElement).toBe(snackbar.opener);
  });

  it('should focus the page’s button after focus moved from the action to the close button', async () => {
    const snackbar = await createSnackbar({ close: true });
    await open(snackbar);
    snackbar.action!.focus();
    snackbar.close!.focus();
    snackbar.host.close();

    expect(document.activeElement).toBe(snackbar.opener);
  });

  it('should focus the page’s button after the window lost focus and got it back', async () => {
    const snackbar = await createSnackbar();
    await open(snackbar);
    snackbar.action!.focus();

    // The events of the window, which the action keeps focus through.
    for (const type of ['focusout', 'focusin']) {
      snackbar.action!.dispatchEvent(
        new FocusEvent(type, { bubbles: true, composed: true }),
      );
    }

    snackbar.host.close();

    expect(document.activeElement).toBe(snackbar.opener);
  });

  it('should focus the page’s button after the action lost focus to no element and got it back', async () => {
    const snackbar = await createSnackbar();
    await open(snackbar);
    snackbar.action!.focus();
    snackbar.action!.blur();
    const between = focusedHost();
    snackbar.action!.focus();
    snackbar.host.close();

    expect([between, document.activeElement]).toEqual([
      document.body,
      snackbar.opener,
    ]);
  });

  it('should not focus the page’s button after focus came from no element to the close button', async () => {
    const snackbar = await createSnackbar({ close: true });
    await open(snackbar);
    snackbar.action!.focus();
    snackbar.action!.blur();
    snackbar.close!.focus();
    const entered = focusedHost();
    snackbar.host.close();
    await nextFrame();

    expect([entered, document.activeElement]).toEqual([
      snackbar.close,
      document.body,
    ]);
  });

  it('should leave focus where the platform puts it when the page’s button was removed', async () => {
    const snackbar = await createSnackbar();
    await open(snackbar);
    snackbar.action!.focus();
    snackbar.opener.remove();
    snackbar.host.close();
    await nextFrame();
    await nextFrame();

    expect(document.activeElement).toBe(document.body);
  });

  it('should leave focus on a page element that has it at close()', async () => {
    const snackbar = await createSnackbar();
    await open(snackbar);
    snackbar.action!.focus();
    snackbar.after.focus();
    snackbar.host.close();

    expect(document.activeElement).toBe(snackbar.after);
  });
});

describe('mx-snackbar one at a time is the page’s (S20)', () => {
  it('should keep two snackbars shown one after the other open, with no close', async () => {
    const first = await createSnackbar();
    const second = await createSnackbar({ text: 'Photo deleted' });
    const closes = [countCloses(first), countCloses(second)];
    await open(first);
    await open(second);

    expect([
      first.host.open,
      second.host.open,
      closes.map(({ count }) => count),
    ]).toEqual([true, true, [0, 0]]);
  });

  it('should stay open when the page changes its text', async () => {
    const snackbar = await createSnackbar();
    await open(snackbar);
    snackbar.host.firstChild!.textContent = 'Photo deleted';
    await nextFrame();

    expect([
      snackbar.host.open,
      (part(snackbar.host, '.text') as HTMLSlotElement)
        .assignedNodes()
        .map((node) => node.textContent),
    ]).toEqual([true, ['Photo deleted']]);
  });
});

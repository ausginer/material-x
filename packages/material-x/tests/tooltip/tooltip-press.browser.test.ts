/**
 * `repo:RD-155` property 4: a press on the anchor ends the hover, so a tooltip
 * doesn't show over what the press has opened (#1021).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/menu/menu.ts';
import '../../src/menu/menu-item.ts';
import { nextFrame } from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import {
  anchorOf,
  centreOf,
  click,
  createMenuAnchor,
  createRichTooltip,
  createTooltip,
  hover,
  HOVER_DELAY,
  hoverAway,
  NATIVE_BUTTON,
} from './tooltip.fixtures.ts';

/** A time before the end of the hover's delay. */
const WITHIN_DELAY = 100;

/** A native `<button>` anchor of two elements, between which the pointer moves. */
const BUTTON_OF_PARTS =
  '<button><span>Save</span> <span>a copy</span></button>';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
});

afterEach(async () => {
  vi.useRealTimers();
  await commands.pointerRelease().catch(() => {});
  await hoverAway();
});

describe.each([
  ['mx-tooltip', (anchor: string) => createTooltip(anchor)],
  ['mx-rich-tooltip', (anchor: string) => createRichTooltip({ anchor })],
] as const)('%s on a press within the delay of the hover', (tag, create) => {
  it.each(['left', 'right'] as const)(
    'should stay closed after a press of the %s button',
    async (button) => {
      const host = await create(NATIVE_BUTTON);
      const anchor = anchorOf(host);
      // The browser's own menu would take the next rows' input.
      anchor.addEventListener('contextmenu', (event) => {
        event.preventDefault();
      });
      await hover(anchor);
      vi.advanceTimersByTime(WITHIN_DELAY);
      await commands.pointerPress(...centreOf(anchor), button);
      await commands.pointerRelease(button);
      vi.advanceTimersByTime(HOVER_DELAY);

      expect(host.open).toBe(false);
    },
  );

  // Only Chromium's pen input is sent through CDP.
  it.runIf(server.browser === 'chromium')(
    'should stay closed after a press of a pen',
    async () => {
      const host = await create(NATIVE_BUTTON);
      const [x, y] = centreOf(anchorOf(host));
      let pressed: string | undefined;
      host.addEventListener('pointerdown', ({ pointerType }) => {
        pressed = pointerType;
      });
      await commands.pen('down', x, y);
      await commands.pen('up', x, y);
      vi.advanceTimersByTime(HOVER_DELAY);

      expect([pressed, host.open]).toEqual(['pen', false]);
    },
  );

  it('should stay closed while the press is held past the delay', async () => {
    const host = await create(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    await hover(anchor);
    vi.advanceTimersByTime(WITHIN_DELAY);
    await commands.pointerPress(...centreOf(anchor));
    vi.advanceTimersByTime(HOVER_DELAY);

    expect(host.open).toBe(false);
  });

  it('should stay closed when the pointer moves to another element of the anchor after the press', async () => {
    const host = await create(BUTTON_OF_PARTS);
    const [first, second] = anchorOf(host).children;
    await hover(first!);
    vi.advanceTimersByTime(WITHIN_DELAY);
    await click(first!);
    await hover(second!);
    vi.advanceTimersByTime(HOVER_DELAY);

    expect({
      hovered: second!.matches(':hover'),
      open: host.open,
    }).toEqual({ hovered: true, open: false });
  });

  it('should stay closed while the menu that the press opened is open', async () => {
    const { host, menu } = await createMenuAnchor(tag);
    await hover(anchorOf(host));
    vi.advanceTimersByTime(WITHIN_DELAY);
    await click(anchorOf(host));
    vi.advanceTimersByTime(HOVER_DELAY);

    expect({
      menu: menu.matches(':popover-open'),
      tooltip: host.open,
    }).toEqual({ menu: true, tooltip: false });
  });

  it('should show on the next hover, once the pointer has left and come back', async () => {
    const host = await create(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    await hover(anchor);
    vi.advanceTimersByTime(WITHIN_DELAY);
    await click(anchor);
    await hoverAway();
    await hover(anchor);
    vi.advanceTimersByTime(HOVER_DELAY - 1);
    const before = host.open;
    vi.advanceTimersByTime(1);

    expect([before, host.open]).toEqual([false, true]);
  });

  it('should show on a visible focus while the pointer is still on the anchor', async () => {
    // Before the tooltip from the start, so that nothing moves the anchor from
    // under the pointer.
    const previous = document.createElement('button');
    previous.textContent = 'Previous';
    document.body.append(previous);
    const host = await create(NATIVE_BUTTON);
    const anchor = anchorOf(host);
    await hover(anchor);
    vi.advanceTimersByTime(WITHIN_DELAY);
    await click(anchor);
    previous.focus();
    const before = host.open;
    await userEvent.keyboard(TAB);
    await nextFrame();

    expect({
      before,
      hovered: anchor.matches(':hover'),
      open: host.open,
    }).toEqual({ before: false, hovered: true, open: true });
  });
});

/**
 * `repo:RD-155` properties 4 and 18: hover, focus and a long press don't show a
 * tooltip while its anchor has a surface of its own open (#1014).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/button/split-button.ts';
import '../../src/fab/fab.ts';
import '../../src/fab/link-fab.ts';
import '../../src/select/option.ts';
import '../../src/select/select.ts';
import { nextFrame } from '../browser.ts';
import {
  anchorOf,
  centreOf,
  click,
  createTooltip,
  dispatchTouch,
  dispatchTouchEnd,
  frameAndTask,
  hover,
  HOVER_DELAY,
  hoverAway,
  LONG_PRESS,
  tabOnto,
  type TooltipElement,
} from './tooltip.fixtures.ts';

/** A time before the end of the hover's delay. */
const WITHIN_DELAY = 100;

const SELECT =
  '<mx-select aria-label="Size"><mx-option value="1">One</mx-option><mx-option value="2">Two</mx-option></mx-select>';

/** A page's own element, which has the custom state `open` once opened. */
class Surface extends HTMLElement {
  // Held, because WebKit collects a set of states that nothing holds.
  readonly #states = this.attachInternals().states;

  open(): void {
    this.#states.add('open');
  }
}

customElements.define('test-surface', Surface);

const SURFACE =
  '<test-surface tabindex="0" style="display: inline-block">Page</test-surface>';

function fakeTimers(): void {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
}

beforeEach(fakeTimers);

afterEach(async () => {
  vi.useRealTimers();
  await commands.pointerRelease().catch(() => {});
  await hoverAway();
});

/** Whether the anchor's list is open, and whether the tooltip is. */
function readOpen(
  host: TooltipElement,
): Readonly<{ list: boolean; tooltip: boolean }> {
  return {
    list: anchorOf(host).matches(':state(open)'),
    tooltip: host.open,
  };
}

/** The select's second option. */
function optionOf(host: TooltipElement): HTMLElement {
  return host.querySelector<HTMLElement>('mx-option[value="2"]')!;
}

/** A tooltip around a select whose list a key has opened. */
async function createWithOpenList(): Promise<TooltipElement> {
  const host = await createTooltip(SELECT);
  await tabOnto(host);
  await userEvent.keyboard('{Enter}');
  await nextFrame();

  return host;
}

describe('mx-tooltip around an mx-select with its list open', () => {
  it('should stay closed on a hover of an option of a list that a key opened, and one Escape should close the list', async () => {
    const host = await createWithOpenList();
    await hover(optionOf(host));
    vi.advanceTimersByTime(HOVER_DELAY);
    const hovered = readOpen(host);
    await userEvent.keyboard('{Escape}');

    expect({ hovered, list: readOpen(host).list }).toEqual({
      hovered: { list: true, tooltip: false },
      list: false,
    });
  });

  it('should stay closed when a press opens the list within the delay of the hover', async () => {
    const host = await createTooltip(SELECT);
    await hover(anchorOf(host));
    vi.advanceTimersByTime(WITHIN_DELAY);
    await click(anchorOf(host));
    vi.advanceTimersByTime(HOVER_DELAY);

    expect(readOpen(host)).toEqual({ list: true, tooltip: false });
  });

  it('should stay closed when a key opens the list within the delay of the hover', async () => {
    const host = await createTooltip(SELECT);
    await tabOnto(host);
    await userEvent.keyboard('{Escape}');
    const before = readOpen(host);
    await hover(anchorOf(host));
    vi.advanceTimersByTime(WITHIN_DELAY);
    await userEvent.keyboard('{Enter}');
    await nextFrame();
    vi.advanceTimersByTime(HOVER_DELAY);

    expect({ before, after: readOpen(host) }).toEqual({
      before: { list: false, tooltip: false },
      after: { list: true, tooltip: false },
    });
  });

  it('should stay closed when the pointer leaves the select and comes back to an option', async () => {
    const host = await createTooltip(SELECT);
    await click(anchorOf(host));
    await hoverAway();
    await hover(optionOf(host));
    vi.advanceTimersByTime(HOVER_DELAY);

    expect(readOpen(host)).toEqual({ list: true, tooltip: false });
  });

  it('should stay closed on a long touch on an option, and leave the default of its touchend, on the pointer events', async () => {
    const host = await createWithOpenList();
    const option = optionOf(host);
    dispatchTouch(option, 'pointerdown');
    vi.advanceTimersByTime(LONG_PRESS);
    const held = readOpen(host);
    dispatchTouch(option, 'pointerup');

    expect({ held, prevented: dispatchTouchEnd(option) }).toEqual({
      held: { list: true, tooltip: false },
      prevented: false,
    });
  });

  // Only Chromium's touch input is held through CDP.
  it.runIf(server.browser === 'chromium')(
    'should let a long real touch on an option choose it',
    async () => {
      const host = await createWithOpenList();
      const changes: Array<EventTarget | null> = [];
      host.addEventListener('change', ({ target }) => {
        changes.push(target);
      });
      await commands.touch('touchStart', centreOf(optionOf(host)));
      vi.advanceTimersByTime(LONG_PRESS);
      const held = readOpen(host);
      await commands.touch('touchEnd');
      await nextFrame();

      expect({ held, changes }).toEqual({
        held: { list: true, tooltip: false },
        changes: [optionOf(host)],
      });
    },
  );

  it('should open on show()', async () => {
    const host = await createWithOpenList();
    host.show();

    expect(readOpen(host)).toEqual({ list: true, tooltip: true });
  });
});

describe('mx-tooltip around an mx-select whose list has closed', () => {
  /**
   * The tooltip, after a hover of an option in the open list. The second Escape
   * closes the list where the first closed a tooltip over it.
   */
  async function createWithClosedList(): Promise<TooltipElement> {
    const host = await createWithOpenList();
    await hover(optionOf(host));
    vi.advanceTimersByTime(HOVER_DELAY);
    await userEvent.keyboard('{Escape}{Escape}');
    await hoverAway();

    return host;
  }

  it('should show on a new hover', async () => {
    const host = await createWithClosedList();
    const before = readOpen(host);
    await hover(anchorOf(host));
    vi.advanceTimersByTime(HOVER_DELAY);

    expect({ before, after: readOpen(host) }).toEqual({
      before: { list: false, tooltip: false },
      after: { list: false, tooltip: true },
    });
  });

  it('should show on a new visible focus', async () => {
    const host = await createWithClosedList();
    const before = readOpen(host);
    await tabOnto(host);

    expect({ before, after: readOpen(host) }).toEqual({
      before: { list: false, tooltip: false },
      after: { list: false, tooltip: true },
    });
  });
});

describe('mx-tooltip around other anchors with an open form', () => {
  it.each([
    ['mx-fab', '<mx-fab extended="open">Create</mx-fab>'],
    [
      'mx-link-fab',
      '<mx-link-fab href="#" extended="open">Create</mx-link-fab>',
    ],
  ])('should show on a hover of an open extended %s', async (_, anchor) => {
    const host = await createTooltip(anchor);
    await hover(anchorOf(host));
    vi.advanceTimersByTime(HOVER_DELAY);

    expect(host.open).toBe(true);
  });

  it.each([
    ['stay closed', 'with open', ' open', false],
    ['show', 'without open', '', true],
  ])(
    'should %s on a hover of an mx-split-button %s',
    async (_, __, attribute, expected) => {
      const host = await createTooltip(
        `<mx-split-button secondarylabel="More"${attribute}>Save</mx-split-button>`,
      );
      await hover(anchorOf(host));
      vi.advanceTimersByTime(HOVER_DELAY);

      expect(host.open).toBe(expected);
    },
  );
});

describe("mx-tooltip around a page's own element with the state open", () => {
  /** The anchor, the page's own element. */
  function surfaceOf(host: TooltipElement): Surface {
    return host.querySelector<Surface>('test-surface')!;
  }

  it('should stay closed on a hover', async () => {
    const host = await createTooltip(SURFACE);
    surfaceOf(host).open();
    await hover(anchorOf(host));
    vi.advanceTimersByTime(HOVER_DELAY);

    expect(host.open).toBe(false);
  });

  it('should stay closed on a visible focus', async () => {
    const host = await createTooltip(SURFACE);
    surfaceOf(host).open();
    await tabOnto(host);

    expect([anchorOf(host).matches(':focus-visible'), host.open]).toEqual([
      true,
      false,
    ]);
  });

  it('should stay closed on a long touch when it opens during the touch, and leave the default of its touchend', async () => {
    const host = await createTooltip(SURFACE);
    dispatchTouch(anchorOf(host), 'pointerdown');
    vi.advanceTimersByTime(LONG_PRESS - 1);
    surfaceOf(host).open();
    vi.advanceTimersByTime(1);
    const held = host.open;
    dispatchTouch(anchorOf(host), 'pointerup');

    expect({ held, prevented: dispatchTouchEnd(anchorOf(host)) }).toEqual({
      held: false,
      prevented: false,
    });
  });

  it('should stay closed when it opens between the focus that a popover gives it and the task that would show the tooltip', async () => {
    vi.useRealTimers();
    const outer = document.createElement('div');
    outer.id = 'outer';
    outer.popover = 'auto';
    const opener = document.createElement('button');
    opener.textContent = 'Open';
    opener.setAttribute('popovertarget', 'outer');
    document.body.append(opener, outer);
    const host = await createTooltip(SURFACE, 'Text', outer);
    // The popover focuses the element that has the attribute as it opens. Markup
    // with it would also let the document focus the element on insertion.
    surfaceOf(host).autofocus = true;
    // The platform refuses to show the tooltip during the focus, so the tooltip
    // waits for a task. This listener runs after the tooltip's own.
    host.addEventListener('focusin', () => {
      surfaceOf(host).open();
    });
    await tabOnto(opener);
    await userEvent.keyboard('{Enter}');
    await frameAndTask();

    expect([anchorOf(host).matches(':focus-visible'), host.open]).toEqual([
      true,
      false,
    ]);
  });
});

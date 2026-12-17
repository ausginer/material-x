/**
 * A menu that `mx-button` and `mx-icon-button` open with the page's rule and
 * listeners of the menu page's section "Opening and placement" (#428).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/menu/menu-item.ts';
import '../../src/menu/menu.ts';
import { nextFrame, pressFocuses } from '../browser.ts';
import {
  addMenuListeners,
  ANCHOR_RULE,
  AWAY,
  cornerOf,
  isOpen,
  lowerCornerOf,
  MENU,
  openAfterClicks,
  openAfterPresses,
  press,
  pressAndLeave,
  pressEnter,
} from './menu-opener.ts';

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

describe.each([
  ['mx-button', '<mx-button id="opener">Share</mx-button>'],
  [
    'mx-icon-button',
    '<mx-icon-button id="opener" aria-label="More">M</mx-icon-button>',
  ],
])('a menu opened from %s', (_, html) => {
  async function create() {
    document.body.innerHTML = `${ANCHOR_RULE}<div style="${AWAY}">${html}</div>${MENU}`;
    const button = document.querySelector<HTMLElement>('#opener')!;
    const menu = document.querySelector<HTMLElement>('#menu')!;
    addMenuListeners(button, menu, 'click');
    await nextFrame();

    return {
      button,
      menu,
      impl: button.shadowRoot!.querySelector<HTMLElement>('[part~="impl"]')!,
    };
  }

  it("should open at a press, at the lower edge of the button's part impl and its inline start", async () => {
    const { menu, impl } = await create();

    await press(impl);

    expect({ open: isOpen(menu), ...cornerOf(menu) }).toEqual({
      open: true,
      ...lowerCornerOf(impl),
    });
  });

  it('should return focus into the button at Escape', async () => {
    const { button, menu, impl } = await create();

    await pressEnter(impl);
    const focusedWhileOpen = button.matches(':focus-within');
    await userEvent.keyboard('{Escape}');
    await nextFrame();

    expect({
      focusedWhileOpen,
      open: isOpen(menu),
      focused: button.shadowRoot!.activeElement,
    }).toEqual({ focusedWhileOpen: false, open: false, focused: impl });
  });

  it('should return focus into the button at Escape after a press, where a press focuses a native button', async () => {
    const isFocused = await pressFocuses('<button>Native</button>');
    const { button, menu, impl } = await create();

    await press(impl);
    const whileOpen = {
      open: isOpen(menu),
      focused: button.matches(':focus-within'),
    };
    await userEvent.keyboard('{Escape}');
    await nextFrame();

    expect({
      whileOpen,
      open: isOpen(menu),
      focused: button.shadowRoot!.activeElement === impl,
    }).toEqual({
      whileOpen: { open: true, focused: false },
      open: false,
      focused: isFocused,
    });
  });

  it('should close at a second press, and open at a third', async () => {
    const { menu, impl } = await create();

    expect(await openAfterPresses(impl, menu, 3)).toEqual([true, false, true]);
  });

  it('should open at Enter after a press that begins on the button with the menu open and ends away from it', async () => {
    const { button, menu, impl } = await create();

    await press(impl);
    const before = isOpen(menu);
    await pressAndLeave(impl);
    const after = isOpen(menu);
    button.focus();
    await userEvent.keyboard('{Enter}');
    await nextFrame();

    expect({ before, after, atEnter: isOpen(menu) }).toEqual({
      before: true,
      after: false,
      atEnter: true,
    });
  });

  it('should open at a click() after a second press, and close at the next click()', async () => {
    const { menu, impl } = await create();

    const presses = await openAfterPresses(impl, menu, 2);
    const clicks = await openAfterClicks(impl, menu, 2);

    expect({ presses, clicks }).toEqual({
      presses: [true, false],
      clicks: [true, false],
    });
  });
});

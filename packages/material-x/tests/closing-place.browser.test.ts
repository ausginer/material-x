/**
 * #858 property 2: a menu, a select's menu and a tooltip keep their place and
 * size while they close, when they are no longer `:popover-open` and still
 * drawn. Each is at a flipped place, which only its `position-try-fallbacks`
 * gives, and the select's menu is as wide as its field, which only its
 * `anchor-size()` gives. Each row reads the element's layout box, which its
 * scale doesn't change, in each frame of its closing.
 *
 * A page's `position-try-fallbacks` on a menu stands over the menu's own in
 * the frames of its closing too, as it does while the menu is open.
 *
 * Only an engine that transitions `overlay` draws a closing popover, so the
 * rows run there.
 */
import '../src/menu/menu-item.ts';
import '../src/menu/menu.ts';
import '../src/select/option.ts';
import '../src/select/select.ts';
import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { nextFrame, settleAnimations } from './browser.ts';
import {
  createRichTooltip,
  createTooltip,
  popoverOf,
} from './tooltip/tooltip.fixtures.ts';

/** Whether the engine transitions `overlay`, which keeps a closing popover drawn. */
const TRANSITIONS_OVERLAY = CSS.supports('overlay', 'auto');

type Box = readonly [left: number, top: number, width: number, height: number];

function boxOf(element: HTMLElement): Box {
  return [
    element.offsetLeft,
    element.offsetTop,
    element.offsetWidth,
    element.offsetHeight,
  ];
}

/** The boxes of `element` in the frames from `close` until it isn't drawn. */
async function boxesWhileClosing(
  element: HTMLElement,
  close: () => Promise<void> | void,
): Promise<Box[]> {
  await close();
  const boxes: Box[] = [];

  while (element.checkVisibility()) {
    boxes.push(boxOf(element));
    // oxlint-disable-next-line no-await-in-loop -- one read per frame
    await nextFrame();
  }

  return boxes;
}

/** A fixed element with `style`, appended to the body. */
function fixed(style: string): HTMLElement {
  const element = document.createElement('div');
  element.style.cssText = `position: fixed; ${style}`;
  document.body.append(element);

  return element;
}

/** Whether every box is `open`, and there are at least two. */
function keepsBox(boxes: readonly Box[], open: Box): boolean {
  return (
    boxes.length > 1 &&
    boxes.every((box) => box.every((value, index) => value === open[index]))
  );
}

describe.runIf(TRANSITIONS_OVERLAY)('a closing element’s place (#858)', () => {
  it('should keep a menu above its anchor at the window’s bottom while it closes', async () => {
    const container = fixed('bottom: 8px; left: 8px;');
    container.innerHTML = `<style>
        #opener { anchor-name: --opener; }
        #menu { position-anchor: --opener; }
      </style>
      <button id="opener">Actions</button>
      <mx-menu id="menu" aria-label="Actions">
        <mx-menu-item>One</mx-menu-item>
        <mx-menu-item>Two</mx-menu-item>
      </mx-menu>`;
    const opener = container.querySelector<HTMLElement>('#opener')!;
    const menu = container.querySelector<HTMLElement>('#menu')!;
    menu.showPopover();
    await settleAnimations(menu);
    const open = boxOf(menu);
    const boxes = await boxesWhileClosing(menu, () => {
      menu.hidePopover();
    });

    expect({
      above: open[1] + open[3] <= opener.getBoundingClientRect().top,
      kept: keepsBox(boxes, open),
    }).toEqual({ above: true, kept: true });
  });

  // The page's rule stands over the menu's own (`repo:RD-78`) also while it
  // closes, so the menu stays at its base place below the anchor.
  it('should keep a menu that the page gives no fallbacks below its anchor at the window’s bottom while it closes', async () => {
    const container = fixed('bottom: 8px; left: 8px;');
    container.innerHTML = `<style>
        #opener { anchor-name: --opener; }
        #menu { position-anchor: --opener; position-try-fallbacks: none; }
      </style>
      <button id="opener">Actions</button>
      <mx-menu id="menu" aria-label="Actions">
        <mx-menu-item>One</mx-menu-item>
        <mx-menu-item>Two</mx-menu-item>
      </mx-menu>`;
    const opener = container.querySelector<HTMLElement>('#opener')!;
    const menu = container.querySelector<HTMLElement>('#menu')!;
    menu.showPopover();
    await settleAnimations(menu);
    const open = boxOf(menu);
    const boxes = await boxesWhileClosing(menu, () => {
      menu.hidePopover();
    });

    expect({
      below: open[1] >= Math.round(opener.getBoundingClientRect().bottom),
      kept: keepsBox(boxes, open),
    }).toEqual({ below: true, kept: true });
  });

  it('should keep a select’s menu above its field and as wide as the field while it closes', async () => {
    const container = fixed('bottom: 8px; left: 8px; inline-size: 320px;');
    const select = document.createElement('mx-select');
    select.style.inlineSize = '100%';
    select.innerHTML =
      '<span slot="label">Fruit</span><mx-option>Apple</mx-option><mx-option>Fig</mx-option>';
    container.append(select);
    await nextFrame();
    const menu = select.shadowRoot!.querySelector<HTMLElement>('[part=menu]')!;
    // The menu's anchor, the notched outline's box.
    const field =
      select.shadowRoot!.querySelector<HTMLElement>('.notched-outline')!;
    select.focus();
    await userEvent.keyboard('{ArrowDown}');
    await settleAnimations(select);
    const open = boxOf(menu);
    const boxes = await boxesWhileClosing(menu, async () => {
      await userEvent.keyboard('{Escape}');
    });
    const { top, width } = field.getBoundingClientRect();

    expect({
      above: open[1] + open[3] <= Math.round(top),
      asWide: open[2] === Math.round(width),
      kept: keepsBox(boxes, open),
    }).toEqual({ above: true, asWide: true, kept: true });
  });

  it('should keep a plain tooltip below its anchor at the window’s top while it closes', async () => {
    const host = await createTooltip(
      undefined,
      undefined,
      fixed('top: 0; left: 200px;'),
    );
    const popover = popoverOf(host);
    host.show();
    await settleAnimations(host);
    const open = boxOf(popover);
    const boxes = await boxesWhileClosing(popover, () => {
      host.close();
    });

    expect({
      below: open[1] >= Math.round(host.getBoundingClientRect().bottom),
      kept: keepsBox(boxes, open),
    }).toEqual({ below: true, kept: true });
  });

  it('should keep a rich tooltip above and before its anchor at the window’s bottom-right corner while it closes', async () => {
    const host = await createRichTooltip({}, fixed('bottom: 0; right: 0;'));
    const popover = popoverOf(host);
    host.show();
    await settleAnimations(host);
    const open = boxOf(popover);
    const anchor = host.getBoundingClientRect();
    const boxes = await boxesWhileClosing(popover, () => {
      host.close();
    });

    expect({
      aboveAndBefore:
        open[1] + open[3] <= Math.round(anchor.top) &&
        open[0] + open[2] <= Math.round(anchor.left),
      kept: keepsBox(boxes, open),
    }).toEqual({ aboveAndBefore: true, kept: true });
  });
});

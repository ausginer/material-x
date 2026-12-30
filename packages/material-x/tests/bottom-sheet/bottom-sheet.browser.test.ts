/**
 * `repo:RD-197`: `mx-bottom-sheet`'s behavior, B2's wheel, B3, B5 to B11,
 * B13 and B19 of `.plan/bottom-sheets-1/bottom-sheets-plan.md`.
 */
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { clickCentre, nextFrame } from '../browser.ts';
import {
  CONTROL_HOLDER_CASES,
  createTextFieldCase,
} from '../dialog-focus.fixtures.ts';
import { FRAME_CASES } from '../dialog-frame.fixtures.ts';
import { SHIFT_TAB, TAB } from '../focus-indicator.ts';
import {
  createHostWithoutBox,
  createLongText,
  createSelectedInput,
  enlargePage,
  isAtEnd,
  isAtLowerEdge,
  isInMiddle,
  isInView,
  scrollSettled,
  stopsAtScroller,
  surroundWithText,
} from '../scroller.fixtures.ts';
import { findRole } from '../search/search.a11y.ts';
import {
  animations,
  boxOf,
  COLLAPSED,
  createCover,
  createSheet,
  deepActiveElement,
  EXPANDED,
  finish,
  hasBox,
  open,
  square,
  VARIANTS,
  WINDOW,
  type Sheet,
} from './bottom-sheet.fixtures.ts';

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

/** A real click at a point above the sheet: the scrim's, or the page's. */
async function clickOutside(): Promise<void> {
  await commands.pointerPress(WINDOW.width / 2, 20);
  await commands.pointerRelease();
  await nextFrame();
}

function createButton(label: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.textContent = label;

  return button;
}

/** An element of the page that passes its focus into its shadow tree. */
class PageElement extends HTMLElement {
  constructor(mode: ShadowRootMode, content: readonly HTMLElement[]) {
    super();
    this.style.display = 'block';
    this.attachShadow({ mode, delegatesFocus: true }).append(...content);
  }
}

customElements.define('test-page-element', PageElement);

/** A block of the content, `blockSize` pixels tall, that takes no focus. */
function createBlock(blockSize: number): HTMLElement {
  const block = document.createElement('div');
  block.style.blockSize = `${blockSize}px`;

  return block;
}

/** Calls `action`, and gives the name of what it throws. */
function thrownBy(action: () => void): string | null {
  try {
    action();
  } catch (error) {
    return (error as DOMException).name;
  }

  return null;
}

const openers = ({ host }: Sheet, modal: boolean) =>
  modal ? () => host.showModal() : () => host.show();

describe('mx-bottom-sheet scrolling (B2)', () => {
  // Firefox can't show the property with Playwright's wheel, as `mx-dialog`'s row
  // says. The next row holds the mechanism in every engine.
  it.skipIf(server.browser === 'firefox')(
    'should keep the page in place when the wheel scrolls the content past its end',
    async () => {
      const sheet = await createSheet();
      const tall = document.createElement('div');
      tall.style.blockSize = '3000px';
      document.body.append(tall);
      await open(sheet, false);
      await userEvent.wheel(sheet.content, { delta: { y: 5000 } });
      await expect
        .poll(() => sheet.content.scrollTop)
        .toBe(sheet.content.scrollHeight - sheet.content.clientHeight);
      await userEvent.wheel(sheet.content, { delta: { y: 300 } });
      await userEvent.wheel(sheet.content, { delta: { y: 300 } });
      await nextFrame();
      await nextFrame();

      expect(scrollY).toBe(0);
    },
  );

  it('should contain the content’s scrolling', async () => {
    const { content } = await createSheet();

    expect(getComputedStyle(content).overscrollBehaviorBlock).toBe('contain');
  });
});

describe('mx-bottom-sheet expanded (B3)', () => {
  it('should change the height and the custom state when the page sets it, with no change', async () => {
    const sheet = await createSheet();
    await open(sheet, true);
    const before = [
      boxOf(sheet).height,
      sheet.host.matches(':state(expanded)'),
    ];
    sheet.host.expanded = true;
    await finish(sheet);

    expect([
      before,
      boxOf(sheet).height,
      sheet.host.matches(':state(expanded)'),
      sheet.events,
    ]).toEqual([[COLLAPSED, false], EXPANDED, true, []]);
  });

  it.each(VARIANTS)(
    'should open a %s sheet expanded when it is set before the opening',
    async (_variant, modal) => {
      const sheet = await createSheet();
      await open(sheet, modal, true);

      expect([boxOf(sheet).height, sheet.host.expanded]).toEqual([
        EXPANDED,
        true,
      ]);
    },
  );

  it.each<readonly [way: string, close: (sheet: Sheet) => unknown]>([
    ['close()', ({ host }) => host.close()],
    ['requestClose()', ({ host }) => host.requestClose()],
    ['Escape', async () => await userEvent.keyboard('{Escape}')],
    ['a click on the scrim', clickOutside],
    ['a removal', ({ host }) => host.remove()],
  ])('should be false after %s, with no change', async (_way, close) => {
    const sheet = await createSheet();
    await open(sheet, true, true);
    await close(sheet);

    expect(sheet.host.expanded).toBe(false);
    await expect.poll(() => sheet.events.at(-1)).toBe('close');
    expect(sheet.events).not.toContain('change');
  });

  it('should be false right after close(), and keep what the page then sets for the next opening', async () => {
    const sheet = await createSheet();
    await open(sheet, true, true);
    sheet.host.close();
    const closed = sheet.host.expanded;
    sheet.host.expanded = true;
    await expect.poll(() => sheet.events).toEqual(['close']);
    await open(sheet, true);

    expect([closed, sheet.host.expanded, boxOf(sheet).height]).toEqual([
      false,
      true,
      EXPANDED,
    ]);
  });
});

describe('mx-bottom-sheet handle (B5)', () => {
  it.each<readonly [input: string, act: (sheet: Sheet) => Promise<void>]>([
    ['a click', async ({ handle }) => await clickCentre(handle)],
    [
      'Space',
      async ({ handle }) => {
        handle.focus();
        await userEvent.keyboard(' ');
      },
    ],
    [
      'Enter',
      async ({ handle }) => {
        handle.focus();
        await userEvent.keyboard('{Enter}');
      },
    ],
  ])(
    'should toggle expanded on %s, with one change each time',
    async (_input, act) => {
      const sheet = await createSheet();
      await open(sheet, true);
      await act(sheet);
      await finish(sheet);
      const once = [sheet.host.expanded, [...sheet.events]];
      await act(sheet);

      expect([once, sheet.host.expanded, sheet.events]).toEqual([
        [true, ['change']],
        false,
        ['change', 'change'],
      ]);
    },
  );

  it('should be reached by Tab before the slotted button, after nothing but the dialog', async () => {
    const sheet = await createSheet({ blockSize: 100 });
    await open(sheet, false);
    sheet.opener.focus();
    const before: unknown[] = [];
    await userEvent.keyboard(TAB);

    while (deepActiveElement() !== sheet.handle && before.length < 4) {
      before.push(deepActiveElement());
      // oxlint-disable-next-line no-await-in-loop -- one key press at a time
      await userEvent.keyboard(TAB);
    }

    await userEvent.keyboard(TAB);
    const next = deepActiveElement();
    await userEvent.keyboard(SHIFT_TAB);

    // Firefox and WebKit make an open dialog a stop.
    expect(before.filter((stop) => stop !== sheet.dialog)).toEqual([]);
    expect([next, deepActiveElement()]).toEqual([sheet.first, sheet.handle]);
  });
});

describe('mx-bottom-sheet long text (B19)', () => {
  it('should scroll from the keyboard after Tab from the handle, where the browser stops at a scroller', async ({
    skip,
  }) => {
    skip(!(await stopsAtScroller()), 'the browser stops at no scroller');
    const sheet = await createSheet({ content: [createLongText()] });
    await open(sheet, true);
    sheet.handle.focus();
    await userEvent.keyboard(TAB);

    expect(deepActiveElement()).toBe(sheet.content);

    await userEvent.keyboard('{End}');
    await expect.poll(() => isAtEnd(sheet.content)).toBe(true);
  });

  it('should focus a text with tabindex="0" at the opening, and scroll from the keyboard', async () => {
    const text = createLongText();
    text.tabIndex = 0;
    const sheet = await createSheet({ content: [text] });
    await open(sheet, true);

    expect(deepActiveElement()).toBe(text);

    await userEvent.keyboard('{End}');
    await expect.poll(() => isAtEnd(sheet.content)).toBe(true);
  });
});

describe('mx-bottom-sheet names (B6)', () => {
  it('should give the handle handlelabel and the dialog the host’s aria-label', async () => {
    const { handle, dialog } = await createSheet();

    expect([
      handle.localName,
      handle.getAttribute('aria-label'),
      dialog.getAttribute('aria-label'),
    ]).toEqual(['button', 'Resize', 'Share']);
  });

  it('should give the dialog the elements of the host’s aria-labelledby', async () => {
    const heading = document.createElement('h2');
    heading.id = 'sheet-heading';
    heading.textContent = 'Places';
    const { host, dialog } = await createSheet({ content: [heading] });
    host.removeAttribute('aria-label');
    host.setAttribute('aria-labelledby', heading.id);
    await nextFrame();

    expect(dialog.ariaLabelledByElements).toEqual([heading]);
  });

  describe.runIf(server.browser === 'chromium')('in the tree', () => {
    it('should expose a dialog and a button with their names', async () => {
      const sheet = await createSheet();
      await open(sheet, true);
      const node = findRole(
        await commands.readAccessibilityTree('html'),
        'dialog',
      )!;

      expect([node.name, findRole(node, 'button')?.name]).toEqual([
        'Share',
        'Resize',
      ]);
    });

    it('should expose a dialog that a slotted heading names', async () => {
      const heading = document.createElement('h2');
      heading.id = 'sheet-heading';
      heading.textContent = 'Places';
      const sheet = await createSheet({ content: [heading] });
      sheet.host.removeAttribute('aria-label');
      sheet.host.setAttribute('aria-labelledby', heading.id);
      await open(sheet, false);

      expect(
        findRole(await commands.readAccessibilityTree('html'), 'dialog')!.name,
      ).toBe('Places');
    });
  });
});

describe('mx-bottom-sheet standard sheet (B7)', () => {
  it('should be open, not modal, with no scrim, beside a page that takes a click', async () => {
    const sheet = await createSheet();
    let clicks = 0;
    sheet.opener.addEventListener('click', () => {
      clicks += 1;
    });
    await open(sheet, false);
    await clickCentre(sheet.opener);

    expect([
      sheet.host.open,
      sheet.dialog.matches(':modal'),
      getComputedStyle(sheet.layer, '::backdrop').opacity,
      clicks,
      sheet.events,
    ]).toEqual([true, false, '0', 1, []]);
  });

  it('should cover a positioned element of the page, and be covered by a later popover', async () => {
    const sheet = await createSheet();
    createCover();
    const at = () =>
      document.elementFromPoint(WINDOW.width - 80, WINDOW.height - 80);
    const before = at();
    await open(sheet, false);
    const opened = at();
    const popover = document.createElement('div');
    popover.popover = 'manual';
    popover.style.cssText = square('rgb(0 200 0)');
    document.body.append(popover);
    popover.showPopover();

    expect(before).not.toBe(sheet.host);
    expect(sheet.host.contains(opened)).toBe(true);
    expect(at()).toBe(popover);
  });

  it.each<readonly [input: string, act: (sheet: Sheet) => Promise<void>]>([
    [
      'Escape in it',
      async ({ first }) => {
        first.focus();
        await userEvent.keyboard('{Escape}');
      },
    ],
    [
      'Escape on the page',
      async ({ opener }) => {
        opener.focus();
        await userEvent.keyboard('{Escape}');
      },
    ],
    ['a click outside it', clickOutside],
  ])('should stay open on %s, and fire nothing', async (_input, act) => {
    const sheet = await createSheet();
    await open(sheet, false);
    await act(sheet);
    await nextFrame();

    expect([sheet.host.open, sheet.events]).toEqual([true, []]);
  });

  it('should give its place to the page under the page’s pointer-events: none', async () => {
    const sheet = await createSheet();
    const cover = createCover();
    let clicks = 0;
    cover.addEventListener('click', () => {
      clicks += 1;
    });
    await open(sheet, false);
    await clickCentre(cover);
    const before = clicks;
    sheet.host.style.pointerEvents = 'none';
    await clickCentre(cover);

    expect([before, clicks]).toEqual([0, 1]);
  });
});

describe('mx-bottom-sheet modal sheet (B8)', () => {
  it('should be modal, and keep a button of the page from taking focus', async () => {
    const sheet = await createSheet();
    await open(sheet, true);
    sheet.opener.focus();

    expect([
      sheet.dialog.matches(':modal'),
      document.activeElement === sheet.opener,
    ]).toEqual([true, false]);
  });

  it.each([
    ['Escape', async () => await userEvent.keyboard('{Escape}')],
    ['a click on the scrim', clickOutside],
  ])(
    'should fire cancel, then close, with "" and focus on the opener, on %s',
    async (_input, act) => {
      const sheet = await createSheet();
      await open(sheet, true);
      sheet.host.close('ok');
      await expect.poll(() => sheet.events).toEqual(['close']);
      sheet.events.length = 0;
      await open(sheet, true);
      await act();
      await expect.poll(() => sheet.events).toEqual(['cancel', 'close']);

      expect([
        sheet.host.open,
        sheet.host.returnValue,
        document.activeElement,
      ]).toEqual([false, '', sheet.opener]);
    },
  );

  it('should stay open on a click on the scrim when the page prevents cancel', async () => {
    const sheet = await createSheet();
    sheet.host.addEventListener('cancel', (event) => event.preventDefault());
    await open(sheet, true);
    await clickOutside();

    expect([sheet.host.open, sheet.events]).toEqual([true, ['cancel']]);
  });

  it.each(['cancel', 'close'])(
    'should fire no %s of its own for one that bubbles from a slotted element, and stay open',
    async (type) => {
      const input = document.createElement('input');
      input.type = 'file';
      const sheet = await createSheet({ content: [input] });
      const targets: unknown[] = [];
      sheet.host.addEventListener(type, ({ target }) => {
        targets.push(target);
      });
      await open(sheet, true);
      // A file input fires such a `cancel` when the user dismisses its picker.
      input.dispatchEvent(new Event(type, { bubbles: true }));

      expect([sheet.host.open, targets]).toEqual([true, [input]]);
    },
  );

  it('should stay open on a click on its own box', async () => {
    const sheet = await createSheet();
    await open(sheet, true);
    await commands.pointerPress(WINDOW.width / 2, WINDOW.height - 100);
    await commands.pointerRelease();
    await nextFrame();

    expect([sheet.host.open, sheet.events]).toEqual([true, []]);
  });
});

describe('mx-bottom-sheet variants (B9)', () => {
  describe.each(VARIANTS)('a %s sheet', (_variant, modal) => {
    it('should throw on the other method, and stay as it was', async () => {
      const sheet = await createSheet();
      await open(sheet, modal);

      expect([
        thrownBy(openers(sheet, !modal)),
        sheet.host.open,
        sheet.dialog.matches(':modal'),
        sheet.dialog.inert,
        hasBox(sheet),
      ]).toEqual(['InvalidStateError', true, modal, false, true]);
    });

    it('should do nothing on the method that opened it', async () => {
      const second = createButton('Second');
      const sheet = await createSheet({
        content: [createButton('First'), second],
      });
      await open(sheet, modal);
      second.focus();
      sheet.host.returnValue = 'kept';
      openers(sheet, modal)();

      expect([document.activeElement, sheet.host.returnValue]).toEqual([
        second,
        'kept',
      ]);
    });

    it('should open as the other variant after close()', async () => {
      const sheet = await createSheet();
      await open(sheet, modal);
      sheet.host.close();
      await open(sheet, !modal);

      expect([sheet.host.open, sheet.dialog.matches(':modal')]).toEqual([
        true,
        !modal,
      ]);
    });

    it('should throw and stay closed in the beforetoggle of a popover that closes, and open in its toggle', async () => {
      const sheet = await createSheet();
      const popover = document.createElement('div');
      popover.popover = 'manual';
      document.body.append(popover);
      popover.showPopover();
      // The opening's own `toggle` comes first.
      await new Promise((resolve) => {
        popover.addEventListener('toggle', resolve, { once: true });
      });
      const during: unknown[] = [];
      popover.addEventListener('beforetoggle', () => {
        during.push(thrownBy(openers(sheet, modal)), sheet.host.open);
      });
      const toggled = new Promise<void>((resolve) => {
        popover.addEventListener('toggle', () => {
          during.push(thrownBy(openers(sheet, modal)), sheet.host.open);
          resolve();
        });
      });
      popover.hidePopover();
      await toggled;

      expect(during).toEqual(['InvalidStateError', false, null, true]);
    });
  });
});

describe('mx-bottom-sheet close reasons (B10)', () => {
  describe.each(VARIANTS)('a %s sheet', (_variant, modal) => {
    it('should close with the value of close(), without cancel', async () => {
      const sheet = await createSheet();
      await open(sheet, modal);
      sheet.host.close('ok');
      await expect.poll(() => sheet.events).toEqual(['close']);

      expect([sheet.host.open, sheet.host.returnValue]).toEqual([false, 'ok']);
    });

    it('should fire cancel, then close, with the value of requestClose()', async () => {
      const sheet = await createSheet();
      await open(sheet, modal);
      sheet.host.requestClose('x');
      await expect.poll(() => sheet.events).toEqual(['cancel', 'close']);

      expect([sheet.host.open, sheet.host.returnValue]).toEqual([false, 'x']);
    });

    it('should stay open on requestClose() when the page prevents cancel', async () => {
      const sheet = await createSheet();
      sheet.host.addEventListener('cancel', (event) => event.preventDefault());
      await open(sheet, modal);
      sheet.host.requestClose('x');
      await nextFrame();

      expect([sheet.host.open, sheet.events]).toEqual([true, ['cancel']]);
    });

    it('should read returnValue as "" after an opening', async () => {
      const sheet = await createSheet();
      await open(sheet, modal);
      sheet.host.close('ok');
      await open(sheet, modal);

      expect(sheet.host.returnValue).toBe('');
    });

    it.each<readonly [way: string, move: (sheet: Sheet) => void]>([
      ['removes it', ({ host }) => host.remove()],
      [
        'appends it to another parent',
        ({ host }) => {
          const parent = document.createElement('div');
          document.body.append(parent);
          parent.append(host);
        },
      ],
    ])(
      'should close, and fire close once with no cancel, when the page %s',
      async (_way, move) => {
        const sheet = await createSheet();
        await open(sheet, modal);
        move(sheet);
        const state = [sheet.host.open, hasBox(sheet)];
        await expect.poll(() => sheet.events.length).toBeGreaterThan(0);
        await nextFrame();
        await nextFrame();

        expect([state, sheet.events]).toEqual([[false, false], ['close']]);
      },
    );

    it('should return focus to the opener when it closes with focus in it', async () => {
      const sheet = await createSheet();
      await open(sheet, modal);
      sheet.handle.focus();
      sheet.host.close();

      expect(document.activeElement).toBe(sheet.opener);
    });

    it('should keep the dialog’s own events from the document', async () => {
      const sheet = await createSheet();
      const targets: unknown[] = [];
      const controller = new AbortController();
      onTestFinished(() => controller.abort());

      for (const type of ['cancel', 'close']) {
        document.addEventListener(
          type,
          ({ target }) => {
            targets.push(target);
          },
          { capture: true, signal: controller.signal },
        );
      }

      await open(sheet, modal);
      sheet.host.requestClose();
      await expect.poll(() => sheet.events).toEqual(['cancel', 'close']);

      // The host's own reach a capturing listener.
      expect(targets).toEqual([sheet.host, sheet.host]);
    });
  });

  it('should leave focus on the page when a standard sheet closes with focus there', async () => {
    const sheet = await createSheet();
    const other = createButton('Other');
    document.body.append(other);
    await open(sheet, false);
    other.focus();
    sheet.host.close();

    expect(document.activeElement).toBe(other);
  });
});

describe('mx-bottom-sheet initial focus (B11)', () => {
  describe.each(VARIANTS)('a %s sheet', (_variant, modal) => {
    it('should focus a slotted element with autofocus', async () => {
      const marked = createButton('Marked');
      marked.toggleAttribute('autofocus', true);
      const sheet = await createSheet({
        content: [createButton('First'), marked],
      });
      await open(sheet, modal);

      expect(deepActiveElement()).toBe(marked);
    });

    it.each(FRAME_CASES)(
      'should focus %s, and no other slotted element',
      async (_name, create) => {
        const { content, target, others, loaded } = create();
        const sheet = await createSheet({ content });
        await loaded;
        await open(sheet, modal);

        expect([document.activeElement, others]).toEqual([target, []]);
      },
    );

    // Without the handle, which Chromium's own opening would focus first.
    it.each(CONTROL_HOLDER_CASES)('should focus %s', async (_name, create) => {
      const { content, target, loaded } = create();
      const sheet = await createSheet({ content, handle: false });
      await loaded;
      await open(sheet, modal);

      expect(deepActiveElement()).toBe(target ?? sheet.dialog);
    });

    it('should focus a text field with no blur event on it', async () => {
      const { content, field, events } = createTextFieldCase();
      const sheet = await createSheet({ content, handle: false });
      await open(sheet, modal);

      expect([document.activeElement, events]).toEqual([field, ['focus']]);
    });

    // One element is enough, because the three open their dialog by one function.
    it('should take the focus from the opener, whose blur event names the sheet', async () => {
      const sheet = await createSheet({ content: [createButton('Button')] });
      const takers: Array<EventTarget | null> = [];
      sheet.opener.addEventListener('blur', ({ relatedTarget }) => {
        takers.push(relatedTarget);
      });
      await open(sheet, modal);

      expect(takers).toEqual([sheet.host]);
    });

    it('should focus the first slotted element that takes focus, and not the handle', async () => {
      const button = createButton('Button');
      const sheet = await createSheet({
        content: [document.createElement('p'), button],
      });
      await open(sheet, modal);

      expect(deepActiveElement()).toBe(button);
    });

    it('should focus the dialog, and not the handle, when nothing slotted takes focus', async () => {
      const sheet = await createSheet({
        content: [document.createElement('p')],
      });
      await open(sheet, modal);

      expect(deepActiveElement()).toBe(sheet.dialog);
    });
  });

  it('should leave focus where it is with initial, and run no animation', async () => {
    const sheet = await createSheet();
    sheet.first.toggleAttribute('autofocus', true);
    sheet.host.show({ initial: true });

    expect([
      sheet.host.open,
      document.activeElement,
      animations(sheet).length,
      boxOf(sheet).bottom,
    ]).toEqual([true, sheet.opener, 0, WINDOW.height]);
  });

  it('should have its motion at a close after an initial opening', async () => {
    const sheet = await createSheet();
    sheet.host.show({ initial: true });
    await nextFrame();
    sheet.host.close();

    expect(
      animations(sheet).some(
        (animation) =>
          (animation as CSSTransition).transitionProperty === 'translate',
      ),
    ).toBe(true);
  });
});

// The opening's motion runs meanwhile, because WebKit scrolls during it.
describe('mx-bottom-sheet opening on a page that scrolls (repo:RD-273)', () => {
  it.each(VARIANTS)(
    'should keep the page where it is when a field with a selection gets the focus in a %s sheet (#1230)',
    async (_variant, modal) => {
      const input = createSelectedInput();
      const sheet = await createSheet({ content: [input] });
      enlargePage();

      if (modal) {
        sheet.host.showModal();
      } else {
        sheet.host.show();
      }

      await scrollSettled();

      expect([window.scrollX, window.scrollY, document.activeElement]).toEqual([
        0,
        0,
        input,
      ]);
    },
  );

  it('should bring the control of an element without a box to the middle of the content’s view, and keep the page where it is (#1230)', async () => {
    const button = createHostWithoutBox();
    const sheet = await createSheet({ content: surroundWithText(button) });
    enlargePage();
    sheet.host.showModal();
    await scrollSettled();
    await finish(sheet);

    expect([
      window.scrollX,
      window.scrollY,
      document.activeElement,
      isInMiddle(deepActiveElement()!, sheet.content),
    ]).toEqual([0, 0, button, true]);
  });

  // The content's view is 400px tall, and the first block stands for a heading.
  it.each([
    ['a taller element with an open shadow tree', 'open', 1200],
    ['a taller element with a closed shadow tree', 'closed', 1200],
    ['an element that fits and reaches below the view', 'open', 330],
  ] as const)(
    'should keep the content where it is when the control is in view at the top of %s (#1230)',
    async (_element, mode, blockSize) => {
      const control = createButton('Accept');
      const element = new PageElement(mode, [control, createBlock(blockSize)]);
      const sheet = await createSheet({
        handle: false,
        content: [createBlock(100), element],
      });
      sheet.host.showModal();
      await scrollSettled();
      await finish(sheet);

      expect([
        control.matches(':focus'),
        sheet.content.scrollTop,
        isInView(element, sheet.content),
      ]).toEqual([true, 0, false]);
    },
  );

  it('should bring the control of an element without a box in a tall element of the page to the middle of the content’s view (#1230)', async () => {
    const button = createHostWithoutBox();
    const element = new PageElement('open', [
      createBlock(300),
      button,
      createBlock(1200),
    ]);
    const sheet = await createSheet({
      handle: false,
      content: [createBlock(150), element],
    });
    sheet.host.showModal();
    await scrollSettled();
    await finish(sheet);

    expect([
      button.matches(':focus'),
      isInMiddle(deepActiveElement()!, sheet.content),
    ]).toEqual([true, true]);
  });

  it('should show the heading above the first control when a sheet whose content was scrolled opens again (#1230)', async () => {
    const button = createButton('Accept');
    const sheet = await createSheet({
      handle: false,
      content: [createBlock(100), button, createLongText()],
    });
    await open(sheet, true);
    sheet.content.scrollTop = 700;
    sheet.host.close();
    await finish(sheet);
    sheet.host.showModal();
    await scrollSettled();
    await finish(sheet);

    expect([document.activeElement, sheet.content.scrollTop]).toEqual([
      button,
      0,
    ]);
  });

  // The view cuts off the lowest 15px of the control.
  it('should bring a control that the lower edge of the content’s view cuts off to that edge (#1230)', async () => {
    const control = createButton('Accept');
    control.style.cssText = 'display: block; block-size: 30px;';
    const element = new PageElement('open', [
      createBlock(285),
      control,
      createBlock(60),
    ]);
    const sheet = await createSheet({
      handle: false,
      content: [createBlock(100), element],
    });
    sheet.host.showModal();
    await scrollSettled();
    await finish(sheet);

    expect([
      control.matches(':focus'),
      isAtLowerEdge(control, sheet.content),
    ]).toEqual([true, true]);
  });

  // Firefox focuses the element, which is a scroller, and not the control.
  it('should keep the content where it is when only the element’s own scroller hides the control (#1230)', async () => {
    const element = new PageElement('open', [
      createBlock(900),
      createButton('Accept'),
    ]);
    element.style.overflow = 'auto';
    element.style.blockSize = '150px';
    const sheet = await createSheet({
      handle: false,
      content: [createBlock(100), element, createBlock(900)],
    });
    sheet.host.showModal();
    await scrollSettled();
    await finish(sheet);

    expect([document.activeElement, sheet.content.scrollTop]).toEqual([
      element,
      0,
    ]);
  });
});

describe('mx-bottom-sheet hidden (B13)', () => {
  it.each(VARIANTS)(
    'should keep a %s sheet open while hidden, and show it again without it',
    async (_variant, modal) => {
      const sheet = await createSheet();
      await open(sheet, modal);
      sheet.host.hidden = true;
      await nextFrame();
      const hidden = [
        sheet.host.open,
        sheet.dialog.matches(':modal'),
        hasBox(sheet),
      ];
      sheet.host.hidden = false;
      await finish(sheet);

      expect([hidden, hasBox(sheet), sheet.events]).toEqual([
        [true, modal, false],
        true,
        [],
      ]);
    },
  );
});

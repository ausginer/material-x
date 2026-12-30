/**
 * `repo:RD-151`: `mx-dialog`'s behaviour, rows D4, D5's clicks, D10 to D17 and
 * D20 of `.plan/dialog-1/dialog-plan.md`.
 */
import {
  afterEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
  type Mock,
} from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { nextFrame, nextPaint, settleAnimations } from '../browser.ts';
import {
  CONTROL_HOLDER_CASES,
  createTextFieldCase,
} from '../dialog-focus.fixtures.ts';
import { createFrameCase, FRAME_CASES } from '../dialog-frame.fixtures.ts';
import { SHIFT_TAB, TAB } from '../focus-indicator.ts';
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
  scrollSettled,
  stopsAtScroller,
} from '../scroller.fixtures.ts';
import { findRole } from '../search/search.a11y.ts';
import {
  createDialog,
  createParagraph,
  deepActiveElement,
  focusedHost,
  open,
  part,
  type Dialog,
} from './dialog.fixtures.ts';

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

/** A real click at a viewport point. */
async function clickAt(x: number, y: number): Promise<void> {
  await commands.pointerPress(x, y);
  await commands.pointerRelease();
  await nextFrame();
}

/** A real click on the scrim, at the window's corner, outside a basic dialog. */
async function clickScrim(): Promise<void> {
  await clickAt(4, 4);
}

/** The host's `cancel` and `close`, in the order they fire. */
function recordEvents({ host }: Dialog): string[] {
  const events: string[] = [];
  for (const type of ['cancel', 'close']) {
    host.addEventListener(type, () => {
      events.push(type);
    });
  }

  return events;
}

describe('mx-dialog opening (D11)', () => {
  it('should open as a modal dialog', async () => {
    const dialog = await createDialog();
    await open(dialog);

    expect([dialog.host.open, dialog.dialog.matches(':modal')]).toEqual([
      true,
      true,
    ]);
  });

  it('should keep a button of the page from taking focus', async () => {
    const dialog = await createDialog();
    const outside = document.createElement('button');
    document.body.append(outside);
    await open(dialog);
    outside.focus();

    expect(outside.matches(':focus')).toBe(false);
  });

  it('should read the return value as "" after showModal(), also after a close with a value', async () => {
    const dialog = await createDialog();
    await open(dialog);
    dialog.host.close('ok');
    await open(dialog);

    expect(dialog.host.returnValue).toBe('');
  });

  it('should keep the focus and the return value on showModal() of an open dialog, as a native dialog does', async () => {
    const dialog = await createDialog();
    await open(dialog);
    dialog.actions[1]!.focus();
    dialog.host.returnValue = 'kept';
    dialog.host.showModal();

    expect([focusedHost(), dialog.host.returnValue]).toEqual([
      dialog.actions[1],
      'kept',
    ]);
  });

  it('should throw in another popover’s beforetoggle and change nothing, and open in its toggle', async () => {
    const dialog = await createDialog();
    await open(dialog);
    dialog.host.close('ok');
    await settleAnimations(dialog.host);
    const popover = document.createElement('div');
    popover.popover = 'manual';
    document.body.append(popover);
    popover.showPopover();
    // The popover's own opening fires its `toggle` first.
    await new Promise((resolve) => {
      popover.addEventListener('toggle', resolve, { once: true });
    });
    let refused: readonly unknown[] = [];
    popover.addEventListener('beforetoggle', () => {
      let thrown: unknown;

      try {
        dialog.host.showModal();
      } catch (error) {
        thrown = (error as DOMException).name;
      }

      refused = [
        thrown,
        dialog.host.open,
        dialog.host.returnValue,
        dialog.dialog.getClientRects().length,
      ];
    });
    const toggled = new Promise<void>((resolve) => {
      popover.addEventListener(
        'toggle',
        () => {
          dialog.host.showModal();
          resolve();
        },
        { once: true },
      );
    });
    popover.hidePopover();
    await toggled;

    expect([refused, readDialog(dialog.dialog)]).toEqual([
      ['InvalidStateError', false, 'ok', 0],
      OPEN,
    ]);
  });

  it('should read open as false once closed', async () => {
    const dialog = await createDialog();
    await open(dialog);
    dialog.host.close();

    expect(dialog.host.open).toBe(false);
  });

  it('should read and set returnValue as the dialog’s', async () => {
    const dialog = await createDialog();
    dialog.host.returnValue = 'kept';

    expect(dialog.dialog.returnValue).toBe('kept');
  });
});

describe('mx-dialog initial focus (D12)', () => {
  it('should focus a slotted action with autofocus', async () => {
    const dialog = await createDialog();
    dialog.actions[1]!.setAttribute('autofocus', '');
    await open(dialog);

    expect(focusedHost()).toBe(dialog.actions[1]);
  });

  it('should focus the first action of a basic dialog with a paragraph', async () => {
    const dialog = await createDialog({ content: createParagraph(2) });
    await open(dialog);

    expect(focusedHost()).toBe(dialog.actions[0]);
  });

  it('should focus the close button of a full-screen dialog', async () => {
    const dialog = await createDialog({ layout: 'full-screen', close: true });
    await open(dialog);

    expect(focusedHost()).toBe(dialog.close);
  });

  it('should focus the first action, and not a field of a slotted form', async () => {
    const form = document.createElement('form');
    const field = document.createElement('input');
    field.name = 'title';
    form.append(field);
    const dialog = await createDialog({ content: form });
    await open(dialog);

    expect(focusedHost()).toBe(dialog.actions[0]);
  });

  it('should focus the dialog with no slotted element that takes focus', async () => {
    const dialog = await createDialog({ actions: [] });
    await open(dialog);

    expect(deepActiveElement()).toBe(dialog.dialog);
  });

  it.each(FRAME_CASES)(
    'should focus %s, and no other slotted element',
    async (_name, create) => {
      const { content, target, others, loaded } = create();
      const dialog = await createDialog({ content, actions: [] });
      await loaded;
      await open(dialog);

      expect([document.activeElement, others]).toEqual([target, []]);
    },
  );

  it.each(CONTROL_HOLDER_CASES)('should focus %s', async (_name, create) => {
    const { content, target, loaded } = create();
    const dialog = await createDialog({ content, actions: [] });
    await loaded;
    await open(dialog);

    expect(deepActiveElement()).toBe(target ?? dialog.dialog);
  });

  it('should focus a text field with no blur event on it', async () => {
    const { content, field, events } = createTextFieldCase();
    const dialog = await createDialog({ content, actions: [] });
    await open(dialog);

    expect([document.activeElement, events]).toEqual([field, ['focus']]);
  });

  it('should scroll a long text to its caret, as the browser does (repo:RD-273, #1230)', async () => {
    const field = document.createElement('textarea');
    field.value = 'A line of a long text.\n'.repeat(60);
    field.setSelectionRange(field.value.length, field.value.length);
    const dialog = await createDialog({ content: field, actions: [] });
    await open(dialog);
    await scrollSettled();

    expect(document.activeElement).toBe(field);
    expect(field.scrollTop).toBeGreaterThan(0);
  });

  // The document sees the closed tree's host alone. One element is enough,
  // because the sheets share `focusDialog`.
  it('should focus a frame with autofocus in a closed shadow tree of the page', async () => {
    const { content, target, others, loaded } = createFrameCase({
      attributes: ['autofocus'],
    });
    const wrapper = document.createElement('div');
    const root = wrapper.attachShadow({ mode: 'closed' });
    const host = document.createElement('mx-dialog');
    host.append(...content);
    root.append(host);
    document.body.append(wrapper);
    await loaded;
    host.showModal();
    await nextFrame();

    expect([root.activeElement, others]).toEqual([target, []]);
  });
});

const CLOSINGS = [
  ['Escape', () => userEvent.keyboard('{Escape}')],
  ['requestClose()', (dialog: Dialog) => dialog.host.requestClose()],
] as const;

describe('mx-dialog closing (D13)', () => {
  it.each(CLOSINGS)(
    'should fire cancel and then close at the host on %s',
    async (_, request) => {
      const dialog = await createDialog();
      const events = recordEvents(dialog);
      await open(dialog);
      await request(dialog);
      await nextFrame();

      expect([events, dialog.host.open]).toEqual([['cancel', 'close'], false]);
    },
  );

  it('should read the return value as "" after Escape', async () => {
    const dialog = await createDialog();
    await open(dialog);
    await userEvent.keyboard('{Escape}');

    expect(dialog.host.returnValue).toBe('');
  });

  it('should close with the value of close(), without cancel', async () => {
    const dialog = await createDialog();
    const events = recordEvents(dialog);
    await open(dialog);
    dialog.host.close('ok');
    await nextFrame();

    expect([events, dialog.host.returnValue]).toEqual([['close'], 'ok']);
  });

  it('should close with the value of requestClose()', async () => {
    const dialog = await createDialog();
    await open(dialog);
    dialog.host.requestClose('x');

    expect([dialog.host.open, dialog.host.returnValue]).toEqual([false, 'x']);
  });

  it.each(CLOSINGS)(
    'should stay open on %s when the host’s cancel is prevented',
    async (_, request) => {
      const dialog = await createDialog();
      const events = recordEvents(dialog);
      dialog.host.addEventListener('cancel', (event) => event.preventDefault());
      // In Safari 27.3, Escape closes a dialog that opened without a user's
      // press, whatever the page's listener does. A native dialog does the
      // same. In Safari 27.2, both stay open.
      dialog.opener.addEventListener('click', () => dialog.host.showModal());
      await userEvent.click(dialog.opener);
      await nextFrame();
      await request(dialog);
      await nextFrame();

      expect([events, dialog.host.open]).toEqual([['cancel'], true]);
    },
  );

  it('should fire a cancel that isn’t cancelable on the Escape that closes it against a page that prevents each one (#835)', async ({
    signal,
  }) => {
    const dialog = await createDialog();
    const cancelable: boolean[] = [];
    const closed: Mock<EventListener> = vi.fn();
    dialog.host.addEventListener('cancel', (event) => {
      cancelable.push(event.cancelable);
      event.preventDefault();
    });
    dialog.host.addEventListener('close', closed);
    dialog.opener.addEventListener('click', () => dialog.host.showModal());
    await userEvent.click(dialog.opener);
    await nextFrame();

    // The browser decides how many presses the page can refuse, and the rows
    // before this one raise the number. The signal ends the loop when the row
    // times out.
    while (dialog.host.open && !signal.aborted) {
      // oxlint-disable-next-line no-await-in-loop -- one key press at a time
      await userEvent.keyboard('{Escape}');
      // oxlint-disable-next-line no-await-in-loop -- one key press at a time
      await nextFrame();
    }

    expect([
      cancelable.slice(0, -1).includes(false),
      cancelable.at(-1),
      dialog.host.open,
      closed.mock.calls.length,
    ]).toEqual([false, false, false, 1]);
  });

  it.each(['cancel', 'close'])(
    'should fire no %s of its own for one that bubbles from a slotted element, and stay open',
    async (type) => {
      const input = document.createElement('input');
      input.type = 'file';
      const dialog = await createDialog({ content: input });
      const targets: unknown[] = [];
      dialog.host.addEventListener(type, ({ target }) => {
        targets.push(target);
      });
      await open(dialog);
      // A file input fires such a `cancel` when the user dismisses its picker.
      input.dispatchEvent(new Event(type, { bubbles: true }));

      expect([dialog.host.open, targets]).toEqual([true, [input]]);
    },
  );

  it('should return focus to the element that had it when the dialog opened', async () => {
    const dialog = await createDialog();
    await open(dialog);
    await userEvent.keyboard('{Escape}');

    expect(document.activeElement).toBe(dialog.opener);
  });

  it('should keep the dialog’s own cancel and close from the document', async () => {
    const dialog = await createDialog();
    const listener: Mock<EventListener> = vi.fn();
    document.addEventListener('cancel', listener, true);
    document.addEventListener('close', listener, true);
    await open(dialog);
    await userEvent.keyboard('{Escape}');
    document.removeEventListener('cancel', listener, true);
    document.removeEventListener('close', listener, true);

    // The host's events reach the document's capturing listener, and the
    // dialog's don't.
    expect(
      listener.mock.calls.map(([event]) => (event.target as Element).localName),
    ).toEqual(['mx-dialog', 'mx-dialog']);
  });
});

describe('mx-dialog scrim (D5)', () => {
  it.each([
    ['without closedby', null],
    ['with closedby="closerequest"', 'closerequest'],
  ])('should stay open on a click on the scrim, %s', async (_, closedby) => {
    const dialog = await createDialog();

    if (closedby) {
      dialog.host.setAttribute('closedby', closedby);
    }

    const events = recordEvents(dialog);
    await open(dialog);
    await clickScrim();

    expect([events, dialog.host.open]).toEqual([[], true]);
  });
});

describe('mx-dialog light dismiss (D20)', () => {
  it('should fire cancel, then close, on a click on the scrim', async () => {
    const dialog = await createDialog();
    dialog.host.setAttribute('closedby', 'any');
    const events = recordEvents(dialog);
    await open(dialog);
    await clickScrim();

    expect([events, dialog.host.open]).toEqual([['cancel', 'close'], false]);
  });

  it('should read the return value as "" after a click on the scrim, also after a close with a value', async () => {
    const dialog = await createDialog();
    dialog.host.setAttribute('closedby', 'any');
    await open(dialog);
    dialog.host.close('ok');
    await open(dialog);
    await clickScrim();

    expect(dialog.host.returnValue).toBe('');
  });

  it('should return focus to the opener after a click on the scrim', async () => {
    const dialog = await createDialog();
    dialog.host.setAttribute('closedby', 'any');
    await open(dialog);
    await clickScrim();

    expect(document.activeElement).toBe(dialog.opener);
  });

  it('should stay open when the host’s cancel is prevented', async () => {
    const dialog = await createDialog();
    dialog.host.setAttribute('closedby', 'any');
    dialog.host.addEventListener('cancel', (event) => event.preventDefault());
    const events = recordEvents(dialog);
    await open(dialog);
    await clickScrim();

    expect([events, dialog.host.open]).toEqual([['cancel'], true]);
  });

  it('should stay open on a click on the dialog’s padding', async () => {
    const dialog = await createDialog();
    dialog.host.setAttribute('closedby', 'any');
    await open(dialog);
    const box = dialog.dialog.getBoundingClientRect();
    await clickAt(box.left + 4, box.top + 4);

    expect(dialog.host.open).toBe(true);
  });

  it('should take closedby="any" set on an open dialog for the next click', async () => {
    const dialog = await createDialog();
    await open(dialog);
    dialog.host.setAttribute('closedby', 'any');
    await clickScrim();

    expect(dialog.host.open).toBe(false);
  });

  it('should take closedby removed from an open dialog for the next click', async () => {
    const dialog = await createDialog();
    dialog.host.setAttribute('closedby', 'any');
    await open(dialog);
    dialog.host.removeAttribute('closedby');
    await clickScrim();

    expect(dialog.host.open).toBe(true);
  });
});

describe('mx-dialog layouts (D10)', () => {
  it('should draw no close button in a basic dialog, and give it no focus', async () => {
    const dialog = await createDialog({ close: true });
    await open(dialog);
    dialog.close!.focus();

    expect([
      dialog.close!.checkVisibility(),
      dialog.close!.matches(':focus'),
    ]).toEqual([false, false]);
  });

  it('should draw no icon in a full-screen dialog', async () => {
    const dialog = await createDialog({ layout: 'full-screen', icon: true });
    await open(dialog);

    expect(dialog.icon!.checkVisibility()).toBe(false);
  });

  it('should draw the full-screen layout when layout changes on an open dialog, and stay open and modal', async () => {
    const dialog = await createDialog();
    await open(dialog);
    dialog.host.setAttribute('layout', 'full-screen');
    await nextFrame();
    const box = dialog.dialog.getBoundingClientRect();

    expect([
      dialog.host.open,
      dialog.dialog.matches(':modal'),
      box.width,
      box.height,
    ]).toEqual([true, true, innerWidth, innerHeight]);
  });

  it('should draw the basic layout when layout is removed from an open dialog, and stay open and modal', async () => {
    const dialog = await createDialog({ layout: 'full-screen' });
    await open(dialog);
    dialog.host.removeAttribute('layout');
    await nextFrame();

    expect([
      dialog.host.open,
      dialog.dialog.matches(':modal'),
      dialog.dialog.getBoundingClientRect().width < innerWidth,
    ]).toEqual([true, true, true]);
  });
});

describe('mx-dialog scrolling (D4)', () => {
  it('should keep the headline and the actions in place while the content scrolls', async () => {
    const dialog = await createDialog({ content: createParagraph(80) });
    await open(dialog);
    const content = part(dialog.host, '.content');
    const before = [dialog.headline!, dialog.actions[0]!].map(
      (element) => element.getBoundingClientRect().top,
    );
    await userEvent.wheel(content, { delta: { y: 200 } });
    await expect.poll(() => content.scrollTop).toBeGreaterThan(0);
    const after = [dialog.headline!, dialog.actions[0]!].map(
      (element) => element.getBoundingClientRect().top,
    );

    expect(after).toEqual(before);
  });

  /*
   * Firefox can't show the property with Playwright's wheel, an instrument
   * limit (`repo:RD-12` property 5): in Vitest's frame, it chains a wheel past
   * a scroller's end to the page even with `overscroll-behavior: contain`, also
   * for a light-DOM scroller, and in a page of its own it never chains, even
   * without it (`.plan/dialog-1/probes/overscroll.ts`). The next row holds the
   * mechanism in every engine.
   */
  it.skipIf(server.browser === 'firefox')(
    'should keep the page in place when the wheel scrolls the content past its end',
    async () => {
      const dialog = await createDialog({ content: createParagraph(80) });
      // The page scrolls below the host, which a wheel brings into view.
      const tall = document.createElement('div');
      tall.style.blockSize = '3000px';
      document.body.append(tall);
      await open(dialog);
      const content = part(dialog.host, '.content');
      await userEvent.wheel(content, { delta: { y: 5000 } });
      await expect
        .poll(() => content.scrollTop)
        .toBe(content.scrollHeight - content.clientHeight);

      for (let step = 0; step < 2; step += 1) {
        // oxlint-disable-next-line no-await-in-loop -- one wheel at a time
        await userEvent.wheel(content, { delta: { y: 300 } });
      }

      await nextFrame();
      await nextFrame();

      expect(scrollY).toBe(0);
    },
  );

  it('should contain the content’s scrolling', async () => {
    const dialog = await createDialog();

    expect(
      getComputedStyle(part(dialog.host, '.content')).overscrollBehaviorBlock,
    ).toBe('contain');
  });

  it('should keep the dialog in place when the page scrolls', async () => {
    const tall = document.createElement('div');
    tall.style.blockSize = '3000px';
    document.body.prepend(tall);
    const dialog = await createDialog();
    await open(dialog);
    const before = dialog.dialog.getBoundingClientRect().top;
    scrollTo(0, 500);
    await nextFrame();

    expect(dialog.dialog.getBoundingClientRect().top).toBe(before);
  });
});

describe.each([
  ['basic', undefined],
  ['full-screen', 'full-screen'],
] as const)('mx-dialog long text, %s (#1051)', (_, layout) => {
  it('should scroll from the keyboard after Tab from the dialog, where the browser stops at a scroller', async ({
    skip,
  }) => {
    skip(!(await stopsAtScroller()), 'the browser stops at no scroller');
    const dialog = await createDialog({
      layout,
      content: createLongText(),
      actions: [],
    });
    await open(dialog);
    const content = part(dialog.host, '.content');
    const opened = deepActiveElement();
    await userEvent.keyboard(TAB);

    expect([opened, deepActiveElement()]).toEqual([dialog.dialog, content]);

    await userEvent.keyboard('{End}');
    await expect.poll(() => isAtEnd(content)).toBe(true);
  });

  it('should focus the first action at the opening', async () => {
    const dialog = await createDialog({ layout, content: createLongText() });
    await open(dialog);

    expect(focusedHost()).toBe(dialog.actions[0]);
  });

  it('should focus a text with tabindex="0" at the opening, and scroll from the keyboard', async () => {
    const text = createLongText();
    text.tabIndex = 0;
    const dialog = await createDialog({ layout, content: text });
    await open(dialog);

    expect(deepActiveElement()).toBe(text);

    await userEvent.keyboard('{End}');
    await expect.poll(() => isAtEnd(part(dialog.host, '.content'))).toBe(true);
  });
});

describe('mx-dialog over a dialog (D14)', () => {
  async function stack(): Promise<[Dialog, Dialog]> {
    const fullScreen = await createDialog({
      layout: 'full-screen',
      close: true,
      actions: ['Save'],
    });
    const basic = await createDialog({ actions: ['Keep', 'Discard'] });
    await open(fullScreen);
    fullScreen.actions[0]!.focus();
    await open(basic);
    return [fullScreen, basic];
  }

  it('should draw the basic dialog over the full-screen one', async () => {
    const [, basic] = await stack();
    const box = basic.dialog.getBoundingClientRect();
    const hit = document.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2,
    );

    expect(basic.host.contains(hit) || hit === basic.host).toBe(true);
  });

  it('should draw the basic dialog’s scrim over the full-screen one', async () => {
    const [, basic] = await stack();
    await Promise.all(
      basic.host
        .shadowRoot!.getAnimations()
        .map(async (animation) => await animation.finished),
    );

    // The dialog's own backdrop hit-tests as the dialog, retargeted to the host.
    expect([
      document.elementFromPoint(4, 4),
      Number(getComputedStyle(basic.layer, '::backdrop').opacity),
    ]).toEqual([basic.host, 1]);
  });

  it('should close only the basic dialog on Escape, and return focus to the action', async () => {
    const [fullScreen, basic] = await stack();
    await userEvent.keyboard('{Escape}');

    expect([
      basic.host.open,
      fullScreen.host.open,
      fullScreen.dialog.matches(':modal'),
      focusedHost(),
    ]).toEqual([false, true, true, fullScreen.actions[0]]);
  });
});

describe('mx-dialog Tab (D15)', () => {
  it('should move Tab through the close button, the content’s field, then the actions', async () => {
    const field = document.createElement('input');
    field.setAttribute('aria-label', 'Title');
    const dialog = await createDialog({
      layout: 'full-screen',
      close: true,
      content: field,
      actions: ['Save'],
    });
    await open(dialog);
    const order = [focusedHost()];

    for (let step = 0; step < 2; step += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one key press at a time
      await userEvent.keyboard(TAB);
      order.push(focusedHost());
    }

    expect(order).toEqual([dialog.close, field, dialog.actions[0]]);
  });

  it('should move Shift+Tab back through them', async () => {
    const field = document.createElement('input');
    field.setAttribute('aria-label', 'Title');
    const dialog = await createDialog({
      layout: 'full-screen',
      close: true,
      content: field,
      actions: ['Save'],
    });
    await open(dialog);
    dialog.actions[0]!.focus();
    const order = [focusedHost()];

    for (let step = 0; step < 2; step += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one key press at a time
      await userEvent.keyboard(SHIFT_TAB);
      order.push(focusedHost());
    }

    expect(order).toEqual([dialog.actions[0], field, dialog.close]);
  });

  it('should never give focus to an element of the page past the last action', async () => {
    const dialog = await createDialog();
    const outside = document.createElement('button');
    document.body.append(outside);
    await open(dialog);
    dialog.actions[1]!.focus();
    await userEvent.keyboard(TAB);

    expect([
      outside.matches(':focus'),
      dialog.opener.matches(':focus'),
    ]).toEqual([false, false]);
  });
});

describe('mx-dialog role and name (D16)', () => {
  it('should give the dialog the headline slot as its name', async () => {
    const dialog = await createDialog();

    expect(dialog.dialog.ariaLabelledByElements).toEqual([
      part(dialog.host, '.headline'),
    ]);
  });

  it('should name the dialog by the host’s aria-label instead', async () => {
    const dialog = await createDialog();
    dialog.host.setAttribute('aria-label', 'Confirm');
    await nextFrame();

    expect([
      dialog.dialog.getAttribute('aria-label'),
      dialog.dialog.hasAttribute('aria-labelledby'),
    ]).toEqual(['Confirm', false]);
  });

  it('should name the dialog by the headline slot again without the host’s aria-label', async () => {
    const dialog = await createDialog();
    dialog.host.setAttribute('aria-label', 'Confirm');
    const replaced = dialog.dialog.getAttribute('aria-labelledby');
    dialog.host.removeAttribute('aria-label');

    expect([replaced, dialog.dialog.getAttribute('aria-labelledby')]).toEqual([
      null,
      'headline',
    ]);
  });

  it('should drop the headline’s name at once for an aria-label set while the host is out of the document', async () => {
    const dialog = await createDialog();
    dialog.host.remove();

    dialog.host.setAttribute('aria-label', 'Confirm');

    expect(dialog.dialog.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('should give the dialog the headline’s name again at once for an aria-label removed while the host is out of the document', async () => {
    const dialog = await createDialog();
    dialog.host.setAttribute('aria-label', 'Confirm');
    dialog.host.remove();
    const replaced = dialog.dialog.getAttribute('aria-labelledby');

    dialog.host.removeAttribute('aria-label');

    expect([replaced, dialog.dialog.getAttribute('aria-labelledby')]).toEqual([
      null,
      'headline',
    ]);
  });

  it('should give the dialog no role of its own, and alertdialog with alert', async () => {
    const dialog = await createDialog();
    const roles = [dialog.dialog.getAttribute('role')];
    dialog.host.toggleAttribute('alert', true);
    roles.push(dialog.dialog.getAttribute('role'));

    expect(roles).toEqual([null, 'alertdialog']);
  });

  it('should describe an alert dialog by its content slot', async () => {
    const dialog = await createDialog();
    dialog.host.toggleAttribute('alert', true);
    await nextFrame();

    expect(dialog.dialog.ariaDescribedByElements).toEqual([
      part(dialog.host, '.content'),
    ]);
  });
});

/*
 * The rows read Chromium's tree, the only one a row can read. It puts an open
 * modal dialog under the document, beside the inert page.
 */
describe.runIf(server.browser === 'chromium')(
  'mx-dialog accessibility tree (D16)',
  () => {
    it('should expose a dialog named by the slotted headline, which keeps its heading role', async () => {
      const dialog = await createDialog();
      await open(dialog);
      const node = findRole(
        await commands.readAccessibilityTree('html'),
        'dialog',
      )!;

      expect([node.name, findRole(node, 'heading')?.name]).toEqual([
        'Discard draft?',
        'Discard draft?',
      ]);
    });

    it('should expose a dialog named by the host’s aria-label', async () => {
      const dialog = await createDialog();
      dialog.host.setAttribute('aria-label', 'Confirm');
      await open(dialog);
      const node = findRole(
        await commands.readAccessibilityTree('html'),
        'dialog',
      )!;

      expect(node.name).toBe('Confirm');
    });

    it('should expose an alertdialog described by its content', async () => {
      const dialog = await createDialog();
      dialog.host.toggleAttribute('alert', true);
      await open(dialog);
      const node = findRole(
        await commands.readAccessibilityTree('html'),
        'alertdialog',
      )!;

      expect([node.name, node.description]).toEqual([
        'Discard draft?',
        'Your changes will be lost.',
      ]);
    });
  },
);

describe('mx-dialog hidden (D17)', () => {
  it('should stay open and modal while hidden, and show again without it', async () => {
    const dialog = await createDialog();
    await open(dialog);
    dialog.host.hidden = true;
    await nextFrame();
    const hidden = [
      dialog.host.open,
      dialog.dialog.matches(':modal'),
      dialog.dialog.checkVisibility(),
    ];
    dialog.host.hidden = false;
    await nextFrame();

    expect([...hidden, dialog.dialog.checkVisibility()]).toEqual([
      true,
      true,
      false,
      true,
    ]);
  });
});

describe.each([
  ['basic', undefined],
  ['full-screen', 'full-screen'],
] as const)(
  'mx-dialog moved or removed while open, %s layout (#1045)',
  (_, layout) => {
    describe.each(MOVES)('when it is appended elsewhere $way', (move) => {
      it('should be closed with no box as the call returns', async () => {
        const dialog = await createDialog({ layout });
        await openAndMove(dialog.host, move);

        expect(readDialog(dialog.dialog)).toEqual(CLOSED);
      });

      it('should fire one close at the host, and no cancel', async () => {
        const dialog = await createDialog({ layout });
        const events = recordClosing(dialog.host);
        await openAndMove(dialog.host, move);
        await nextPaint();

        expect(events).toEqual(['close']);
      });

      it('should open as a modal dialog again on showModal()', async () => {
        const dialog = await createDialog({ layout });
        await openAndMove(dialog.host, move);
        dialog.host.showModal();

        expect(readDialog(dialog.dialog)).toEqual(OPEN);
      });
    });

    it('should be closed as remove() returns, and fire one close', async () => {
      const dialog = await createDialog({ layout });
      const events = recordClosing(dialog.host);
      await open(dialog);
      dialog.host.remove();
      const removed = readDialog(dialog.dialog);
      await nextPaint();

      expect([removed, events]).toEqual([CLOSED, ['close']]);
    });

    it('should fire one close and return the focus when the page closes it before the removal', async () => {
      const dialog = await createDialog({ layout });
      const events = recordClosing(dialog.host);
      await open(dialog);
      dialog.host.close();
      dialog.host.remove();
      await nextPaint();

      expect([events, document.activeElement]).toEqual([
        ['close'],
        dialog.opener,
      ]);
    });

    // The browsers differ: Chromium keeps the dialog modal, and Firefox doesn't.
    it.runIf('moveBefore' in Element.prototype)(
      'should stay open after moveBefore() where the browser keeps a dialog modal, and otherwise close',
      async () => {
        const kept = keepsModal();
        const dialog = await createDialog({ layout });
        const events = recordClosing(dialog.host);
        await open(dialog);
        moveBefore(dialog.host);
        const moved = readDialog(dialog.dialog);
        await nextPaint();
        const fired = [...events];
        dialog.host.showModal();

        expect([moved, fired, readDialog(dialog.dialog)]).toEqual([
          kept ? OPEN : CLOSED,
          kept ? [] : ['close'],
          OPEN,
        ]);
      },
    );

    it('should throw nothing when it moves with an infinite animation of the page on its part', async () => {
      const dialog = await createDialog({ layout });
      const style = document.createElement('style');
      style.textContent = `
        @keyframes page-pulse { to { outline-color: red; } }
        mx-dialog::part(impl) { animation: page-pulse 1s infinite; }
      `;
      document.body.append(style);
      const failed: Mock<(event: ErrorEvent) => void> = vi.fn(
        (event: ErrorEvent) => event.preventDefault(),
      );
      window.addEventListener('error', failed);
      onTestFinished(() => window.removeEventListener('error', failed));
      await openAndMove(dialog.host, LAYOUT_READING_MOVE);

      expect([failed.mock.calls.length, readDialog(dialog.dialog)]).toEqual([
        0,
        CLOSED,
      ]);
    });
  },
);

/**
 * `repo:RD-221`: `mx-side-sheet`'s behavior, S2's wheel, S5 to S11, S16 and S19
 * to S21 of `.plan/side-sheets-1/side-sheets-plan.md`.
 */
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { clickCentre, nextFrame } from '../browser.ts';
import {
  CONTROL_HOLDER_CASES,
  createTextFieldCase,
} from '../dialog-focus.fixtures.ts';
import { FRAME_CASES } from '../dialog-frame.fixtures.ts';
import { TAB } from '../focus-indicator.ts';
import {
  createHostWithoutBox,
  createLongText,
  createSelectedInput,
  enlargePage,
  isAtEnd,
  isAtLowerEdge,
  scrollSettled,
  stopsAtScroller,
  surroundWithText,
} from '../scroller.fixtures.ts';
import { findRole } from '../search/search.a11y.ts';
import {
  animations,
  boxOf,
  createButton,
  createSheet,
  deepActiveElement,
  finish,
  hasBox,
  open,
  start,
  stopsFrom,
  VARIANTS,
  WIDTH,
  type Sheet,
  type SheetOptions,
} from './side-sheet.fixtures.ts';

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

/** A real click at a point beside the sheet: the scrim's, or the page's. */
async function clickOutside(): Promise<void> {
  await commands.pointerPress(300, 300);
  await commands.pointerRelease();
  await nextFrame();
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

describe.each(VARIANTS)(
  'mx-side-sheet scrolling, %s (S2)',
  (_variant, modal) => {
    // Firefox can't show the property with Playwright's wheel, as `mx-dialog`'s row
    // says. The next row holds the mechanism in every engine.
    it.skipIf(server.browser === 'firefox')(
      'should keep the page in place when the wheel scrolls the content past its end',
      async () => {
        const sheet = await createSheet({
          layout: 'sticky',
          content: [createLongText()],
        });
        await open(sheet, modal);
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
  },
);

describe('mx-side-sheet standard sheet (S5)', () => {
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
      sheet.layer.matches(':popover-open'),
      clicks,
      sheet.events,
    ]).toEqual([true, false, false, 1, []]);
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
    const targets: unknown[] = [];
    sheet.row.addEventListener('click', ({ target }) => {
      targets.push(target);
    });
    await open(sheet, false);
    await clickCentre(sheet.content);
    sheet.host.style.pointerEvents = 'none';
    await clickCentre(sheet.content);

    expect([sheet.host.contains(targets[0] as Node), targets[1]]).toEqual([
      true,
      sheet.row,
    ]);
  });
});

describe('mx-side-sheet modal sheet (S6)', () => {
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

  it('should stay open on a click on its own box', async () => {
    const sheet = await createSheet();
    await open(sheet, true);
    await clickCentre(sheet.content);

    expect([sheet.host.open, sheet.events]).toEqual([true, []]);
  });
});

describe('mx-side-sheet close reasons (S7)', () => {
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

    it('should do nothing on the method that opened it', async () => {
      const second = createButton('Second');
      const sheet = await createSheet({ content: [second] });
      await open(sheet, modal);
      second.focus();
      sheet.host.returnValue = 'kept';
      start(sheet, modal);
      await nextFrame();

      expect([
        document.activeElement,
        sheet.host.returnValue,
        sheet.events,
      ]).toEqual([second, 'kept', []]);
    });

    it('should return focus to the opener when it closes with focus in it', async () => {
      const sheet = await createSheet();
      await open(sheet, modal);
      sheet.first.focus();
      sheet.host.close();

      expect(document.activeElement).toBe(sheet.opener);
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
        await open(sheet, modal);
        // A file input fires such a `cancel` when the user dismisses its picker.
        input.dispatchEvent(new Event(type, { bubbles: true }));

        expect([sheet.host.open, targets]).toEqual([true, [input]]);
      },
    );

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
    sheet.body.append(other);
    await open(sheet, false);
    other.focus();
    sheet.host.close();

    expect(document.activeElement).toBe(other);
  });
});

/** A form's field below a text, in content that scrolls. */
function createForm(): readonly [HTMLElement, HTMLInputElement] {
  const form = document.createElement('form');
  const input = document.createElement('input');
  input.value = 'abcdef';
  const space = document.createElement('div');
  space.style.blockSize = '300px';
  form.append(space, input, createLongText());

  return [form, input];
}

describe('mx-side-sheet change of variant (S8)', () => {
  describe.each(VARIANTS)('to the %s sheet', (_variant, modal) => {
    it('should keep the focus, the caret, the scroll position and returnValue, fire nothing and move nothing', async () => {
      const [form, input] = createForm();
      const sheet = await createSheet({ content: [form], actions: ['Save'] });
      await open(sheet, !modal);
      sheet.host.returnValue = 'kept';
      sheet.content.scrollTop = 120;
      input.focus({ preventScroll: true });
      input.setSelectionRange(2, 2);
      start(sheet, modal);
      const running = animations(sheet).length;
      const { right, width } = boxOf(sheet);
      await nextFrame();
      await nextFrame();

      expect([
        sheet.host.open,
        sheet.dialog.matches(':modal'),
        sheet.layer.matches(':popover-open'),
        running,
        right,
        width,
      ]).toEqual([true, modal, modal, 0, innerWidth, WIDTH]);
      expect([
        document.activeElement,
        input.selectionStart,
        sheet.content.scrollTop,
        sheet.host.returnValue,
        sheet.events,
      ]).toEqual([input, 2, 120, 'kept', []]);
    });

    it('should return focus to the opener and fire one close at a later close', async () => {
      const sheet = await createSheet();
      await open(sheet, !modal);
      sheet.first.focus();
      start(sheet, modal);
      await nextFrame();
      sheet.host.close('ok');
      await expect.poll(() => sheet.events).toEqual(['close']);
      await finish(sheet);
      await expect.poll(() => hasBox(sheet)).toBe(false);

      expect([
        document.activeElement,
        sheet.host.returnValue,
        sheet.events,
      ]).toEqual([sheet.opener, 'ok', ['close']]);
    });

    it('should fire one close when the page closes it in the same task', async () => {
      const sheet = await createSheet();
      await open(sheet, !modal);
      start(sheet, modal);
      sheet.host.close();
      await expect.poll(() => sheet.events.length).toBeGreaterThan(0);
      await nextFrame();
      await nextFrame();

      expect([sheet.host.open, sheet.events]).toEqual([false, ['close']]);
    });
  });

  it('should move focus from the page to the modal sheet itself and to no control, and return it there at a close', async () => {
    const other = createButton('Other');
    const sheet = await createSheet();
    sheet.body.append(other);
    await open(sheet, false);
    other.focus();
    start(sheet, true);
    const focused = deepActiveElement();
    sheet.host.close();

    expect([focused, document.activeElement]).toEqual([sheet.dialog, other]);
  });

  // The native close returns focus to the opener, and the sheet takes it away
  // again. In Chromium, the native `show()` of the inert dialog already does.
  it('should leave focus on nothing at a change to the standard sheet', async () => {
    const sheet = await createSheet();
    await open(sheet, true);
    (document.activeElement as HTMLElement).blur();
    start(sheet, false);

    expect(document.activeElement).toBe(document.body);
  });

  it.each([
    ['Escape', async () => await userEvent.keyboard('{Escape}')],
    ['a click on the scrim', clickOutside],
  ])(
    'should close on %s as the modal sheet, and on neither as the standard one',
    async (_input, act) => {
      const sheet = await createSheet();
      await open(sheet, true);
      start(sheet, false);
      await userEvent.keyboard('{Escape}');
      await clickOutside();
      const standard = [sheet.host.open, [...sheet.events]];
      start(sheet, true);
      await act();
      await expect.poll(() => sheet.events).toEqual(['cancel', 'close']);

      expect([standard, sheet.host.open]).toEqual([[true, []], false]);
    },
  );
});

describe('mx-side-sheet focus (S9)', () => {
  describe.each(VARIANTS)('a %s sheet', (_variant, modal) => {
    it('should focus a slotted element with autofocus', async () => {
      const marked = createButton('Marked');
      marked.toggleAttribute('autofocus', true);
      const sheet = await createSheet({ content: [marked] });
      await open(sheet, modal);

      expect(deepActiveElement()).toBe(marked);
    });

    it.each(FRAME_CASES)(
      'should focus %s, and no other slotted element',
      async (_name, create) => {
        const { content, target, others, loaded } = create();
        const sheet = await createSheet({ content, close: false });
        await loaded;
        await open(sheet, modal);

        expect([document.activeElement, others]).toEqual([target, []]);
      },
    );

    it.each(CONTROL_HOLDER_CASES)('should focus %s', async (_name, create) => {
      const { content, target, loaded } = create();
      const sheet = await createSheet({ content, close: false });
      await loaded;
      await open(sheet, modal);

      expect(deepActiveElement()).toBe(target ?? sheet.dialog);
    });

    it('should focus a text field with no blur event on it', async () => {
      const { content, field, events } = createTextFieldCase();
      const sheet = await createSheet({ content, close: false });
      await open(sheet, modal);

      expect([document.activeElement, events]).toEqual([field, ['focus']]);
    });

    it('should focus the first slotted element that takes focus, in the template’s order', async () => {
      const sheet = await createSheet({ back: true });
      await open(sheet, modal);

      expect(document.activeElement).toBe(
        sheet.host.querySelector('[slot=back]'),
      );
    });

    it('should focus the first element that a page’s own element passes on to it', async () => {
      const wrapper = document.createElement('div');
      const sheet = await createSheet({ headline: false, close: false });
      sheet.row.append(wrapper);
      const slot = document.createElement('slot');
      wrapper.append(...sheet.host.childNodes);
      sheet.host.append(slot);
      wrapper.attachShadow({ mode: 'closed' }).append(sheet.host);
      await open(sheet, modal);

      expect(document.activeElement).toBe(sheet.first);
    });

    it('should focus the dialog when nothing slotted takes focus', async () => {
      const sheet = await createSheet({
        close: false,
        content: [document.createElement('p')],
      });
      await open(sheet, modal);

      expect(deepActiveElement()).toBe(sheet.dialog);
    });

    it('should be passed by Tab in the order back, close, content, actions, with no stop but the browser’s own', async () => {
      const sheet = await createSheet({
        back: true,
        actions: ['Save', 'Cancel'],
        blockSize: 2000,
      });
      await open(sheet, modal);
      const controls = [
        '[slot=back]',
        '[slot=close]',
        'button:not([slot=actions])',
        '[slot=actions]',
        '[slot=actions] + [slot=actions]',
      ].map((selector) => sheet.host.querySelector(selector));
      const stops = await stopsFrom(
        sheet,
        modal ? sheet.dialog : sheet.opener,
        7,
      );
      const own = stops.filter((stop) => controls.includes(stop));
      const others = stops.slice(0, stops.indexOf(controls.at(-1)!));

      expect(own.slice(0, controls.length)).toEqual(controls);
      expect(
        others.filter((stop) => !controls.includes(stop)),
        'the dialog before the first control, and the scroller before the content',
      ).toEqual(
        others.filter(
          (stop, index) =>
            (stop === sheet.dialog && index === 0) ||
            (stop === sheet.content && others[index + 1] === sheet.first),
        ),
      );
    });
  });
});

/**
 * A closed sheet in a sticky column as tall as the window, below a header of the
 * page. So the column reaches below the window while the page is at its start.
 */
async function createSheetBelowHeader(options: SheetOptions): Promise<Sheet> {
  const sheet = await createSheet({ ...options, layout: 'sticky' });
  const header = document.createElement('header');
  header.style.blockSize = '64px';
  sheet.row.before(header);
  onTestFinished(() => header.remove());
  window.scrollTo(0, 0);
  await scrollSettled();

  return sheet;
}

describe('mx-side-sheet scroll position at an opening (repo:RD-271)', () => {
  it.each([
    ['a sticky column', 'none'],
    ['a sticky column with a transform', 'translateX(0)'],
  ])(
    'should keep the page where it is when the close button in view gets the focus, in %s',
    async (_name, transform) => {
      const sheet = await createSheetBelowHeader({});
      sheet.host.parentElement!.style.transform = transform;
      await open(sheet, false);
      await scrollSettled();

      expect([window.scrollY, document.activeElement]).toEqual([
        0,
        sheet.host.querySelector('[slot=close]'),
      ]);
    },
  );

  it('should keep the page where it is when the sheet itself gets the focus', async () => {
    const sheet = await createSheetBelowHeader({
      close: false,
      content: [document.createElement('p')],
    });
    await open(sheet, false);
    await scrollSettled();

    expect([window.scrollY, deepActiveElement()]).toEqual([0, sheet.dialog]);
  });

  it('should bring an action with autofocus below the window’s edge into view', async () => {
    const sheet = await createSheetBelowHeader({ actions: ['Save'] });
    const action = sheet.host.querySelector<HTMLElement>('[slot=actions]')!;
    action.toggleAttribute('autofocus', true);
    await open(sheet, false);
    await scrollSettled();
    const { top, bottom } = action.getBoundingClientRect();

    expect(document.activeElement).toBe(action);
    expect(window.scrollY).toBeGreaterThan(0);
    expect(top).toBeGreaterThanOrEqual(0);
    expect(bottom).toBeLessThanOrEqual(window.innerHeight);
  });
});

// The opening's motion runs meanwhile, because WebKit scrolls during it.
describe('mx-side-sheet modal opening on a page that scrolls (repo:RD-273)', () => {
  it('should keep the page where it is when a field with a selection gets the focus (#1230)', async () => {
    const input = createSelectedInput();
    const sheet = await createSheet({ close: false, content: [input] });
    enlargePage();
    start(sheet, true);
    await scrollSettled();

    expect([window.scrollX, window.scrollY, document.activeElement]).toEqual([
      0,
      0,
      input,
    ]);
  });

  it('should bring the control of an element without a box to the lower edge of the content’s view, and keep the page where it is (#1230)', async () => {
    const button = createHostWithoutBox();
    const sheet = await createSheet({
      close: false,
      content: surroundWithText(button),
    });
    enlargePage();
    start(sheet, true);
    await scrollSettled();
    await finish(sheet);

    expect([
      window.scrollX,
      window.scrollY,
      document.activeElement,
      isAtLowerEdge(deepActiveElement()!, sheet.content),
    ]).toEqual([0, 0, button, true]);
  });
});

describe('mx-side-sheet names (S10)', () => {
  it('should name the dialog by its headline, and by the host’s aria-label instead', async () => {
    const { host, dialog } = await createSheet();
    const byHeadline = [
      dialog.getAttribute('aria-labelledby'),
      dialog.getAttribute('aria-label'),
    ];
    host.setAttribute('aria-label', 'Options');
    await nextFrame();
    const byLabel = [
      dialog.getAttribute('aria-labelledby'),
      dialog.getAttribute('aria-label'),
    ];
    host.removeAttribute('aria-label');
    await nextFrame();

    expect([
      host.shadowRoot!.getElementById('headline'),
      byHeadline,
      byLabel,
      dialog.getAttribute('aria-labelledby'),
      dialog.getAttribute('role'),
    ]).toEqual([
      host.shadowRoot!.querySelector('.headline'),
      ['headline', null],
      [null, 'Options'],
      'headline',
      null,
    ]);
  });

  describe.runIf(server.browser === 'chromium')('in the tree', () => {
    describe.each(VARIANTS)('a %s sheet', (_variant, modal) => {
      it.each([
        [null, 'Filters'],
        ['Options', 'Options'],
      ])(
        'should expose a dialog, with aria-label %s named %s, and nothing while it closes',
        async (label, name) => {
          const sheet = await createSheet();

          if (label) {
            sheet.host.setAttribute('aria-label', label);
          }

          await open(sheet, modal);
          const node = findRole(
            await commands.readAccessibilityTree('html'),
            'dialog',
          );
          sheet.host.style.setProperty('--_spatial-duration', '60s');
          sheet.host.close();
          await expect.poll(() => sheet.dialog.inert).toBe(true);

          expect([
            node?.name,
            hasBox(sheet),
            findRole(await commands.readAccessibilityTree('html'), 'dialog'),
          ]).toEqual([name, true, undefined]);
        },
      );
    });
  });
});

describe('mx-side-sheet initial (S11)', () => {
  it('should leave focus where it is, and run no animation', async () => {
    const sheet = await createSheet();
    sheet.first.toggleAttribute('autofocus', true);
    sheet.host.show({ initial: true });

    expect([
      sheet.host.open,
      document.activeElement,
      animations(sheet).length,
      boxOf(sheet).width,
    ]).toEqual([true, sheet.opener, 0, WIDTH]);
  });

  it('should have its motion at a close after an initial opening', async () => {
    const sheet = await createSheet();
    sheet.host.show({ initial: true });
    await nextFrame();
    sheet.host.close();

    expect(
      animations(sheet).map(
        (animation) => (animation as CSSTransition).transitionProperty,
      ),
    ).toEqual(['width']);
  });
});

describe('mx-side-sheet hidden (S16)', () => {
  it.each(VARIANTS)(
    'should keep a %s sheet open while hidden, give the body its room, and show it again',
    async (_variant, modal) => {
      const sheet = await createSheet();
      await open(sheet, modal);
      sheet.host.hidden = true;
      await nextFrame();
      const hidden = [
        sheet.host.open,
        sheet.dialog.matches(':modal'),
        hasBox(sheet),
        sheet.body.getBoundingClientRect().width,
      ];
      sheet.host.hidden = false;
      await finish(sheet);

      expect([hidden, boxOf(sheet).width, sheet.events]).toEqual([
        [true, modal, false, sheet.row.clientWidth],
        WIDTH,
        [],
      ]);
    },
  );
});

describe('mx-side-sheet opening inside another popover’s change (S19)', () => {
  /** Calls `action` in the `beforetoggle` of a popover that closes. */
  async function during(action: () => void): Promise<string | null> {
    const popover = document.createElement('div');
    popover.popover = 'manual';
    document.body.append(popover);
    popover.showPopover();
    // The opening's own `toggle` comes first.
    await new Promise((resolve) => {
      popover.addEventListener('toggle', resolve, { once: true });
    });
    let thrown: string | null = null;
    popover.addEventListener('beforetoggle', () => {
      thrown = thrownBy(action);
    });
    popover.hidePopover();

    return thrown;
  }

  it('should throw from showModal(), leave a closed sheet closed, and open it after the event', async () => {
    const sheet = await createSheet();
    const thrown = await during(() => sheet.host.showModal());
    const state = [sheet.host.open, hasBox(sheet)];
    await open(sheet, true);

    expect([thrown, state, sheet.dialog.matches(':modal')]).toEqual([
      'InvalidStateError',
      [false, false],
      true,
    ]);
  });

  it('should throw from showModal(), leave a standard sheet as it was, and change it after the event', async () => {
    const sheet = await createSheet();
    await open(sheet, false);
    sheet.first.focus();
    const thrown = await during(() => sheet.host.showModal());
    const state = [
      sheet.host.open,
      sheet.dialog.matches(':modal'),
      boxOf(sheet).width,
      document.activeElement,
      animations(sheet).length,
    ];
    await open(sheet, true);

    expect([
      thrown,
      state,
      sheet.dialog.matches(':modal'),
      sheet.events,
    ]).toEqual([
      'InvalidStateError',
      [true, false, WIDTH, sheet.first, 0],
      true,
      [],
    ]);
  });
});

describe('mx-side-sheet long text (S20)', () => {
  describe.each(VARIANTS)('a %s sheet', (_variant, modal) => {
    it('should scroll from the keyboard after Tab from the close button, where the browser stops at a scroller', async ({
      skip,
    }) => {
      skip(!(await stopsAtScroller()), 'the browser stops at no scroller');
      const sheet = await createSheet({ content: [createLongText()] });
      await open(sheet, modal);
      const [stop] = await stopsFrom(
        sheet,
        sheet.host.querySelector<HTMLElement>('[slot=close]')!,
        1,
      );

      expect(stop).toBe(sheet.content);

      await userEvent.keyboard('{End}');
      await expect.poll(() => isAtEnd(sheet.content)).toBe(true);
    });

    it('should scroll from the keyboard with focus on a text with tabindex="0"', async () => {
      const text = createLongText();
      text.tabIndex = 0;
      const sheet = await createSheet({ content: [text] });
      await open(sheet, modal);
      // Firefox stops at the scroller first.
      const stops = await stopsFrom(
        sheet,
        sheet.host.querySelector<HTMLElement>('[slot=close]')!,
        1,
      );

      if (stops[0] === sheet.content) {
        await userEvent.keyboard(TAB);
      }

      expect(deepActiveElement()).toBe(text);

      await userEvent.keyboard('{End}');
      await expect.poll(() => isAtEnd(sheet.content)).toBe(true);
    });
  });
});

type Move = readonly [
  way: string,
  move: (sheet: Sheet) => Promise<void> | void,
];

function createPlace({ row }: Sheet): HTMLElement {
  const place = document.createElement('div');
  place.style.cssText = row.style.cssText;
  document.body.append(place);

  return place;
}

const MOVES: readonly Move[] = [
  [
    'appended to another layout',
    (sheet) => {
      createPlace(sheet).append(sheet.host);
    },
  ],
  [
    'removed, and connected again a frame later',
    async (sheet) => {
      sheet.host.remove();
      await nextFrame();
      createPlace(sheet).append(sheet.host);
    },
  ],
];

describe('mx-side-sheet move or removal (S21)', () => {
  it.each(MOVES)(
    'should keep a standard sheet open, at its width with no motion, when it is %s',
    async (_way, move) => {
      const sheet = await createSheet();
      await open(sheet, false);
      await move(sheet);
      const state = [
        sheet.host.open,
        boxOf(sheet).width,
        animations(sheet).length,
      ];
      await nextFrame();
      await nextFrame();
      const later = [boxOf(sheet).width, [...sheet.events]];
      sheet.first.focus();
      sheet.host.close();
      const moving = animations(sheet).length;
      await expect.poll(() => sheet.events).toEqual(['close']);

      expect([state, later, moving, document.activeElement]).toEqual([
        [true, WIDTH, 0],
        [WIDTH, []],
        1,
        sheet.opener,
      ]);
    },
  );

  it('should read a standard sheet as open while it is out of the document', async () => {
    const sheet = await createSheet();
    await open(sheet, false);
    sheet.host.remove();

    expect(sheet.host.open).toBe(true);
  });

  it.each(MOVES)(
    'should close a modal sheet when it is %s, and open it again as a modal one',
    async (_way, move) => {
      const sheet = await createSheet();
      await open(sheet, true);
      await move(sheet);
      const state = [sheet.host.open, hasBox(sheet)];
      await expect.poll(() => sheet.events.length).toBeGreaterThan(0);
      await nextFrame();
      const events = [...sheet.events];
      await open(sheet, true);

      expect([
        state,
        events,
        sheet.host.open,
        sheet.dialog.matches(':modal'),
      ]).toEqual([[false, false], ['close'], true, true]);
    },
  );
});

describe.skipIf(!('moveBefore' in Element.prototype))(
  'mx-side-sheet moveBefore() (S21)',
  () => {
    function move(place: HTMLElement, element: Element): void {
      // Chromium draws the opening again in a parent that it hasn't styled yet.
      place.getBoundingClientRect();
      (
        place as unknown as { moveBefore: (node: Node, child: null) => void }
      ).moveBefore(element, null);
    }

    /** Whether the browser keeps a plain element's shown layer. */
    function isKept(place: HTMLElement): boolean {
      const plain = document.createElement('div');
      const root = plain.attachShadow({ mode: 'open' });
      root.innerHTML = '<div popover="manual"><dialog></dialog></div>';
      const layer = root.querySelector<HTMLElement>('div')!;
      document.body.append(plain);
      layer.showPopover();
      root.querySelector('dialog')!.showModal();
      move(place, plain);
      const kept = layer.matches(':popover-open');
      plain.remove();

      return kept;
    }

    it('should keep a standard sheet open', async () => {
      const sheet = await createSheet();
      await open(sheet, false);
      move(createPlace(sheet), sheet.host);
      const state = [
        sheet.host.open,
        boxOf(sheet).width,
        animations(sheet).length,
      ];
      await nextFrame();
      await nextFrame();

      expect([state, sheet.events]).toEqual([[true, WIDTH, 0], []]);
    });

    it('should keep a modal sheet open and modal where the browser keeps its layer, and close it otherwise', async () => {
      const sheet = await createSheet();
      const place = createPlace(sheet);
      const kept = isKept(place);
      await open(sheet, true);
      move(place, sheet.host);
      const state = [
        sheet.host.open,
        sheet.dialog.matches(':modal'),
        hasBox(sheet),
      ];
      await expect.poll(() => sheet.events).toEqual(kept ? [] : ['close']);
      await nextFrame();

      expect([state, sheet.events]).toEqual([
        [kept, kept, kept],
        kept ? [] : ['close'],
      ]);
    });
  },
);

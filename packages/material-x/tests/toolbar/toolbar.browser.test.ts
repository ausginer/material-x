import { internals } from '@ydinjs/core/element.js';
import '../../src/button/link-button.ts';
import '../../src/button/link-icon-button.ts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { nextFrame, slotChanged } from '../browser.ts';
import { SHIFT_TAB, TAB } from '../focus-indicator.ts';
import {
  control,
  focused,
  iconButton,
  renderToolbar,
  TOOLBARS,
  type ToolbarTag,
} from './toolbar.fixtures.ts';

afterEach(() => {
  document.body.replaceChildren();
});

/** Five icon buttons, A to E. */
const FIVE = ['A', 'B', 'C', 'D', 'E'].map((name) => iconButton(name)).join('');

function buttons(toolbar: Element): HTMLElement[] {
  return [...toolbar.querySelectorAll<HTMLElement>('mx-icon-button')];
}

/** Moves focus into `toolbar` with Tab from a button before it. */
async function tabInto(toolbar: Element): Promise<void> {
  const before = document.createElement('button');
  toolbar.before(before);
  before.focus();
  await userEvent.keyboard(TAB);
  before.remove();
}

/** The names of the buttons that are tab stops. */
function tabStops(toolbar: Element): string[] {
  return buttons(toolbar)
    .filter((button) => control(button).tabIndex === 0)
    .map((button) => button.getAttribute('aria-label')!);
}

describe.each(TOOLBARS)('%s', (tag: ToolbarTag) => {
  describe('role', () => {
    it('should give its internals the role toolbar, and write no role attribute', async () => {
      const toolbar = await renderToolbar(tag, FIVE);

      expect([internals(toolbar).role, toolbar.getAttribute('role')]).toEqual([
        'toolbar',
        null,
      ]);
    });
  });

  describe('keyboard', () => {
    it('should focus its first button on Tab from before it', async () => {
      const toolbar = await renderToolbar(tag, FIVE);

      await tabInto(toolbar);

      expect(focused()).toBe(buttons(toolbar)[0]);
    });

    it('should have one tab stop over its buttons', async () => {
      const toolbar = await renderToolbar(tag, FIVE);

      expect(tabStops(toolbar)).toEqual(['A']);
    });

    it('should move to the next and the previous button with ArrowRight and ArrowLeft, and wrap', async () => {
      const toolbar = await renderToolbar(tag, FIVE);
      const all = buttons(toolbar);
      await tabInto(toolbar);
      const visited: Array<Element | null> = [];

      for (const key of ['{ArrowRight}', '{ArrowLeft}', '{ArrowLeft}']) {
        // oxlint-disable-next-line no-await-in-loop
        await userEvent.keyboard(key);
        visited.push(focused());
      }

      expect(visited).toEqual([all[1], all[0], all[4]]);
    });

    it('should mirror ArrowRight and ArrowLeft in right-to-left text', async () => {
      const toolbar = await renderToolbar(tag, FIVE, 'dir="rtl"');
      const all = buttons(toolbar);
      await tabInto(toolbar);

      await userEvent.keyboard('{ArrowLeft}');

      expect(focused()).toBe(all[1]);
    });

    it('should move nothing with ArrowUp and ArrowDown', async () => {
      const toolbar = await renderToolbar(tag, FIVE);
      const all = buttons(toolbar);
      await tabInto(toolbar);

      await userEvent.keyboard('{ArrowDown}{ArrowUp}{ArrowUp}');

      expect(focused()).toBe(all[0]);
    });

    it('should move to the first and the last button with Home and End', async () => {
      const toolbar = await renderToolbar(tag, FIVE);
      const all = buttons(toolbar);
      await tabInto(toolbar);

      await userEvent.keyboard('{End}');
      const atEnd = focused();
      await userEvent.keyboard('{Home}');

      expect([atEnd, focused()]).toEqual([all[4], all[0]]);
    });

    it('should skip a disabled button and a hidden one', async () => {
      const toolbar = await renderToolbar(
        tag,
        [
          iconButton('A'),
          iconButton('B', 'disabled'),
          iconButton('C', 'hidden'),
          iconButton('D'),
        ].join(''),
      );
      const all = buttons(toolbar);
      await tabInto(toolbar);

      await userEvent.keyboard('{ArrowRight}');

      expect(focused()).toBe(all[3]);
    });

    it('should focus nothing on focus() of a disabled link button', async () => {
      const toolbar = await renderToolbar(
        tag,
        '<mx-link-button href="#a">A</mx-link-button><mx-link-button href="#b" disabled>B</mx-link-button>',
      );

      (toolbar.lastElementChild as HTMLElement).focus();

      expect(focused()).toBe(document.body);
    });

    it('should leave on Tab from any button, and enter again at the button that had focus last', async () => {
      const toolbar = await renderToolbar(tag, FIVE);
      const after = document.createElement('button');
      toolbar.after(after);
      const all = buttons(toolbar);
      await tabInto(toolbar);
      await userEvent.keyboard('{ArrowRight}{ArrowRight}');

      await userEvent.keyboard(TAB);
      const left = focused();
      await userEvent.keyboard(SHIFT_TAB);

      expect([left, focused()]).toEqual([after, all[2]]);
    });

    it('should fire one click on the focused button for Enter and for Space', async () => {
      const toolbar = await renderToolbar(tag, FIVE);
      const click = vi.fn<() => void>();
      buttons(toolbar)[1]!.addEventListener('click', click);
      await tabInto(toolbar);
      await userEvent.keyboard('{ArrowRight}');

      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard(' ');

      expect(click).toHaveBeenCalledTimes(2);
    });

    it("should change no switch button's checked", async () => {
      const toolbar = await renderToolbar(
        tag,
        '<mx-switch-icon-button aria-label="A"><mx-icon>star</mx-icon></mx-switch-icon-button><mx-switch-icon-button aria-label="B"><mx-icon>star</mx-icon></mx-switch-icon-button>',
      );
      const switches = [...toolbar.querySelectorAll('mx-switch-icon-button')];
      await tabInto(toolbar);

      await userEvent.keyboard('{ArrowRight}{ArrowLeft}');

      expect(switches.map((element) => element.checked)).toEqual([
        false,
        false,
      ]);
    });
  });

  describe('other controls', () => {
    const MIXED = `${iconButton('A')}<mx-text-field label="Find" aria-label="Find"></mx-text-field>${iconButton('B')}<mx-connected-button-group><mx-switch-icon-button value="x" aria-label="X"><mx-icon>star</mx-icon></mx-switch-icon-button><mx-switch-icon-button value="y" aria-label="Y"><mx-icon>star</mx-icon></mx-switch-icon-button></mx-connected-button-group>${iconButton('C')}`;

    it('should leave a text field and a connected group their own tab stops, in document order', async () => {
      const toolbar = await renderToolbar(tag, MIXED);
      const field = toolbar.querySelector('mx-text-field')!;
      const [x] = toolbar.querySelectorAll('mx-switch-icon-button');
      await tabInto(toolbar);
      const visited = [focused()];

      for (let index = 0; index < 2; index += 1) {
        // oxlint-disable-next-line no-await-in-loop
        await userEvent.keyboard(TAB);
        visited.push(focused());
      }

      expect(visited).toEqual([buttons(toolbar)[0], field, x]);
    });

    it('should skip the text field and the group with the arrows', async () => {
      const toolbar = await renderToolbar(tag, MIXED);
      const all = buttons(toolbar);
      await tabInto(toolbar);

      await userEvent.keyboard('{ArrowRight}');
      const second = focused();
      await userEvent.keyboard('{ArrowRight}');

      expect([second, focused()]).toEqual([all[1], all[2]]);
    });

    it("should leave the arrows and Home and End in a text field to the field's caret", async () => {
      const toolbar = await renderToolbar(tag, MIXED);
      const field = toolbar.querySelector('mx-text-field')!;
      const input = field.shadowRoot!.querySelector('input')!;
      field.focus();
      await userEvent.keyboard('abc');

      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
      const caret = input.selectionStart;
      await userEvent.keyboard('{Home}');
      const home = input.selectionStart;
      await userEvent.keyboard('{End}{ArrowRight}');

      expect([caret, home, input.selectionStart, focused()]).toEqual([
        1,
        0,
        3,
        field,
      ]);
    });

    it('should leave the arrows in a connected group to the group', async () => {
      const toolbar = await renderToolbar(tag, MIXED);
      const [x, y] = toolbar.querySelectorAll('mx-switch-icon-button');
      x!.focus();

      await userEvent.keyboard('{ArrowRight}');

      expect(focused()).toBe(y);
    });
  });

  describe('hold', () => {
    it('should reach a button added to it with the arrows', async () => {
      const toolbar = await renderToolbar(tag, iconButton('A'));
      toolbar.insertAdjacentHTML('beforeend', iconButton('B'));
      await slotChanged();
      await tabInto(toolbar);

      await userEvent.keyboard('{ArrowRight}');

      expect(focused()).toBe(buttons(toolbar)[1]);
    });

    it('should give a removed button its own tab stop back', async () => {
      const toolbar = await renderToolbar(tag, FIVE);
      const removed = buttons(toolbar)[2]!;
      const before = control(removed).getAttribute('tabindex');

      removed.remove();
      document.body.append(removed);
      await slotChanged();

      expect([before, control(removed).getAttribute('tabindex')]).toEqual([
        '-1',
        null,
      ]);
    });

    it.each(['mx-link-icon-button', 'mx-link-button'] as const)(
      'should give %s, disabled while it holds it, then moved out and enabled, its own tab stop back',
      async (linkTag) => {
        const toolbar = await renderToolbar(
          tag,
          `${iconButton('A')}<${linkTag} href="#l" aria-label="L">L</${linkTag}>`,
        );
        const link = toolbar.querySelector(linkTag)!;
        const before = control(link).getAttribute('tabindex');

        link.disabled = true;
        await nextFrame();
        document.body.append(link);
        await slotChanged();
        link.disabled = false;
        const start = document.createElement('button');
        link.before(start);
        start.focus();
        await userEvent.keyboard(TAB);

        expect([
          before,
          control(link).getAttribute('tabindex'),
          focused() === link,
        ]).toEqual(['-1', null, true]);
      },
    );

    it("should give a button moved into another toolbar that toolbar's tab stop", async () => {
      const first = await renderToolbar(tag, FIVE);
      const second = await renderToolbar(tag, iconButton('F'));
      const moved = buttons(first)[0]!;

      second.append(moved);
      await slotChanged();
      await nextFrame();

      expect([tabStops(first), tabStops(second)]).toEqual([['B'], ['F']]);
    });

    it('should hold buttons defined before it the same way', async () => {
      const frame = document.createElement('div');
      const name = `${tag}-late-${Math.random().toString(36).slice(2)}`;
      frame.innerHTML = `<${name} aria-label="Actions">${FIVE}</${name}>`;
      document.body.append(frame);
      const Toolbar = customElements.get(tag)!;
      customElements.define(name, class extends Toolbar {});
      await nextFrame();
      await nextFrame();

      expect(tabStops(frame.firstElementChild!)).toEqual(['A']);
    });
  });
});

describe('mx-floating-toolbar', () => {
  describe('orientation', () => {
    it("should give its internals' ariaOrientation its layout, through a change", async () => {
      const toolbar = await renderToolbar('mx-floating-toolbar', FIVE);
      const before = internals(toolbar).ariaOrientation;

      toolbar.setAttribute('layout', 'vertical');

      expect([before, internals(toolbar).ariaOrientation]).toEqual([
        'horizontal',
        'vertical',
      ]);
    });
  });

  describe('keyboard, vertical', () => {
    it.each(['ltr', 'rtl'])(
      'should move with ArrowDown and ArrowUp and wrap, and move nothing with ArrowLeft and ArrowRight, in %s text',
      async (dir) => {
        const toolbar = await renderToolbar(
          'mx-floating-toolbar',
          FIVE,
          `layout="vertical" dir="${dir}"`,
        );
        const all = buttons(toolbar);
        await tabInto(toolbar);
        const visited: Array<Element | null> = [];

        for (const key of [
          '{ArrowDown}',
          '{ArrowLeft}',
          '{ArrowRight}',
          '{ArrowUp}',
          '{ArrowUp}',
        ]) {
          // oxlint-disable-next-line no-await-in-loop
          await userEvent.keyboard(key);
          visited.push(focused());
        }

        expect(visited).toEqual([all[1], all[1], all[1], all[0], all[4]]);
      },
    );

    it('should change its keys at the next press after a change of layout', async () => {
      const toolbar = await renderToolbar('mx-floating-toolbar', FIVE);
      const all = buttons(toolbar);
      await tabInto(toolbar);

      toolbar.setAttribute('layout', 'vertical');
      await userEvent.keyboard('{ArrowRight}{ArrowDown}');

      expect(focused()).toBe(all[1]);
    });
  });
});

describe.runIf(server.browser === 'chromium')("Chromium's tree", () => {
  it.each([
    ['mx-docked-toolbar', '', 'horizontal'],
    ['mx-floating-toolbar', '', 'horizontal'],
    ['mx-floating-toolbar', 'layout="vertical"', 'vertical'],
  ] as const)(
    'should expose %s %s as a toolbar named by its aria-label, %s',
    async (tag, attributes, orientation) => {
      const toolbar = await renderToolbar(tag, FIVE, attributes);
      toolbar.parentElement!.id = 'tree';

      const tree = await commands.readAccessibilityTree('#tree');
      const [node] = tree.children;

      expect([node!.role, node!.name, node!.properties['orientation']]).toEqual(
        ['toolbar', 'Actions', orientation],
      );
    },
  );
});

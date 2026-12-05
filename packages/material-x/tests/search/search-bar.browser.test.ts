import { describe, expect, it, vi, type Mock } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import { focusFirst, TAB } from '../focus-indicator.ts';
import { findRole } from './search.a11y.ts';
import { createBar, createPageText, part } from './search.fixtures.ts';

describe('mx-search-bar button', () => {
  it('should be one tab stop', async () => {
    const { container, button } = await createBar({ trail: '⌘K' });
    const after = document.createElement('button');
    container.after(after);
    await focusFirst(container);
    const first = button.matches(':focus');
    await userEvent.keyboard(TAB);

    expect([first, document.activeElement]).toEqual([true, after]);
  });

  it('should be a button that opens a dialog', async () => {
    const { button } = await createBar();

    expect([
      button.localName,
      button.type,
      button.getAttribute('aria-haspopup'),
    ]).toEqual(['button', 'button', 'dialog']);
  });

  it('should hold the icon, the text and the trail in the button', async () => {
    const { bar, button } = await createBar({ trail: '⌘K' });

    expect(
      [part(bar, '.icon'), part(bar, '.label'), part(bar, '.trail')].map(
        (slot) => slot.parentElement,
      ),
    ).toEqual([button, button, button]);
  });

  it('should pass the host’s aria-label to the button', async () => {
    const { bar, button } = await createBar();
    bar.setAttribute('aria-label', 'Search the site');
    await nextFrame();

    expect(button.getAttribute('aria-label')).toBe('Search the site');
  });

  it.each([
    ['aria-labelledby', 'ariaLabelledByElements'],
    ['aria-describedby', 'ariaDescribedByElements'],
  ] as const)(
    'should give the button the elements that the host’s %s references',
    async (name, property) => {
      const { container, bar, button } = await createBar();
      const text = createPageText('bar-reference', 'Site search');
      container.before(text);
      bar.setAttribute(name, text.id);
      await nextFrame();

      expect(button[property]).toEqual([text]);
    },
  );

  it('should pass the host’s aria-keyshortcuts to the button', async () => {
    const { bar, button } = await createBar();
    bar.setAttribute('aria-keyshortcuts', 'Meta+K');
    await nextFrame();

    expect(button.getAttribute('aria-keyshortcuts')).toBe('Meta+K');
  });

  it('should focus the button on the host’s focus()', async () => {
    const { bar, button } = await createBar();
    bar.focus();

    expect(button.matches(':focus')).toBe(true);
  });
});

describe('mx-search-bar activation', () => {
  it.each(['{Enter}', ' '])('should fire one click on %s', async (key) => {
    const { container, bar } = await createBar();
    const click: Mock<EventListener> = vi.fn();
    bar.addEventListener('click', click);
    await focusFirst(container);
    await userEvent.keyboard(key);

    expect(click).toHaveBeenCalledOnce();
  });

  it.each(['icon', 'text', 'trail'] as const)(
    'should fire one click on a click on the %s',
    async (target) => {
      const { bar, button } = await createBar({ trail: '⌘K' });
      // The button is on the click's path when the click is the button's.
      const onPath: boolean[] = [];
      bar.addEventListener('click', (event) => {
        onPath.push(event.composedPath().includes(button));
      });
      const element =
        target === 'icon'
          ? bar.querySelector('mx-icon')!
          : target === 'trail'
            ? bar.querySelector('kbd')!
            : part(bar, '.label');
      await userEvent.click(element);

      expect(onPath).toEqual([true]);
    },
  );
});

// The rows read Chromium's tree, the only one a row can read.
describe.runIf(server.browser === 'chromium')(
  'mx-search-bar accessibility tree',
  () => {
    it('should expose a button named by its text, without the hidden trail', async () => {
      const { bar } = await createBar({ trail: '⌘K' });
      bar.id = 'bar';
      bar.setAttribute('aria-keyshortcuts', 'Meta+K');
      await nextFrame();
      const button = findRole(
        await commands.readAccessibilityTree('#bar'),
        'button',
      )!;

      expect({
        name: button.name,
        haspopup: button.properties['hasPopup'],
        keyshortcuts: button.properties['keyshortcuts'],
      }).toEqual({
        name: 'Search',
        haspopup: 'dialog',
        keyshortcuts: 'Meta+K',
      });
    });

    it('should name the button by the heading that the host’s aria-labelledby references', async () => {
      const { container, bar } = await createBar({ trail: '⌘K' });
      container.before(createPageText('bar-heading', 'Site search', 'h2'));
      bar.id = 'bar';
      bar.setAttribute('aria-labelledby', 'bar-heading');
      await nextFrame();
      const button = findRole(
        await commands.readAccessibilityTree('#bar'),
        'button',
      )!;

      expect(button.name).toBe('Site search');
    });

    it('should name the button by the host’s aria-label', async () => {
      const { bar } = await createBar({ trail: '⌘K' });
      bar.id = 'bar';
      bar.setAttribute('aria-label', 'Search the site');
      await nextFrame();
      const button = findRole(
        await commands.readAccessibilityTree('#bar'),
        'button',
      )!;

      expect(button.name).toBe('Search the site');
    });
  },
);

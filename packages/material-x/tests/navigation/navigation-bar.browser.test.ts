import { internals } from '@ydinjs/core/element.js';
import { describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import type NavigationBar from '../../src/navigation/navigation-bar.ts';
import { slotChanged } from '../browser.ts';
import { createBar } from './navigation.fixtures.ts';

function layoutStates(item: HTMLElement): readonly boolean[] {
  return [
    item.matches(':not(:state(layout-horizontal))'),
    item.matches(':state(layout-horizontal)'),
  ];
}

describe('mx-navigation-bar layout', () => {
  it('should give its items the vertical state by default', async () => {
    const { items } = await createBar();

    expect(items.map(layoutStates)).toEqual(items.map(() => [true, false]));
  });

  it('should give its items the horizontal state with layout="horizontal"', async () => {
    const { items } = await createBar({ layout: 'horizontal' });

    expect(items.map(layoutStates)).toEqual(items.map(() => [false, true]));
  });

  it('should follow a change of layout', async () => {
    const { bar, items } = await createBar();

    bar.setAttribute('layout', 'horizontal');
    const horizontal = items.map(layoutStates);
    bar.removeAttribute('layout');

    expect([horizontal, items.map(layoutStates)]).toEqual([
      items.map(() => [false, true]),
      items.map(() => [true, false]),
    ]);
  });

  it('should give a moved item the layout of its new bar', async () => {
    const { items } = await createBar();
    const { bar: other } = await createBar({
      layout: 'horizontal',
      labels: [],
    });
    const item = items[0]!;

    other.append(item);
    await slotChanged();

    expect(layoutStates(item)).toEqual([false, true]);
  });

  it('should give an item added later the layout', async () => {
    const { bar, items } = await createBar({ layout: 'horizontal' });
    const item = items[0]!.cloneNode(true) as HTMLElement;

    bar.append(item);
    await slotChanged();

    expect(layoutStates(item)).toEqual([false, true]);
  });
});

describe('mx-navigation-bar landmark', () => {
  it('should give the navigation role through its internals, and no role attribute', async () => {
    const { bar } = await createBar();

    expect([
      internals(bar as NavigationBar).role,
      bar.getAttribute('role'),
    ]).toEqual(['navigation', null]);
  });

  // The tree is read through CDP, which Playwright opens only in Chromium.
  // Firefox's and WebKit's trees are read by the feature proof's probe.
  describe.runIf(server.browser === 'chromium')(
    "Chromium's accessibility tree",
    () => {
      it('should have the bar as navigation, named by its aria-label', async () => {
        const { bar } = await createBar();
        bar.id = 'bar';

        const { role, name } = await commands.readAccessibilityTree('#bar');

        expect({ role, name }).toEqual({ role: 'navigation', name: 'Main' });
      });
    },
  );
});

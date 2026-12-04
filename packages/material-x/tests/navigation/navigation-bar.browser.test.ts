import { describe, expect, it } from 'vitest';
import { contextResolved } from '../browser.ts';
import { createBar } from './navigation.fixtures.ts';

function layoutStates(item: HTMLElement): readonly boolean[] {
  return [item.matches(':state(vertical)'), item.matches(':state(horizontal)')];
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
    await contextResolved();

    expect(layoutStates(item)).toEqual([false, true]);
  });

  it('should give an item added later the layout', async () => {
    const { bar, items } = await createBar({ layout: 'horizontal' });
    const item = items[0]!.cloneNode(true) as HTMLElement;

    bar.append(item);
    await contextResolved();

    expect(layoutStates(item)).toEqual([false, true]);
  });
});

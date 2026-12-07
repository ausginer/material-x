// #617's feature proof: whether the stale durations that the headers of
// tests/select/select-motion.browser.test.ts and
// tests/navigation/navigation-item-reduced-motion.browser.test.ts describe
// are #401's fault. Copied into packages/material-x/tests/ only while it runs.
// Each case prints a PROBE line and asserts nothing.
import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../src/select/select.ts';
import type Select from '../src/select/select.ts';
import { nextFrame } from './browser.ts';
import {
  createBar,
  fillScale,
  fillTransition,
  selectFromComputedStyle,
} from './navigation/navigation.fixtures.ts';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function createSelect(): Select {
  const select = document.createElement('mx-select');
  for (const label of ['Apple', 'Banana']) {
    const option = document.createElement('mx-option');
    option.textContent = label;
    select.append(option);
  }
  document.body.append(select);
  return select;
}

const menuOf = (select: Select) =>
  select.shadowRoot!.querySelector<HTMLElement>('[part=menu]')!;

afterEach(async () => {
  await commands.emulateReducedMotion(false);
  document.body.replaceChildren();
});

describe('reviewer probe: stale durations', () => {
  it.each(['removed', 'kept connected'] as const)(
    'select: a popover animation ran, the earlier select %s, reduced motion on, a new select opens',
    async (earlierState) => {
      await commands.emulateReducedMotion(false);
      const earlier = createSelect();
      await nextFrame();
      earlier.focus();
      await userEvent.keyboard('{ArrowDown}');
      await wait(600);
      await userEvent.keyboard('{Escape}');
      await wait(600);
      if (earlierState === 'removed') earlier.remove();
      await commands.emulateReducedMotion(true);
      const select = createSelect();
      await nextFrame();
      await nextFrame();
      select.focus();
      await userEvent.keyboard('{ArrowDown}');
      const menu = getComputedStyle(menuOf(select));
      console.log(
        `PROBE select, earlier ${earlierState}: ${JSON.stringify({
          menuAnimation: menu.animationDuration,
          menuTransition: menu.transitionDuration,
          arrowTransition: getComputedStyle(select, '::after')
            .transitionDuration,
        })}`,
      );
      expect(true).toBe(true);
    },
  );

  it.each(['removed', 'kept connected'] as const)(
    "navigation item: the fill's transition ran, the earlier bar %s, reduced motion on, a new bar's item is selected",
    async (earlierState) => {
      await commands.emulateReducedMotion(false);
      const earlier = await createBar();
      selectFromComputedStyle(earlier.items[1]!);
      await wait(600);
      if (earlierState === 'removed') earlier.bar.remove();
      await commands.emulateReducedMotion(true);
      const { items } = await createBar();
      const item = items[1]!;
      selectFromComputedStyle(item);
      console.log(
        `PROBE navigation item, earlier ${earlierState}: ${JSON.stringify({
          fillTransition: fillTransition(item) ? 'running' : 'none',
          fillScale: fillScale(item),
        })}`,
      );
      expect(true).toBe(true);
    },
  );
});

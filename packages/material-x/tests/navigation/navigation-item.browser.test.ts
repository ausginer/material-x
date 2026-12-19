import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { slotChanged, nextFrame, resolveComputed } from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import {
  addBadge,
  anchorOf,
  createBar,
  createRail,
  fillScale,
  fillTransition,
  iconOf,
  indicatorOf,
  selectFromComputedStyle,
} from './navigation.fixtures.ts';

afterEach(() => {
  history.replaceState(null, '', location.pathname + location.search);
});

describe('mx-navigation-item link', () => {
  it('should give its anchor its href', async () => {
    const { items } = await createBar();

    expect(anchorOf(items[0]!).getAttribute('href')).toBe('#home');
  });

  it('should follow a change of href', async () => {
    const { items } = await createBar();

    items[0]!.setAttribute('href', '#elsewhere');

    expect(anchorOf(items[0]!).getAttribute('href')).toBe('#elsewhere');
  });

  it('should remove the href of its anchor when its href is removed', async () => {
    const { items } = await createBar();

    items[0]!.removeAttribute('href');

    expect(anchorOf(items[0]!).hasAttribute('href')).toBe(false);
  });

  it('should give its anchor its target, and follow its changes and removal', async () => {
    const { items } = await createBar();
    const anchor = anchorOf(items[0]!);
    const targets: string[] = [];

    items[0]!.setAttribute('target', '_blank');
    targets.push(anchor.target);
    items[0]!.setAttribute('target', '_self');
    targets.push(anchor.target);
    items[0]!.removeAttribute('target');
    targets.push(anchor.target);

    expect(targets).toEqual(['_blank', '_self', '']);
  });

  it('should give a selected item’s anchor aria-current="page"', async () => {
    const { items } = await createBar({ selected: 1 });

    expect(
      items.map((item) => anchorOf(item).getAttribute('aria-current')),
    ).toEqual([null, 'page', null, null]);
  });

  it('should remove aria-current when selected is removed', async () => {
    const { items } = await createBar({ selected: 1 });

    items[1]!.removeAttribute('selected');

    expect(anchorOf(items[1]!).hasAttribute('aria-current')).toBe(false);
  });

  it('should have the selected state while selected', async () => {
    const { items } = await createBar({ selected: 1 });
    const before = items[1]!.matches(':state(selected)');

    items[1]!.removeAttribute('selected');

    expect([before, items[1]!.matches(':state(selected)')]).toEqual([
      true,
      false,
    ]);
  });

  it('should be a link named by its label', async () => {
    await createBar();

    await expect
      .element(page.getByRole('link', { name: 'Search' }))
      .toHaveAttribute('href', '#search');
  });

  it('should be named by its label, then its badge’s text', async () => {
    const { items } = await createBar();
    addBadge(items[1]!, '3');

    await expect
      .element(page.getByRole('link', { name: 'Search 3' }))
      .toHaveAttribute('href', '#search');
  });

  it('should be named by its label, then its badge’s label', async () => {
    const { items } = await createBar();
    addBadge(items[1]!, '3').setAttribute('label', '3 unread');

    await expect
      .element(page.getByRole('link', { name: 'Search 3 unread' }))
      .toHaveAttribute('href', '#search');
  });
});

describe('mx-navigation-item layout', () => {
  it('should take the vertical layout when moved from a horizontal bar to a collapsed rail', async () => {
    const { items } = await createBar({ layout: 'horizontal' });
    const { rail } = await createRail({ labels: [] });
    const item = items[0]!;
    const before = item.matches(':state(layout-horizontal)');

    rail.append(item);
    await slotChanged();

    expect([
      before,
      item.matches(':not(:state(layout-horizontal))'),
      item.matches(':state(layout-horizontal)'),
    ]).toEqual([true, true, false]);
  });
});

describe('mx-navigation-item focus', () => {
  // Firefox doesn't delegate focus from a host whose box is `display:
  // contents` (`repo:RF-33`), so the item forwards `focus()` (#622).
  it('should focus its anchor on the host’s focus(), in a rail and in a bar', async () => {
    const { items: railItems } = await createRail();
    const { items: barItems } = await createBar();
    const focused = (item: HTMLElement) => {
      item.focus();

      return {
        active: document.activeElement === item,
        anchor: item.shadowRoot!.activeElement === anchorOf(item),
      };
    };

    expect(document.activeElement).toBe(document.body);
    expect({
      rail: focused(railItems[1]!),
      bar: focused(barItems[1]!),
    }).toEqual({
      rail: { active: true, anchor: true },
      bar: { active: true, anchor: true },
    });
  });
});

describe('mx-navigation-item keyboard', () => {
  it('should visit the items in order with Tab, one stop each', async () => {
    const { items } = await createBar();
    const before = document.createElement('button');
    document.body.prepend(before);
    before.focus();
    const visited: boolean[] = [];

    for (const item of items) {
      // oxlint-disable-next-line no-await-in-loop
      await userEvent.keyboard(TAB);
      visited.push(document.activeElement === item);
    }

    expect(visited).toEqual(items.map(() => true));
  });

  it('should follow the link with Enter', async () => {
    const { items } = await createBar();
    anchorOf(items[2]!).focus();

    await userEvent.keyboard('{Enter}');
    await nextFrame();

    expect(location.hash).toBe('#inbox');
  });

  it('should not follow the link with Space, and leave its default alone', async () => {
    const { items } = await createBar();
    const prevented: boolean[] = [];
    const record = (event: KeyboardEvent) => {
      prevented.push(event.defaultPrevented);
    };
    addEventListener('keydown', record);
    addEventListener('keyup', record);
    anchorOf(items[2]!).focus();

    try {
      await userEvent.keyboard(' ');
      await nextFrame();
    } finally {
      removeEventListener('keydown', record);
      removeEventListener('keyup', record);
    }

    expect([location.hash, prevented]).toEqual(['', [false, false]]);
  });

  it('should not change its own selected when activated', async () => {
    const { items } = await createBar({ selected: 0 });
    anchorOf(items[2]!).focus();

    await userEvent.keyboard('{Enter}');
    await userEvent.click(anchorOf(items[3]!));

    expect(items.map((item) => item.hasAttribute('selected'))).toEqual([
      true,
      false,
      false,
      false,
    ]);
  });
});

/** The fill's drawn box along the inline axis, from its scale and origin. */
function fillSpan(item: HTMLElement): readonly [start: number, end: number] {
  const indicator = indicatorOf(item);
  const { left, width } = indicator.getBoundingClientRect();
  const origin = Number.parseFloat(
    getComputedStyle(indicator, '::before').transformOrigin,
  );
  const [x] = fillScale(item);
  return [left + origin * (1 - x), left + origin + (width - origin) * x];
}

/** Rounds a position to 1/100px, below the precision of the engine's layout. */
function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function centerX(element: Element): number {
  const { left, width } = element.getBoundingClientRect();
  return left + width / 2;
}

describe('mx-navigation-item selection motion', () => {
  it('should grow the indicator on the inline axis only, from the icon’s centre', async () => {
    const { items } = await createBar();
    const item = items[1]!;

    selectFromComputedStyle(item);
    const transition = fillTransition(item);
    transition?.pause();
    const duration = Number(transition?.effect?.getTiming().duration);
    transition!.currentTime = duration / 2;
    const [, y] = fillScale(item);
    const [start, end] = fillSpan(item);

    expect({
      started: transition !== undefined,
      block: y,
      center: round((start + end) / 2),
    }).toEqual({
      started: true,
      block: 1,
      center: round(centerX(iconOf(item))),
    });
  });

  /*
   * At a tenth of the duration, both spatial pairs' curves are near 0.40. The
   * expressive pair overshoots 1 after 28% of the duration, so a later
   * reading wouldn't bound the inline scale below 1.
   */
  it('should have grown the indicator only partly on the inline axis at a tenth of its duration', async () => {
    const { items } = await createBar();
    const item = items[1]!;

    selectFromComputedStyle(item);
    const transition = fillTransition(item)!;
    transition.pause();
    transition.currentTime =
      Number(transition.effect!.getTiming().duration) / 10;
    const [x, y] = fillScale(item);

    expect({ block: y, inline: x > 0 && x < 1 }).toEqual({
      block: 1,
      inline: true,
    });
  });

  it('should take the expressive fast spatial duration and easing', async () => {
    const { items } = await createBar({ selected: 1 });
    const style = getComputedStyle(indicatorOf(items[1]!), '::before');

    expect([
      style.transitionDuration,
      style.transitionTimingFunction,
    ]).toStrictEqual([
      resolveComputed(
        'transition-duration',
        motionEffects['expressive.fast-spatial.duration'],
      ),
      resolveComputed(
        'transition-timing-function',
        motionEffects['expressive.fast-spatial'],
      ),
    ]);
  });

  it.each(['ltr', 'rtl'] as const)(
    'should grow a horizontal indicator from the icon’s centre in %s',
    async (dir) => {
      const { items } = await createBar({ layout: 'horizontal', dir });
      const item = items[1]!;

      selectFromComputedStyle(item);
      const transition = fillTransition(item)!;
      transition.pause();
      transition.currentTime = 0;
      const [start, end] = fillSpan(item);

      const center = round(centerX(iconOf(item)));

      expect([round(start), round(end)]).toEqual([center, center]);
    },
  );
});

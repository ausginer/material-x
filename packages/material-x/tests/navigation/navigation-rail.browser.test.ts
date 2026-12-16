import { internals } from '@ydinjs/core/element.js';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import type NavigationRail from '../../src/navigation/navigation-rail.ts';
import { slotChanged, nextFrame, resolveComputed } from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import {
  anchorOf,
  createItem,
  createRail,
  iconOf,
  labelRect,
  setExpanded,
  widthTransition,
} from './navigation.fixtures.ts';

afterEach(async () => {
  history.replaceState(null, '', location.pathname + location.search);
  await commands.pointerRelease().catch(() => {});
});

function layoutStates(item: HTMLElement): readonly boolean[] {
  return [
    item.matches(':not(:state(layout-horizontal))'),
    item.matches(':state(layout-horizontal)'),
  ];
}

const VERTICAL = [true, false];
const HORIZONTAL = [false, true];

describe('mx-navigation-rail layout', () => {
  it('should give its items the vertical state while collapsed', async () => {
    const { items } = await createRail();

    expect(items.map(layoutStates)).toEqual(items.map(() => VERTICAL));
  });

  it('should give its items the horizontal state while expanded', async () => {
    const { items } = await createRail({ expanded: true });

    expect(items.map(layoutStates)).toEqual(items.map(() => HORIZONTAL));
  });

  it('should follow a change of expanded at once', async () => {
    const { rail, items } = await createRail();

    rail.toggleAttribute('expanded', true);
    const expanded = items.map(layoutStates);
    rail.toggleAttribute('expanded', false);

    expect([expanded, items.map(layoutStates)]).toEqual([
      items.map(() => HORIZONTAL),
      items.map(() => VERTICAL),
    ]);
  });

  it('should give an item appended to an expanded rail the horizontal state', async () => {
    const { rail } = await createRail({ expanded: true });
    const item = createItem('Later');

    rail.append(item);
    await slotChanged();

    expect(layoutStates(item)).toEqual(HORIZONTAL);
  });

  it('should give its items their layout from the parsed expanded attribute', async () => {
    const host = document.createElement('div');
    host.innerHTML =
      '<mx-navigation-rail aria-label="Main" expanded><mx-navigation-item href="#a">A</mx-navigation-item></mx-navigation-rail>';
    document.body.append(host);
    await slotChanged();

    expect(layoutStates(host.querySelector('mx-navigation-item')!)).toEqual(
      HORIZONTAL,
    );
  });

  it('should have no layout attribute or property', async () => {
    const { rail, items } = await createRail();

    rail.setAttribute('layout', 'horizontal');

    expect(['layout' in rail, items.map(layoutStates)]).toEqual([
      false,
      items.map(() => VERTICAL),
    ]);
  });
});

/** Each attribute of each element, by name. */
function attributesOf(
  elements: readonly HTMLElement[],
): ReadonlyArray<Readonly<Record<string, string>>> {
  return elements.map((element) =>
    Object.fromEntries(
      element
        .getAttributeNames()
        .map((name) => [name, element.getAttribute(name)!]),
    ),
  );
}

describe('mx-navigation-rail state', () => {
  it.each([false, true])(
    'should leave expanded %s when the menu button and the FAB are activated',
    async (expanded) => {
      const { rail, menu, fab } = await createRail({
        expanded,
        menu: true,
        fab: true,
      });

      await userEvent.click(menu!.shadowRoot!.querySelector('button')!);
      await userEvent.click(fab!.shadowRoot!.querySelector('button')!);

      expect(rail.hasAttribute('expanded')).toBe(expanded);
    },
  );

  it('should change no attribute of the slotted elements when expanded changes', async () => {
    const { rail, items, menu, fab } = await createRail({
      menu: true,
      fab: true,
      selected: 1,
    });
    const elements = [menu!, fab!, ...items];
    const before = attributesOf(elements);

    await setExpanded(rail, true);
    const expanded = attributesOf(elements);
    await setExpanded(rail, false);

    expect([expanded, attributesOf(elements)]).toEqual([before, before]);
  });
});

describe('mx-navigation-rail landmark', () => {
  it('should give the navigation role through its internals, and no role attribute', async () => {
    const { rail } = await createRail();

    expect([
      internals(rail as NavigationRail).role,
      rail.getAttribute('role'),
    ]).toEqual(['navigation', null]);
  });

  // The tree is read through CDP, which Playwright opens only in Chromium.
  // Firefox's and WebKit's trees are read by the feature proof's probe.
  describe.runIf(server.browser === 'chromium')(
    "Chromium's accessibility tree",
    () => {
      it('should have the rail as navigation, named by its aria-label', async () => {
        const { rail } = await createRail();
        rail.id = 'rail';

        const { role, name } = await commands.readAccessibilityTree('#rail');

        expect({ role, name }).toEqual({ role: 'navigation', name: 'Main' });
      });
    },
  );
});

describe('mx-navigation-rail keyboard', () => {
  it.each([false, true])(
    'should visit the menu, the FAB, then each item with Tab, one stop each, expanded %s',
    async (expanded) => {
      const { rail, items, menu, fab } = await createRail({
        expanded,
        menu: true,
        fab: true,
      });
      const before = document.createElement('button');
      rail.before(before);
      before.focus();
      const order = [menu!, fab!, ...items];
      const visited: Element[] = [];

      for (const _ of order) {
        // oxlint-disable-next-line no-await-in-loop
        await userEvent.keyboard(TAB);
        visited.push(document.activeElement!);
      }

      expect(visited).toEqual(order);
    },
  );

  it.each(['{ArrowDown}', '{ArrowUp}', '{ArrowRight}', '{ArrowLeft}'])(
    'should not move focus with %s',
    async (key) => {
      const { items } = await createRail();
      anchorOf(items[1]!).focus();

      await userEvent.keyboard(key);

      expect(document.activeElement).toBe(items[1]);
    },
  );
});

describe('mx-navigation-rail expanded target', () => {
  it.each(['ltr', 'rtl'] as const)(
    'should follow the link with a click past the indicator, %s',
    async (dir) => {
      const { rail, items } = await createRail({ expanded: true, dir });
      const box = rail.getBoundingClientRect();
      const anchor = anchorOf(items[2]!).getBoundingClientRect();
      // 2px from the rail's inline end, past the indicator's end.
      const x = dir === 'rtl' ? box.left + 2 : box.right - 2;

      await commands.pointerPress(x, anchor.top + anchor.height / 2);
      await commands.pointerRelease();
      await nextFrame();

      expect(location.hash).toBe('#inbox');
    },
  );
});

describe('mx-navigation-rail width transition', () => {
  async function resolveWidths(): Promise<readonly [number, number]> {
    const { values } = await commands.resolveMaterialTokens({
      tokens: [
        'md.comp.nav-rail.collapsed.container.width',
        'md.comp.nav-rail.expanded.container.width.minimum',
      ],
    });
    return [
      Number.parseFloat(
        String(values['md.comp.nav-rail.collapsed.container.width']),
      ),
      Number.parseFloat(
        String(values['md.comp.nav-rail.expanded.container.width.minimum']),
      ),
    ];
  }

  it('should take the expressive default spatial duration and easing', async () => {
    const { rail } = await createRail();
    const style = getComputedStyle(rail);

    expect([
      style.transitionDuration,
      style.transitionTimingFunction,
    ]).toStrictEqual([
      resolveComputed(
        'transition-duration',
        motionEffects['expressive.default-spatial.duration'],
      ),
      resolveComputed(
        'transition-timing-function',
        motionEffects['expressive.default-spatial'],
      ),
    ]);
  });

  it('should be between the two widths at a tenth of the transition, with horizontal items', async () => {
    const [collapsed, expanded] = await resolveWidths();
    const { rail, items } = await createRail();

    rail.toggleAttribute('expanded', true);
    const transition = widthTransition(rail)!;
    transition.pause();
    transition.currentTime =
      Number(transition.effect!.getComputedTiming().duration) / 10;
    const { width } = rail.getBoundingClientRect();

    expect([
      width > collapsed && width < expanded,
      items.map(layoutStates),
    ]).toEqual([true, items.map(() => HORIZONTAL)]);
  });

  it('should run the transition back when expanded is removed', async () => {
    const [collapsed, expanded] = await resolveWidths();
    const { rail } = await createRail({ expanded: true });

    rail.toggleAttribute('expanded', false);
    const transition = widthTransition(rail)!;
    transition.pause();
    transition.currentTime =
      Number(transition.effect!.getComputedTiming().duration) / 10;
    const { width } = rail.getBoundingClientRect();

    expect(width > collapsed && width < expanded).toBe(true);
  });

  it('should stay within the maximum width on each frame of a collapse from a wider page width', async () => {
    const { values } = await commands.resolveMaterialTokens({
      tokens: ['md.comp.nav-rail.expanded.container.width.maximum'],
    });
    const maximum = Number.parseFloat(
      String(values['md.comp.nav-rail.expanded.container.width.maximum']),
    );
    const { rail } = await createRail({ expanded: true });
    // As a page's rule on `mx-navigation-rail[expanded]`.
    rail.style.inlineSize = '480px';
    await widthTransition(rail)?.finished;

    rail.toggleAttribute('expanded', false);
    rail.style.inlineSize = '';
    const widths = [rail.getBoundingClientRect().width];

    while (widthTransition(rail)) {
      // One sample per frame, in order.
      // oxlint-disable-next-line no-await-in-loop
      await nextFrame();
      widths.push(rail.getBoundingClientRect().width);
    }

    expect(widths.filter((width) => width > maximum)).toEqual([]);
  });

  /**
   * Each item's inline size, its icon's inline offset from the rail's inline
   * start, and its label's block size, which counts the label's lines.
   */
  function itemGeometry(
    rail: HTMLElement,
    items: readonly HTMLElement[],
  ): ReadonlyArray<readonly [number, number, number]> {
    const { left } = rail.getBoundingClientRect();

    return items.map((item) => [
      anchorOf(item).getBoundingClientRect().width,
      iconOf(item).getBoundingClientRect().left - left,
      labelRect(item).height,
    ]);
  }

  /**
   * The items' geometry at a tenth, a half and nine tenths of the width's
   * transition, and once it has ended.
   */
  async function geometryThroughTransition(
    rail: HTMLElement,
    items: readonly HTMLElement[],
    expanded: boolean,
  ): Promise<
    readonly [
      ReadonlyArray<ReadonlyArray<readonly [number, number, number]>>,
      ReadonlyArray<readonly [number, number, number]>,
    ]
  > {
    rail.toggleAttribute('expanded', expanded);
    const transition = widthTransition(rail)!;
    transition.pause();
    const duration = Number(transition.effect!.getComputedTiming().duration);
    const frames = [0.1, 0.5, 0.9].map((fraction) => {
      transition.currentTime = duration * fraction;
      return itemGeometry(rail, items);
    });
    transition.finish();
    await nextFrame();

    return [frames, itemGeometry(rail, items)];
  }

  const WRAP_LABELS = ['Home', 'Saved articles', 'Inbox', 'More'];

  it.each([
    ['its own', ''],
    ["a page's", '300px'],
    ['the maximum from a wider page', '480px'],
    // 300px in the 1200px container.
    ["a page's percentage", '25%'],
    ["a page's calc() with a percentage", 'calc(20% + 60px)'],
  ])(
    'should lay out each item as it ends on every frame of an expansion to %s width',
    async (_, inlineSize) => {
      const { rail, items } = await createRail({ labels: WRAP_LABELS });
      // The containing block that a page's percentage resolves against.
      const container = document.createElement('div');
      container.style.inlineSize = '1200px';
      rail.before(container);
      container.append(rail);
      // Styled where it now is, so that `expanded` transitions its width.
      await nextFrame();
      const sheet = new CSSStyleSheet();

      if (inlineSize) {
        // As a page's rule on `mx-navigation-rail[expanded]`.
        sheet.replaceSync(
          `mx-navigation-rail[expanded] { inline-size: ${inlineSize}; }`,
        );
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
      }

      try {
        const [frames, end] = await geometryThroughTransition(
          rail,
          items,
          true,
        );

        expect(frames).toEqual([end, end, end]);
      } finally {
        document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
          (adopted) => adopted !== sheet,
        );
      }
    },
  );

  // The test engines draw overlay scrollbars. Chromium alone reserves a
  // scrollbar's inline space for a page's `::-webkit-scrollbar` with a stable
  // gutter, as a classic scrollbar takes it.
  it.runIf(server.browser === 'chromium')(
    'should lay out each item as it ends on every frame of an expansion with a classic scrollbar',
    async () => {
      const { rail, items } = await createRail({
        labels: WRAP_LABELS,
        height: 120,
      });
      const sheet = new CSSStyleSheet();
      // As a page's rule: a scrollbar that takes inline space.
      sheet.replaceSync(
        'mx-navigation-rail { scrollbar-gutter: stable; } mx-navigation-rail::-webkit-scrollbar { width: 16px; }',
      );
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];

      try {
        await nextFrame();
        const [frames, end] = await geometryThroughTransition(
          rail,
          items,
          true,
        );

        expect([rail.offsetWidth - rail.clientWidth, frames]).toEqual([
          16,
          [end, end, end],
        ]);
      } finally {
        document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
          (adopted) => adopted !== sheet,
        );
      }
    },
  );

  it('should lay out each item as it ends on every frame of a collapse', async () => {
    const { rail, items } = await createRail({
      expanded: true,
      labels: WRAP_LABELS,
    });

    const [frames, end] = await geometryThroughTransition(rail, items, false);

    expect(frames).toEqual([end, end, end]);
  });

  it("should lay out its items at a page's width set once an expansion has ended", async () => {
    const { rail, items } = await createRail();
    await setExpanded(rail, true);
    const sheet = new CSSStyleSheet();
    // As a page's rule on `mx-navigation-rail[expanded]`.
    sheet.replaceSync('mx-navigation-rail[expanded] { inline-size: 300px; }');
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];

    try {
      await widthTransition(rail)?.finished;
      await nextFrame();

      expect(
        items.map((item) => anchorOf(item).getBoundingClientRect().width),
      ).toEqual(items.map(() => 300));
    } finally {
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
        (adopted) => adopted !== sheet,
      );
    }
  });

  it('should clip its content on the inline axis', async () => {
    const { rail } = await createRail();

    expect(['hidden', 'clip']).toContain(getComputedStyle(rail).overflowX);
  });
});

describe('mx-navigation-rail overflow', () => {
  it('should keep its block size and scroll its content', async () => {
    const { rail, items } = await createRail({
      height: 400,
      menu: true,
      fab: true,
      labels: ['Home', 'Search', 'Inbox', 'More', 'Profile', 'Mail', 'Map'],
    });
    const overflows = rail.scrollHeight > rail.clientHeight;
    const { top } = anchorOf(items[0]!).getBoundingClientRect();

    // User input: the wheel over the rail. An engine can scroll smoothly,
    // over several frames.
    await userEvent.wheel(rail, { delta: { y: 100 } });
    await expect
      .poll(() => top - anchorOf(items[0]!).getBoundingClientRect().top)
      .toBeGreaterThan(0);

    expect([
      overflows,
      rail.getBoundingClientRect().height,
      document.scrollingElement!.scrollTop,
    ]).toEqual([true, 400, 0]);
  });
});

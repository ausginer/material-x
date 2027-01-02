import { describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import {
  nextFrame,
  nextPaint,
  resizeObserved,
  scrollRested,
  slotChanged,
} from '../browser.ts';
import { focusFirst, TAB } from '../focus-indicator.ts';
import {
  addBadge,
  barOf,
  createPanel,
  createSlottedBars,
  createTab,
  createTabs,
  cutOf,
  DIVIDER_OPTIONS,
  findRole,
  implOf,
  indicatorDrawn,
  indicatorLaidOut,
  internalsOf,
  isRendered,
  meaningfulChildren,
  nextTask,
  openPrerenderedTabs,
  pressDivider,
  select,
  SLOT_MOVES,
  type SlottedBars,
  type TabsFixture,
  type TabsOptions,
} from './tabs.fixtures.ts';

describe('mx-tabs tab list', () => {
  it('should give its part bar the role tablist, and its host none', async () => {
    const { tabs } = await createTabs();

    expect([barOf(tabs).getAttribute('role'), internalsOf(tabs).role]).toEqual([
      'tablist',
      null,
    ]);
  });

  it("should name its tab list by the host's aria-label", async () => {
    const { tabs } = await createTabs();

    expect(barOf(tabs).getAttribute('aria-label')).toBe('Sections');
  });

  it('should give each tab a button with the role tab and aria-selected', async () => {
    const { items } = await createTabs({ selected: 1 });

    expect(
      items.map((item) => [
        implOf(item).localName,
        implOf(item).getAttribute('role'),
        implOf(item).getAttribute('aria-selected'),
      ]),
    ).toEqual([
      ['button', 'tab', 'false'],
      ['button', 'tab', 'true'],
      ['button', 'tab', 'false'],
      ['button', 'tab', 'false'],
    ]);
  });

  it("should make each tab's button control the panel of its position", async () => {
    const { items, panels } = await createTabs();

    expect(items.map((item) => implOf(item).ariaControlsElements?.[0])).toEqual(
      panels,
    );
  });

  it('should give each panel the role tabpanel, labelled by the tab of its position', async () => {
    const { items, panels } = await createTabs();

    expect(
      panels.map((panel) => [
        internalsOf(panel).role,
        internalsOf(panel).ariaLabelledByElements?.[0],
      ]),
    ).toEqual(items.map((item) => ['tabpanel', item]));
  });

  // The tree is read through CDP, which Playwright opens only in Chromium.
  describe.runIf(server.browser === 'chromium')(
    "Chromium's accessibility tree",
    () => {
      it('should have a tab list of named tabs, the selected one selected, each controlling its panel', async () => {
        const { tabs } = await createTabs({ selected: 1 });
        tabs.id = 'tabs';

        const tree = await commands.readAccessibilityTree('#tabs');
        const list = meaningfulChildren(tree).find(
          (node) => node.role === 'tablist',
        )!;

        expect({
          name: list.name,
          tabs: meaningfulChildren(list).map((tab) => [
            tab.role,
            tab.name,
            tab.properties['selected'],
            'controls' in tab.properties,
          ]),
        }).toEqual({
          name: 'Sections',
          // Chromium keeps a relation only to a node in its tree, which a
          // panel that isn't rendered isn't.
          tabs: [
            ['tab', 'Flights', false, false],
            ['tab', 'Trips', true, true],
            ['tab', 'Explore', false, false],
            ['tab', 'More', false, false],
          ],
        });
      });

      it('should have the shown panel as a tabpanel named by its tab, and no other panel', async () => {
        const { tabs } = await createTabs({ selected: 2 });
        tabs.id = 'tabs';

        const tree = await commands.readAccessibilityTree('#tabs');

        expect(
          meaningfulChildren(tree)
            .filter((node) => node.role === 'tabpanel')
            .map((node) => node.name),
        ).toEqual(['Explore']);
      });

      it('should name the tab list by a heading that a host aria-labelledby references', async () => {
        const heading = document.createElement('h2');
        heading.id = 'heading';
        heading.textContent = 'Package manager';
        document.body.append(heading);
        const { tabs } = await createTabs();
        tabs.removeAttribute('aria-label');
        tabs.setAttribute('aria-labelledby', 'heading');
        tabs.id = 'tabs';
        await nextFrame();

        const tree = await commands.readAccessibilityTree('#tabs');

        expect(
          meaningfulChildren(tree).find((node) => node.role === 'tablist')
            ?.name,
        ).toBe('Package manager');
      });

      it("should name a tab that shows only an icon by the host's aria-label", async () => {
        const { tabs, items } = await createTabs({
          labels: ['', 'Trips'],
          icon: 'flight',
        });
        items[0]!.setAttribute('aria-label', 'Flights');
        tabs.id = 'tabs';
        await nextFrame();

        const tree = await commands.readAccessibilityTree('#tabs');
        const tab = findRole(findRole(tree, 'tablist')!, 'tab');

        expect(tab?.name).toBe('Flights');
      });

      it("should read a tab's badge after its label", async () => {
        const { tabs, items } = await createTabs();
        const badge = addBadge(items[0]!, '3');
        badge.setAttribute('label', '3 new');
        tabs.id = 'tabs';
        await nextFrame();

        const tree = await commands.readAccessibilityTree('#tabs');

        expect(findRole(findRole(tree, 'tablist')!, 'tab')?.name).toBe(
          'Flights 3 new',
        );
      });
    },
  );

  it("should give an icon-only tab's button the host's aria-label", async () => {
    const { items } = await createTabs({
      labels: ['', 'Trips'],
      icon: 'flight',
    });
    items[0]!.setAttribute('aria-label', 'Flights');
    await nextFrame();

    expect(implOf(items[0]!).getAttribute('aria-label')).toBe('Flights');
  });
});

describe('mx-tabs selection', () => {
  it.each([
    [
      'a click',
      async (item: HTMLElement) => await userEvent.click(implOf(item)),
    ],
    [
      'Enter',
      async (item: HTMLElement) => {
        item.focus();
        await userEvent.keyboard('{Enter}');
      },
    ],
    [
      'Space',
      async (item: HTMLElement) => {
        item.focus();
        await userEvent.keyboard(' ');
      },
    ],
  ])(
    'should fire one click and change no selection on %s',
    async (_, activate) => {
      const { tabs, items, panels } = await createTabs({ selected: 0 });
      const clicks: EventTarget[] = [];
      tabs.addEventListener('click', (event) => {
        clicks.push(event.target!);
      });

      await activate(items[2]!);
      await nextFrame();

      expect({
        clicks,
        selected: items.map((item) => item.hasAttribute('selected')),
        ariaSelected: items.map((item) =>
          implOf(item).getAttribute('aria-selected'),
        ),
        shown: panels.map(isRendered),
      }).toEqual({
        clicks: [items[2]],
        selected: [true, false, false, false],
        ariaSelected: ['true', 'false', 'false', 'false'],
        shown: [true, false, false, false],
      });
    },
  );

  it('should move aria-selected and the shown panel when the page selects another tab', async () => {
    const { items, panels } = await createTabs({ selected: 0 });

    select(items, items[3]!);
    await nextFrame();

    expect({
      ariaSelected: items.map((item) =>
        implOf(item).getAttribute('aria-selected'),
      ),
      shown: panels.map(isRendered),
    }).toEqual({
      ariaSelected: ['false', 'false', 'false', 'true'],
      shown: [false, false, false, true],
    });
  });
});

describe.each(['tabs', 'link-tabs'] as const)(
  'the scroll position of a scrollable mx-%s',
  (kind) => {
    const createBar = async (selected: number) => {
      const { tabs, items } = await createTabs({
        kind,
        labels: Array.from({ length: 20 }, (_, index) => `Tab ${index}`),
        layout: 'scrollable',
        width: 400,
        selected,
      });

      return { tabs, bar: barOf(tabs), items };
    };

    it('should stay where the user scrolled the bar when the page hides and shows the selected tab', async () => {
      const { bar, items } = await createBar(0);
      select(items, items[15]!);
      await nextFrame();
      const revealed = bar.scrollLeft;
      bar.scrollLeft = 0;

      items[15]!.hidden = true;
      await nextFrame();
      const hidden = bar.scrollLeft;
      items[15]!.hidden = false;
      await nextFrame();

      expect([revealed > 0, hidden, bar.scrollLeft]).toEqual([true, 0, 0]);
    });

    it('should stay where it is when the page appends a selected hidden tab and shows it in the same task', async () => {
      const { tabs, bar, items } = await createBar(0);
      // Until a frame has drawn the bar, it still takes its first position.
      await nextFrame();
      const added = createTab(kind, 'Added');
      added.toggleAttribute('selected', true);
      added.hidden = true;

      items[0]!.toggleAttribute('selected', false);
      tabs.append(added);
      added.hidden = false;
      await nextFrame();
      await resizeObserved();

      expect(bar.scrollLeft).toBe(0);
    });

    it('should bring a tab into view that the page selects before it deselects the former one', async () => {
      const { tabs, items } = await createBar(0);
      // Until a frame has drawn the bar, it still takes its first position.
      await nextFrame();

      items[15]!.toggleAttribute('selected', true);
      items[0]!.toggleAttribute('selected', false);
      await nextFrame();
      await resizeObserved();

      expect(cutOf(tabs, items[15]!)).toEqual([0, 0]);
    });

    it('should bring a tab into view that the page selects again', async () => {
      const { bar, items } = await createBar(0);
      select(items, items[15]!);
      bar.scrollLeft = 0;

      items[15]!.toggleAttribute('selected', false);
      items[15]!.toggleAttribute('selected', true);
      await nextFrame();

      expect(bar.scrollLeft).toBeGreaterThan(0);
    });

    it.each([
      ['in the same task', false],
      ['a frame later', true],
    ] as const)(
      'should show a tab that the page adds before the first one after the user scrolled the bar, when the page selects it %s (#1328)',
      async (_, isLater) => {
        const { tabs, bar, items } = await createBar(0);
        // Until a frame has drawn the bar, it still takes its first position.
        await nextFrame();
        bar.scrollLeft = 200;
        await nextPaint();
        const added = createTab(kind, 'Added');

        items[0]!.before(added);

        if (isLater) {
          await nextFrame();
        }

        select([added, ...items], added);
        await nextPaint();

        expect(cutOf(tabs, added)).toEqual([0, 0]);
      },
    );

    it("should show a tab that the page adds before the first one after the user scrolled the bar, where the page's part bar scrolls smoothly (#1328)", async () => {
      const style = document.createElement('style');
      style.textContent = '::part(bar) { scroll-behavior: smooth; }';
      document.body.append(style);
      const { tabs, bar, items } = await createBar(0);
      await nextFrame();
      bar.scrollTo({ left: 200, behavior: 'instant' });
      await nextPaint();
      const added = createTab(kind, 'Added');

      items[0]!.before(added);
      select([added, ...items], added);

      await expect.poll(() => cutOf(tabs, added)).toEqual([0, 0]);
    });

    /**
     * Two bars, or a bar and a plain element, that a page's own element gives
     * its tabs to by their `slot`. The user has scrolled the first bar to 60px.
     */
    const createScrolledBars = async ({
      isSecondPlain = false,
      isLastApart = false,
    } = {}) => {
      const fixture = await createSlottedBars({
        kind,
        labels: Array.from({ length: 20 }, (_, index) => `Tab ${index}`),
        others: Array.from({ length: 10 }, (_, index) => `Other ${index}`),
        layout: 'scrollable',
        width: 400,
        isSecondPlain,
        isLastApart,
      });
      barOf(fixture.first).scrollLeft = 60;
      await nextPaint();

      return fixture;
    };

    /** Selects the second tab of the first bar in the task that moves it. */
    const moveAndSelect = ({ items, others }: SlottedBars) => {
      items[0]!.toggleAttribute('selected', false);
      others[0]!.toggleAttribute('selected', false);
      items[1]!.slot = 'other';
      items[1]!.toggleAttribute('selected', true);
    };

    it('should show the tab in the second bar, and leave the first where the user scrolled it, when the slot attribute moves the tab there and the page selects it in one task (#1281)', async () => {
      const fixture = await createScrolledBars();
      const { first, second, items } = fixture;

      moveAndSelect(fixture);
      await nextPaint();

      expect({
        first: barOf(first).scrollLeft,
        hasScrolled: barOf(second).scrollLeft > 0,
        cut: cutOf(second, items[1]!),
      }).toEqual({ first: 60, hasScrolled: true, cut: [0, 0] });
    });

    it('should stay where the user scrolled it when the slot attribute moves a tab out of every bar and the page selects it in one task (#1281)', async () => {
      const fixture = await createScrolledBars({ isSecondPlain: true });
      // The tab's new place is out of the bar's view along the inline axis, and
      // the bar would scroll towards it.
      fixture.second.style.marginInlineStart = '600px';

      moveAndSelect(fixture);
      await nextPaint();

      expect(barOf(fixture.first).scrollLeft).toBe(60);
    });

    it.each(SLOT_MOVES)(
      'should show the tab in the second bar, and leave the first where the user scrolled it, when %s and selects the tab in one task (#1327)',
      async (_, move) => {
        const bars = await createScrolledBars({ isLastApart: true });
        const { first, items, second, others } = bars;
        const moved = items.at(-1)!;

        items[0]!.toggleAttribute('selected', false);
        others[0]!.toggleAttribute('selected', false);
        move(bars);
        moved.toggleAttribute('selected', true);
        await nextPaint();

        expect({
          first: barOf(first).scrollLeft,
          hasScrolled: barOf(second).scrollLeft > 0,
          cut: cutOf(second, moved),
        }).toEqual({ first: 60, hasScrolled: true, cut: [0, 0] });
      },
    );

    it('should stay where the user scrolled it when the page adds a selected tab as markup', async () => {
      const { bar, items } = await createBar(0);
      await nextFrame();
      bar.scrollLeft = 60;
      const tag = items[0]!.localName;

      items[0]!.toggleAttribute('selected', false);
      items
        .at(-1)!
        .insertAdjacentHTML('afterend', `<${tag} selected>Added</${tag}>`);
      await nextPaint();

      expect(bar.scrollLeft).toBe(60);
    });

    it("should stay still and send no scroll event when the page selects a tab that is in view, where the page's part bar has no smooth scroll (#1378)", async () => {
      const { bar, items } = await createBar(0);
      await nextPaint();
      bar.scrollLeft = 200;
      await scrollRested(bar);
      let scrolls = 0;
      bar.addEventListener('scroll', () => {
        scrolls += 1;
      });

      select(items, items[4]!);
      await scrollRested(bar);

      expect({ place: bar.scrollLeft, scrolls }).toEqual({
        place: 200,
        scrolls: 0,
      });
    });

    describe("where the page's part bar scrolls smoothly (#1378)", () => {
      const addStyle = (css: string) => {
        const style = document.createElement('style');
        style.textContent = css;
        document.body.append(style);
      };

      const isWhole = (tabs: HTMLElement, item: HTMLElement) =>
        Math.max(...cutOf(tabs, item)) === 0;

      const wait20ms = async () => {
        await new Promise((resolve) => {
          setTimeout(resolve, 20);
        });
      };

      /**
       * Selects the tab `far` of a drawn bar whose tab `from` is selected, then
       * a second tab once `waitFor` resolves: the tab `next`, or without it the
       * first one that the bar then shows whole. It returns how much the bar at
       * rest cuts off of the second tab, for each bar that counts: one in which
       * that tab was in view at its selection, and which hadn't reached `far`
       * yet. It makes up to 32 bars until eight count, because in Firefox without
       * the repair a bar can rest in the right place by chance. On a busy machine
       * none may count, so the caller checks that the list isn't empty.
       */
      const readCuts = async ({
        from,
        far,
        next,
        waitFor,
      }: Readonly<{
        from: number;
        far: number;
        next?: number;
        waitFor: (bar: HTMLElement) => Promise<void>;
      }>): Promise<readonly number[]> => {
        addStyle('::part(bar) { scroll-behavior: smooth; }');
        const cuts: number[] = [];

        /* oxlint-disable no-await-in-loop -- one bar after another */
        for (let count = 0; cuts.length < 8 && count < 32; count++) {
          const { tabs, items } = await createTabs({
            kind,
            // With these labels, in Firefox and in left-to-right text, the last
            // tab is a tiny fraction of a pixel out of view at the bar's end.
            labels: Array.from(
              { length: 20 },
              (_, index) => `Tab no. ${index}`,
            ),
            layout: 'scrollable',
            width: 400,
            selected: from,
            dir: count % 2 === 0 ? 'ltr' : 'rtl',
          });
          const bar = barOf(tabs);
          await indicatorDrawn(items[from]!);
          await nextPaint();

          select(items, items[far]!);
          await waitFor(bar);

          const second =
            next === undefined
              ? items.find((item) => isWhole(tabs, item))
              : items[next];

          if (second && isWhole(tabs, second) && !isWhole(tabs, items[far]!)) {
            select(items, second);
            await scrollRested(bar);
            cuts.push(Math.max(...cutOf(tabs, second)));
          }

          tabs.remove();
        }
        /* oxlint-enable no-await-in-loop */

        return cuts;
      };

      it.each([
        ['first', 'at its start', { from: 0, far: 19, next: 0 }],
        ['last', 'at its end', { from: 19, far: 0, next: 19 }],
      ] as const)(
        'should show the whole %s tab when the page selects it 20ms after one far along the bar, while the bar is still %s',
        async (_name, _place, tabs) => {
          const cuts = await readCuts({ ...tabs, waitFor: wait20ms });

          expect(cuts).not.toHaveLength(0);
          expect(Math.max(...cuts)).toBe(0);
        },
      );

      it('should show the whole of the first tab that it shows whole once it has moved by 100px, when the page selects that tab after one far along the bar', async () => {
        const cuts = await readCuts({
          from: 0,
          far: 19,
          waitFor: async (bar) => {
            while (Math.abs(bar.scrollLeft) < 100) {
              // oxlint-disable-next-line no-await-in-loop -- one frame after another
              await nextFrame();
            }
          },
        });

        expect(cuts).not.toHaveLength(0);
        expect(Math.max(...cuts)).toBe(0);
      });

      it('should show the whole of a tab that is half a pixel out of view when the page selects it', async () => {
        // Half-pixel widths put the sixth tab between two whole pixels.
        addStyle(
          '::part(bar) { scroll-behavior: smooth; } ::part(impl) { box-sizing: border-box; flex: none; inline-size: 100.5px; }',
        );
        const { bar, items } = await createBar(0);
        await nextPaint();
        const readStart = () =>
          implOf(items[5]!).getBoundingClientRect().left -
          bar.getBoundingClientRect().left;
        bar.scrollTo({ left: 503, behavior: 'instant' });
        await scrollRested(bar);
        const before = readStart();

        select(items, items[5]!);
        await scrollRested(bar);

        expect(before).toBe(-0.5);
        expect(readStart()).toBeGreaterThanOrEqual(0);
      });
    });
  },
);

describe.each(['tabs', 'link-tabs'] as const)(
  'the first frame of a scrollable mx-%s',
  (kind) => {
    /**
     * A bar of 20 tabs with the last one selected. The row goes on in the
     * callback of the first frame that has the bar, before it is drawn.
     */
    const createBar = (options: TabsOptions = {}): Promise<TabsFixture> =>
      createTabs({
        kind,
        labels: Array.from({ length: 20 }, (_, index) => `Tab ${index}`),
        layout: 'scrollable',
        width: 400,
        selected: 19,
        ...options,
      });

    /**
     * A bar of 20 tabs without a selected one that a frame has drawn, scrolled by
     * the user to `scrolled`. The row goes on in a task of its own.
     */
    const createDrawnBar = async (scrolled = 0): Promise<TabsFixture> => {
      const fixture = await createBar({ selected: undefined });
      await nextPaint();
      barOf(fixture.tabs).scrollLeft = scrolled;
      await nextPaint();
      await nextTask();

      return fixture;
    };

    /** A selected tab for the page to add. */
    const createSelectedTab = (label = 'Added') => {
      const added = createTab(kind, label);
      added.toggleAttribute('selected', true);

      return added;
    };

    /** Takes the tab's sheets away. The function that it returns gives them back. */
    const removeSheets = (item: HTMLElement) => {
      const root = item.shadowRoot!;
      const sheets = [...root.adoptedStyleSheets];
      root.adoptedStyleSheets = [];

      return () => {
        root.adoptedStyleSheets = sheets;
      };
    };

    /**
     * A bar of 20 tabs in a declarative root that the user has scrolled to 300px.
     * `added` is a selected tab for the page to add.
     */
    const openScrolledBar = async (selected?: number) => {
      const { tabs, items, upgrade } = await openPrerenderedTabs({
        kind,
        labels: Array.from({ length: 20 }, (_, index) => `Tab ${index}`),
        layout: 'scrollable',
        width: 400,
        selected,
      });
      // The declarative roots have no style sheets, which a page's own have.
      barOf(tabs).style.cssText =
        'display: flex; overflow-x: auto; inline-size: 400px';
      for (const item of items) {
        item.style.cssText = 'flex: none; inline-size: 75px';
      }
      barOf(tabs).scrollLeft = 300;
      await nextPaint();
      const added = tabs.ownerDocument.createElement(items[0]!.localName);
      added.textContent = 'Added';
      added.toggleAttribute('selected', true);

      return {
        tabs,
        items,
        added,
        upgrade: () => {
          upgrade();
          for (const item of items) {
            item.style.cssText = '';
          }
        },
      };
    };

    for (const dir of ['ltr', 'rtl'] as const) {
      it(`should show the whole selected tab, ${dir}`, async () => {
        const { tabs, items } = await createBar({ dir });
        await indicatorLaidOut(items[19]!);

        expect(cutOf(tabs, items[19]!)).toEqual([0, 0]);
      });

      it(`should show the start of a selected tab that is wider than the bar, ${dir}`, async () => {
        const { tabs, items } = await createBar({
          dir,
          labels: ['First', 'A long label '.repeat(8), 'Last'],
          selected: 1,
        });
        await indicatorLaidOut(items[1]!);
        const cut = cutOf(tabs, items[1]!);
        const [start, end] = dir === 'ltr' ? cut : cut.toReversed();

        expect(start).toBe(0);
        expect(end).toBeGreaterThan(100);
      });
    }

    for (const [name, tag, show] of [
      ['an opened details', 'details', 'open'],
      ['a shown element', 'div', 'hidden'],
    ] as const) {
      it(`should show the whole selected tab in the first frame of ${name}`, async () => {
        const parent = document.createElement(tag);
        parent.toggleAttribute('hidden', show === 'hidden');
        document.body.append(parent);
        const { tabs, items } = await createBar({ parent });
        await nextFrame();
        await nextFrame();

        parent.toggleAttribute(show);
        await indicatorLaidOut(items[19]!);

        expect(cutOf(tabs, items[19]!)).toEqual([0, 0]);
      });
    }

    it('should show a selected tab that the page appends to a bar without one', async () => {
      const { tabs } = await createBar({ selected: undefined });
      await nextFrame();
      await nextFrame();
      const added = createSelectedTab();

      tabs.append(added);
      await indicatorLaidOut(added);

      expect(cutOf(tabs, added)).toEqual([0, 0]);
    });

    describe('whose page appends a selected tab that the first frame draws without its sheets (#1234)', () => {
      /**
       * The row goes on after the frame that draws the appended tab without its
       * sheets. `style` gives the tab its sheets back.
       */
      async function appendUnstyled() {
        const { tabs } = await createBar({ selected: undefined });
        await nextPaint();
        const added = createSelectedTab();
        const style = removeSheets(added);
        tabs.append(added);
        await nextPaint();

        return { tabs, added, style };
      }

      it('should show the whole tab once a frame draws it with them', async () => {
        const { tabs, added, style } = await appendUnstyled();

        style();
        await nextPaint();

        expect(cutOf(tabs, added)).toEqual([0, 0]);
      });

      it('should show the whole tab once a frame draws it with them, when the page selected it again without them', async () => {
        const { tabs, added, style } = await appendUnstyled();
        added.toggleAttribute('selected', false);
        added.toggleAttribute('selected', true);
        await nextPaint();

        style();
        await nextPaint();

        expect(cutOf(tabs, added)).toEqual([0, 0]);
      });

      it('should stay where the user scrolled it before a frame draws the tab with them', async () => {
        const { tabs, style } = await appendUnstyled();
        barOf(tabs).scrollLeft = 100;
        await nextPaint();

        style();
        await nextPaint();

        expect(barOf(tabs).scrollLeft).toBe(100);
      });
    });

    it.each<readonly [name: string, leave: (item: HTMLElement) => void]>([
      [
        'left',
        (item) => {
          item.toggleAttribute('selected', false);
        },
      ],
      ['removed', (item) => item.remove()],
    ])(
      'should show a selected tab that the page appends in the task in which it selected another and %s it',
      async (_, leave) => {
        const { tabs, items } = await createDrawnBar();
        const added = createSelectedTab();

        items[10]!.toggleAttribute('selected', true);
        leave(items[10]!);
        tabs.append(added);
        await indicatorLaidOut(added);

        expect(cutOf(tabs, added)).toEqual([0, 0]);
      },
    );

    it('should show the selected first of the fewer tabs that replace all others in the task in which the page selected the last', async () => {
      const { tabs, items } = await createDrawnBar();
      const first = createSelectedTab('New 0');

      items[19]!.toggleAttribute('selected', true);
      for (const item of items) {
        item.remove();
      }
      tabs.append(
        first,
        ...Array.from({ length: 7 }, (_, index) =>
          createTab(kind, `New ${index + 1}`),
        ),
      );
      await indicatorLaidOut(first);

      expect(cutOf(tabs, first)).toEqual([0, 0]);
    });

    it.each([
      ['in view', 6, true],
      ['out of view', 17, false],
    ] as const)(
      'should stay where the user scrolled it when the page selects a tab that is %s, leaves it and appends a selected one in one task',
      async (_, index, isInView) => {
        const { tabs, items } = await createDrawnBar(300);
        const cut = cutOf(tabs, items[index]!);
        const added = createSelectedTab();

        items[index]!.toggleAttribute('selected', true);
        items[index]!.toggleAttribute('selected', false);
        tabs.append(added);
        await indicatorLaidOut(added);

        expect({
          isInView: cut.every((side) => side === 0),
          scrollLeft: barOf(tabs).scrollLeft,
        }).toEqual({ isInView, scrollLeft: 300 });
      },
    );

    it('should show the whole tab that the page selects without its sheets after the user scrolled the bar, once a frame draws it with them', async () => {
      const { tabs, items } = await createDrawnBar(300);
      const style = removeSheets(items[19]!);

      items[19]!.toggleAttribute('selected', true);
      await nextPaint();
      style();
      await indicatorLaidOut(items[19]!);

      expect(cutOf(tabs, items[19]!)).toEqual([0, 0]);
    });

    it('should stay where the user scrolled the bar of a declarative root when the page selects a tab that is in view and replaces it with a selected one in the task of the upgrade', async () => {
      const { tabs, items, added, upgrade } = await openScrolledBar(0);

      upgrade();
      select(items, items[6]!);
      items[6]!.remove();
      tabs.append(added);
      await indicatorDrawn(added);

      expect(Math.abs(barOf(tabs).scrollLeft - 300)).toBeLessThanOrEqual(1);
    });

    it('should stay where the user scrolled it after the upgrade of a scrolled declarative root when the page then appends a selected tab', async () => {
      const { tabs, added, upgrade } = await openScrolledBar();
      upgrade();
      await nextPaint();
      barOf(tabs).scrollLeft = 100;
      await nextPaint();

      tabs.append(added);
      await indicatorDrawn(added);

      expect(barOf(tabs).scrollLeft).toBe(100);
    });

    it('should stay at its start when the page selects a hidden tab and shows it after a frame', async () => {
      const { tabs, items } = await createDrawnBar();
      items[19]!.hidden = true;
      items[19]!.toggleAttribute('selected', true);
      await nextPaint();

      items[19]!.hidden = false;
      await indicatorDrawn(items[19]!);

      expect(barOf(tabs).scrollLeft).toBe(0);
    });

    it('should stay at its start when the page appends a hidden, selected tab and shows it after a frame', async () => {
      const { tabs } = await createDrawnBar();
      const added = createSelectedTab();
      added.hidden = true;
      tabs.append(added);
      await nextPaint();

      added.hidden = false;
      await indicatorDrawn(added);

      expect(barOf(tabs).scrollLeft).toBe(0);
    });

    it('should show the whole selected tab once a fixed layout becomes scrollable', async () => {
      const { tabs, items } = await createBar({ layout: undefined });
      await nextFrame();

      tabs.setAttribute('layout', 'scrollable');
      await indicatorLaidOut(items[19]!);

      expect(cutOf(tabs, items[19]!)).toEqual([0, 0]);
    });

    it('should show an appended selected tab once a fixed layout becomes scrollable, when the page deselects the former tab a frame after the append', async () => {
      const { tabs, items } = await createBar({
        layout: undefined,
        selected: 0,
      });
      await nextFrame();
      const added = createSelectedTab();
      tabs.append(added);
      await nextFrame();
      items[0]!.toggleAttribute('selected', false);
      await nextFrame();

      tabs.setAttribute('layout', 'scrollable');
      await indicatorLaidOut(added);

      expect(cutOf(tabs, added)).toEqual([0, 0]);
    });

    it('should show an appended selected tab once a fixed layout becomes scrollable, when the page deselects the former tab, appends and changes the layout in one task', async () => {
      const { tabs, items } = await createBar({
        layout: undefined,
        selected: 0,
      });
      const added = createSelectedTab();

      items[0]!.toggleAttribute('selected', false);
      tabs.append(added);
      tabs.setAttribute('layout', 'scrollable');
      await indicatorLaidOut(added);

      expect(cutOf(tabs, added)).toEqual([0, 0]);
    });

    it('should stay at its start once a fixed layout becomes scrollable, when the page deselected its last tab', async () => {
      const { tabs, items } = await createBar({ layout: undefined });
      await nextFrame();
      items[19]!.toggleAttribute('selected', false);

      tabs.setAttribute('layout', 'scrollable');
      await nextFrame();
      await resizeObserved();

      expect(cutOf(tabs, items[0]!)).toEqual([0, 0]);
    });

    it("should show the whole selected tab at once where the page's part bar scrolls smoothly", async () => {
      const style = document.createElement('style');
      style.textContent = '::part(bar) { scroll-behavior: smooth; }';
      document.body.append(style);
      const { tabs, items } = await createBar();
      await indicatorLaidOut(items[19]!);

      expect(cutOf(tabs, items[19]!)).toEqual([0, 0]);
    });

    it("should show the whole tab at once that the page selects first, where the page's part bar scrolls smoothly", async () => {
      const style = document.createElement('style');
      style.textContent = '::part(bar) { scroll-behavior: smooth; }';
      document.body.append(style);
      const { tabs, items } = await createDrawnBar();

      items[19]!.toggleAttribute('selected', true);
      await indicatorLaidOut(items[19]!);

      expect(cutOf(tabs, items[19]!)).toEqual([0, 0]);
    });

    it("should follow the smooth scroll of the page's part bar when the page selects a tab after it", async () => {
      const style = document.createElement('style');
      style.textContent = '::part(bar) { scroll-behavior: smooth; }';
      document.body.append(style);
      const { tabs, items } = await createBar({ selected: 0 });
      await nextPaint();

      select(items, items[19]!);
      const { scrollLeft } = barOf(tabs);
      await expect.poll(() => cutOf(tabs, items[19]!)).toEqual([0, 0]);

      expect(scrollLeft).toBe(0);
    });

    it('should leave the page where it is when the bar is below the end of the window', async () => {
      const space = document.createElement('div');
      space.style.blockSize = '3000px';
      document.body.append(space);
      const { tabs, items } = await createBar();
      await indicatorLaidOut(items[19]!);

      expect({
        cut: cutOf(tabs, items[19]!),
        isBelow: tabs.getBoundingClientRect().top > innerHeight,
        page: [scrollX, scrollY],
      }).toEqual({ cut: [0, 0], isBelow: true, page: [0, 0] });
    });

    it('should stay at its start when it selects a hidden tab, dir rtl', async () => {
      const { tabs, items } = await createBar({ dir: 'rtl', selected: 0 });
      items[0]!.hidden = true;
      await resizeObserved();

      expect(barOf(tabs).scrollLeft).toBe(0);
    });

    it('should stay where the user scrolled it after a selection, when its width changes', async () => {
      const { tabs, items } = await createBar({ selected: undefined });
      await nextFrame();
      items[15]!.toggleAttribute('selected', true);
      await nextFrame();
      await resizeObserved();
      const revealed = barOf(tabs).scrollLeft;
      barOf(tabs).scrollLeft = 0;

      tabs.style.inlineSize = '300px';
      await nextFrame();
      await resizeObserved();

      expect([revealed > 0, barOf(tabs).scrollLeft]).toEqual([true, 0]);
    });
  },
);

describe.each(['tabs', 'link-tabs'] as const)(
  'mx-%s presses on the divider (repo:RD-291)',
  (kind) => {
    it.each(DIVIDER_OPTIONS)(
      'should click the tab above the divider, and none below the bar, variant $variant, layout $layout',
      async (options) => {
        expect(await pressDivider({ ...options, kind })).toEqual({
          onDivider: 1,
          belowBar: 0,
          blockScroll: 0,
        });
      },
    );
  },
);

describe('mx-tabs panels', () => {
  it("should render only the selected tab's panel", async () => {
    const { panels } = await createTabs({
      labels: ['A', 'B', 'C'],
      selected: 1,
    });

    expect(panels.map(isRendered)).toEqual([false, true, false]);
  });

  it('should make a tab without a panel control nothing', async () => {
    const { items } = await createTabs({
      labels: ['A', 'B', 'C'],
      panels: 2,
      selected: 2,
    });

    expect(implOf(items[2]!).ariaControlsElements ?? []).toEqual([]);
  });

  it('should never render a panel without a tab', async () => {
    const { panels } = await createTabs({
      labels: ['A', 'B'],
      panels: 3,
      selected: 1,
    });

    expect(panels.map(isRendered)).toEqual([false, true, false]);
  });

  it('should pair the tabs and the panels again by order when a panel moves first', async () => {
    const { tabs, items, panels } = await createTabs({
      labels: ['A', 'B', 'C'],
      selected: 0,
    });

    tabs.prepend(panels[2]!);
    await slotChanged();

    expect({
      controls: items.map((item) => implOf(item).ariaControlsElements?.[0]),
      shown: panels.map(isRendered),
    }).toEqual({
      controls: [panels[2], panels[0], panels[1]],
      shown: [false, false, true],
    });
  });

  it('should pair a tab and a panel added at the end', async () => {
    const { tabs, items } = await createTabs({
      labels: ['A', 'B'],
      selected: 0,
    });
    const tab = createTab('tabs', 'C');
    const panel = createPanel('Panel 3');

    tabs.append(tab, panel);
    await slotChanged();

    expect([
      implOf(tab).ariaControlsElements?.[0],
      internalsOf(panel).ariaLabelledByElements?.[0],
      items.length,
    ]).toEqual([panel, tab, 2]);
  });

  it('should take back its pairing from a tab and a panel that it removes', async () => {
    const { items, panels } = await createTabs({
      labels: ['A', 'B'],
      selected: 1,
    });

    items[1]!.remove();
    panels[1]!.remove();
    await slotChanged();

    expect([
      implOf(items[1]!).ariaControlsElements ?? [],
      internalsOf(panels[1]!).ariaLabelledByElements ?? [],
      isRendered(panels[1]!),
    ]).toEqual([[], [], false]);
  });

  it("should reach with Tab, from the selected tab, a panel whose page gave it tabindex='0'", async () => {
    const { tabs, items, panels } = await createTabs({ selected: 1 });
    panels[1]!.tabIndex = 0;

    await focusFirst(tabs);
    const first = document.activeElement;
    await userEvent.keyboard(TAB);

    expect([first, document.activeElement]).toEqual([items[1], panels[1]]);
  });
});

describe.each(['tabs', 'link-tabs'] as const)('mx-%s keys', (kind) => {
  it('should be one tab stop, the selected tab', async () => {
    const { tabs, items } = await createTabs({ kind, selected: 2 });
    const after = document.createElement('button');
    document.body.append(after);

    await focusFirst(tabs);
    const first = document.activeElement;
    await userEvent.keyboard(TAB);

    expect([first, document.activeElement]).toEqual([items[2], after]);
  });

  // Shift+Tab from after the tabs reaches the last tab stop among them, and
  // focus that enters a tab takes the tab stop from every other one.
  it('should be one tab stop after a tab joins it by the removal of its slot attribute', async () => {
    const { tabs, items } = await createTabs({ kind, selected: 0 });
    const joining = createTab(kind, 'Late');
    joining.slot = 'none';
    tabs.append(joining);
    await nextFrame();
    joining.removeAttribute('slot');
    await slotChanged();
    await nextFrame();
    const after = document.createElement('button');
    document.body.append(after);

    after.focus();
    await userEvent.keyboard(`{Shift>}${TAB}{/Shift}`);

    expect(document.activeElement).toBe(items[0]);
  });

  it('should move focus with ArrowRight and wrap, and change no selection', async () => {
    const { tabs, items } = await createTabs({ kind, selected: 2 });
    const focused: Array<Element | null> = [];

    await focusFirst(tabs);

    for (let index = 0; index < 2; index += 1) {
      // oxlint-disable-next-line no-await-in-loop
      await userEvent.keyboard('{ArrowRight}');
      focused.push(document.activeElement);
    }

    expect({
      focused,
      selected: items.map((item) => item.hasAttribute('selected')),
    }).toEqual({
      focused: [items[3], items[0]],
      selected: [false, false, true, false],
    });
  });

  it('should move focus with ArrowLeft and wrap', async () => {
    const { tabs, items } = await createTabs({ kind, selected: 0 });

    await focusFirst(tabs);
    await userEvent.keyboard('{ArrowLeft}');

    expect(document.activeElement).toBe(items[3]);
  });

  it('should mirror the arrows in right-to-left text', async () => {
    const { tabs, items } = await createTabs({ kind, selected: 1, dir: 'rtl' });

    await focusFirst(tabs);
    await userEvent.keyboard('{ArrowLeft}');

    expect(document.activeElement).toBe(items[2]);
  });

  it('should move focus to the ends with Home and End', async () => {
    const { tabs, items } = await createTabs({ kind, selected: 1 });
    const focused: Array<Element | null> = [];

    await focusFirst(tabs);
    await userEvent.keyboard('{End}');
    focused.push(document.activeElement);
    await userEvent.keyboard('{Home}');
    focused.push(document.activeElement);

    expect(focused).toEqual([items[3], items[0]]);
  });

  it('should skip a hidden tab', async () => {
    const { tabs, items } = await createTabs({ kind, selected: 0 });
    items[1]!.hidden = true;

    await focusFirst(tabs);
    await userEvent.keyboard('{ArrowRight}');

    expect(document.activeElement).toBe(items[2]);
  });

  it('should give the tab stop back to the selected tab once focus leaves', async () => {
    const { tabs, items } = await createTabs({ kind, selected: 0 });

    await focusFirst(tabs);
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard(`{Shift>}${TAB}{/Shift}`);
    await focusFirst(tabs);

    expect(document.activeElement).toBe(items[0]);
  });
});

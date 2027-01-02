/**
 * `repo:RD-160` properties 8 to 10, rows T12 to T14 of
 * `.plan/tabs-1/tabs-plan.md`: the indicator's motion from the former
 * selected tab to the new one, with and without reduced motion; the bar's
 * scroll to a selected tab that is out of view; and the drawing under forced
 * colours.
 */
import { setAttribute } from '@ydinjs/core/attribute.js';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { describe, expect, it, onTestFinished } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import {
  capture,
  nextFrame,
  nextPaint,
  resolveComputed,
  setReducedMotion,
  settleAnimations,
  slotChanged,
  srgb,
} from '../browser.ts';
import { focusFirst } from '../focus-indicator.ts';
import { createWrapper } from '../wrapper.fixtures.ts';
import {
  barOf,
  createSlottedBars,
  createTab,
  createTabs,
  DIVIDER_OPTIONS,
  implOf,
  indicatorDrawn,
  indicatorOf,
  nextTask,
  openPrerenderedTabs,
  pressDivider,
  readFocusedIndicator,
  select,
  SLOT_MOVES,
  type TabsFixture,
  type TabsKind,
  type TabsOptions,
} from './tabs.fixtures.ts';

const MOTION = 'expressive.fast-spatial' as const;
const DURATION = Number.parseFloat(motionEffects[`${MOTION}.duration`]);

/** The indicator's running animations. */
function animationsOf(item: HTMLElement): Animation[] {
  return item
    .shadowRoot!.getAnimations()
    .filter(
      ({ effect }) => (effect as KeyframeEffect).target === indicatorOf(item),
    );
}

/** Holds the indicator's motion at `time`, in ms from the motion's start. */
function holdMotion(item: HTMLElement, time: number): void {
  const [animation] = animationsOf(item);
  animation!.pause();
  animation!.currentTime = time;
}

/**
 * Reads the indicator now and on each frame until the motion's duration has
 * passed, and returns the readings where it isn't at `rest` or has an
 * animation.
 */
async function readOutOfPlace(
  item: HTMLElement,
  rest: number,
): Promise<readonly unknown[]> {
  const end = performance.now() + DURATION;
  const outOfPlace: unknown[] = [];

  do {
    const { left } = indicatorOf(item).getBoundingClientRect();
    const animations = animationsOf(item).length;

    if (left !== rest || animations > 0) {
      outOfPlace.push({ shift: left - rest, animations });
    }

    // oxlint-disable-next-line no-await-in-loop -- the frames follow each other
    await nextFrame();
  } while (performance.now() < end);

  return outOfPlace;
}

/** Resolves when the indicator's next motion starts. */
async function motionStarted(item: HTMLElement): Promise<void> {
  await new Promise<void>((resolve) => {
    indicatorOf(item).addEventListener('transitionstart', () => resolve(), {
      once: true,
    });
  });
}

/**
 * {@link createTabs}, in the frame after the first one that draws the selected
 * tab's indicator, or after the first frame if none is selected. So the visitor
 * has seen the line there.
 */
async function createDrawnTabs(
  options: TabsOptions = {},
): Promise<TabsFixture> {
  const fixture = await createTabs(options);

  if (options.selected === undefined) {
    await nextFrame();
  } else {
    await indicatorDrawn(fixture.items[options.selected]!);
  }

  return fixture;
}

/** A secondary container, `inner`, in the shown panel of a primary one. */
type NestedTabs = Readonly<{ outer: TabsFixture; inner: TabsFixture }>;

async function createNestedTabs(kind: TabsKind = 'tabs'): Promise<NestedTabs> {
  const outer = await createDrawnTabs({ labels: ['One', 'Two'], selected: 0 });
  const inner = await createDrawnTabs({
    kind,
    variant: 'secondary',
    selected: 0,
    width: 800,
  });
  outer.panels[0]!.replaceChildren(inner.tabs);
  await nextFrame();

  return { outer, inner };
}

describe('mx-tabs indicator motion', () => {
  it('should draw the first selection in place', async () => {
    const { items } = await createDrawnTabs();

    select(items, items[1]!);
    await nextFrame();

    expect(animationsOf(items[1]!)).toEqual([]);
  });

  it(`should move the indicator from the former tab's place and width in ${MOTION}'s duration`, async () => {
    const { items } = await createDrawnTabs({ selected: 0, width: 800 });
    const from = indicatorOf(items[0]!).getBoundingClientRect();
    const to = indicatorOf(items[2]!).getBoundingClientRect();

    select(items, items[2]!);
    // The motion is read in the task of the selection, because it can end before
    // a late frame.
    const [animation] = animationsOf(items[2]!);
    animation!.pause();
    // The easing overshoots the end past its middle: an early sample lies
    // between the two.
    animation!.currentTime = DURATION / 8;
    const during = indicatorOf(items[2]!).getBoundingClientRect();

    expect([
      animationsOf(items[2]!).length,
      animation!.effect!.getTiming().duration,
      from.left < during.left && during.left < to.left,
      Math.min(from.width, to.width) <= during.width &&
        during.width <= Math.max(from.width, to.width),
    ]).toEqual([1, DURATION, true, true]);
  });

  it('should move it again when the page selects another tab during the motion', async () => {
    const { items } = await createDrawnTabs({ selected: 0, width: 800 });

    select(items, items[2]!);
    // A late frame doesn't end a motion that is held.
    holdMotion(items[2]!, DURATION / 2);
    await nextPaint();

    select(items, items[1]!);

    expect(animationsOf(items[1]!).length).toBe(1);
  });

  it('should move it from the former tab when the page selects a tab again during its own motion', async () => {
    const { items } = await createDrawnTabs({ selected: 0, width: 800 });
    // Each motion is held halfway, so that the two indicators are apart.
    select(items, items[3]!);
    holdMotion(items[3]!, DURATION / 2);
    await nextPaint();
    select(items, items[1]!);
    holdMotion(items[1]!, DURATION / 2);
    await nextPaint();
    const from = indicatorOf(items[1]!).getBoundingClientRect().left;

    select(items, items[3]!);
    holdMotion(items[3]!, 0);

    expect(indicatorOf(items[3]!).getBoundingClientRect().left).toBeCloseTo(
      from,
      0,
    );
  });

  it('should move it from the tab that the page selected last, also after the page hid the former tab before it deselected it', async () => {
    const { items } = await createDrawnTabs({ selected: 0, width: 800 });
    items[2]!.toggleAttribute('selected', true);
    items[0]!.hidden = true;
    items[0]!.toggleAttribute('selected', false);
    await nextFrame();
    await settleAnimations(items[2]!);
    const from = indicatorOf(items[2]!).getBoundingClientRect().left;

    select(items, items[3]!);
    holdMotion(items[3]!, 0);

    expect(indicatorOf(items[3]!).getBoundingClientRect().left).toBeCloseTo(
      from,
      0,
    );
  });

  describe.each(['tabs', 'link-tabs'] as const)(
    'mx-%s whose page adds a tab',
    (kind) => {
      type Change = (fixture: Fixture) => Promise<void> | void;

      /** Four tabs, whose first is selected, and one that isn't in the page. */
      type Fixture = TabsFixture & Readonly<{ added: HTMLElement }>;

      async function createFixture(isAddedSelected: boolean): Promise<Fixture> {
        const added = createTab(kind, 'Added');
        added.toggleAttribute('selected', isAddedSelected);

        return {
          ...(await createDrawnTabs({ kind, selected: 0, width: 800 })),
          added,
        };
      }

      const deselectThenAppend = ({ tabs, items, added }: Fixture): void => {
        items[0]!.toggleAttribute('selected', false);
        tabs.append(added);
      };

      const deselectThenAppendLater: Change = async ({
        tabs,
        items,
        added,
      }) => {
        items[0]!.toggleAttribute('selected', false);
        await nextPaint();
        tabs.append(added);
      };

      const appendThenDeselect: Change = async ({ tabs, items, added }) => {
        tabs.append(added);
        await nextFrame();
        items[0]!.toggleAttribute('selected', false);
      };

      /**
       * Selects the tab at `next`, and reads where its motion starts and where
       * the indicators of the first and the added tab were before it.
       */
      function readStart({ items, added }: Fixture, next: number) {
        const first = indicatorOf(items[0]!).getBoundingClientRect().left;
        const addedLeft = indicatorOf(added).getBoundingClientRect().left;

        select([...items, added], items[next]!);
        holdMotion(items[next]!, 0);

        return {
          first,
          addedLeft,
          start: indicatorOf(items[next]!).getBoundingClientRect().left,
        };
      }

      it.each<readonly [name: string, change: Change, next: number]>([
        ['selects a third tab', deselectThenAppend, 2],
        [
          'deselects the first tab a frame later and selects a third',
          appendThenDeselect,
          2,
        ],
        [
          'deselects the first tab two frames before the append and selects a third',
          deselectThenAppendLater,
          2,
        ],
        ['selects the first tab again', deselectThenAppend, 0],
      ])(
        'should move the indicator from the appended, selected tab when the page %s',
        async (_, change, next) => {
          const fixture = await createFixture(true);
          await change(fixture);
          await indicatorDrawn(fixture.added);

          const { addedLeft, start } = readStart(fixture, next);

          expect(start).toBeCloseTo(addedLeft, 0);
        },
      );

      it.each<readonly [name: string, change: Change]>([
        [
          'deselects the first tab, appends a selected one and selects a third in one task',
          deselectThenAppend,
        ],
        [
          'appends a selected tab, deselects the first and selects a third in one task',
          ({ tabs, items, added }) => {
            tabs.append(added);
            items[0]!.toggleAttribute('selected', false);
          },
        ],
        [
          'deselects the first tab, inserts a selected one before the others and selects a third in one task',
          ({ tabs, items, added }) => {
            items[0]!.toggleAttribute('selected', false);
            tabs.prepend(added);
          },
        ],
        [
          'deselects the first tab and appends a selected one, and selects a third before a frame is drawn',
          async (fixture) => {
            // The fixture is ready in a frame's callback. That frame would draw
            // a tab that is added there, so the page adds it in a later task.
            await nextTask();
            deselectThenAppend(fixture);
            // The container has read the added tab, and the next frame's callbacks
            // run before the frame is drawn.
            await slotChanged();
            await nextFrame();
          },
        ],
      ])(
        'should move the indicator from the first tab when the page %s',
        async (_, change) => {
          const fixture = await createFixture(true);
          // Only a change that waits is awaited: the others are one task.
          const changed = change(fixture);

          if (changed) {
            await changed;
          }

          const { first, start } = readStart(fixture, 2);

          expect(start).toBeCloseTo(first, 0);
        },
      );

      it('should move the indicator from a selected tab that the page inserts before the others', async () => {
        const fixture = await createFixture(true);
        fixture.items[0]!.toggleAttribute('selected', false);
        fixture.tabs.prepend(fixture.added);
        await indicatorDrawn(fixture.added);

        const { addedLeft, start } = readStart(fixture, 2);

        expect(start).toBeCloseTo(addedLeft, 0);
      });

      it('should move the indicator from the appended, selected tab when the page removed the first tab in place of deselecting it', async () => {
        const fixture = await createFixture(true);
        fixture.items[0]!.remove();
        fixture.tabs.append(fixture.added);
        await indicatorDrawn(fixture.added);

        const { addedLeft, start } = readStart(fixture, 2);

        expect(start).toBeCloseTo(addedLeft, 0);
      });

      it('should move the indicator from the first tab when the appended, selected tab is hidden', async () => {
        const fixture = await createFixture(true);
        fixture.added.hidden = true;
        deselectThenAppend(fixture);
        await nextPaint();

        const { first, start } = readStart(fixture, 2);

        expect(start).toBeCloseTo(first, 0);
      });

      it('should move the indicator from the first tab when the appended tab is unselected', async () => {
        const fixture = await createFixture(false);
        deselectThenAppend(fixture);
        await indicatorDrawn(fixture.added);

        const { first, start } = readStart(fixture, 2);

        expect(start).toBeCloseTo(first, 0);
      });
    },
  );

  describe.each(['tabs', 'link-tabs'] as const)(
    'mx-%s and the tab that a frame drew last (#1233)',
    (kind) => {
      const isMoving = (item: HTMLElement) => animationsOf(item).length > 0;

      it('should draw the indicator in place when the page adds a container and selects another tab before a frame has drawn it', async () => {
        await nextTask();
        // The fixture is ready in the next frame's callback.
        const { items } = await createTabs({ kind, selected: 0, width: 800 });

        select(items, items[2]!);

        expect(isMoving(items[2]!)).toBe(false);
      });

      it('should draw the indicator in place when the page replaces the selected tab with a selected one and selects a third before a frame has drawn it', async () => {
        const added = createTab(kind, 'Added');
        added.toggleAttribute('selected', true);
        const { tabs, items } = await createDrawnTabs({
          kind,
          selected: 0,
          width: 800,
        });
        await nextTask();
        items[0]!.remove();
        tabs.append(added);
        await nextFrame();

        select([...items, added], items[2]!);

        expect(isMoving(items[2]!)).toBe(false);
      });

      it('should draw the indicator in place when the page selects the first tab and then a third in one task, where none was selected', async () => {
        const { items } = await createDrawnTabs({ kind, width: 800 });

        select(items, items[0]!);
        select(items, items[2]!);

        expect(isMoving(items[2]!)).toBe(false);
      });

      it('should draw the indicator in place when the page moved the drawn tab to another container', async () => {
        const { items } = await createDrawnTabs({
          kind,
          selected: 0,
          width: 800,
        });
        const { tabs: other } = await createDrawnTabs({ kind, width: 400 });
        other.append(items[0]!);
        await nextPaint();

        select(items, items[2]!);

        expect(isMoving(items[2]!)).toBe(false);
      });

      it('should draw the indicator in place when the page removed the drawn tab and put it back unselected', async () => {
        const { tabs, items } = await createDrawnTabs({
          kind,
          selected: 0,
          width: 800,
        });
        items[0]!.remove();
        await nextPaint();
        items[0]!.toggleAttribute('selected', false);
        tabs.prepend(items[0]!);
        await nextPaint();

        select(items, items[2]!);

        expect(isMoving(items[2]!)).toBe(false);
      });

      it('should start no motion when the page selects another tab and the drawn one again in one task', async () => {
        const { items } = await createDrawnTabs({
          kind,
          selected: 0,
          width: 800,
        });

        select(items, items[2]!);
        select(items, items[0]!);

        expect(isMoving(items[0]!)).toBe(false);
      });

      it('should move the indicator from the first tab of a new container once a frame has drawn it', async () => {
        const { items } = await createDrawnTabs({
          kind,
          selected: 0,
          width: 800,
        });
        const from = indicatorOf(items[0]!).getBoundingClientRect().left;

        select(items, items[2]!);
        holdMotion(items[2]!, 0);

        expect(indicatorOf(items[2]!).getBoundingClientRect().left).toBeCloseTo(
          from,
          0,
        );
      });

      it('should move the indicator from a tab that the page selected, left and selected again', async () => {
        const { items } = await createDrawnTabs({
          kind,
          selected: 0,
          width: 800,
        });
        // The page leaves the tab with none selected, before a frame.
        select(items, items[3]!);
        items[3]!.toggleAttribute('selected', false);
        await nextPaint();
        select(items, items[3]!);
        await nextPaint();
        await settleAnimations(items[3]!);
        const from = indicatorOf(items[3]!).getBoundingClientRect().left;

        select(items, items[2]!);
        holdMotion(items[2]!, 0);

        expect(indicatorOf(items[2]!).getBoundingClientRect().left).toBeCloseTo(
          from,
          0,
        );
      });

      it.each([0, 3])(
        'should move the indicator from the tab at %i, which the markup of a declarative root has selected, when the page selects a third in the task of the upgrade',
        async (selected) => {
          const { items: upgraded, upgrade } = await openPrerenderedTabs({
            kind,
            selected,
            width: 800,
          });

          upgrade();
          const from = indicatorOf(upgraded[selected]!).getBoundingClientRect()
            .left;
          select(upgraded, upgraded[2]!);
          holdMotion(upgraded[2]!, 0);

          expect(
            indicatorOf(upgraded[2]!).getBoundingClientRect().left,
          ).toBeCloseTo(from, 0);
        },
      );
    },
  );

  it.each(['tabs', 'link-tabs'] as const)(
    'should start no motion when the page moves the selected tab to another mx-%s and selects another tab in one task (#1218)',
    async (kind) => {
      const { items } = await createDrawnTabs({
        kind,
        selected: 0,
        width: 800,
      });
      const other = await createTabs({ kind, width: 800 });
      const rest = indicatorOf(items[2]!).getBoundingClientRect().width;

      other.tabs.append(items[0]!);
      items[2]!.toggleAttribute('selected', true);

      // The moved tab has a box in the other bar, which a motion could start
      // from.
      expect([
        indicatorOf(items[0]!).getBoundingClientRect().width > 0,
        animationsOf(items[2]!),
        indicatorOf(items[2]!).getBoundingClientRect().width,
      ]).toEqual([true, [], rest]);
    },
  );

  it.each(['tabs', 'link-tabs'] as const)(
    "should start no motion when the selected tab's slot attribute moves it to another mx-%s and the page selects another tab in one task (#1218)",
    async (kind) => {
      const container = (slot: string) =>
        `<mx-${kind} style="inline-size: 800px">${slot}</mx-${kind}>`;
      const { wrapper } = createWrapper(
        container('<slot></slot>') + container('<slot name="other"></slot>'),
      );
      const items = ['One', 'Two', 'Three'].map((label) =>
        createTab(kind, label),
      );
      items[0]!.toggleAttribute('selected', true);
      wrapper.append(...items);
      await indicatorDrawn(items[0]!);
      const rest = indicatorOf(items[2]!).getBoundingClientRect().width;

      items[0]!.slot = 'other';
      items[2]!.toggleAttribute('selected', true);

      expect([
        indicatorOf(items[0]!).getBoundingClientRect().width > 0,
        animationsOf(items[2]!),
        indicatorOf(items[2]!).getBoundingClientRect().width,
      ]).toEqual([true, [], rest]);
    },
  );

  describe.each(['tabs', 'link-tabs'] as const)(
    'mx-%s whose tabs a page’s own element passes on (#1281)',
    (kind) => {
      it('should draw the indicator in place when the slot attribute moves a tab to an empty container and the page selects it in one task', async () => {
        const { items } = await createSlottedBars({ kind });

        items[0]!.toggleAttribute('selected', false);
        items[2]!.slot = 'other';
        items[2]!.toggleAttribute('selected', true);

        expect(animationsOf(items[2]!)).toEqual([]);
      });

      it('should move the indicator from the second container’s drawn tab when the slot attribute moves a tab there and the page selects it in one task', async () => {
        const { items, others } = await createSlottedBars({
          kind,
          others: ['Papa', 'Quebec', 'Romeo'],
        });

        items[0]!.toggleAttribute('selected', false);
        others[0]!.toggleAttribute('selected', false);
        items[2]!.slot = 'other';
        items[2]!.toggleAttribute('selected', true);
        holdMotion(items[2]!, 0);

        // The moved tab has narrowed the others, and the motion starts where
        // the drawn one is now.
        expect(indicatorOf(items[2]!).getBoundingClientRect().left).toBeCloseTo(
          indicatorOf(others[0]!).getBoundingClientRect().left,
          0,
        );
      });

      it('should draw the indicator in place when the page selects a tab and its slot attribute then moves it to another container in one task', async () => {
        const { items } = await createSlottedBars({ kind });

        select(items, items[2]!);
        items[2]!.slot = 'other';
        await slotChanged();

        expect([
          animationsOf(items[2]!),
          getComputedStyle(indicatorOf(items[2]!)).transform,
        ]).toEqual([[], 'none']);
      });

      it('should move the indicator from the first container’s drawn tab when a tab loses its slot attribute, which moves it there, and the page selects it in one task', async () => {
        const { items, others } = await createSlottedBars({
          kind,
          others: ['Papa', 'Quebec', 'Romeo'],
        });

        items[0]!.toggleAttribute('selected', false);
        others[0]!.toggleAttribute('selected', false);
        others[2]!.removeAttribute('slot');
        others[2]!.toggleAttribute('selected', true);
        holdMotion(others[2]!, 0);

        expect(
          indicatorOf(others[2]!).getBoundingClientRect().left,
        ).toBeCloseTo(indicatorOf(items[0]!).getBoundingClientRect().left, 0);
      });

      it('should draw the indicator in place when the page selects a tab and the tab then loses its slot attribute, which moves it to another container, in one task', async () => {
        const { others } = await createSlottedBars({
          kind,
          others: ['Papa', 'Quebec', 'Romeo'],
        });

        select(others, others[2]!);
        others[2]!.removeAttribute('slot');
        await slotChanged();

        expect([
          animationsOf(others[2]!),
          getComputedStyle(indicatorOf(others[2]!)).transform,
        ]).toEqual([[], 'none']);
      });

      it('should draw the indicator in place when the page selects a tab and its slot attribute then moves it to another slot of the same container in one task', async () => {
        const { wrapper } = createWrapper(
          `<mx-${kind} style="inline-size: 800px"><slot></slot><slot name="other"></slot></mx-${kind}>`,
        );
        const items = ['One', 'Two', 'Three', 'Four'].map((label) =>
          createTab(kind, label),
        );
        items[0]!.toggleAttribute('selected', true);
        wrapper.append(...items);
        await indicatorDrawn(items[0]!);

        select(items, items[2]!);
        items[2]!.slot = 'other';
        await slotChanged();

        expect([
          animationsOf(items[2]!),
          getComputedStyle(indicatorOf(items[2]!)).transform,
        ]).toEqual([[], 'none']);
      });

      it('should move the indicator from the first tab when the page selects the third', async () => {
        const { items } = await createSlottedBars({ kind });
        const from = indicatorOf(items[0]!).getBoundingClientRect().left;

        select(items, items[2]!);
        holdMotion(items[2]!, 0);

        expect(indicatorOf(items[2]!).getBoundingClientRect().left).toBeCloseTo(
          from,
          0,
        );
      });
    },
  );

  describe.each(['tabs', 'link-tabs'] as const)(
    'mx-%s whose page’s own element moves a slot with a tab in it (#1327)',
    (kind) => {
      describe.each(SLOT_MOVES)('when %s', (_, move) => {
        it('should move the indicator from the second container’s drawn tab when the page then selects the tab in one task', async () => {
          const bars = await createSlottedBars({
            kind,
            others: ['Papa', 'Quebec', 'Romeo'],
            isLastApart: true,
          });
          const { items, others } = bars;

          items[0]!.toggleAttribute('selected', false);
          others[0]!.toggleAttribute('selected', false);
          move(bars);
          items[3]!.toggleAttribute('selected', true);
          // Also once each container has read its slot.
          await slotChanged();
          holdMotion(items[3]!, 0);

          expect(
            indicatorOf(items[3]!).getBoundingClientRect().left,
          ).toBeCloseTo(
            indicatorOf(others[0]!).getBoundingClientRect().left,
            0,
          );
        });

        it('should draw the indicator in place when the page selected the tab before it in one task', async () => {
          const bars = await createSlottedBars({
            kind,
            others: ['Papa', 'Quebec', 'Romeo'],
            isLastApart: true,
          });
          const { items } = bars;

          select(items, items[3]!);
          move(bars);
          await slotChanged();

          expect([
            animationsOf(items[3]!),
            getComputedStyle(indicatorOf(items[3]!)).transform,
          ]).toEqual([[], 'none']);
        });
      });

      it('should move the indicator from the container’s drawn tab when the slot comes from a plain element and the page then selects the tab in one task', async () => {
        const { first, items, second, others } = await createSlottedBars({
          kind,
          others: ['Papa', 'Quebec'],
          isSecondPlain: true,
        });

        items[0]!.toggleAttribute('selected', false);
        others[0]!.toggleAttribute('selected', false);
        first.append(second.querySelector('slot[name="other"]')!);
        others[1]!.toggleAttribute('selected', true);
        holdMotion(others[1]!, 0);

        expect(
          indicatorOf(others[1]!).getBoundingClientRect().left,
        ).toBeCloseTo(indicatorOf(items[0]!).getBoundingClientRect().left, 0);
      });

      it.each([
        ['before', 'slot="other" selected'],
        ['after', 'selected slot="other"'],
      ])(
        'should draw the indicator in place when the page adds a selected tab as markup, with its slot %s its selected',
        async (_, attributes) => {
          const { items, others } = await createSlottedBars({
            kind,
            others: ['Papa', 'Quebec', 'Romeo'],
          });
          const tag = items[0]!.localName;

          others[0]!.toggleAttribute('selected', false);
          others[2]!.insertAdjacentHTML(
            'afterend',
            `<${tag} ${attributes}>Sierra</${tag}>`,
          );
          await slotChanged();

          expect(
            animationsOf(others[2]!.nextElementSibling as HTMLElement),
          ).toEqual([]);
        },
      );
    },
  );

  // WebKit ends the motion by itself at any change of the attribute.
  describe
    .skipIf(server.browser === 'webkit')
    .each(['tabs', 'link-tabs'] as const)(
    'mx-%s whose tab stays in its slot (#1281)',
    (kind) => {
      it.each([
        ['from none to an empty one', null, ''],
        ['from an empty one to none', '', null],
      ] as const)(
        'should move the indicator from the first tab when the page selects the third and changes its slot attribute %s in one task',
        async (_, before, after) => {
          const { items } = await createDrawnTabs({
            kind,
            selected: 0,
            width: 800,
          });
          setAttribute(items[2]!, 'slot', before);
          await nextPaint();
          const from = indicatorOf(items[0]!).getBoundingClientRect().left;

          select(items, items[2]!);
          setAttribute(items[2]!, 'slot', after);
          await slotChanged();
          holdMotion(items[2]!, 0);

          expect(
            indicatorOf(items[2]!).getBoundingClientRect().left,
          ).toBeCloseTo(from, 0);
        },
      );
    },
  );

  it('should start no motion when the page hides and shows the selected tab', async () => {
    const { items } = await createDrawnTabs({ selected: 0, width: 800 });
    select(items, items[2]!);
    await nextFrame();
    await settleAnimations(items[2]!);

    items[2]!.hidden = true;
    await nextFrame();
    items[2]!.hidden = false;
    await nextFrame();

    expect(animationsOf(items[2]!)).toEqual([]);
  });

  it('should draw the indicator in place when its container is shown again after the motion', async () => {
    const { tabs, items } = await createDrawnTabs({ selected: 0, width: 800 });
    select(items, items[2]!);
    await nextFrame();
    await settleAnimations(items[2]!);
    const rest = indicatorOf(items[2]!).getBoundingClientRect().left;

    tabs.style.display = 'none';
    await nextFrame();
    tabs.style.display = '';
    await nextFrame();

    expect([
      animationsOf(items[2]!),
      indicatorOf(items[2]!).getBoundingClientRect().left,
    ]).toEqual([[], rest]);
  });

  describe.each(['after', 'during'] as const)(
    'secondary tabs in a primary tab’s panel, %s the motion',
    (moment) => {
      it('should draw the indicator in place when the primary tab is selected again', async () => {
        const { outer, inner } = await createNestedTabs();
        const rest = indicatorOf(inner.items[3]!).getBoundingClientRect().left;
        const started = motionStarted(inner.items[3]!);
        select(inner.items, inner.items[3]!);
        await started;

        if (moment === 'after') {
          await settleAnimations(inner.items[3]!);
        }

        select(outer.items, outer.items[1]!);
        await nextFrame();
        select(outer.items, outer.items[0]!);
        await nextFrame();

        expect([
          animationsOf(inner.items[3]!),
          indicatorOf(inner.items[3]!).getBoundingClientRect().left,
        ]).toEqual([[], rest]);
      });
    },
  );

  type Step = (fixture: NestedTabs) => void;

  // How the indicator's box is lost, and how it returns.
  const LOSSES = {
    'its panel is hidden': [
      ({ outer }) => {
        select(outer.items, outer.items[1]!);
      },
      ({ outer }) => {
        select(outer.items, outer.items[0]!);
      },
    ],
    'its container has no display': [
      ({ inner }) => {
        inner.tabs.style.display = 'none';
      },
      ({ inner }) => {
        inner.tabs.style.display = '';
      },
    ],
    'its container is removed': [
      ({ inner }) => {
        inner.tabs.remove();
      },
      ({ outer, inner }) => {
        outer.panels[0]!.append(inner.tabs);
      },
    ],
  } satisfies Record<string, readonly [lose: Step, restore: Step]>;

  it.each([
    ['tabs', 'its panel is hidden', 'in the selection’s task', 3],
    ['tabs', 'its container has no display', 'in the selection’s task', 3],
    ['tabs', 'its container is removed', 'in the selection’s task', 3],
    ['tabs', 'its container is removed', 'in the selection’s task', 0],
    ['link-tabs', 'its container has no display', 'in the selection’s task', 3],
    ['tabs', 'its panel is hidden', 'once the motion has started', 3],
    ['tabs', 'its container is removed', 'once the motion has started', 0],
  ] as const)(
    'should draw the indicator of mx-%s in place when %s %s, and it returns %i frames later',
    async (kind, loss, moment, frames) => {
      const fixture = await createNestedTabs(kind);
      const [lose, restore] = LOSSES[loss];
      const item = fixture.inner.items[3]!;
      const rest = indicatorOf(item).getBoundingClientRect().left;
      const started = motionStarted(item);
      select(fixture.inner.items, item);

      if (moment === 'once the motion has started') {
        await started;
      }

      lose(fixture);

      for (let frame = 0; frame < frames; frame++) {
        // oxlint-disable-next-line no-await-in-loop -- the frames follow each other
        await nextFrame();
      }

      restore(fixture);

      expect(await readOutOfPlace(item, rest)).toEqual([]);
    },
  );

  describe('a former tab without a box', () => {
    // The tabs of a scrollable bar keep their widths, so the second tab stays
    // in its place when the third one closes.
    const OPTIONS = { layout: 'scrollable', width: 800 } as const;

    const CLOSINGS = {
      removed: (item) => {
        item.remove();
      },
      hidden: (item) => {
        item.style.display = 'none';
      },
    } satisfies Record<string, (item: HTMLElement) => void>;

    it.each([
      ['tabs', 'removed', 0],
      ['tabs', 'hidden', 0],
      ['tabs', 'hidden', 3],
      ['link-tabs', 'removed', 0],
    ] as const)(
      'should draw the indicator of mx-%s in place when the former tab was %s %i frames before the selection',
      async (kind, closing, frames) => {
        const { items } = await createDrawnTabs({
          ...OPTIONS,
          kind,
          selected: 2,
        });
        const rest = indicatorOf(items[1]!).getBoundingClientRect().left;

        CLOSINGS[closing](items[2]!);

        for (let frame = 0; frame < frames; frame++) {
          // oxlint-disable-next-line no-await-in-loop -- the frames follow each other
          await nextFrame();
        }

        select(items, items[1]!);

        expect(await readOutOfPlace(items[1]!, rest)).toEqual([]);
      },
    );

    it('should draw the indicator in place when the page removes the former tab and selects a tab again during its own motion', async () => {
      const { items } = await createDrawnTabs({ ...OPTIONS, selected: 0 });
      const rest = indicatorOf(items[1]!).getBoundingClientRect().left;
      select(items, items[1]!);
      holdMotion(items[1]!, DURATION / 2);
      await nextPaint();
      select(items, items[2]!);
      await nextPaint();

      items[2]!.remove();
      select(items, items[1]!);

      expect(await readOutOfPlace(items[1]!, rest)).toEqual([]);
    });

    it('should draw the indicator in place when the page selects a tab again during its own motion, after the container has read that the former tab is gone', async () => {
      const { items } = await createDrawnTabs({ ...OPTIONS, selected: 0 });
      const rest = indicatorOf(items[1]!).getBoundingClientRect().left;
      select(items, items[1]!);
      holdMotion(items[1]!, DURATION / 2);
      await nextPaint();
      select(items, items[2]!);
      await nextPaint();

      items[2]!.remove();
      await slotChanged();
      select(items, items[1]!);

      expect(await readOutOfPlace(items[1]!, rest)).toEqual([]);
    });

    it('should draw the indicator in place when the former tab is hidden and the page selects two tabs in one task', async () => {
      const { items } = await createDrawnTabs({ ...OPTIONS, selected: 2 });
      items[2]!.style.display = 'none';
      await nextPaint();
      const rest = indicatorOf(items[1]!).getBoundingClientRect().left;

      select(items, items[0]!);
      select(items, items[1]!);

      expect(await readOutOfPlace(items[1]!, rest)).toEqual([]);
    });
  });

  it('should draw the indicator in place when the page selects a tab while `content-visibility: auto` skips its tabs', async () => {
    const { tabs, items } = await createDrawnTabs({ selected: 0, width: 800 });
    const box = document.createElement('div');
    box.style.contentVisibility = 'auto';
    const spacer = document.createElement('div');
    spacer.style.blockSize = '20000px';
    document.body.append(box, spacer);
    box.append(tabs);
    // The browser skips the box until it has found it in view.
    await nextFrame();
    await nextFrame();
    const rest = indicatorOf(items[2]!).getBoundingClientRect().left;
    window.scrollTo(0, 15000);
    await nextFrame();
    await nextFrame();
    const drawn = indicatorOf(items[2]!).checkVisibility({
      contentVisibilityAuto: true,
    });

    select(items, items[2]!);
    await nextFrame();
    window.scrollTo(0, 0);

    expect({
      drawn,
      outOfPlace: await readOutOfPlace(items[2]!, rest),
    }).toEqual({ drawn: false, outOfPlace: [] });
  });

  // A closed `<details>` keeps its content's boxes, and doesn't draw them.
  describe('tabs in a <details>', () => {
    async function createDetails() {
      const { tabs, items } = await createDrawnTabs({
        selected: 0,
        width: 800,
      });
      const details = document.createElement('details');
      details.open = true;
      document.body.append(details);
      details.append(tabs);
      await nextFrame();

      return {
        details,
        items,
        rest: indicatorOf(items[2]!).getBoundingClientRect().left,
      };
    }

    it('should draw the indicator in place when the page selects a tab while it is closed', async () => {
      const { details, items, rest } = await createDetails();
      details.open = false;
      await nextFrame();

      select(items, items[2]!);
      await nextFrame();
      details.open = true;

      expect(await readOutOfPlace(items[2]!, rest)).toEqual([]);
    });

    it('should draw the indicator in place when the page selects a tab again while it is closed, during the tab’s own motion', async () => {
      const { details, items, rest } = await createDetails();
      select(items, items[2]!);
      holdMotion(items[2]!, DURATION / 2);
      details.open = false;
      await nextFrame();

      select(items, items[0]!);
      select(items, items[2]!);
      details.open = true;

      expect(await readOutOfPlace(items[2]!, rest)).toEqual([]);
    });

    it('should end the motion in its duration when it closes in the selection’s task', async () => {
      const { details, items, rest } = await createDetails();

      select(items, items[2]!);
      details.open = false;
      await new Promise((resolve) => {
        setTimeout(resolve, 2 * DURATION);
      });
      details.open = true;

      // The browser may draw the transition as it was when the box closed, for
      // at most two frames.
      for (let frame = 0; frame < 3; frame++) {
        // oxlint-disable-next-line no-await-in-loop -- the frames follow each other
        await nextFrame();
      }

      expect(await readOutOfPlace(items[2]!, rest)).toEqual([]);
    });
  });

  describe('reduced motion', { tags: ['playwright'] }, () => {
    it('should take no time', async () => {
      await setReducedMotion(true);
      const { items } = await createDrawnTabs({ selected: 0, width: 800 });

      select(items, items[2]!);
      await nextFrame();

      expect(
        animationsOf(items[2]!).map(
          (animation) => animation.effect!.getComputedTiming().duration,
        ),
      ).toEqual(animationsOf(items[2]!).map(() => 0));
    });
  });
});

describe.each(['ltr', 'rtl'] as const)(
  'mx-tabs scroll into view, %s',
  (dir) => {
    const LABELS = [
      'First destination',
      'Second destination',
      'Third destination',
      'Fourth destination',
      'Fifth destination',
      'Sixth destination',
    ];

    it('should scroll the bar until the selected tab is in view, and no outer scroll container or the window', async () => {
      const outer = document.createElement('div');
      outer.style.cssText = 'block-size: 200px; overflow: auto';
      const spacer = document.createElement('div');
      spacer.style.blockSize = '1000px';
      document.body.append(outer);
      const { tabs, items } = await createTabs({
        layout: 'scrollable',
        labels: LABELS,
        selected: 0,
        width: 300,
        dir,
      });
      outer.append(spacer, tabs);
      outer.scrollTop = 100;
      document.documentElement.style.blockSize = '3000px';
      window.scrollTo(0, 50);
      await nextFrame();
      const bar = barOf(tabs);
      const before = implOf(items[4]!).getBoundingClientRect();
      const box = bar.getBoundingClientRect();

      select(items, items[4]!);
      await nextFrame();
      const after = implOf(items[4]!).getBoundingClientRect();
      const { scrollY } = window;
      document.documentElement.style.blockSize = '';

      expect({
        outOfView: before.right > box.right || before.left < box.left,
        inView: after.left >= box.left && after.right <= box.right,
        outer: outer.scrollTop,
        window: scrollY,
      }).toEqual({ outOfView: true, inView: true, outer: 100, window: 50 });
    });
  },
);

/** A page's style on the bar or on its host, in forced colors. */
type ForcedPage = Readonly<{
  name: string;
  css: string;
  /** The bar's background there, by default the variant's container color. */
  background?: string;
  layout?: 'scrollable';
  dir?: 'rtl';
  /** Whether the style takes the tabs out of forced colors. */
  isUnforced?: boolean;
}>;

/** The inline size of the box that {@link PAGE_BOX} draws, in pixels. */
const PAGE_BOX_WIDTH = 24;

/** A page's own box on the part, as tall as the bar and at its right end. */
const PAGE_BOX = `mx-tabs::part(bar)::after { content: ''; position: absolute; inset: 0 0 0 auto; block-size: 100%; inline-size: ${PAGE_BOX_WIDTH}px; background: linear-gradient(to right, transparent, white); }`;

const FORCED_PAGES: readonly ForcedPage[] = [
  { name: 'no style', css: '', background: 'Canvas' },
  {
    name: 'a background on the part',
    css: 'mx-tabs::part(bar) { background: red; }',
    background: 'Canvas',
  },
  {
    name: 'a transparent background on the part',
    css: 'mx-tabs::part(bar) { background: transparent; }',
    background: 'Canvas',
  },
  {
    name: 'a system color on the part',
    css: 'mx-tabs::part(bar) { background-color: Highlight; }',
    background: 'Highlight',
  },
  {
    name: 'no border on the part',
    css: 'mx-tabs::part(bar) { border-block-end: 0; }',
    background: 'Canvas',
  },
  {
    name: 'the part out of forced colors',
    css: 'mx-tabs::part(bar) { forced-color-adjust: none; background-color: red; }',
    background: 'red',
    isUnforced: true,
  },
  {
    name: 'a transparent container on a system color',
    css: 'mx-tabs { --md-tabs-container-color: transparent; background-color: Highlight; }',
    background: 'Highlight',
  },
  {
    name: 'the host out of forced colors',
    css: 'mx-tabs { forced-color-adjust: none; }',
    isUnforced: true,
  },
  {
    name: 'a scrollable bar and its padding',
    css: 'mx-tabs::part(bar) { padding-inline-start: 52px; }',
    background: 'Canvas',
    layout: 'scrollable',
  },
  {
    name: 'a scrollable bar right to left',
    css: '',
    background: 'Canvas',
    layout: 'scrollable',
    dir: 'rtl',
  },
  {
    name: "a scrollable bar and the page's own box on the part",
    css: PAGE_BOX,
    background: 'Canvas',
    layout: 'scrollable',
  },
];

const LONG_LABELS: readonly string[] = [
  'First destination',
  'Second destination',
  'Third destination',
  'Fourth destination',
];

/** Adds a page's style sheet for the row that calls it. */
function addPageStyle(css: string): void {
  const sheet = document.createElement('style');
  sheet.textContent = css;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
}

/** The color of a pixel of `image`, without its alpha. */
function colorAt(image: ImageData, x: number, y: number): readonly number[] {
  const index = (y * image.width + x) * 4;
  return [...image.data.slice(index, index + 3)];
}

/** What {@link readDividerAt} reads of a bar in forced colors. */
type ZoomedDivider = Readonly<{
  /** Whether the divider is drawn at the bar's right end. */
  isDrawn: boolean;
  /** Whether the pixel above it is the indicator's, at the indicator's center. */
  isUnderIndicator: boolean;
}>;

/**
 * Draws a bar with a selected first tab under `zoom`, `offset` pixels of the
 * screen below a whole one, and reads the divider.
 */
async function readDividerAt(
  zoom: number,
  offset: number,
  layout?: 'scrollable',
): Promise<ZoomedDivider> {
  const box = document.createElement('div');
  box.style.cssText = 'padding: 20px; inline-size: 440px';
  document.body.append(box);
  const { tabs, items } = await createTabs({
    layout,
    width: 200,
    labels: LONG_LABELS,
    selected: 0,
    panels: 0,
    parent: box,
  });
  tabs.style.zoom = `${zoom}`;
  tabs.style.marginBlockStart = `${offset / zoom}px`;
  await nextFrame();
  const image = await capture(box);
  const origin = box.getBoundingClientRect();
  const bar = barOf(tabs).getBoundingClientRect();
  const indicator = indicatorOf(items[0]!).getBoundingClientRect();
  box.remove();
  const line = srgb(resolveComputed('color', 'CanvasText')).slice(0, 3);
  const isLine = (x: number, y: number) =>
    colorAt(image, Math.round(x - origin.left), y).every(
      (channel, index) => channel === line[index],
    );
  // The labels end higher than these rows, at every zoom that is read.
  const bottom = Math.round(bar.bottom - origin.top);
  const top = [-3, -2, -1, 0, 1]
    .map((row) => bottom + row)
    .find((y) => isLine(bar.right - 5, y));

  return {
    isDrawn: top !== undefined,
    // Both are in `CanvasText`, so a row of the bar between them is what
    // tells them apart.
    isUnderIndicator:
      top !== undefined &&
      isLine((indicator.left + indicator.right) / 2, top - 1),
  };
}

describe.skipIf(server.browser === 'webkit')(
  'mx-tabs forced colors',
  { tags: ['playwright'] },
  () => {
    it.each([undefined, 'secondary'] as const)(
      'should keep the heights of the bar and its tabs, variant %s',
      async (variant) => {
        const read = async () => {
          const { tabs, items } = await createTabs({ variant });

          return [barOf(tabs), implOf(items[0]!)].map(
            (element) => element.getBoundingClientRect().height,
          );
        };
        const heights = await read();
        await commands.emulateForcedColors(true);

        expect(await read()).toEqual(heights);
      },
    );

    it("should keep the place of a page's title on the tabs' baseline (repo:RD-291)", async () => {
      const row = document.createElement('div');
      row.style.cssText = 'display: flex; align-items: baseline';
      const title = document.createElement('span');
      title.textContent = 'Orders';
      row.append(title);
      document.body.append(row);
      const { tabs } = await createTabs({
        width: 600,
        panels: 0,
        parent: row,
      });
      const read = () =>
        title.getBoundingClientRect().top - tabs.getBoundingClientRect().top;
      const top = read();
      await commands.emulateForcedColors(true);

      expect(read()).toBe(top);
    });

    it("should keep how far a page's own box scrolls to tabs wider than the bar (repo:RD-291)", async () => {
      addPageStyle('mx-tab::part(impl) { min-inline-size: 150px; }');
      const box = document.createElement('div');
      box.style.cssText = 'overflow: auto; inline-size: 300px';
      document.body.append(box);
      await createTabs({ labels: LONG_LABELS, panels: 0, parent: box });
      const read = () => box.scrollWidth - box.clientWidth;
      const distance = read();
      await commands.emulateForcedColors(true);

      expect({ isScrolled: distance > 0, distance: read() }).toEqual({
        isScrolled: true,
        distance,
      });
    });

    describe.each(['tabs', 'link-tabs'] as const)('mx-%s', (kind) => {
      it.each(DIVIDER_OPTIONS)(
        'should click the tab above the divider, and none below the bar, variant $variant, layout $layout (repo:RD-291)',
        async (options) => {
          await commands.emulateForcedColors(true);

          expect(await pressDivider({ ...options, kind })).toEqual({
            onDivider: 1,
            belowBar: 0,
            blockScroll: 0,
          });
        },
      );
    });

    it('should draw the selected indicator in CanvasText', async () => {
      await commands.emulateForcedColors(true);
      const { items } = await createTabs({ selected: 1 });

      expect(getComputedStyle(indicatorOf(items[1]!)).backgroundColor).toBe(
        resolveComputed('background-color', 'CanvasText'),
      );
    });

    it.each(FORCED_PAGES)(
      "should keep the bar's background and draw the divider across the bar, with $name (repo:RD-291)",
      async ({ css, background, layout, dir, isUnforced = false }) => {
        addPageStyle(css);
        const { tabs, items } = await createTabs({
          layout,
          dir,
          // Its indicator is at neither end of the bar, at any scroll position.
          selected: 3,
          width: 300,
          labels: LONG_LABELS,
        });
        const bar = barOf(tabs);
        const label = implOf(items[0]!).querySelector('.label')!;
        const ownBackground = getComputedStyle(bar).backgroundColor;
        const ownLabel = getComputedStyle(label).color;
        await commands.emulateForcedColors(true);
        const { height, width } = bar.getBoundingClientRect();
        // A system color can be translucent, so the row reads it as painted.
        const swatch = document.createElement('div');
        swatch.style.cssText = `forced-color-adjust: none; block-size: 8px; background-color: ${background ?? ownBackground}`;
        document.body.append(swatch);
        const above = colorAt(await capture(swatch), 1, 1);
        const line = srgb(resolveComputed('color', 'CanvasText')).slice(0, 3);
        const ends = [
          [above, above],
          [line, line],
        ];
        // The container and not the bar: `capture` contains the paint of what
        // it takes, which would place and clip the divider's box by itself.
        const read = async (scrollLeft: number) => {
          bar.scrollLeft = scrollLeft;
          const image = await capture(tabs);

          return [height - 2, height - 1].map((y) =>
            [1, width - 2].map((x) => colorAt(image, x, y)),
          );
        };

        expect({
          height,
          start: await read(0),
          end: await read(dir === 'rtl' ? -bar.scrollWidth : bar.scrollWidth),
          label: getComputedStyle(label).color,
        }).toEqual({
          height: 48,
          start: ends,
          end: ends,
          label: isUnforced ? ownLabel : resolveComputed('color', 'CanvasText'),
        });
      },
    );

    it("should draw a scrollable bar beside the page's own box on the part as without that box (repo:RD-291)", async () => {
      const { tabs } = await createTabs({
        layout: 'scrollable',
        width: 300,
        labels: LONG_LABELS,
      });
      await commands.emulateForcedColors(true);
      const { height, width } = barOf(tabs).getBoundingClientRect();
      // Every row above the divider, up to the page's box.
      const read = async () => {
        const image = await capture(tabs);

        return Array.from({ length: height - 1 }, (_, y) =>
          image.data
            .slice(
              y * image.width * 4,
              (y * image.width + width - PAGE_BOX_WIDTH) * 4,
            )
            .join(' '),
        );
      };
      const without = await read();
      addPageStyle(PAGE_BOX);
      const beside = await read();

      // The rows that differ, because the pixels are too many to print.
      expect(
        beside.flatMap((row, y) => (row === without[y] ? [] : [y])),
      ).toEqual([]);
    });

    it.each(
      [0.5, 0.9, 1.25].flatMap((zoom) =>
        ([undefined, 'scrollable'] as const).map(
          (layout) => [zoom, layout] as const,
        ),
      ),
    )(
      'should draw the divider right below the indicator at every position, zoom %s, layout %s (repo:RD-291)',
      async (zoom, layout) => {
        await commands.emulateForcedColors(true);
        const readings: ZoomedDivider[] = [];

        for (let step = 0; step < 10; step++) {
          // oxlint-disable-next-line no-await-in-loop -- one bar at a time is in the page
          readings.push(await readDividerAt(zoom, step / 10, layout));
        }

        expect(readings).toEqual(
          readings.map(() => ({ isDrawn: true, isUnderIndicator: true })),
        );
      },
    );

    it.each([
      ['a primary tab', {}],
      ['a secondary tab', { variant: 'secondary' }],
      ['a primary link tab', { kind: 'link-tabs' }],
    ] as const)(
      'should draw %s’s active indicator over its focus indicator',
      async (_, options: TabsOptions) => {
        await commands.emulateForcedColors(true);
        const fixture = await createTabs({
          ...options,
          selected: 0,
          width: 800,
        });
        const { indicator, ring, ringBeside } =
          await readFocusedIndicator(fixture);

        expect({ indicator, ring, ringBeside }).toEqual({
          indicator: indicator.map(() => true),
          ring: true,
          ringBeside: options.variant === 'secondary' ? null : true,
        });
      },
    );

    it('should draw the focus indicator', async () => {
      await commands.emulateForcedColors(true);
      const { tabs, items } = await createTabs({ selected: 0 });

      await focusFirst(tabs);
      await userEvent.keyboard('{ArrowRight}');

      expect(getComputedStyle(implOf(items[1]!)).outlineStyle).toBe('solid');
    });
  },
);

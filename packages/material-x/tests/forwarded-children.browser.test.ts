/**
 * `repo:RD-126` properties 2 and 9, `repo:RD-116` property 1 and
 * `repo:RD-146` property 7: a component's children, and the parts and texts of
 * an item, include what a page's own element passes on through a slot of its own
 * (#1142). A row that names the content runs once with the component's own.
 */
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../src/badge/badge.ts';
import '../src/button-group/button-group.ts';
import '../src/button-group/connected-button-group.ts';
import '../src/button/button.ts';
import '../src/button/switch-button.ts';
import '../src/carousel/carousel-button-item.ts';
import '../src/carousel/carousel.ts';
import '../src/chip/chip-set.ts';
import '../src/chip/filter-chip.ts';
import '../src/chip/input-chip.ts';
import '../src/fab-menu/fab-menu.ts';
import '../src/list/list-button-item.ts';
import '../src/list/list-item.ts';
import '../src/list/list.ts';
import type { ReorderEvent } from '../src/list/ReorderEvent.ts';
import '../src/list/sortable-list.ts';
import '../src/menu/menu-item.ts';
import '../src/menu/menu.ts';
import '../src/navigation/navigation-bar.ts';
import '../src/navigation/navigation-item.ts';
import '../src/navigation/navigation-rail.ts';
import '../src/search/search-view.ts';
import '../src/select/option.ts';
import '../src/select/select.ts';
import '../src/snackbar/snackbar.ts';
import '../src/tabs/link-tab.ts';
import '../src/tabs/link-tabs.ts';
import '../src/tabs/tab-panel.ts';
import '../src/tabs/tab.ts';
import '../src/tabs/tabs.ts';
import '../src/toolbar/docked-toolbar.ts';
import '../src/toolbar/floating-toolbar.ts';
import {
  centreOf,
  clickCentre,
  nextFrame,
  settleAnimations,
} from './browser.ts';
import { arranged, boxOf, finishMotion } from './carousel/carousel.fixtures.ts';
import {
  CORNER,
  isOpen,
  open,
  partsOf,
  stopAt,
  type FABMenuParts,
} from './fab-menu/fab-menu.fixtures.ts';
import { TAB } from './focus-indicator.ts';
import { deepActiveElement, frameAndTask } from './tooltip/tooltip.fixtures.ts';
import {
  CONTENT,
  createWrapper,
  mount,
  mountBuiltBefore,
  type Mounted,
} from './wrapper.fixtures.ts';

const OPTIONS =
  '<mx-option value="1">One</mx-option><mx-option value="2">Two</mx-option>';
const TABS =
  '<mx-tab selected>A</mx-tab><mx-tab>B</mx-tab><mx-tab-panel slot="panel">Panel A</mx-tab-panel><mx-tab-panel slot="panel">Panel B</mx-tab-panel>';
const TAB_SLOTS = '<slot></slot><slot name="panel" slot="panel"></slot>';
const RESULTS =
  '<mx-list-button-item>1</mx-list-button-item><mx-list-button-item>2</mx-list-button-item>';

const renderSelect = (content: string) =>
  `<mx-select aria-label="Number" value="1">${content}</mx-select>`;
const renderTabs = (content: string) =>
  `<mx-tabs aria-label="Letters">${content}</mx-tabs>`;

/** The text that the select's field shows. */
function fieldOf({ find }: Mounted): string {
  return find('mx-select').shadowRoot!.querySelector('.input')!.textContent;
}

/** The texts of the panels that are shown. */
function shownPanels({ findAll }: Mounted): string[] {
  return findAll('mx-tab-panel')
    .filter((panel) => panel.checkVisibility())
    .map((panel) => panel.textContent);
}

/** The `tabindex` of the native control of each element that matches. */
function tabIndexes(
  { findAll }: Mounted,
  selector: string,
): ReadonlyArray<string | null> {
  return findAll(selector).map((element) =>
    element.shadowRoot!.querySelector('.host')!.getAttribute('tabindex'),
  );
}

/** Which of `states` each element that matches has. */
function statesOf(
  { findAll }: Mounted,
  selector: string,
  states: readonly string[],
): ReadonlyArray<readonly string[]> {
  return findAll(selector).map((element) =>
    states.filter((state) => element.matches(`:state(${state})`)),
  );
}

/** Records each proposed move of `list`, and rejects it. */
function recordMoves(list: HTMLElement): unknown[] {
  const moves: unknown[] = [];
  list.addEventListener('reorder', (event) => {
    const { item, from, to } = event as ReorderEvent;
    moves.push([item.textContent, from, to]);
    event.preventDefault();
  });

  return moves;
}

function renderCarousel(content: string): string {
  return `<mx-carousel aria-label="Letters" style="inline-size: 412px; block-size: 200px">${content}</mx-carousel>`;
}

function createCarouselItem(text: string, slot = ''): string {
  return `<mx-carousel-button-item slot="${slot}">${text}</mx-carousel-button-item>`;
}

/** The places of the large, the medium and the small item of {@link renderCarousel}. */
const CAROUSEL_PLACES = [
  { start: 16, width: 186 },
  { start: 210, width: 122 },
  { start: 340, width: 56 },
];

/** Where the box of each item of an `mx-carousel` that is drawn is. */
function carouselPlaces({
  find,
  findAll,
}: Pick<Mounted, 'find' | 'findAll'>): ReadonlyArray<
  Readonly<{ start: number; width: number }>
> {
  const { left } = find('mx-carousel').getBoundingClientRect();

  return findAll('mx-carousel-button-item')
    .filter((item) => item.checkVisibility())
    .map((item) => {
      const box = boxOf(item).getBoundingClientRect();

      return {
        start: Math.round(box.left - left),
        width: Math.round(box.width),
      };
    });
}

/** The wrapper's element that has focus, by its text. */
function focusedText({ wrapper }: Mounted): string | null | undefined {
  const { activeElement } = document;

  return activeElement === wrapper
    ? wrapper.shadowRoot!.activeElement?.textContent
    : activeElement?.textContent;
}

describe.each(CONTENT)('a parent with %s', (_, forwarded) => {
  it('should show the option of the value of mx-select in its field', async () => {
    const mounted = await mount(renderSelect, OPTIONS, forwarded);

    expect([
      fieldOf(mounted),
      statesOf(mounted, 'mx-option', ['selected']),
    ]).toEqual(['One', [['selected'], []]]);
  });

  it('should fire input at the option of mx-select that a key chooses', async () => {
    const mounted = await mount(renderSelect, OPTIONS, forwarded);
    const chosen: unknown[] = [];
    mounted.find('mx-select').addEventListener('input', ({ target }) => {
      chosen.push(target);
    });
    mounted.find('mx-select').focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');

    expect(chosen).toEqual([mounted.findAll('mx-option')[1]]);
  });

  it('should show the panel of the selected tab of mx-tabs, with one tab stop', async () => {
    const mounted = await mount(renderTabs, TABS, forwarded, TAB_SLOTS);

    expect([shownPanels(mounted), tabIndexes(mounted, 'mx-tab')]).toEqual([
      ['Panel A'],
      [null, '-1'],
    ]);
  });

  it.each([
    [
      'mx-link-tabs',
      'mx-link-tab',
      '<mx-link-tab href="#1" selected>A</mx-link-tab><mx-link-tab href="#2">B</mx-link-tab>',
    ],
    [
      'mx-chip-set',
      'mx-filter-chip',
      '<mx-filter-chip>A</mx-filter-chip><mx-filter-chip>B</mx-filter-chip>',
    ],
    [
      'mx-carousel',
      'mx-carousel-button-item',
      '<mx-carousel-button-item>A</mx-carousel-button-item><mx-carousel-button-item>B</mx-carousel-button-item>',
    ],
    [
      'mx-docked-toolbar',
      'mx-button',
      '<mx-button>A</mx-button><mx-button>B</mx-button>',
    ],
    [
      'mx-floating-toolbar',
      'mx-button',
      '<mx-button>A</mx-button><mx-button>B</mx-button>',
    ],
  ])(
    'should give one tab stop to the children of %s, and move focus by an arrow',
    async (tag, child, content) => {
      const mounted = await mount(
        (inner) => `<${tag} aria-label="Group">${inner}</${tag}>`,
        content,
        forwarded,
      );
      const stops = tabIndexes(mounted, child);
      mounted.find(child).focus();
      await userEvent.keyboard('{ArrowRight}');

      expect([stops, focusedText(mounted)]).toEqual([[null, '-1'], 'B']);
    },
  );

  it('should give the items of mx-carousel their places', async () => {
    const mounted = await mount(
      renderCarousel,
      ['A', 'B', 'C', 'D'].map((text) => createCarouselItem(text)).join(''),
      forwarded,
    );
    await arranged();

    expect(carouselPlaces(mounted).slice(0, 3)).toEqual(CAROUSEL_PLACES);
  });

  it('should give the values of mx-button-group to its members', async () => {
    const mounted = await mount(
      (inner) =>
        `<mx-button-group size="large" disabled>${inner}</mx-button-group>`,
      '<mx-button>A</mx-button>',
      forwarded,
    );

    expect(statesOf(mounted, 'mx-button', ['large', 'disabled'])).toEqual([
      ['large', 'disabled'],
    ]);
  });

  it('should give the value and the ends of mx-connected-button-group to its members', async () => {
    const mounted = await mount(
      (inner) =>
        `<mx-connected-button-group aria-label="Group" value="b">${inner}</mx-connected-button-group>`,
      '<mx-switch-button value="a">A</mx-switch-button><mx-switch-button value="b">B</mx-switch-button>',
      forwarded,
    );

    expect(
      statesOf(mounted, 'mx-switch-button', [
        'group-first',
        'group-last',
        'checked',
      ]),
    ).toEqual([['group-first'], ['group-last', 'checked']]);
  });

  it.each([
    ['mx-navigation-bar', 'layout="horizontal"'],
    ['mx-navigation-rail', 'expanded'],
  ])('should give the layout of %s to its items', async (tag, attribute) => {
    const mounted = await mount(
      (inner) => `<${tag} ${attribute}>${inner}</${tag}>`,
      '<mx-navigation-item href="#a">A</mx-navigation-item>',
      forwarded,
    );

    expect(
      statesOf(mounted, 'mx-navigation-item', ['layout-horizontal']),
    ).toEqual([['layout-horizontal']]);
  });

  it('should move an item of mx-sortable-list by a key', async () => {
    const mounted = await mount(
      (inner) => `<mx-sortable-list>${inner}</mx-sortable-list>`,
      '<mx-list-item>A</mx-list-item><mx-list-item>B</mx-list-item>',
      forwarded,
    );
    const moves = recordMoves(mounted.find('mx-sortable-list'));
    mounted.find('mx-list-item').focus();
    await userEvent.keyboard('{ArrowDown}');

    expect(moves).toEqual([['A', 0, 1]]);
  });

  it('should announce the position that a move of the page gives an item of mx-sortable-list', async () => {
    const mounted = await mount(
      (inner) => `<mx-sortable-list>${inner}</mx-sortable-list>`,
      '<mx-list-item>A</mx-list-item><mx-list-item>B</mx-list-item>',
      forwarded,
    );
    const list = mounted.find('mx-sortable-list');
    const [a, b] = mounted.findAll('mx-list-item');
    list.addEventListener('reorder', () => b!.after(a!));
    a!.focus();
    await userEvent.keyboard('{ArrowDown}');

    await expect
      .poll(() => list.shadowRoot!.querySelector('[aria-live]')!.textContent)
      .toBe('Item 2 of 2.');
  });

  it('should focus the first result of mx-search-view on ArrowDown in the field', async () => {
    const mounted = await mount(
      (inner) =>
        `<mx-search-view aria-label="Search">${inner}</mx-search-view>`,
      `<mx-list>${RESULTS}</mx-list>`,
      forwarded,
    );
    mounted.find('mx-search-view').showModal();
    await nextFrame();
    await userEvent.keyboard('{ArrowDown}');

    expect(focusedText(mounted)).toBe('1');
  });

  it('should keep the tab stop of a toolbar that the page hides while it is built', async () => {
    const mounted = await mount(
      (inner) => `<mx-docked-toolbar>${inner}</mx-docked-toolbar>`,
      '',
      forwarded,
    );
    const page = document.createElement('div');
    page.style.display = 'none';
    mounted.wrapper.replaceWith(page);
    page.append(mounted.wrapper);
    (forwarded
      ? mounted.wrapper
      : mounted.find('mx-docked-toolbar')
    ).insertAdjacentHTML(
      'beforeend',
      '<mx-button>A</mx-button><mx-button>B</mx-button>',
    );
    await nextFrame();
    page.style.display = '';
    await nextFrame();

    expect(tabIndexes(mounted, 'mx-button')).toEqual([null, '-1']);
  });
});

describe('children that come and go in a wrapper', () => {
  it('should follow the options of mx-select', async () => {
    const mounted = await mount(
      renderSelect,
      '<mx-option value="2">Two</mx-option>',
      true,
    );
    const fields = [fieldOf(mounted)];
    const option = document.createElement('mx-option');
    option.value = '1';
    option.append('One');

    mounted.wrapper.append(option);
    await nextFrame();
    fields.push(fieldOf(mounted));

    option.remove();
    await nextFrame();
    fields.push(fieldOf(mounted));

    expect([fields, option.matches(':state(selected)')]).toEqual([
      ['', 'One', ''],
      false,
    ]);
  });

  it('should follow the tabs and the panels of mx-tabs', async () => {
    const mounted = await mount(renderTabs, TABS, true, TAB_SLOTS);
    const [first] = mounted.findAll('mx-tab');
    const [firstPanel] = mounted.findAll('mx-tab-panel');
    mounted.findAll('mx-tab')[1]!.toggleAttribute('selected', true);
    first!.remove();
    firstPanel!.remove();
    await nextFrame();
    const removed = shownPanels(mounted);

    first!.toggleAttribute('selected', false);
    mounted.wrapper.append(first!, firstPanel!);
    mounted.findAll('mx-tab')[0]!.toggleAttribute('selected', false);
    first!.toggleAttribute('selected', true);
    await nextFrame();

    expect([removed, shownPanels(mounted)]).toEqual([['Panel B'], ['Panel A']]);
  });

  it('should take a child in the call that inserts it', async () => {
    const mounted = await mount(
      (inner) => `<mx-button-group size="large">${inner}</mx-button-group>`,
      '<mx-button>A</mx-button>',
      true,
    );

    mounted.wrapper.insertAdjacentHTML('beforeend', '<mx-button>B</mx-button>');

    expect(statesOf(mounted, 'mx-button', ['large'])).toEqual([
      ['large'],
      ['large'],
    ]);
  });

  it('should take the children in the order of the slots', async () => {
    const mounted = await mount(
      (inner) =>
        `<mx-connected-button-group aria-label="Group">${inner}</mx-connected-button-group>`,
      '<mx-button>Last</mx-button>',
      true,
      '<slot name="first"></slot><slot></slot>',
    );

    mounted.wrapper.insertAdjacentHTML(
      'beforeend',
      '<mx-button slot="first">First</mx-button>',
    );

    expect(
      statesOf(mounted, 'mx-button', ['group-first', 'group-last']),
    ).toEqual([['group-last'], ['group-first']]);
  });

  it('should take a wrapper’s fallback content until the page passes a child on', async () => {
    const mounted = await mount(
      renderSelect,
      '',
      true,
      '<slot><mx-option value="1">Fallback</mx-option></slot>',
    );
    const fields = [fieldOf(mounted)];

    mounted.wrapper.innerHTML = OPTIONS;
    await nextFrame();
    fields.push(fieldOf(mounted));

    expect(fields).toEqual(['Fallback', 'One']);
  });

  it('should leave out fallback content that comes while it isn’t shown', async () => {
    const mounted = await mount(renderSelect, OPTIONS, true);

    mounted
      .find('slot')
      .insertAdjacentHTML('beforeend', '<mx-option value="1">No</mx-option>');

    expect(statesOf(mounted, 'mx-option', ['selected'])).toEqual([
      ['selected'],
      [],
      [],
    ]);
  });

  it('should take no child from a slot outside any shadow tree', async () => {
    document.body.innerHTML = renderSelect(`<slot>${OPTIONS}</slot>`);
    await nextFrame();
    const select = document.querySelector('mx-select')!;

    expect(select.shadowRoot!.querySelector('.input')!.textContent).toBe('');
  });

  it('should read the slot as often for 200 children as for 50', async () => {
    const countReads = async (count: number): Promise<number> => {
      const mounted = await mount(renderSelect, '', true);
      const slot = mounted
        .find('mx-select')
        .shadowRoot!.querySelector('slot:not([name])');
      const spy = vi.spyOn(HTMLSlotElement.prototype, 'assignedElements');

      try {
        mounted.wrapper.innerHTML = Array.from(
          { length: count },
          (_, index) => `<mx-option value="${index}">${index}</mx-option>`,
        ).join('');
        await nextFrame();

        return spy.mock.contexts.filter((context) => context === slot).length;
      } finally {
        spy.mockRestore();
      }
    };
    const few = await countReads(50);

    expect(await countReads(200)).toBe(few);
  });
});

/**
 * `component` in a wrapper with a closed shadow root, whose slots a wrapper
 * around it fills with `content`. The page's element is the outer wrapper.
 */
function createNested(
  component: string,
  slots: string,
  content: string,
): Readonly<{ outer: HTMLElement; component: HTMLElement }> {
  const inner = document.createElement('div');
  const root = inner.attachShadow({ mode: 'closed' });
  root.innerHTML = component;
  inner.innerHTML = slots;
  const { wrapper } = createWrapper('', content);
  wrapper.shadowRoot!.append(inner);

  return { outer: wrapper, component: root.firstElementChild as HTMLElement };
}

describe('children that come through two wrappers, the inner one closed', () => {
  it('should be the options of mx-select, also one that comes later', async () => {
    const { outer, component } = createNested(
      renderSelect('<slot></slot>'),
      '<slot></slot>',
      '<mx-option value="2">Two</mx-option>',
    );
    await nextFrame();
    outer.insertAdjacentHTML(
      'beforeend',
      '<mx-option value="1">One</mx-option>',
    );
    const [two, one] = outer.children;
    await nextFrame();

    expect([
      component.shadowRoot!.querySelector('.input')!.textContent,
      two!.matches(':state(selected)'),
      one!.matches(':state(selected)'),
    ]).toEqual(['One', false, true]);
  });

  it('should be the tabs and the panels of mx-tabs, also ones that come later', async () => {
    const { outer } = createNested(
      renderTabs(TAB_SLOTS),
      TAB_SLOTS,
      '<mx-tab>A</mx-tab><mx-tab-panel slot="panel">Panel A</mx-tab-panel>',
    );
    await nextFrame();
    outer.insertAdjacentHTML(
      'beforeend',
      '<mx-tab selected>B</mx-tab><mx-tab-panel slot="panel">Panel B</mx-tab-panel>',
    );
    await nextFrame();

    expect(
      [...outer.querySelectorAll('mx-tab-panel')]
        .filter((panel) => panel.checkVisibility())
        .map((panel) => panel.textContent),
    ).toEqual(['Panel B']);
  });
});

describe('children that come through two wrappers, the outer one closed', () => {
  it('should be the options of mx-select, also one that comes later', async () => {
    const outer = document.createElement('div');
    const outerRoot = outer.attachShadow({ mode: 'closed' });
    const { wrapper, find } = createWrapper(
      renderSelect('<slot></slot>'),
      '<slot></slot>',
    );
    outer.innerHTML = '<mx-option value="2">Two</mx-option>';
    outerRoot.append(wrapper);
    document.body.append(outer);
    await nextFrame();
    outer.insertAdjacentHTML(
      'beforeend',
      '<mx-option value="1">One</mx-option>',
    );
    const states = [...outer.children].map((option) =>
      option.matches(':state(selected)'),
    );
    await nextFrame();

    expect([
      states.length,
      find('mx-select').shadowRoot!.querySelector('.input')!.textContent,
    ]).toEqual([2, 'One']);
  });
});

describe('children that are defined after a wrapper with a closed shadow root passes them on', () => {
  it('should have one tab stop in mx-docked-toolbar', async () => {
    const mounted = createWrapper(
      '<mx-docked-toolbar><slot></slot></mx-docked-toolbar>',
      '<mx-link-button href="#a">A</mx-link-button><mx-link-button href="#b">B</mx-link-button>',
      'closed',
    );
    await nextFrame();
    const isDefinedLater = !customElements.get('mx-link-button');
    await import('../src/button/link-button.ts');
    await nextFrame();

    expect([isDefinedLater, tabIndexes(mounted, 'mx-link-button')]).toEqual([
      true,
      [null, '-1'],
    ]);
  });
});

describe.each(['open', 'closed'] as const)(
  'a slot that hides what a wrapper with a shadow root %s passes on',
  (mode) => {
    const BUTTONS =
      '<mx-button slot="extra">X</mx-button><mx-button>A</mx-button><mx-button>B</mx-button>';

    /**
     * A toolbar after a focused button of the page. Its first button comes
     * through the slot `extra`.
     */
    async function mountToolbar(attribute = ''): Promise<HTMLElement> {
      const before = document.createElement('button');
      document.body.replaceChildren(before);
      const { find } = createWrapper(
        `<mx-docked-toolbar><slot name="extra" ${attribute}></slot><slot></slot></mx-docked-toolbar>`,
        BUTTONS,
        mode,
      );
      await nextFrame();
      before.focus();

      return find('slot[name=extra]');
    }

    it.each(['hidden', 'style="display: none"'])(
      'should leave Tab the first visible button of mx-docked-toolbar with %s from the start',
      async (attribute) => {
        await mountToolbar(attribute);
        await userEvent.keyboard(TAB);

        expect(document.activeElement?.textContent).toBe('A');
      },
    );

    it('should leave Tab the first visible button of mx-docked-toolbar once it is hidden', async () => {
      const slot = await mountToolbar();
      slot.hidden = true;
      await nextFrame();
      await userEvent.keyboard(TAB);

      expect(document.activeElement?.textContent).toBe('A');
    });

    it('should give Tab the first button of mx-docked-toolbar once it is shown again', async () => {
      const slot = await mountToolbar();
      slot.hidden = true;
      await nextFrame();
      slot.hidden = false;
      await nextFrame();
      await userEvent.keyboard(TAB);

      expect(document.activeElement?.textContent).toBe('X');
    });

    it('should take the items of mx-carousel out of the arrangement while it is hidden', async () => {
      const mounted = createWrapper(
        renderCarousel(
          '<slot name="first"></slot><slot name="extra" hidden></slot><slot></slot>',
        ),
        createCarouselItem('A', 'first') +
          createCarouselItem('X', 'extra') +
          ['B', 'C', 'D'].map((text) => createCarouselItem(text)).join(''),
        mode,
      );
      const slot = mounted.find('slot[name=extra]');
      await arranged();
      const places = [carouselPlaces(mounted).slice(0, 3)];

      for (const hidden of [false, true]) {
        slot.hidden = hidden;
        // oxlint-disable-next-line no-await-in-loop -- each change is read before the next
        await arranged();
        // oxlint-disable-next-line no-await-in-loop -- the places are read at rest
        await finishMotion(mounted.find('mx-carousel'));
        places.push(carouselPlaces(mounted).slice(0, 3));
      }

      expect(places).toEqual([
        CAROUSEL_PLACES,
        CAROUSEL_PLACES,
        CAROUSEL_PLACES,
      ]);
    });

    it('should take the items of mx-carousel that an outer wrapper passes on out of the arrangement', async () => {
      const inner = createWrapper(
        renderCarousel('<slot name="extra" hidden></slot><slot></slot>'),
        '<slot name="extra" slot="extra"></slot><slot></slot>',
        mode,
      );
      const outer = createWrapper(
        '',
        createCarouselItem('X', 'extra') +
          ['A', 'B', 'C'].map((text) => createCarouselItem(text)).join(''),
        mode,
      );
      outer.root.append(inner.wrapper);
      await arranged();

      expect(
        carouselPlaces({ find: inner.find, findAll: outer.findAll }),
      ).toEqual(CAROUSEL_PLACES);
    });

    it('should let the visible item beside its items give way to a pressed one in mx-carousel', async () => {
      const mounted = createWrapper(
        renderCarousel(
          '<slot name="first"></slot><slot name="extra" hidden></slot><slot></slot>',
        ),
        createCarouselItem('A', 'first') +
          createCarouselItem('X', 'extra') +
          ['B', 'C'].map((text) => createCarouselItem(text)).join(''),
        mode,
      );
      await arranged();
      await commands.pointerPress(
        ...centreOf(boxOf(mounted.find('mx-carousel-button-item'))),
      );
      onTestFinished(async () => {
        await commands.pointerRelease();
      });
      await nextFrame();
      // The springs of a press are on the items.
      await Promise.all(
        mounted.findAll('mx-carousel-button-item').map(settleAnimations),
      );

      expect(carouselPlaces(mounted)).toEqual([
        { start: 12, width: 194 },
        { start: 214, width: 118 },
        { start: 340, width: 56 },
      ]);
    });

    it('should make mx-carousel a tab stop while it hides every item', async () => {
      const mounted = createWrapper(
        renderCarousel('<slot hidden></slot>'),
        createCarouselItem('A'),
        mode,
      );
      await arranged();
      const carousel = mounted.find('mx-carousel');
      const stops = [carousel.getAttribute('tabindex')];
      mounted.find('slot').hidden = false;
      await arranged();
      stops.push(carousel.getAttribute('tabindex'));

      expect(stops).toEqual(['0', null]);
    });

    it.each([
      [
        'mx-carousel',
        'mx-carousel-button-item',
        '<mx-carousel-button-item slot="extra">X</mx-carousel-button-item><mx-carousel-button-item>A</mx-carousel-button-item>',
      ],
      [
        'mx-tabs',
        'mx-tab',
        '<mx-tab slot="extra">X</mx-tab><mx-tab>A</mx-tab>',
      ],
      [
        'mx-chip-set',
        'mx-filter-chip',
        '<mx-filter-chip slot="extra">X</mx-filter-chip><mx-filter-chip>A</mx-filter-chip>',
      ],
      [
        'mx-connected-button-group',
        'mx-switch-button',
        '<mx-switch-button slot="extra">X</mx-switch-button><mx-switch-button>A</mx-switch-button>',
      ],
    ])(
      'should move the tab stop of %s when it is hidden and shown again',
      async (tag, child, content) => {
        const mounted = createWrapper(
          `<${tag} aria-label="Group"><slot name="extra"></slot><slot></slot></${tag}>`,
          content,
          mode,
        );
        await nextFrame();
        const stops: unknown[] = [];

        for (const hidden of [true, false]) {
          mounted.find('slot[name=extra]').hidden = hidden;
          // oxlint-disable-next-line no-await-in-loop -- each change is read before the next
          await nextFrame();
          stops.push(tabIndexes(mounted, child));
        }

        expect(stops).toEqual([
          ['-1', null],
          [null, '-1'],
        ]);
      },
    );

    it('should follow a slot of the outer one of two wrappers', async () => {
      const inner = createWrapper(
        '<mx-docked-toolbar><slot name="extra"></slot><slot></slot></mx-docked-toolbar>',
        '<slot name="extra" slot="extra"></slot><slot></slot>',
        mode,
      );
      const outer = createWrapper('', BUTTONS, mode);
      const slot = inner.wrapper.querySelector('slot')!;
      outer.root.append(inner.wrapper);
      await nextFrame();
      slot.hidden = true;
      await nextFrame();

      expect(tabIndexes(outer, 'mx-button')).toEqual(['-1', null, '-1']);
    });

    it('should follow a slot in the fallback content of another', async () => {
      const mounted = createWrapper(
        '<mx-docked-toolbar><slot name="none"><slot name="extra"></slot></slot><slot></slot></mx-docked-toolbar>',
        BUTTONS,
        mode,
      );
      await nextFrame();
      mounted.find('slot[name=extra]').hidden = true;
      await nextFrame();

      expect(tabIndexes(mounted, 'mx-button')).toEqual(['-1', null, '-1']);
    });

    it('should leave out the results of a hidden mx-list of mx-search-view', async () => {
      const { find } = createWrapper(
        '<mx-search-view aria-label="Search"><mx-list hidden><slot name="extra"></slot></mx-list><mx-list><slot></slot></mx-list></mx-search-view>',
        `<mx-list-button-item slot="extra">X</mx-list-button-item>${RESULTS}`,
        mode,
      );
      find('mx-search-view').showModal();
      await nextFrame();
      const texts: unknown[] = [];

      for (const key of ['{ArrowDown}', '{ArrowDown}', '{Home}']) {
        // oxlint-disable-next-line no-await-in-loop -- each key follows the one before it
        await userEvent.keyboard(key);
        texts.push(document.activeElement?.textContent);
      }

      expect(texts).toEqual(['1', '2', '1']);
    });
  },
);

describe.each(['open', 'closed'] as const)(
  'a slot that is shown while the component isn’t drawn, in a wrapper with a shadow root %s',
  (mode) => {
    /**
     * A component in a section that isn't drawn, whose children all come
     * through a slot that the wrapper hides and then shows.
     */
    async function mountUndrawn(
      render: (content: string) => string,
      content: string,
    ): Promise<Readonly<{ mounted: Mounted; section: HTMLElement }>> {
      const section = document.createElement('section');
      section.style.display = 'none';
      document.body.append(section);
      const mounted = createWrapper('', content, mode);
      section.append(mounted.wrapper);
      mounted.root.innerHTML = render('<slot hidden></slot>');
      await nextFrame();
      mounted.find('slot').hidden = false;
      await nextFrame();
      await nextFrame();

      return { mounted, section };
    }

    it.each([
      [
        'a button of mx-docked-toolbar',
        (content: string) =>
          `<mx-docked-toolbar>${content}</mx-docked-toolbar>`,
        '<mx-button>A</mx-button><mx-button>B</mx-button>',
        'A',
      ],
      [
        'the selected tab of mx-tabs',
        renderTabs,
        '<mx-tab>A</mx-tab><mx-tab>B</mx-tab><mx-tab selected>C</mx-tab>',
        'C',
      ],
    ] as const)(
      'should leave Tab %s once it is drawn',
      async (_, render, content, expected) => {
        const before = document.createElement('button');
        document.body.append(before);
        const { section } = await mountUndrawn(render, content);
        section.style.display = '';
        await nextFrame();
        before.focus();
        await userEvent.keyboard(TAB);

        expect(document.activeElement?.textContent).toBe(expected);
      },
    );

    it('should make a result of mx-search-view a tab stop once the view is open', async () => {
      const { mounted, section } = await mountUndrawn(
        (content) =>
          `<mx-search-view aria-label="Search">${content}</mx-search-view>`,
        `<mx-list>${RESULTS}</mx-list>`,
      );
      section.style.display = '';
      mounted.find('mx-search-view').showModal();
      await nextFrame();

      expect(
        mounted.findAll('mx-list-button-item').map(({ tabIndex }) => tabIndex),
      ).toEqual([0, -1]);
    });
  },
);

describe('a child that is shown while the component isn’t drawn', () => {
  it('should leave Tab the button of mx-docked-toolbar once it is drawn', async () => {
    document.body.innerHTML =
      '<button>Before</button><section><mx-docked-toolbar><mx-button>A</mx-button></mx-docked-toolbar></section>';
    const [before, section] = document.body.children as unknown as [
      HTMLElement,
      HTMLElement,
    ];
    const button = section.querySelector('mx-button')!;
    await nextFrame();
    button.hidden = true;
    await nextFrame();
    section.style.display = 'none';
    await nextFrame();
    button.hidden = false;
    await nextFrame();
    await nextFrame();
    section.style.display = '';
    await nextFrame();
    before.focus();
    await userEvent.keyboard(TAB);

    expect(document.activeElement).toBe(button);
  });
});

describe.each(['open', 'closed'] as const)(
  'mx-chip-set with a chip that a hidden slot passes on, in a wrapper with a shadow root %s',
  (mode) => {
    it.each([
      ['third', 'first', 0, 'C'],
      ['first', 'third', 2, 'A'],
    ] as const)(
      'should focus the %s chip after the removal of the %s',
      async (_, __, index, expected) => {
        const { wrapper } = createWrapper(
          '<mx-chip-set aria-label="Chips"><slot name="a"></slot><slot name="b" hidden></slot><slot name="c"></slot></mx-chip-set>',
          ['A', 'B', 'C']
            .map(
              (label) =>
                `<mx-input-chip slot="${label.toLowerCase()}" removelabel="Remove">${label}</mx-input-chip>`,
            )
            .join(''),
          mode,
        );
        await nextFrame();
        const chip = wrapper.children[index] as HTMLElement;
        chip.addEventListener('remove', () => chip.remove());
        chip.focus();
        await userEvent.keyboard('{Delete}');
        await nextFrame();

        expect([chip.isConnected, document.activeElement?.textContent]).toEqual(
          [false, expected],
        );
      },
    );
  },
);

describe.each(CONTENT)('a part of an item with %s', (_, forwarded) => {
  it('should be the label of mx-option in the field, before and after its text changes', async () => {
    const mounted = await mount(
      (inner) => renderSelect(`<mx-option value="1">${inner}</mx-option>`),
      '<b>One</b>',
      forwarded,
    );
    const fields = [fieldOf(mounted)];

    (mounted.find('b').firstChild as Text).data = 'Uno';
    await nextFrame();
    fields.push(fieldOf(mounted));

    expect(fields).toEqual(['One', 'Uno']);
  });

  it('should be the label of mx-menu-item that a typed letter finds', async () => {
    const mounted = await mount(
      (inner) =>
        `<mx-menu aria-label="Menu"><mx-menu-item id="a">Alpha</mx-menu-item><mx-menu-item id="b">${inner}</mx-menu-item></mx-menu>`,
      'Beta',
      forwarded,
    );
    mounted.find('mx-menu').showPopover();
    await nextFrame();
    await userEvent.keyboard('b');

    expect(mounted.wrapper.shadowRoot!.activeElement?.id).toBe('b');
  });

  it.each(['mx-list-item', 'mx-list-button-item'])(
    'should be the handle that moves %s',
    async (tag) => {
      const mounted = await mount(
        (inner) =>
          `<mx-sortable-list><${tag}>A${inner}</${tag}><${tag}>B</${tag}></mx-sortable-list>`,
        '<span slot="actions" data-handle></span>',
        forwarded,
        '<slot name="actions" slot="actions"></slot>',
      );
      const moves = recordMoves(mounted.find('mx-sortable-list'));
      const handle = mounted.find('[data-handle]');
      handle.focus();
      await userEvent.keyboard('{ArrowDown}');

      expect([handle.getAttribute('role'), moves]).toEqual([
        'button',
        [['A', 0, 1]],
      ]);
    },
  );

  it('should be the handle that moves mx-list-item as an svg', async () => {
    const mounted = await mount(
      (inner) =>
        `<mx-sortable-list><mx-list-item>A${inner}</mx-list-item><mx-list-item>B</mx-list-item></mx-sortable-list>`,
      '<svg slot="lead" data-handle></svg>',
      forwarded,
      '<slot name="lead" slot="lead"></slot>',
    );
    const moves = recordMoves(mounted.find('mx-sortable-list'));
    const handle = mounted.find('svg');
    handle.focus();
    await userEvent.keyboard('{ArrowDown}');

    expect([handle.getAttribute('role'), moves]).toEqual([
      'button',
      [['A', 0, 1]],
    ]);
  });

  it('should give nothing to a data-handle in lead of an interactive item', async () => {
    const mounted = await mount(
      (inner) =>
        `<mx-sortable-list><mx-list-button-item>A${inner}</mx-list-button-item></mx-sortable-list>`,
      '<span slot="lead" data-handle></span>',
      forwarded,
      '<slot name="lead" slot="lead"></slot>',
    );

    expect(mounted.find('[data-handle]').getAttributeNames()).toEqual([
      'slot',
      'data-handle',
    ]);
  });

  it('should make the lead of mx-list-item large with data-large', async () => {
    const mounted = await mount(
      (inner) => `<mx-list-item>${inner}A</mx-list-item>`,
      '<span slot="lead" data-large></span>',
      forwarded,
      '<slot name="lead" slot="lead"></slot>',
    );

    expect(statesOf(mounted, 'mx-list-item', ['lead-large'])).toEqual([
      ['lead-large'],
    ]);
  });

  it('should make mx-badge large while its text has a character', async () => {
    const mounted = await mount(
      (inner) => `<mx-badge>${inner}</mx-badge>`,
      '9',
      forwarded,
    );
    const badge = mounted.find('mx-badge');
    const text = (forwarded ? mounted.wrapper : badge).firstChild as Text;
    const states = [badge.matches(':state(large)')];

    for (const data of ['', '10']) {
      text.data = data;
      // oxlint-disable-next-line no-await-in-loop -- each text is read before the next replaces it
      await nextFrame();
      states.push(badge.matches(':state(large)'));
    }

    expect(states).toEqual([true, false, true]);
  });
});

describe('a component that was built before its insertion into a wrapper', () => {
  it('should show the option of mx-select that the page passes on', async () => {
    expect(fieldOf(await mountBuiltBefore(renderSelect, OPTIONS))).toBe('One');
  });

  it('should show the panel of mx-tabs that the page passes on', async () => {
    expect(
      shownPanels(await mountBuiltBefore(renderTabs, TABS, TAB_SLOTS)),
    ).toEqual(['Panel A']);
  });

  it.each([
    ['large with a text', '9', [['large']]],
    ['small without one', '', [[]]],
  ])('should make mx-badge %s', async (_, content, expected) => {
    const mounted = await mountBuiltBefore(
      (inner) => `<mx-badge>${inner}</mx-badge>`,
      content,
    );

    expect(statesOf(mounted, 'mx-badge', ['large'])).toEqual(expected);
  });

  it('should make the lead of mx-list-item large by the fallback content of the wrapper', async () => {
    const mounted = await mountBuiltBefore(
      (inner) => `<mx-list-item>${inner}A</mx-list-item>`,
      '',
      '<slot name="lead" slot="lead"><span data-large></span></slot>',
    );

    expect(statesOf(mounted, 'mx-list-item', ['lead-large'])).toEqual([
      ['lead-large'],
    ]);
  });
});

describe.each(CONTENT)('mx-snackbar with %s', (_, forwarded) => {
  it('should return focus to the page’s button after it moved from the action to the close button', async () => {
    const before = document.createElement('button');
    document.body.append(before);
    const mounted = await mount(
      (inner) => `<mx-snackbar>Saved${inner}</mx-snackbar>`,
      '<button slot="action">Undo</button><button slot="close">Close</button>',
      forwarded,
      '<slot name="action" slot="action"></slot><slot name="close" slot="close"></slot>',
    );
    const snackbar = mounted.find('mx-snackbar');
    before.focus();
    snackbar.show();
    mounted.find('[slot=action]:not(slot)').focus();
    mounted.find('[slot=close]:not(slot)').focus();
    snackbar.close();

    expect(document.activeElement).toBe(before);
  });
});

describe('mx-snackbar with an element of the wrapper around the slot', () => {
  it.each(['open', 'closed'] as const)(
    'should return focus to the page’s button after it moved between two buttons, with the shadow root %s',
    async (mode) => {
      const before = document.createElement('button');
      document.body.append(before);
      const { wrapper, find } = createWrapper(
        '<mx-snackbar>Saved<div slot="action"><slot></slot></div></mx-snackbar>',
        '<button>Undo</button><button>Close</button>',
        mode,
      );
      await nextFrame();
      const snackbar = find('mx-snackbar');
      before.focus();
      snackbar.show();

      for (const button of wrapper.querySelectorAll('button')) {
        button.focus();
      }

      snackbar.close();

      expect(document.activeElement).toBe(before);
    },
  );
});

describe.each(CONTENT)(
  'mx-search-view around an mx-list with %s',
  (_, forwarded) => {
    it('should focus the first item on ArrowDown, also one that comes later', async () => {
      const mounted = await mount(
        (inner) =>
          `<mx-search-view aria-label="Search"><mx-list>${inner}</mx-list></mx-search-view>`,
        RESULTS,
        forwarded,
      );
      const view = mounted.find('mx-search-view');
      view.showModal();
      await nextFrame();
      await userEvent.keyboard('{ArrowDown}');
      const texts = [focusedText(mounted)];

      view.focus();
      mounted
        .find('mx-list-button-item')
        .insertAdjacentHTML(
          'beforebegin',
          '<mx-list-button-item>0</mx-list-button-item>',
        );
      await nextFrame();
      await userEvent.keyboard('{ArrowDown}');
      texts.push(focusedText(mounted));

      expect(texts).toEqual(['1', '0']);
    });

    it('should move focus between the items by the arrows', async () => {
      const mounted = await mount(
        (inner) =>
          `<mx-search-view aria-label="Search"><mx-list>${inner}</mx-list></mx-search-view>`,
        RESULTS,
        forwarded,
      );
      mounted.find('mx-search-view').showModal();
      await nextFrame();
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{ArrowDown}');

      expect(focusedText(mounted)).toBe('2');
    });
  },
);

describe('mx-fab-menu and its items', () => {
  const ITEMS =
    '<mx-fab-menu-item>A</mx-fab-menu-item><mx-fab-menu-item>B</mx-fab-menu-item>';
  const renderFABMenu = (content: string) =>
    `<mx-fab-menu aria-label="Actions" style="${CORNER}">${content}</mx-fab-menu>`;
  const partsIn = ({ find, findAll }: Mounted): FABMenuParts =>
    partsOf(find('mx-fab-menu'), findAll('mx-fab-menu-item'));
  const mountFallback = async () =>
    partsIn(await mount(renderFABMenu, '', true, `<slot>${ITEMS}</slot>`));

  it.each([
    ...CONTENT.map(
      ([content, forwarded]) =>
        [
          content,
          async () => partsIn(await mount(renderFABMenu, ITEMS, forwarded)),
        ] as const,
    ),
    ['the fallback content of a wrapper', mountFallback] as const,
  ])(
    'should fire click at a pressed item, close and focus the FAB, with %s',
    async (_, mountParts) => {
      const parts = await mountParts();
      const onClick = vi.fn<(event: Event) => void>();
      parts.items[0]!.addEventListener('click', onClick);
      await open(parts);
      await clickCentre(parts.buttons[0]!);
      await frameAndTask();

      expect([
        onClick.mock.calls.length,
        isOpen(parts),
        deepActiveElement() === parts.fab,
      ]).toEqual([1, false, true]);
    },
  );

  it('should fade in an item of the fallback content of a wrapper', async () => {
    const parts = await mountFallback();
    parts.fab.click();
    // The latest start of an item is at 150ms.
    stopAt(parts, 200);
    const opacity = Number(getComputedStyle(parts.buttons[0]!).opacity);

    expect(opacity).toBeGreaterThan(0);
    expect(opacity).toBeLessThan(1);
  });
});

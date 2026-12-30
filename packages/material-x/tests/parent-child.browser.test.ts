import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../src/button-group/button-group.ts';
import '../src/button-group/connected-button-group.ts';
import '../src/button/button.ts';
import '../src/button/icon-button.ts';
import '../src/button/switch-button.ts';
import '../src/carousel/carousel-button-item.ts';
import '../src/carousel/carousel.ts';
import '../src/chip/chip-set.ts';
import '../src/chip/filter-chip.ts';
import '../src/chip/input-chip.ts';
import '../src/list/list-item.ts';
import '../src/list/list.ts';
import '../src/list/sortable-list.ts';
import '../src/navigation/navigation-bar.ts';
import '../src/navigation/navigation-item.ts';
import '../src/navigation/navigation-rail.ts';
import '../src/select/option.ts';
import '../src/select/select.ts';
import '../src/tabs/link-tab.ts';
import '../src/tabs/link-tabs.ts';
import '../src/tabs/tab-panel.ts';
import '../src/tabs/tab.ts';
import '../src/tabs/tabs.ts';
import '../src/toolbar/docked-toolbar.ts';
import '../src/toolbar/floating-toolbar.ts';
import { nextFrame, slotChanged } from './browser.ts';
import { TAB } from './focus-indicator.ts';

// A parent finds its children among its slot's elements and gives them its
// values, and an element that stops being a child loses them (`repo:RD-126`,
// `repo:RD-204`).

const DESCRIPTION = 'Use the arrow keys to move';

afterEach(() => {
  document.body.replaceChildren();
});

function render<T extends Element>(html: string, selector: string): T[] {
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.append(host);
  return [...host.querySelectorAll<T>(selector)];
}

/** The `tabindex` of each button of a component's shadow tree. */
function tabIndexesOf(element: Element): ReadonlyArray<string | null> {
  return [...element.shadowRoot!.querySelectorAll('button, a')].map((control) =>
    control.getAttribute('tabindex'),
  );
}

/** Whether a button has the values of a group with `size="large" disabled`. */
function hasGroupValues(button: Element): readonly boolean[] {
  return [button.matches(':state(large)'), button.matches(':state(disabled)')];
}

describe('a child that leaves its parent', () => {
  it("should lose a button group's values when its slot attribute unassigns it", async () => {
    const [group] = render<HTMLElement>(
      '<mx-button-group size="large" disabled><mx-button>A</mx-button></mx-button-group>',
      'mx-button-group',
    );
    await nextFrame();
    const button = group!.querySelector('mx-button')!;
    const before = hasGroupValues(button);

    button.slot = 'none';
    await slotChanged();

    expect([before, hasGroupValues(button)]).toEqual([
      [true, true],
      [false, false],
    ]);
  });

  it('should take the values of the button group it moves to', async () => {
    const [first, second] = render<HTMLElement>(
      `<mx-button-group size="large"><mx-button>A</mx-button></mx-button-group>
<mx-button-group size="xsmall"></mx-button-group>`,
      'mx-button-group',
    );
    await nextFrame();
    const button = first!.querySelector('mx-button')!;

    second!.append(button);
    await slotChanged();

    expect([
      button.matches(':state(large)'),
      button.matches(':state(xsmall)'),
    ]).toEqual([false, true]);
  });

  it("should lose a connected group's end when its slot attribute unassigns it", async () => {
    const [group] = render<HTMLElement>(
      `<mx-connected-button-group>
  <mx-switch-button value="a">A</mx-switch-button>
  <mx-switch-button value="b">B</mx-switch-button>
</mx-connected-button-group>`,
      'mx-connected-button-group',
    );
    await nextFrame();
    const [a, b] = group!.querySelectorAll('mx-switch-button');

    a!.slot = 'none';
    await slotChanged();

    expect([
      a!.matches(':state(group-first)'),
      a!.matches(':state(group-last)'),
      b!.matches(':state(group-first)'),
      b!.matches(':state(group-last)'),
    ]).toEqual([false, false, true, true]);
  });

  it('should lose the selected state of a select it leaves', async () => {
    const [select] = render<HTMLElement>(
      '<mx-select value="a"><mx-option value="a">Apple</mx-option></mx-select>',
      'mx-select',
    );
    await nextFrame();
    const option = select!.querySelector('mx-option')!;
    const before = option.matches(':state(selected)');

    option.slot = 'none';
    await slotChanged();

    expect([before, option.matches(':state(selected)')]).toEqual([true, false]);
  });

  it("should lose a sortable list's semantics when its slot attribute unassigns it", async () => {
    const [list] = render<HTMLElement>(
      '<mx-sortable-list><mx-list-item>A</mx-list-item></mx-sortable-list>',
      'mx-sortable-list',
    );
    await nextFrame();
    const item = list!.querySelector('mx-list-item')!;
    const before = item.getAttribute('aria-description');

    item.slot = 'none';
    await slotChanged();

    expect([before, item.getAttribute('aria-description')]).toEqual([
      DESCRIPTION,
      null,
    ]);
  });

  it("should lose a navigation bar's layout when its slot attribute unassigns it", async () => {
    const [bar] = render<HTMLElement>(
      '<mx-navigation-bar layout="horizontal"><mx-navigation-item href="#a">A</mx-navigation-item></mx-navigation-bar>',
      'mx-navigation-bar',
    );
    await nextFrame();
    const item = bar!.querySelector('mx-navigation-item')!;
    const before = item.matches(':state(layout-horizontal)');

    item.slot = 'none';
    await slotChanged();

    expect([before, item.matches(':state(layout-horizontal)')]).toEqual([
      true,
      false,
    ]);
  });

  it("should lose the carousel's place, layout and tab stop when its slot attribute unassigns it", async () => {
    const [carousel] = render<HTMLElement>(
      '<mx-carousel style="inline-size: 412px; block-size: 200px"><mx-carousel-button-item>A</mx-carousel-button-item><mx-carousel-button-item>B</mx-carousel-button-item></mx-carousel>',
      'mx-carousel',
    );
    await nextFrame();
    await nextFrame();
    const item = carousel!.lastElementChild!;
    const place = item.shadowRoot!.querySelector<HTMLElement>('.place')!;
    const observe = () => [
      item.matches(':state(carousel-pinned)'),
      item.matches(':state(carousel-full-screen)'),
      place.getAnimations().length,
      place.style.length > 0,
      item.shadowRoot!.querySelector('button')!.getAttribute('tabindex'),
    ];
    const arranged = observe();
    carousel!.setAttribute('layout', 'full-screen');
    const covering = observe();

    item.slot = 'none';
    await slotChanged();

    expect([arranged, covering, observe()]).toEqual([
      [true, false, 1, true, '-1'],
      [false, true, 0, false, '-1'],
      [false, false, 0, false, null],
    ]);
  });

  it("should lose the tabs' variant, layout and panel when its slot attribute unassigns it", async () => {
    const [tabs] = render<HTMLElement>(
      '<mx-tabs variant="secondary" layout="scrollable"><mx-tab>A</mx-tab><mx-tab selected>B</mx-tab><mx-tab-panel slot="panel">1</mx-tab-panel></mx-tabs>',
      'mx-tabs',
    );
    await nextFrame();
    const tab = tabs!.querySelector('mx-tab')!;
    const button = tab.shadowRoot!.querySelector('button')!;
    const observe = () => [
      tab.matches(':state(tabs-secondary)'),
      tab.matches(':state(tabs-scrollable)'),
      button.ariaControlsElements?.length ?? 0,
      button.getAttribute('tabindex'),
    ];
    const before = observe();

    tab.slot = 'none';
    await slotChanged();

    expect([before, observe()]).toEqual([
      [true, true, 1, '-1'],
      [false, false, 0, null],
    ]);
  });
});

describe('a child that leaves its parent and what only that parent gave', () => {
  it("should keep the checked state that a button group's value gave", async () => {
    const [, b] = render<HTMLElement>(
      '<mx-connected-button-group value="b"><mx-switch-button value="a">A</mx-switch-button><mx-switch-button value="b">B</mx-switch-button></mx-connected-button-group>',
      'mx-switch-button',
    );
    await nextFrame();
    const before = b!.matches(':state(checked)');

    b!.slot = 'none';
    await slotChanged();

    expect([before, b!.matches(':state(checked)')]).toEqual([true, true]);
  });

  it('should lose the active and the selected state of an open select', async () => {
    const [select] = render<HTMLElement>(
      '<mx-select value="a"><mx-option value="a">Apple</mx-option><mx-option value="b">Pear</mx-option></mx-select>',
      'mx-select',
    );
    await nextFrame();
    const option = select!.querySelector<ControlledElement>('mx-option')!;
    select!.focus();
    await userEvent.keyboard('{ArrowDown}');
    const observe = () => [
      option.matches(':state(active)'),
      internals(option).ariaSelected,
    ];
    const before = observe();

    option.slot = 'none';
    await slotChanged();

    expect([before, observe()]).toEqual([
      [true, 'true'],
      [false, 'false'],
    ]);
  });

  it('should still be the active option of an open select that it leaves for another and returns to in one task (#1218)', async () => {
    const [select, other] = render<ControlledElement>(
      '<mx-select value="a"><mx-option value="a">Apple</mx-option><mx-option value="b">Pear</mx-option></mx-select><mx-select></mx-select>',
      'mx-select',
    );
    await nextFrame();
    const option = select!.querySelector('mx-option')!;
    select!.focus();
    await userEvent.keyboard('{ArrowDown}');
    const observe = () => [
      [...document.querySelectorAll('mx-option:state(active)')],
      internals(select!).ariaActiveDescendantElement,
    ];
    const before = observe();

    other!.append(option);
    select!.prepend(option);
    await slotChanged();

    expect([before, observe()]).toEqual([
      [[option], option],
      [[option], option],
    ]);
  });

  it("should lose the tabs' tab when a panel's slot attribute unassigns it", async () => {
    const [panel] = render<ControlledElement>(
      '<mx-tabs><mx-tab selected>A</mx-tab><mx-tab-panel slot="panel">1</mx-tab-panel></mx-tabs>',
      'mx-tab-panel',
    );
    await nextFrame();
    const observe = () => [
      panel!.matches(':state(tab-selected)'),
      internals(panel!).ariaLabelledByElements?.length ?? 0,
    ];
    const before = observe();

    panel!.slot = 'none';
    await slotChanged();

    expect([before, observe()]).toEqual([
      [true, 1],
      [false, 0],
    ]);
  });

  it("should lose the link tabs' variant, layout and tab stop", async () => {
    const [tab] = render<HTMLElement>(
      '<mx-link-tabs variant="secondary" layout="scrollable"><mx-link-tab href="#a">A</mx-link-tab><mx-link-tab href="#b" selected>B</mx-link-tab></mx-link-tabs>',
      'mx-link-tab',
    );
    await nextFrame();
    const observe = () => [
      tab!.matches(':state(tabs-secondary)'),
      tab!.matches(':state(tabs-scrollable)'),
      ...tabIndexesOf(tab!),
    ];
    const before = observe();

    tab!.slot = 'none';
    await slotChanged();

    expect([before, observe()]).toEqual([
      [true, true, '-1'],
      [false, false, null],
    ]);
  });

  it.each([
    ['mx-filter-chip', ['-1'], [null]],
    ['mx-input-chip', ['-1', '-1'], [null, null]],
  ] as const)(
    "should have the tab stops of %s's own buttons back",
    async (tag, held, own) => {
      const [chip] = render<HTMLElement>(
        `<mx-chip-set><mx-filter-chip>A</mx-filter-chip><${tag} class="last">B</${tag}></mx-chip-set>`,
        '.last',
      );
      await nextFrame();
      const before = tabIndexesOf(chip!);

      chip!.slot = 'none';
      await slotChanged();

      expect([before, tabIndexesOf(chip!)]).toEqual([held, own]);
    },
  );
});

describe.each(['mx-docked-toolbar', 'mx-floating-toolbar'])(
  'a button that leaves %s',
  (tag) => {
    it('should have its own tab stop back when its slot attribute unassigns it', async () => {
      const [, button] = render<HTMLElement>(
        `<${tag}><mx-icon-button aria-label="A"></mx-icon-button><mx-icon-button aria-label="B"></mx-icon-button></${tag}>`,
        'mx-icon-button',
      );
      await nextFrame();
      const control = button!.shadowRoot!.querySelector('.host')!;
      const before = control.getAttribute('tabindex');

      button!.slot = 'none';
      await slotChanged();

      expect([before, control.getAttribute('tabindex')]).toEqual(['-1', null]);
    });
  },
);

/**
 * Moves the child that `selector` finds in the rendered `first` parent into
 * `second`, a parent that isn't in the document, and puts `second` in the
 * document in the same task. The first parent's `slotchange` then runs after
 * the second's connection.
 */
async function moveIntoConnecting<T extends HTMLElement>(
  first: string,
  second: string,
  selector: string,
): Promise<[HTMLElement, T]> {
  const [child] = render<T>(first, selector);
  await nextFrame();
  const template = document.createElement('template');
  template.innerHTML = second;
  const parent = document.importNode(
    template.content.firstElementChild!,
    true,
  ) as HTMLElement;

  parent.append(child!);
  document.body.append(parent);
  await nextFrame();
  await nextFrame();

  return [parent, child!];
}

describe('a child moved into a parent that connects in the same task', () => {
  it("should take the button group's values", async () => {
    const [, button] = await moveIntoConnecting(
      '<mx-button-group size="large"><mx-button>A</mx-button></mx-button-group>',
      '<mx-button-group size="xsmall" disabled></mx-button-group>',
      'mx-button',
    );

    expect([
      button.matches(':state(large)'),
      button.matches(':state(xsmall)'),
      button.matches(':state(disabled)'),
    ]).toEqual([false, true, true]);
  });

  it.each(['mx-docked-toolbar', 'mx-floating-toolbar'])(
    "should take the tab stop of %s's hold",
    async (tag) => {
      const [, button] = await moveIntoConnecting(
        `<${tag}><mx-icon-button aria-label="A"></mx-icon-button></${tag}>`,
        `<${tag}><mx-icon-button aria-label="B"></mx-icon-button></${tag}>`,
        'mx-icon-button',
      );

      expect(
        button.shadowRoot!.querySelector('.host')!.getAttribute('tabindex'),
      ).toBe('-1');
    },
  );

  it("should take the navigation bar's layout", async () => {
    const [, item] = await moveIntoConnecting(
      '<mx-navigation-bar><mx-navigation-item href="#a">A</mx-navigation-item></mx-navigation-bar>',
      '<mx-navigation-bar layout="horizontal"></mx-navigation-bar>',
      'mx-navigation-item',
    );

    expect(item.matches(':state(layout-horizontal)')).toBe(true);
  });

  it("should take the tabs' variant, layout and tab stop", async () => {
    const [, tab] = await moveIntoConnecting(
      '<mx-tabs><mx-tab>A</mx-tab><mx-tab selected>B</mx-tab></mx-tabs>',
      '<mx-tabs variant="secondary" layout="scrollable"></mx-tabs>',
      'mx-tab',
    );

    expect([
      tab.matches(':state(tabs-secondary)'),
      tab.matches(':state(tabs-scrollable)'),
      tab.shadowRoot!.querySelector('button')!.getAttribute('tabindex'),
    ]).toEqual([true, true, null]);
  });

  it("should pair a panel by the second tabs' order", async () => {
    const [tabs, panel] = await moveIntoConnecting(
      '<mx-tabs><mx-tab>A</mx-tab><mx-tab-panel slot="panel">1</mx-tab-panel></mx-tabs>',
      '<mx-tabs><mx-tab>X</mx-tab><mx-tab selected>Y</mx-tab><mx-tab-panel slot="panel">0</mx-tab-panel></mx-tabs>',
      'mx-tab-panel',
    );
    const second = tabs.querySelectorAll('mx-tab')[1]!;

    expect([
      second.shadowRoot!.querySelector('button')!.ariaControlsElements,
      panel.getBoundingClientRect().height > 0,
    ]).toEqual([[panel], true]);
  });

  it("should take the sortable list's semantics", async () => {
    const [, item] = await moveIntoConnecting(
      '<mx-sortable-list><mx-list-item>A</mx-list-item></mx-sortable-list>',
      '<mx-sortable-list></mx-sortable-list>',
      'mx-list-item',
    );

    expect(item.getAttribute('aria-description')).toBe(DESCRIPTION);
  });

  it('should have the select follow its label', async () => {
    const [select, option] = await moveIntoConnecting(
      '<mx-select><mx-option value="a">Apple</mx-option></mx-select>',
      '<mx-select value="a"></mx-select>',
      'mx-option',
    );
    const field = select.shadowRoot!.querySelector('.input')!;
    const before = field.textContent;

    (option.firstChild as Text).data = 'Apricot';
    await nextFrame();

    expect([before, field.textContent]).toEqual(['Apple', 'Apricot']);
  });
});

describe('a child moved to a parent of another kind in the same task', () => {
  const STATES = [
    'large',
    'xsmall',
    'disabled',
    'group-first',
    'group-last',
    'layout-horizontal',
  ];
  const statesOf = (child: Element) =>
    STATES.filter((state) => child.matches(`:state(${state})`));

  it.each([
    [
      'a connected group',
      'a toolbar',
      '<mx-connected-button-group size="large" disabled><mx-switch-button value="a">A</mx-switch-button></mx-connected-button-group>',
      '<mx-docked-toolbar><mx-icon-button aria-label="B"></mx-icon-button></mx-docked-toolbar>',
      'mx-switch-button',
      [],
      ['-1'],
    ],
    [
      'a toolbar',
      'a standard group',
      '<mx-docked-toolbar><mx-icon-button aria-label="B"></mx-icon-button><mx-switch-button>A</mx-switch-button></mx-docked-toolbar>',
      '<mx-button-group size="xsmall"></mx-button-group>',
      'mx-switch-button',
      ['xsmall'],
      [null],
    ],
    [
      'a connected group',
      'a standard group',
      '<mx-connected-button-group size="large"><mx-switch-button value="b">B</mx-switch-button><mx-switch-button class="moved" value="a">A</mx-switch-button></mx-connected-button-group>',
      '<mx-button-group size="xsmall" disabled></mx-button-group>',
      '.moved',
      ['xsmall', 'disabled'],
      [null],
    ],
    [
      'a navigation bar',
      'a navigation rail',
      '<mx-navigation-bar layout="horizontal"><mx-navigation-item href="#a">A</mx-navigation-item></mx-navigation-bar>',
      '<mx-navigation-rail></mx-navigation-rail>',
      'mx-navigation-item',
      [],
      [null],
    ],
  ] as const)(
    'should go from %s to %s with the values of the second alone',
    async (_from, _to, first, second, selector, states, tabIndexes) => {
      const [, child] = await moveIntoConnecting(first, second, selector);

      expect([statesOf(child), tabIndexesOf(child)]).toEqual([
        states,
        tabIndexes,
      ]);
    },
  );
});

describe('slotted content that is no child', () => {
  const CONTENT = '<button>Native</button><never-defined>Text</never-defined>';

  it.each([
    ['mx-button-group', '<mx-button>A</mx-button>'],
    [
      'mx-connected-button-group',
      '<mx-switch-button value="a">A</mx-switch-button>',
    ],
    ['mx-select', '<mx-option>A</mx-option>'],
    ['mx-sortable-list', '<mx-list-item>A</mx-list-item>'],
  ])(
    'should be laid out in %s and get nothing, with no error',
    async (tag, child) => {
      const errors: unknown[] = [];
      const onError = (event: ErrorEvent) => {
        errors.push(event.error);
      };
      window.addEventListener('error', onError);
      const [parent] = render<HTMLElement>(
        `<${tag} size="large" disabled value="a">${CONTENT}${child}</${tag}>`,
        tag,
      );
      await nextFrame();
      window.removeEventListener('error', onError);
      const others = [...parent!.querySelectorAll('button, never-defined')];

      expect([
        errors,
        others.map((element) => [
          element.getAttributeNames().length,
          element.getBoundingClientRect().width > 0 || tag === 'mx-select',
        ]),
      ]).toEqual([
        [],
        [
          [0, true],
          [0, true],
        ],
      ]);
    },
  );

  it('should become a child of a button group once it is defined', async () => {
    const [group] = render<HTMLElement>(
      '<mx-button-group size="large" disabled><later-button>A</later-button></mx-button-group>',
      'mx-button-group',
    );
    await nextFrame();
    const Button = customElements.get('mx-button')!;
    customElements.define('later-button', class extends Button {});
    await nextFrame();

    expect(hasGroupValues(group!.querySelector('later-button')!)).toEqual([
      true,
      true,
    ]);
  });
});

describe('a group writes no attribute on its children', () => {
  // The page's own `hidden`, and the `checked` that a switch reflects from its
  // group's `value` as its own state, aren't the group's writes that this row
  // looks for.
  const PAGE_OR_OWN = new Set(['hidden', 'checked']);

  it.each(['mx-button-group', 'mx-connected-button-group'])(
    'should change no attribute of %s’s elements through a press, a key, a value change, a hidden change and a slot change',
    async (tag) => {
      const [group] = render<HTMLElement>(
        `<${tag} size="large">
  <mx-switch-button value="a">A</mx-switch-button>
  <mx-switch-button value="b">B</mx-switch-button>
  <mx-switch-button value="c">C</mx-switch-button>
  <button>Native</button>
</${tag}>`,
        tag,
      );
      await nextFrame();
      const elements = [...group!.children] as HTMLElement[];
      const names: string[] = [];
      const observer = new MutationObserver((records) => {
        names.push(...records.map(({ attributeName }) => attributeName!));
      });

      for (const element of elements) {
        observer.observe(element, { attributes: true });
      }

      elements[1]!.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true, composed: true }),
      );
      group!.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
      // A key that moves the connected group's tab stop.
      elements[1]!.focus();
      await userEvent.keyboard('{ArrowRight}');
      group!.setAttribute('value', 'a');
      elements[0]!.hidden = true;
      group!.append(document.createElement('mx-switch-button'));
      await nextFrame();

      names.push(
        ...observer.takeRecords().map(({ attributeName }) => attributeName!),
      );

      expect(names.filter((name) => !PAGE_OR_OWN.has(name))).toEqual([]);
      observer.disconnect();
    },
  );
});

describe('the connected group’s ends', () => {
  it('should not move for a hidden element inside a member', async () => {
    const [group] = render<HTMLElement>(
      `<mx-connected-button-group>
  <mx-switch-button value="a">A</mx-switch-button>
  <mx-switch-button value="b"><span>B</span></mx-switch-button>
</mx-connected-button-group>`,
      'mx-connected-button-group',
    );
    await nextFrame();
    const [, b] = group!.querySelectorAll('mx-switch-button');

    b!.querySelector('span')!.hidden = true;
    await nextFrame();

    expect(b!.matches(':state(group-last)')).toBe(true);
  });
});

describe('a member’s keyboard focus', () => {
  it('should follow its control’s :focus-visible', async () => {
    const [button] = render<HTMLElement>(
      '<button>Before</button><mx-button>A</mx-button>',
      'mx-button',
    );
    const before = document.querySelector('button')!;
    before.focus();
    await userEvent.keyboard(TAB);
    const keyboard = button!.matches(':state(focus-visible)');

    before.focus();
    const away = button!.matches(':state(focus-visible)');

    await userEvent.click(button!.shadowRoot!.querySelector('button')!);

    expect([keyboard, away, button!.matches(':state(focus-visible)')]).toEqual([
      true,
      false,
      false,
    ]);
  });
});

describe('an option’s label', () => {
  it('should change the field of the select when its text changes', async () => {
    const [select] = render<HTMLElement>(
      '<mx-select value="a"><mx-option value="a">Apple</mx-option></mx-select>',
      'mx-select',
    );
    await nextFrame();
    const option = select!.querySelector('mx-option')!;

    // The option's text observer carries the change. WebKit also fires the
    // slot's `slotchange` on a change of a slotted text node's data, so there
    // the row passes without the observer.
    (option.firstChild as Text).data = 'Apricot';
    await nextFrame();

    expect(select!.shadowRoot!.querySelector('.input')!.textContent).toBe(
      'Apricot',
    );
  });
});

describe('an option’s label inside an element', () => {
  it.each([
    [
      'the text inside it changes',
      (span: HTMLElement) => {
        (span.firstChild as Text).data = 'Apricot';
      },
    ],
    [
      'a child of it is replaced',
      (span: HTMLElement) => {
        span.replaceChildren('Apricot');
      },
    ],
  ])('should change the field of the select when %s', async (_, change) => {
    const [select] = render<HTMLElement>(
      '<mx-select value="a"><mx-option value="a"><span>Apple</span></mx-option></mx-select>',
      'mx-select',
    );
    await nextFrame();
    const field = select!.shadowRoot!.querySelector('.input')!;
    const before = field.textContent;

    change(select!.querySelector('span')!);
    await nextFrame();

    expect([before, field.textContent]).toEqual(['Apple', 'Apricot']);
  });
});

describe('a plain list nested in a sortable list', () => {
  it('should keep its items plain', async () => {
    const [list] = render<HTMLElement>(
      `<mx-sortable-list>
  <mx-list-item>A<mx-list slot="trail"><mx-list-item>Inner</mx-list-item></mx-list></mx-list-item>
</mx-sortable-list>`,
      'mx-sortable-list',
    );
    await nextFrame();
    const inner = list!.querySelector('mx-list mx-list-item')!;

    expect(inner.hasAttribute('aria-description')).toBe(false);
  });
});

describe('an insertion of children into a connected parent (#611)', () => {
  const PARENTS = [
    ['mx-select', (i: number) => `<mx-option value="${i}">${i}</mx-option>`],
    ['mx-sortable-list', (i: number) => `<mx-list-item>${i}</mx-list-item>`],
    [
      'mx-navigation-rail',
      (i: number) =>
        `<mx-navigation-item href="#${i}">${i}</mx-navigation-item>`,
    ],
    ['mx-connected-button-group', (i: number) => `<mx-button>${i}</mx-button>`],
  ] as const;

  // Counts the reads of the parent's default slot from an `innerHTML` of
  // `count` children to the end of the microtasks after it.
  async function countSlotReads(
    tag: string,
    child: (i: number) => string,
    count: number,
  ): Promise<number> {
    const parent = document.createElement(tag);
    document.body.append(parent);
    await nextFrame();

    const html = Array.from({ length: count }, (_, i) => child(i)).join('');
    const slot = parent.shadowRoot!.querySelector('slot:not([name])');
    const spy = vi.spyOn(HTMLSlotElement.prototype, 'assignedElements');

    try {
      parent.innerHTML = html;
      await new Promise((resolve) => {
        setTimeout(resolve);
      });

      return spy.mock.contexts.filter((context) => context === slot).length;
    } finally {
      spy.mockRestore();
      parent.remove();
    }
  }

  it.each(PARENTS)(
    'should read the slot of %s as often for 200 children as for 50',
    async (tag, child) => {
      const few = await countSlotReads(tag, child, 50);
      const many = await countSlotReads(tag, child, 200);

      expect(many).toBe(few);
    },
  );
});

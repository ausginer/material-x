import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/link-button.ts';
import '../../src/button/split-button.ts';
import '../../src/button/switch-button.ts';
import '../../src/button/switch-icon-button.ts';
import '../../src/card/card.ts';
import '../../src/checkbox/checkbox.ts';
import '../../src/fab/fab.ts';
import '../../src/icon/icon.ts';
import '../../src/list/list-button-item.ts';
import '../../src/list/list-item.ts';
import '../../src/list/list-link-item.ts';
import '../../src/list/list.ts';
import '../../src/list/sortable-list.ts';
import '../../src/loading-indicator/loading-indicator.ts';
import '../../src/menu/menu-item.ts';
import '../../src/menu/menu.ts';
import '../../src/navigation/navigation-bar.ts';
import '../../src/navigation/navigation-item.ts';
import '../../src/select/option.ts';
import '../../src/select/select.ts';
import '../../src/text-field/multiline-text-field.ts';
import '../../src/text-field/text-field.ts';
import {
  capture,
  contextResolved,
  nextFrame,
  resolveComputed,
} from '../browser.ts';

/**
 * `repo:RD-123`'s rows: what material-x draws under forced colors. Playwright
 * emulates forced colors in Chromium and Firefox, and WebKit has no emulation.
 */

const ICON = '<mx-icon aria-hidden="true">check</mx-icon>';

/** The shadow part that draws a button's or a FAB's container. */
function host(element: Element): HTMLElement {
  return element.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

type Case = Readonly<{
  name: string;
  html: string;
  /** The part that draws the container, from the fixture's first element. */
  part?(element: HTMLElement): HTMLElement;
}>;

async function mount(html: string): Promise<HTMLElement> {
  const fixture = document.createElement('div');
  fixture.style.padding = '16px';
  fixture.innerHTML = html;
  document.body.append(fixture);
  await contextResolved();
  await nextFrame();

  return fixture.firstElementChild as HTMLElement;
}

/** Mounts the case, and returns its part with its box read without forced colors. */
async function mountCase({
  html,
  part = host,
}: Case): Promise<Readonly<{ part: HTMLElement; box: DOMRect }>> {
  const element = await mount(html);
  const target = part(element);

  return { part: target, box: target.getBoundingClientRect() };
}

/**
 * Turns forced colors on, and finishes the transitions it starts in the part's
 * tree: the extended FAB transitions every property of its container, and a
 * button its slotted icon's color.
 */
async function force(part: HTMLElement): Promise<void> {
  await commands.emulateForcedColors(true);
  await nextFrame();

  for (const animation of [
    ...part.getAnimations(),
    ...(part.getRootNode() as Document | ShadowRoot).getAnimations(),
  ]) {
    if (animation.effect?.getComputedTiming().iterations !== Infinity) {
      animation.finish();
    }
  }
}

function readEdge(part: HTMLElement): readonly string[] {
  const style = getComputedStyle(part);

  return [style.outlineStyle, style.outlineWidth, style.outlineColor];
}

function edge(color: string): readonly string[] {
  return ['solid', '1px', resolveComputed('color', color)];
}

function inSplit(tag: 'mx-button' | 'mx-icon-button') {
  return (element: HTMLElement): HTMLElement =>
    host(element.shadowRoot!.querySelector(tag)!);
}

const FAB_FORMS = [
  '',
  'color="primary"',
  'color="secondary"',
  'tonal',
  'color="primary" tonal',
  'color="secondary" tonal',
  'size="medium"',
  'size="large"',
  'extended="closed"',
  'extended="open"',
];

/** `RD-123` property 3's containers, enabled. */
const CONTAINERS: readonly Case[] = [
  ...['', 'color="tonal"', 'color="elevated"'].map((color) => ({
    name: `mx-button ${color}`,
    html: `<mx-button ${color}>Go</mx-button>`,
  })),
  {
    name: 'mx-link-button',
    html: '<mx-link-button href="#x">Go</mx-link-button>',
  },
  ...['', 'color="tonal"', 'color="elevated"'].flatMap((color) =>
    (['mx-button', 'mx-icon-button'] as const).map((tag) => ({
      name: `mx-split-button ${color}, its ${tag}`,
      html: `<mx-split-button ${color} secondarylabel="More">Go</mx-split-button>`,
      part: inSplit(tag),
    })),
  ),
  ...['', 'color="tonal"'].map((color) => ({
    name: `mx-icon-button ${color}`,
    html: `<mx-icon-button ${color} aria-label="Check">${ICON}</mx-icon-button>`,
  })),
  ...['', 'color="tonal"', 'color="elevated"'].map((color) => ({
    name: `mx-switch-button ${color}, unchecked`,
    html: `<mx-switch-button ${color}>Go</mx-switch-button>`,
  })),
  ...['', 'color="tonal"'].map((color) => ({
    name: `mx-switch-icon-button ${color}, unchecked`,
    html: `<mx-switch-icon-button ${color} aria-label="Check">${ICON}</mx-switch-icon-button>`,
  })),
  ...FAB_FORMS.map((form) => ({
    name: `mx-fab ${form}`,
    html: `<mx-fab ${form} aria-label="Add">${ICON}<span>Add</span></mx-fab>`,
  })),
  ...['', 'variant="elevated"'].map((variant) => ({
    name: `mx-card ${variant}`,
    html: `<mx-card ${variant}>Content</mx-card>`,
    part: (element: HTMLElement) => element,
  })),
  {
    name: 'mx-loading-indicator contained',
    html: '<mx-loading-indicator contained></mx-loading-indicator>',
    part: (element: HTMLElement) => element,
  },
];

/** `RD-123` property 3's containers that can be disabled. */
const DISABLED_CONTAINERS: readonly Case[] = [
  ...['', 'color="tonal"', 'color="elevated"'].map((color) => ({
    name: `mx-button ${color}`,
    html: `<mx-button ${color} disabled>Go</mx-button>`,
  })),
  {
    name: 'mx-link-button',
    html: '<mx-link-button href="#x" disabled>Go</mx-link-button>',
  },
  ...(['mx-button', 'mx-icon-button'] as const).map((tag) => ({
    name: `mx-split-button, its ${tag}`,
    html: '<mx-split-button disabled secondarylabel="More">Go</mx-split-button>',
    part: inSplit(tag),
  })),
  ...['', 'color="tonal"'].map((color) => ({
    name: `mx-icon-button ${color}`,
    html: `<mx-icon-button ${color} disabled aria-label="Check">${ICON}</mx-icon-button>`,
  })),
  {
    name: 'mx-switch-button, unchecked',
    html: '<mx-switch-button disabled>Go</mx-switch-button>',
  },
  {
    name: 'mx-fab',
    html: `<mx-fab disabled aria-label="Add">${ICON}</mx-fab>`,
  },
];

/** Elements that Material draws without a container. */
const NO_CONTAINER: readonly Case[] = [
  { name: 'mx-button text', html: '<mx-button color="text">Go</mx-button>' },
  {
    name: 'mx-icon-button standard',
    html: `<mx-icon-button color="standard" aria-label="Check">${ICON}</mx-icon-button>`,
  },
  {
    name: 'mx-switch-icon-button standard, unchecked',
    html: `<mx-switch-icon-button color="standard" aria-label="Check">${ICON}</mx-switch-icon-button>`,
  },
];

/** `RD-123` property 4's selected states, and the part that is filled. */
const SELECTED: readonly Case[] = [
  ...['', 'color="tonal"', 'color="elevated"', 'color="outlined"'].map(
    (color) => ({
      name: `mx-switch-button ${color}, checked`,
      html: `<mx-switch-button ${color} checked>Go</mx-switch-button>`,
    }),
  ),
  ...['', 'color="tonal"', 'color="outlined"', 'color="standard"'].map(
    (color) => ({
      name: `mx-switch-icon-button ${color}, checked`,
      html: `<mx-switch-icon-button ${color} checked aria-label="Check">${ICON}</mx-switch-icon-button>`,
    }),
  ),
  {
    name: "mx-connected-button-group's checked button",
    html: '<mx-connected-button-group value="b"><mx-switch-button value="a">A</mx-switch-button><mx-switch-button value="b">B</mx-switch-button></mx-connected-button-group>',
    part: (element) => host(element.lastElementChild!),
  },
];

const DISABLED_SELECTED: readonly Case[] = [
  {
    name: 'mx-switch-button, checked',
    html: '<mx-switch-button checked disabled>Go</mx-switch-button>',
  },
  {
    name: 'mx-switch-icon-button, checked',
    html: `<mx-switch-icon-button checked disabled aria-label="Check">${ICON}</mx-switch-icon-button>`,
  },
];

function readFill(part: HTMLElement): readonly string[] {
  const style = getComputedStyle(part);

  return [style.backgroundColor, style.color];
}

function fill(container: string, content: string): readonly string[] {
  return [
    resolveComputed('color', container),
    resolveComputed('color', content),
  ];
}

describe.skipIf(server.browser === 'webkit')('forced colors', () => {
  afterEach(async () => {
    await commands.emulateForcedColors(false);
  });

  describe('a container (RD-123 property 3)', () => {
    describe.each(CONTAINERS)('$name', (testCase) => {
      it('should have a 1px CanvasText edge', async () => {
        const { part } = await mountCase(testCase);
        await force(part);

        expect(readEdge(part)).toEqual(edge('CanvasText'));
      });

      it('should keep its box', async () => {
        const { part, box } = await mountCase(testCase);
        await force(part);

        expect(part.getBoundingClientRect().toJSON()).toEqual(box.toJSON());
      });
    });

    it.each(DISABLED_CONTAINERS)(
      'should give the disabled $name a 1px GrayText edge',
      async (testCase) => {
        const { part } = await mountCase(testCase);
        await force(part);

        expect(readEdge(part)).toEqual(edge('GrayText'));
      },
    );

    it.each(NO_CONTAINER)('should give $name no edge', async (testCase) => {
      const { part } = await mountCase(testCase);
      await force(part);

      expect(getComputedStyle(part).outlineStyle).toBe('none');
    });
  });

  describe('a selected state (RD-123 property 4)', () => {
    it.each(SELECTED)(
      'should fill $name with Highlight and draw its content in HighlightText',
      async (testCase) => {
        const { part } = await mountCase(testCase);
        await force(part);

        expect(readFill(part)).toEqual(fill('Highlight', 'HighlightText'));
      },
    );

    it.each([
      ['checked', 'HighlightText'],
      ['checked disabled', 'Canvas'],
    ])(
      'should draw the icon of a %s mx-switch-icon-button in %s',
      async (attributes, color) => {
        const element = await mount(
          `<mx-switch-icon-button ${attributes} aria-label="Check">${ICON}</mx-switch-icon-button>`,
        );
        const icon = element.firstElementChild as HTMLElement;
        await force(icon);

        expect(getComputedStyle(icon).color).toBe(
          resolveComputed('color', color),
        );
      },
    );

    it.each(DISABLED_SELECTED)(
      'should fill the disabled $name with GrayText and draw its content in Canvas',
      async (testCase) => {
        const { part } = await mountCase(testCase);
        await force(part);

        expect(readFill(part)).toEqual(fill('GrayText', 'Canvas'));
      },
    );
  });

  describe('a selected state of a list item, a navigation item and a checkbox (RD-123 property 4)', () => {
    it.each([
      ['mx-list-button-item', ''],
      ['mx-list-link-item', 'href="#x"'],
    ])(
      'should fill a selected %s with Highlight under a HighlightText label',
      async (tag, attributes) => {
        const list = await mount(
          `<mx-list><${tag} ${attributes} selected>Item</${tag}></mx-list>`,
        );
        const item = list.firstElementChild!;
        const part = host(item);
        await force(part);

        expect([
          getComputedStyle(part).backgroundColor,
          getComputedStyle(item.shadowRoot!.querySelector('.label')!).color,
        ]).toEqual(fill('Highlight', 'HighlightText'));
      },
    );

    it('should fill a disabled selected mx-list-button-item with GrayText under a Canvas label', async () => {
      const list = await mount(
        '<mx-list><mx-list-button-item selected disabled>Item</mx-list-button-item></mx-list>',
      );
      const item = list.firstElementChild!;
      const part = host(item);
      await force(part);

      expect([
        getComputedStyle(part).backgroundColor,
        getComputedStyle(item.shadowRoot!.querySelector('.label')!).color,
      ]).toEqual(fill('GrayText', 'Canvas'));
    });

    it.each(['', 'layout="horizontal"'])(
      "should fill a selected mx-navigation-item's indicator with Highlight under a HighlightText icon, in a bar %s",
      async (layout) => {
        const bar = await mount(
          `<mx-navigation-bar ${layout} aria-label="Main"><mx-navigation-item href="#a" selected><mx-icon slot="icon">check</mx-icon>Home</mx-navigation-item></mx-navigation-bar>`,
        );
        const item = bar.firstElementChild!;
        const indicator =
          item.shadowRoot!.querySelector<HTMLElement>('.indicator')!;
        await force(indicator);

        expect([
          getComputedStyle(indicator, '::before').backgroundColor,
          getComputedStyle(item.querySelector('mx-icon')!).color,
        ]).toEqual(fill('Highlight', 'HighlightText'));
      },
    );

    function readBox(checkbox: Element): readonly string[] {
      return [
        getComputedStyle(checkbox, '::after').backgroundColor,
        getComputedStyle(checkbox.shadowRoot!.querySelector('.icon')!).color,
      ];
    }

    it.each(['checked', 'indeterminate'])(
      'should fill a %s mx-checkbox with Highlight under a HighlightText mark',
      async (state) => {
        const checkbox = await mount(
          `<mx-checkbox ${state} aria-label="Agree"></mx-checkbox>`,
        );
        await force(checkbox);

        expect(readBox(checkbox)).toEqual(fill('Highlight', 'HighlightText'));
      },
    );

    // Chromium paints a backplate in Canvas behind forced text, the mark's
    // ligature included, and the computed colors don't show it.
    it.each(['checked', 'indeterminate'])(
      'should paint the %s box',
      async (state) => {
        const checkbox = await mount(
          `<mx-checkbox ${state} aria-label="Agree"></mx-checkbox>`,
        );
        await force(checkbox);
        const { data } = await capture(checkbox.parentElement!);
        let painted = 0;

        for (let i = 0; i < data.length; i += 4) {
          if (data[i] !== 255 || data[i + 1] !== 255 || data[i + 2] !== 255) {
            painted += 1;
          }
        }

        // A quarter of the 18px box, which the white page doesn't paint.
        expect(painted).toBeGreaterThan(81);
      },
    );

    it('should fill a disabled checked mx-checkbox with GrayText under a Canvas mark', async () => {
      const checkbox = await mount(
        '<mx-checkbox checked disabled aria-label="Agree"></mx-checkbox>',
      );
      await force(checkbox);

      expect([
        ...readBox(checkbox),
        getComputedStyle(checkbox).opacity,
      ]).toEqual([...fill('GrayText', 'Canvas'), '1']);
    });

    it('should give an unchecked mx-checkbox a CanvasText edge', async () => {
      const checkbox = await mount(
        '<mx-checkbox aria-label="Agree"></mx-checkbox>',
      );
      await force(checkbox);

      expect(getComputedStyle(checkbox, '::after').borderTopColor).toBe(
        resolveComputed('color', 'CanvasText'),
      );
    });
  });

  describe('a disabled item of a menu or a select (RD-123 property 5)', () => {
    it('should draw a disabled mx-menu-item in GrayText', async () => {
      const menu = await mount(
        '<mx-menu><mx-menu-item disabled>Cut</mx-menu-item></mx-menu>',
      );
      const item = menu.firstElementChild as HTMLElement;
      await force(item);

      expect(getComputedStyle(item).color).toBe(
        resolveComputed('color', 'GrayText'),
      );
    });

    it('should draw a disabled mx-option in GrayText', async () => {
      const select = await mount(
        '<mx-select><mx-option>Apple</mx-option><mx-option disabled>Banana</mx-option></mx-select>',
      );
      const option = select.lastElementChild as HTMLElement;
      await force(option);

      expect(getComputedStyle(option).color).toBe(
        resolveComputed('color', 'GrayText'),
      );
    });
  });

  describe('an error field (RD-123 property 6)', () => {
    type FieldState =
      | 'rest'
      | 'focused'
      | 'disabled'
      | 'error'
      | 'error, focused';

    /** The edge's style and width: the outline's start, or the filled field's indicator. */
    function readFieldEdge(field: HTMLElement): readonly string[] {
      const container =
        field.shadowRoot!.querySelector<HTMLElement>('.notched-outline')!;

      if (field.hasAttribute('outlined')) {
        const style = getComputedStyle(container.firstElementChild!);

        return [style.borderTopStyle, style.borderTopWidth];
      }

      const style = getComputedStyle(container);

      return [style.borderBottomStyle, style.borderBottomWidth];
    }

    const FIELDS = [
      ['mx-text-field', ''],
      ['mx-text-field', 'outlined'],
      ['mx-multiline-text-field', ''],
      ['mx-multiline-text-field', 'outlined'],
      ['mx-select', ''],
      ['mx-select', 'outlined'],
    ] as const;

    async function readState(
      tag: string,
      variant: string,
      state: FieldState,
    ): Promise<Readonly<{ edge: readonly string[]; box: unknown }>> {
      const attributes = [
        variant,
        state.startsWith('error') ? 'error' : '',
        state === 'disabled' ? 'disabled' : '',
      ].join(' ');
      const field = await mount(
        `<${tag} ${attributes}><span slot="label">Name</span>${tag === 'mx-select' ? '<mx-option>Apple</mx-option>' : ''}</${tag}>`,
      );

      if (state.endsWith('focused')) {
        field.focus();
      }

      const container =
        field.shadowRoot!.querySelector<HTMLElement>('.notched-outline')!;
      await force(container);
      const edge = readFieldEdge(field);
      const box = field.getBoundingClientRect().toJSON() as unknown;
      field.parentElement!.remove();
      await commands.emulateForcedColors(false);

      return { edge, box };
    }

    describe.each(FIELDS)('%s %s', (tag, variant) => {
      it('should draw the error edge unlike the edge at rest, focused and disabled', async () => {
        const others = [];

        for (const state of ['rest', 'focused', 'disabled'] as const) {
          // oxlint-disable-next-line no-await-in-loop -- one emulation at a time
          others.push((await readState(tag, variant, state)).edge);
        }

        const { edge } = await readState(tag, variant, 'error');

        expect(others).not.toContainEqual(edge);
      });

      it('should draw the focused error edge unlike the error edge and the focused one', async () => {
        const error = (await readState(tag, variant, 'error')).edge;
        const focused = (await readState(tag, variant, 'focused')).edge;
        const { edge } = await readState(tag, variant, 'error, focused');

        expect([error, focused]).not.toContainEqual(edge);
      });

      it("should keep the error field's box", async () => {
        const rest = (await readState(tag, variant, 'rest')).box;
        const { box } = await readState(tag, variant, 'error');

        expect(box).toEqual(rest);
      });
    });

    it.each(['rest', 'focused'] as const)(
      'should draw the error edge of mx-checkbox unlike its edge %s',
      async (state) => {
        const read = async (attributes: string): Promise<readonly string[]> => {
          const checkbox = await mount(
            `<mx-checkbox ${attributes} aria-label="Agree"></mx-checkbox>`,
          );

          if (state === 'focused') {
            await userEvent.tab();
          }

          await force(checkbox);
          const style = getComputedStyle(checkbox, '::after');
          const indicator = getComputedStyle(
            checkbox.shadowRoot!.querySelector('.indicator')!,
          );
          const edge = [
            style.borderTopStyle,
            style.borderTopWidth,
            indicator.outlineStyle,
          ];
          checkbox.parentElement!.remove();
          await commands.emulateForcedColors(false);

          return edge;
        };

        expect(await read('error')).not.toEqual(await read(''));
      },
    );
  });

  describe('an open select (RD-123 property 7)', () => {
    async function open(): Promise<readonly HTMLElement[]> {
      const select = await mount(
        '<mx-select value="b"><span slot="label">Fruit</span><mx-option value="a">Apple</mx-option><mx-option value="b">Banana</mx-option><mx-option value="c">Cherry</mx-option></mx-select>',
      );
      select.focus();
      await userEvent.keyboard('{Enter}');
      await nextFrame();

      return [...select.querySelectorAll<HTMLElement>('mx-option')];
    }

    function readOption(option: HTMLElement): readonly string[] {
      const style = getComputedStyle(option);

      return [
        style.backgroundColor,
        style.outlineStyle,
        style.outlineWidth,
        style.outlineColor,
      ];
    }

    function focusOutline(): readonly string[] {
      return ['solid', '3px', resolveComputed('color', 'CanvasText')];
    }

    it('should fill the selected option that is active and outline it', async () => {
      const [, banana] = await open();
      await force(banana!);

      expect(readOption(banana!)).toEqual([
        resolveComputed('color', 'Highlight'),
        ...focusOutline(),
      ]);
    });

    it('should fill the selected option and outline the active one when they are two', async () => {
      const [, banana, cherry] = await open();
      await userEvent.keyboard('{ArrowDown}');
      await force(banana!);

      expect([readOption(banana!), readOption(cherry!).slice(1)]).toEqual([
        [
          resolveComputed('color', 'Highlight'),
          'none',
          ...readOption(banana!).slice(2),
        ],
        focusOutline(),
      ]);
    });

    it("should give the open select's surface a CanvasText edge", async () => {
      const [banana] = await open();
      const menu =
        banana!.parentElement!.shadowRoot!.querySelector<HTMLElement>(
          '[part=menu]',
        )!;
      await force(menu);

      expect(readEdge(menu)).toEqual(edge('CanvasText'));
    });

    it("should give an open mx-menu's surface a CanvasText edge", async () => {
      const menu = await mount(
        '<mx-menu><mx-menu-item>Cut</mx-menu-item></mx-menu>',
      );
      menu.showPopover();
      await force(menu);

      expect(readEdge(menu)).toEqual(edge('CanvasText'));
    });
  });

  describe("the select's dropdown arrow (RD-123 property 8)", () => {
    it.each([
      ['', 'CanvasText'],
      ['disabled', 'GrayText'],
    ])(
      'should draw the arrow of a select %s in %s',
      async (attributes, color) => {
        const select = await mount(
          `<mx-select ${attributes}><mx-option>Apple</mx-option></mx-select>`,
        );
        await force(select);
        const style = getComputedStyle(select, '::after');

        expect([style.backgroundColor, style.opacity]).toEqual([
          resolveComputed('color', color),
          '1',
        ]);
      },
    );
  });

  describe('a sortable list in flight (RD-123 property 9)', () => {
    async function lift(): Promise<HTMLElement> {
      const list = await mount(
        '<mx-sortable-list><mx-list-item>Item 0</mx-list-item><mx-list-item>Item 1</mx-list-item><mx-list-item>Item 2</mx-list-item></mx-sortable-list>',
      );
      list.style.setProperty('--_drag-duration', '0s');
      const item = list.children[1] as HTMLElement;
      // A press on the label, which a press reaches through the item's box.
      const label = item.shadowRoot!.querySelector('.label')!;
      const { left, top, width, height } = label.getBoundingClientRect();
      const [x, y] = [left + width / 2, top + height / 2];

      await commands.pointerMove(x, y, 1);
      await commands.pointerPress(x, y);
      await commands.pointerMove(x, y + 12, 3);
      await expect.poll(() => item.matches(':state(drag)')).toBe(true);

      return list;
    }

    afterEach(async () => {
      await commands.pointerRelease().catch(() => {});
    });

    it('should draw the lifted item as a Canvas surface with a CanvasText edge', async () => {
      const list = await lift();
      const item = list.querySelector<HTMLElement>(':state(drag)')!;
      await force(item);

      expect([
        getComputedStyle(item).backgroundColor,
        ...readEdge(item),
      ]).toEqual([resolveComputed('color', 'Canvas'), ...edge('CanvasText')]);
    });

    it('should give the drop zone a CanvasText edge', async () => {
      const list = await lift();
      const zone = list.querySelector<HTMLElement>('[data-drag-placeholder]')!;
      await force(zone);

      expect(readEdge(zone)).toEqual(edge('CanvasText'));
    });
  });
});

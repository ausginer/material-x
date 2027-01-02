import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/link-button.ts';
import '../../src/button/link-icon-button.ts';
import '../../src/button/split-button.ts';
import '../../src/button/switch-button.ts';
import '../../src/button/switch-icon-button.ts';
import '../../src/card/card.ts';
import '../../src/chip/filter-chip.ts';
import '../../src/chip/input-chip.ts';
import '../../src/checkbox/checkbox.ts';
import '../../src/fab/fab.ts';
import '../../src/fab/link-fab.ts';
import '../../src/fab-menu/fab-menu.ts';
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
import '../../src/navigation/navigation-rail.ts';
import '../../src/scroll-field/scroll-field.ts';
import '../../src/select/option.ts';
import '../../src/select/select.ts';
import '../../src/text-field/multiline-text-field.ts';
import '../../src/text-field/text-field.ts';
import '../../src/toolbar/docked-toolbar.ts';
import '../../src/toolbar/floating-toolbar.ts';
import {
  capture,
  slotChanged,
  nextFrame,
  resolveComputed,
  settleAnimations,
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
  await slotChanged();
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
  ...['', 'color="tonal"'].map((color) => ({
    name: `mx-link-icon-button ${color}`,
    html: `<mx-link-icon-button ${color} href="#x" aria-label="Check">${ICON}</mx-link-icon-button>`,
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
  ...FAB_FORMS.map((form) => ({
    name: `mx-link-fab ${form}`,
    html: `<mx-link-fab ${form} href="#x" aria-label="Add"><mx-icon slot="icon" aria-hidden="true">check</mx-icon>Add</mx-link-fab>`,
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
  ...['', 'color="tonal"'].map((color) => ({
    name: `mx-link-icon-button ${color}`,
    html: `<mx-link-icon-button ${color} href="#x" disabled aria-label="Check">${ICON}</mx-link-icon-button>`,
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
    name: 'mx-link-icon-button standard',
    html: `<mx-link-icon-button color="standard" href="#x" aria-label="Check">${ICON}</mx-link-icon-button>`,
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

describe.skipIf(server.browser === 'webkit')(
  'forced colors',
  { tags: ['playwright'] },
  () => {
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

    describe("a page's <svg> in an icon slot (#1171)", () => {
      /** The color that is painted at the center of the slotted icon. */
      const readPainted = async (icon: Element): Promise<string> => {
        const frame = icon.parentElement!.parentElement!;
        const { data, width, height } = await capture(frame);
        const box = frame.getBoundingClientRect();
        const { left, top, right, bottom } = icon.getBoundingClientRect();
        const x = Math.floor(
          (((left + right) / 2 - box.left) * width) / box.width,
        );
        const y = Math.floor(
          (((top + bottom) / 2 - box.top) * height) / box.height,
        );
        const [red, green, blue] = data.subarray((y * width + x) * 4);

        return `rgb(${red}, ${green}, ${blue})`;
      };

      it.each([
        ['mx-fab', '', 'icon'],
        ['mx-fab', 'disabled', 'icon'],
        ['mx-icon-button', '', ''],
        ['mx-button', '', 'icon'],
        ['mx-button', 'disabled', 'icon'],
        ['mx-switch-button', 'checked', 'icon'],
        ['mx-filter-chip', '', 'icon'],
        ['mx-filter-chip', 'disabled', 'icon'],
        ['mx-input-chip', '', 'icon'],
      ])(
        'should paint it in %s %s in the color of an mx-icon there',
        async (tag, attributes, slot) => {
          const element = await mount(
            `<${tag} ${attributes} aria-label="Check"></${tag}>`,
          );
          const icon = document.createElement('mx-icon');
          const svg = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'svg',
          );
          svg.setAttribute('viewBox', '0 0 24 24');
          svg.setAttribute('width', '24');
          svg.setAttribute('height', '24');
          svg.setAttribute('fill', 'currentColor');
          svg.innerHTML = '<path d="M0 0h24v24H0z"/>';
          icon.slot = slot;
          svg.setAttribute('slot', slot);
          element.append(icon);
          await force(icon);
          const { color } = getComputedStyle(icon);
          icon.replaceWith(svg);
          await force(svg.assignedSlot!);

          // The `<svg>` is in the page's tree, where `force` finishes nothing.
          for (const animation of svg.getAnimations()) {
            animation.finish();
          }

          expect(await readPainted(svg)).toBe(color);
        },
      );

      it.each([
        ['mx-switch-button', 'icon'],
        ['mx-switch-icon-button', ''],
      ] as const)(
        'should have the color of an mx-icon there while %s becomes checked',
        async (tag, slot) => {
          await commands.emulateForcedColors(true);
          const readInTransition = async (icon: string): Promise<string> => {
            const element = (await mount(
              `<${tag} aria-label="Check">${icon}</${tag}>`,
            )) as HTMLElementTagNameMap[typeof tag];
            const slotted = element.firstElementChild!;
            slotted.slot = slot;
            await settleAnimations(element);
            element.checked = true;
            const [transition] = slotted.getAnimations();
            transition!.pause();
            transition!.currentTime = 50;

            return getComputedStyle(slotted).color;
          };

          expect(
            await readInTransition(
              '<svg viewBox="0 0 24 24" fill="currentColor"></svg>',
            ),
          ).toBe(await readInTransition('<mx-icon>check</mx-icon>'));
        },
      );
    });

    describe('a FAB menu', () => {
      /** Opens the FAB menu, and returns its button. */
      const openMenu = (element: HTMLElement): HTMLElement => {
        const fab = host(element.shadowRoot!.querySelector('mx-fab')!);
        fab.click();
        // The focus indicator would replace the edge.
        fab.blur();

        return fab;
      };
      const html = `<mx-fab-menu aria-label="Actions" style="position: fixed; right: 16px; bottom: 16px">${ICON}<mx-fab-menu-item>Edit</mx-fab-menu-item></mx-fab-menu>`;

      it.each([
        {
          name: "mx-fab-menu's closed button",
          html,
          part: (element) => host(element.shadowRoot!.querySelector('mx-fab')!),
        },
        { name: "mx-fab-menu's open button", html, part: openMenu },
        {
          name: 'mx-fab-menu-item',
          html,
          part(element) {
            openMenu(element);

            return host(element.querySelector('mx-fab-menu-item')!);
          },
        },
      ] satisfies Case[])(
        'should give $name a 1px CanvasText edge inset by 1px',
        async (testCase) => {
          const { part } = await mountCase(testCase);
          await force(part);

          expect([
            ...readEdge(part),
            getComputedStyle(part).outlineOffset,
          ]).toEqual([...edge('CanvasText'), '-1px']);
        },
      );

      it("should draw mx-fab-menu's close icon in the text color of its button", async () => {
        const element = await mount(html);
        await force(openMenu(element));

        expect(
          getComputedStyle(element.shadowRoot!.querySelector('.glyph')!).fill,
        ).toBe(resolveComputed('color', 'ButtonText'));
      });
    });

    describe('a toolbar (RD-198 property 12)', () => {
      it.each([
        {
          name: 'mx-docked-toolbar',
          html: `<mx-docked-toolbar aria-label="Actions"><mx-icon-button aria-label="Check">${ICON}</mx-icon-button></mx-docked-toolbar>`,
          part: (element: HTMLElement) => element,
        },
        {
          name: 'mx-floating-toolbar',
          html: `<mx-floating-toolbar aria-label="Actions"><mx-icon-button aria-label="Check">${ICON}</mx-icon-button></mx-floating-toolbar>`,
          part: (element: HTMLElement) =>
            element.shadowRoot!.querySelector<HTMLElement>('[part=container]')!,
        },
      ] satisfies Case[])(
        "should give $name's container a 1px CanvasText edge inset by 1px",
        async (testCase) => {
          const { part } = await mountCase(testCase);
          await force(part);

          expect([
            ...readEdge(part),
            getComputedStyle(part).outlineOffset,
          ]).toEqual([...edge('CanvasText'), '-1px']);
        },
      );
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

      function readOptionFill(option: HTMLElement): readonly string[] {
        return [
          getComputedStyle(option).backgroundColor,
          getComputedStyle(option.shadowRoot!.querySelector('.label')!).color,
        ];
      }

      it('should fill a selected mx-option with Highlight under a HighlightText label', async () => {
        const select = await mount(
          '<mx-select value="b"><mx-option value="a">Apple</mx-option><mx-option value="b">Banana</mx-option></mx-select>',
        );
        const option = select.lastElementChild as HTMLElement;
        await force(option);

        expect(readOptionFill(option)).toEqual(
          fill('Highlight', 'HighlightText'),
        );
      });

      it('should fill a disabled selected mx-option with GrayText under a Canvas label', async () => {
        const select = await mount(
          '<mx-select value="b"><mx-option value="a">Apple</mx-option><mx-option value="b" disabled>Banana</mx-option></mx-select>',
        );
        const option = select.lastElementChild as HTMLElement;
        await force(option);

        expect(readOptionFill(option)).toEqual(fill('GrayText', 'Canvas'));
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

      // `RD-123` property 11: the rail's items are navigation items, vertical in
      // a collapsed rail and horizontal in an expanded one.
      it.each([
        ['', 'vertical'],
        ['expanded', 'horizontal'],
      ])(
        "should fill a selected mx-navigation-item's indicator with Highlight under a HighlightText icon, in a rail %s",
        async (expanded, layout) => {
          const rail = await mount(
            `<mx-navigation-rail ${expanded} aria-label="Main"><mx-navigation-item href="#a" selected><mx-icon slot="icon">check</mx-icon>Home</mx-navigation-item></mx-navigation-rail>`,
          );
          const item = rail.querySelector('mx-navigation-item')!;
          const indicator =
            item.shadowRoot!.querySelector<HTMLElement>('.indicator')!;
          await force(indicator);

          expect([
            item.matches(':state(layout-horizontal)')
              ? 'horizontal'
              : 'vertical',
            getComputedStyle(indicator, '::before').backgroundColor,
            getComputedStyle(item.querySelector('mx-icon')!).color,
          ]).toEqual([layout, ...fill('Highlight', 'HighlightText')]);
        },
      );

      it('should draw the label of a selected mx-navigation-item in HighlightText, in an expanded rail', async () => {
        const rail = await mount(
          '<mx-navigation-rail expanded aria-label="Main"><mx-navigation-item href="#a" selected><mx-icon slot="icon">check</mx-icon>Home</mx-navigation-item></mx-navigation-rail>',
        );
        const item = rail.querySelector('mx-navigation-item')!;
        const label = item.shadowRoot!.querySelector<HTMLElement>('.label')!;
        await force(label);

        expect(getComputedStyle(label).color).toBe(
          resolveComputed('color', 'HighlightText'),
        );
      });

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

      // The mark is an `mx-icon`, a block whose ligature is forced text. Without
      // its `forced-color-adjust: none`, Chromium paints a Canvas backplate over
      // the whole box, and Firefox draws it over two thirds of the box (72 and
      // 108 of about 310 pixels). The computed colors show neither.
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

          // Half of the 18px box, which the white page doesn't paint.
          expect(painted).toBeGreaterThan(162);
        },
      );

      // Chromium paints a Canvas backplate behind the text of a block whose
      // `forced-color-adjust` is `auto`, and HighlightText vanishes on it.
      // Firefox paints none. The computed colors don't show it.
      it('should draw a block assigned to a selected list item on the fill, with no backplate', async () => {
        const list = await mount(
          '<mx-list><mx-list-button-item selected><div>Item</div></mx-list-button-item></mx-list>',
        );
        const label = list.querySelector('div')!;
        await force(host(list.firstElementChild!));
        const { data, width, height } = await capture(label);
        const box = label.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(label);
        const text = range.getBoundingClientRect();
        const scaleX = width / box.width;
        const scaleY = height / box.height;
        let white = 0;
        let area = 0;

        // The pixels of the text's own box: its glyphs alone are HighlightText,
        // where a backplate covers it all.
        for (
          let y = Math.ceil((text.top - box.top) * scaleY);
          y < Math.floor((text.bottom - box.top) * scaleY);
          y += 1
        ) {
          for (
            let x = Math.ceil((text.left - box.left) * scaleX);
            x < Math.floor((text.right - box.left) * scaleX);
            x += 1
          ) {
            const i = (y * width + x) * 4;
            area += 1;

            if (data[i]! > 240 && data[i + 1]! > 240 && data[i + 2]! > 240) {
              white += 1;
            }
          }
        }

        expect([white > 0, white / area < 0.5]).toEqual([true, true]);
      });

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

    describe('an element assigned to a selected part (RD-127)', () => {
      const AUTHOR = 'style="color: rgb(200, 0, 0)"';

      /**
       * A theme whose every color role is green. In the emulated palettes,
       * `HighlightText` and `Canvas` are both white, as the package's `on-primary`
       * is by default, so the theme keeps a row from passing because the
       * package's own color for an assigned element equals the system color.
       */
      const THEME = [
        '--md-sys-color-error',
        '--md-sys-color-inverse-on-surface',
        '--md-sys-color-inverse-surface',
        '--md-sys-color-on-error-container',
        '--md-sys-color-on-primary',
        '--md-sys-color-on-primary-container',
        '--md-sys-color-on-secondary',
        '--md-sys-color-on-secondary-container',
        '--md-sys-color-on-surface',
        '--md-sys-color-on-surface-variant',
        '--md-sys-color-on-tertiary',
        '--md-sys-color-on-tertiary-container',
        '--md-sys-color-outline',
        '--md-sys-color-outline-variant',
        '--md-sys-color-primary',
        '--md-sys-color-primary-container',
        '--md-sys-color-secondary',
        '--md-sys-color-secondary-container',
        '--md-sys-color-surface',
        '--md-sys-color-surface-container',
        '--md-sys-color-surface-container-highest',
        '--md-sys-color-surface-container-low',
        '--md-sys-color-tertiary',
        '--md-sys-color-tertiary-container',
      ]
        .map((role) => `${role}: rgb(0, 128, 0)`)
        .join('; ');

      const themed = (html: string) => `<div style="${THEME}">${html}</div>`;

      type Assigned = Readonly<{
        name: string;
        html: string;
        /** The assigned element, from the fixture's first element. */
        get(element: HTMLElement): HTMLElement;
      }>;

      const first = (element: HTMLElement) =>
        element.querySelector<HTMLElement>('[data-assigned]')!;

      /**
       * Each part of property 1, holding an element assigned to one of its slots.
       * `author` is the attribute that colors the element, or `''` for an element
       * that only inherits, or that the package colors, such as an `mx-icon`.
       */
      function assigned(state: string, author: string): readonly Assigned[] {
        const checked = state.replace('selected', 'checked');
        const disabled = state.includes('disabled') ? ' disabled' : '';
        const span = `<span data-assigned ${author}>Go</span>`;
        const icon = (slot: string) =>
          `<mx-icon data-assigned ${slot} aria-hidden="true" ${author}>check</mx-icon>`;

        return [
          {
            name: "mx-switch-button's label",
            html: `<mx-switch-button ${checked}>${span}</mx-switch-button>`,
            get: first,
          },
          {
            name: "mx-switch-button's icon",
            html: `<mx-switch-button ${checked}>${icon('slot="icon"')}Go</mx-switch-button>`,
            get: first,
          },
          {
            name: "mx-switch-icon-button's icon",
            html: `<mx-switch-icon-button ${checked} aria-label="Check">${icon('')}</mx-switch-icon-button>`,
            get: first,
          },
          {
            name: "mx-connected-button-group's button's label",
            html: `<mx-connected-button-group aria-label="View"><mx-switch-button value="a" ${checked}>${span}</mx-switch-button><mx-switch-button value="b">B</mx-switch-button></mx-connected-button-group>`,
            get: first,
          },
          {
            name: "mx-list-button-item's label",
            html: `<mx-list><mx-list-button-item ${state}>${span}</mx-list-button-item></mx-list>`,
            get: first,
          },
          {
            name: "mx-list-button-item's lead icon",
            html: `<mx-list><mx-list-button-item ${state}>${icon('slot="lead"')}Go</mx-list-button-item></mx-list>`,
            get: first,
          },
          {
            name: "mx-list-button-item's trail icon",
            html: `<mx-list><mx-list-button-item ${state}>Go${icon('slot="trail"')}</mx-list-button-item></mx-list>`,
            get: first,
          },
          {
            name: "mx-list-link-item's label",
            html: `<mx-list><mx-list-link-item href="#x" ${state}>${span}</mx-list-link-item></mx-list>`,
            get: first,
          },
          {
            name: "mx-list-link-item's lead icon",
            html: `<mx-list><mx-list-link-item href="#x" ${state}>${icon('slot="lead"')}Go</mx-list-link-item></mx-list>`,
            get: first,
          },
          ...[
            ['label', span],
            ['lead icon', `${icon('slot="lead"')}Go`],
          ].map(([part, content]) => ({
            name: `mx-option's ${part}`,
            html: `<mx-select${state.includes('selected') ? ' value="b"' : ''}><mx-option value="a">A</mx-option><mx-option value="b"${disabled}>${content}</mx-option></mx-select>`,
            get: first,
          })),
        ];
      }

      function navigation(author: string): readonly Assigned[] {
        const icon = `<mx-icon data-assigned slot="icon" aria-hidden="true" ${author}>check</mx-icon>`;

        return [
          {
            name: "mx-navigation-item's icon in a rail",
            html: `<mx-navigation-rail aria-label="Main"><mx-navigation-item href="#a" selected>${icon}Home</mx-navigation-item></mx-navigation-rail>`,
            get: first,
          },
          {
            name: "mx-navigation-item's icon",
            html: `<mx-navigation-bar aria-label="Main"><mx-navigation-item href="#a" selected>${icon}Home</mx-navigation-item></mx-navigation-bar>`,
            get: first,
          },
          {
            name: "horizontal mx-navigation-item's label",
            html: `<mx-navigation-bar layout="horizontal" aria-label="Main"><mx-navigation-item href="#a" selected><mx-icon slot="icon">check</mx-icon><span data-assigned ${author}>Home</span></mx-navigation-item></mx-navigation-bar>`,
            get: first,
          },
        ];
      }

      async function readAssigned({ html, get }: Assigned): Promise<string> {
        const element = get(await mount(themed(html)));
        await force(element);
        // The element inherits from its slot, whose part may transition color.
        await force(element.assignedSlot!);

        return getComputedStyle(element).color;
      }

      it.each([...assigned('selected', ''), ...navigation('')])(
        'should draw an element assigned to a selected $name, which the author does not color, in HighlightText',
        async (testCase) => {
          expect(await readAssigned(testCase)).toBe(
            resolveComputed('color', 'HighlightText'),
          );
        },
      );

      it.each(assigned('selected disabled', ''))(
        'should draw an element assigned to a disabled selected $name, which the author does not color, in Canvas',
        async (testCase) => {
          expect(await readAssigned(testCase)).toBe(
            resolveComputed('color', 'Canvas'),
          );
        },
      );

      // A row that passes at `9a0357551` too: the engines force the author's
      // color where the part keeps `auto`.
      it.each(assigned('', AUTHOR))(
        'should force the color of an element that the author colors, assigned to an unselected $name',
        async (testCase) => {
          expect(await readAssigned(testCase)).not.toBe('rgb(200, 0, 0)');
        },
      );

      it('should draw an avatar assigned to a selected list item as a Canvas surface under CanvasText', async () => {
        const list = await mount(
          themed(
            '<mx-list><mx-list-button-item selected><span slot="lead" data-avatar>A</span>Item</mx-list-button-item></mx-list>',
          ),
        );
        const avatar = list.querySelector<HTMLElement>('[data-avatar]')!;
        await force(avatar);

        expect([
          getComputedStyle(avatar).backgroundColor,
          getComputedStyle(avatar).color,
        ]).toEqual(fill('Canvas', 'CanvasText'));
      });

      it.each([
        {
          name: 'a checked mx-switch-button',
          html: '<mx-switch-button checked><img alt="" width="18" height="18">Go</mx-switch-button>',
        },
        {
          name: 'a selected list item',
          html: '<mx-list><mx-list-button-item selected><img slot="lead" data-image alt="" width="40" height="40">Item</mx-list-button-item></mx-list>',
        },
        {
          name: "a selected mx-navigation-item's icon",
          html: '<mx-navigation-bar aria-label="Main"><mx-navigation-item href="#a" selected><img slot="icon" alt="" width="24" height="24">Home</mx-navigation-item></mx-navigation-bar>',
        },
        {
          name: 'a selected mx-option',
          html: '<mx-select value="a"><mx-option value="a"><img slot="lead" alt="" width="24" height="24">Apple</mx-option></mx-select>',
        },
      ])(
        'should keep the forcing on an image assigned to $name',
        async ({ html }) => {
          const element = await mount(html);
          const image = element.querySelector('img')!;
          await force(image);

          expect(getComputedStyle(image).forcedColorAdjust).toBe('auto');
        },
      );
    });

    describe('content that the page colors, in an element that becomes selected (#1401)', () => {
      const ICON_STYLE = 'color: rgb(255, 153, 0)';

      type Content = Readonly<{ name: string; html(slot?: string): string }>;

      const ICON_CONTENT: Content = {
        name: 'an mx-icon in a color of the page',
        html: (slot = '') =>
          `<mx-icon ${slot} aria-hidden="true" style="${ICON_STYLE}">M</mx-icon>`,
      };

      const CONTENTS: readonly Content[] = [
        ICON_CONTENT,
        {
          name: 'an element with a background of the page',
          html: () =>
            '<span style="display: inline-block; background: rgb(204, 0, 0)">MM</span>',
        },
        {
          name: 'a colored element inside an assigned one',
          html: () =>
            '<span><b style="color: rgb(255, 255, 0); background: rgb(204, 0, 0)">MM</b></span>',
        },
      ];

      /** An icon whose own `FILL` keeps the item's change of it from painting the icon. */
      const FILLED_ICON: Content = {
        name: 'an mx-icon with a color and a FILL of the page',
        html: (slot = '') =>
          `<mx-icon ${slot} aria-hidden="true" style="${ICON_STYLE}; font-variation-settings: 'FILL' 1">M</mx-icon>`,
      };

      type Changed = Readonly<{
        name: string;
        contents: readonly Content[];
        html(content: Content, state: string): string;
        /** The attribute that selects or checks the element. */
        state: string;
      }>;

      const CHANGED: readonly Changed[] = [
        {
          name: 'mx-list-button-item',
          contents: CONTENTS,
          html: ({ html }, state) =>
            `<mx-list><mx-list-button-item data-changed ${state}>${html()}</mx-list-button-item></mx-list>`,
          state: 'selected',
        },
        {
          name: 'mx-list-link-item',
          contents: CONTENTS,
          html: ({ html }, state) =>
            `<mx-list><mx-list-link-item href="#x" data-changed ${state}>${html()}</mx-list-link-item></mx-list>`,
          state: 'selected',
        },
        {
          name: 'mx-switch-button',
          contents: CONTENTS,
          html: ({ html }, state) =>
            `<mx-switch-button data-changed ${state}>${html()}</mx-switch-button>`,
          state: 'checked',
        },
        {
          name: 'mx-switch-icon-button',
          contents: CONTENTS,
          html: ({ html }, state) =>
            `<mx-switch-icon-button aria-label="Check" data-changed ${state}>${html()}</mx-switch-icon-button>`,
          state: 'checked',
        },
        {
          // Without an icon, the checkmark moves the label, which paints it.
          name: 'mx-filter-chip with an icon',
          contents: CONTENTS,
          html: ({ html }, state) =>
            `<mx-filter-chip data-changed ${state}><mx-icon slot="icon" aria-hidden="true">M</mx-icon>${html()}</mx-filter-chip>`,
          state: 'selected',
        },
        {
          name: "mx-navigation-item's icon",
          contents: [FILLED_ICON],
          html: ({ html }, state) =>
            `<mx-navigation-bar aria-label="Main"><mx-navigation-item href="#a" data-changed ${state}>${html('slot="icon"')}Home</mx-navigation-item></mx-navigation-bar>`,
          state: 'selected',
        },
        {
          name: "horizontal mx-navigation-item's label",
          contents: [ICON_CONTENT],
          html: ({ html }, state) =>
            `<mx-navigation-bar layout="horizontal" aria-label="Main"><mx-navigation-item href="#a" data-changed ${state}><mx-icon slot="icon" aria-hidden="true">M</mx-icon>${html()}</mx-navigation-item></mx-navigation-bar>`,
          state: 'selected',
        },
      ];

      /** The picture of the settled `element`, as its pixels. */
      async function draw(element: HTMLElement): Promise<Uint8ClampedArray> {
        // `capture` contains the element only for the picture, unless it is
        // contained already. That change would paint the content again.
        element.style.contain = 'paint';
        await settleAnimations(element);

        return (await capture(element)).data;
      }

      function countDifferent(
        actual: Uint8ClampedArray,
        expected: Uint8ClampedArray,
      ): number {
        expect(actual).toHaveLength(expected.length);

        return actual.reduce(
          (count, value, index) => count + Number(value !== expected[index]),
          0,
        );
      }

      it.each(
        CHANGED.flatMap(({ contents, ...changed }) =>
          contents.map((content) => ({
            ...changed,
            content,
            contentName: content.name,
          })),
        ),
      )(
        'should draw $contentName in $name as in one that is built so',
        async ({ html, content, state }) => {
          await commands.emulateForcedColors(true);
          const built = await mount(html(content, state));
          const expected = await draw(built.parentElement!);
          built.parentElement!.remove();

          const element = await mount(html(content, ''));
          // The browser has to paint the state before the change too.
          const before = await draw(element.parentElement!);
          element
            .closest('div')!
            .querySelector('[data-changed]')!
            .toggleAttribute(state, true);
          const after = await draw(element.parentElement!);

          expect(countDifferent(before, expected)).toBeGreaterThan(0);
          expect(countDifferent(after, expected)).toBe(0);
        },
      );

      it.each(CONTENTS)(
        'should draw $name in an mx-option of an open menu as in one that is built so',
        async ({ html }) => {
          await commands.emulateForcedColors(true);
          const open = async (value: string) => {
            const select = (await mount(
              `<mx-select value="${value}"><mx-option value="a">A</mx-option><mx-option value="b">${html()}</mx-option></mx-select>`,
            )) as HTMLElementTagNameMap['mx-select'];
            // The row shows the menu itself, because a press also makes an option
            // active, and an active option has an outline.
            select.shadowRoot!.querySelector('mx-menu')!.showPopover();
            // The menu's entry animation isn't in the option's tree, which `draw`
            // settles.
            await settleAnimations(select);

            return select;
          };
          const built = await open('b');
          const expected = await draw(built.lastElementChild as HTMLElement);
          built.parentElement!.remove();

          const select = await open('a');
          const option = select.lastElementChild as HTMLElement;
          const before = await draw(option);
          select.value = 'b';
          const after = await draw(option);

          expect(countDifferent(before, expected)).toBeGreaterThan(0);
          expect(countDifferent(after, expected)).toBe(0);
        },
      );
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

    describe('a disabled field (RD-123 properties 2 and 5)', () => {
      /** The shadow parts that draw a field's content. */
      const CONTENT = [
        'input',
        'label',
        'prefix',
        'suffix',
        'lead',
        'trail',
        'support',
        'counter',
      ];

      it.each([
        ['mx-text-field', ''],
        ['mx-text-field', 'outlined'],
        ['mx-multiline-text-field', ''],
        ['mx-multiline-text-field', 'outlined'],
        ['mx-select', ''],
        ['mx-select', 'outlined'],
      ])(
        'should draw the content of a disabled %s %s in opaque GrayText',
        async (tag, variant) => {
          const slots =
            tag === 'mx-select'
              ? '<mx-option>Apple</mx-option>'
              : '<span slot="prefix">$</span><span slot="suffix">kg</span><span slot="counter">0/9</span>';
          const field = await mount(
            `<${tag} ${variant} disabled><mx-icon slot="lead" aria-hidden="true">check</mx-icon><span slot="label">Name</span><mx-icon slot="trail" aria-hidden="true">check</mx-icon><span slot="support">Support</span>${slots}</${tag}>`,
          );
          const parts = CONTENT.flatMap((name) => {
            const part = field.shadowRoot!.querySelector<HTMLElement>(
              `.${name}`,
            );

            return part ? [{ name, part }] : [];
          });
          await force(parts[0]!.part);
          const grayText = resolveComputed('color', 'GrayText');

          expect(
            parts.map(({ name, part }) => {
              const style = getComputedStyle(part);

              return [name, style.opacity, style.color];
            }),
          ).toEqual(parts.map(({ name }) => [name, '1', grayText]));
        },
      );

      it.each([
        ['mx-text-field', ''],
        ['mx-text-field', 'outlined'],
        ['mx-multiline-text-field', ''],
        ['mx-multiline-text-field', 'outlined'],
        ['mx-select', ''],
        ['mx-select', 'outlined'],
      ])(
        'should draw the edge of a disabled %s %s in GrayText',
        async (tag, variant) => {
          const field = await mount(
            `<${tag} ${variant} disabled><span slot="label">Name</span>${tag === 'mx-select' ? '<mx-option>Apple</mx-option>' : ''}</${tag}>`,
          );
          const container =
            field.shadowRoot!.querySelector<HTMLElement>('.notched-outline')!;
          // The filled field's indicator is the container's bottom border. The
          // outline is drawn by the container's three children, the notch's
          // sides and the notch, each with a bottom border.
          const edges = variant ? [...container.children] : [container];
          await force(container);
          const grayText = resolveComputed('color', 'GrayText');

          expect(
            edges.map((edge) => getComputedStyle(edge).borderBottomColor),
          ).toEqual(edges.map(() => grayText));
        },
      );
    });

    describe('a scroll field', () => {
      const text = (field: HTMLElement) =>
        field.shadowRoot!.querySelector<HTMLElement>('.text')!;

      it.each([
        ['', 'CanvasText'],
        ['mode="input"', 'CanvasText'],
        ['disabled', 'GrayText'],
        ['mode="input" disabled', 'GrayText'],
      ])('should have, %s, a 1px %s edge', async (attributes, color) => {
        const field = await mount(
          `<mx-scroll-field ${attributes} aria-label="Weight"></mx-scroll-field>`,
        );
        await force(field);

        expect(readEdge(field)).toEqual(edge(color));
      });

      it('should have an edge of Highlight while it is typed in', async () => {
        const field = await mount(
          '<mx-scroll-field mode="input" aria-label="Weight"></mx-scroll-field>',
        );
        field.focus();
        await force(field);

        expect(readEdge(text(field))).toEqual([
          'solid',
          '2px',
          resolveComputed('color', 'Highlight'),
        ]);
      });

      it('should have a dashed edge with an error', async () => {
        const field = await mount(
          '<mx-scroll-field mode="input" error aria-label="Weight"></mx-scroll-field>',
        );
        await force(field);

        expect(readEdge(text(field))).toEqual([
          'dashed',
          '2px',
          resolveComputed('color', 'CanvasText'),
        ]);
      });

      it('should draw its numbers in opaque GrayText while it is disabled', async () => {
        const field = await mount(
          '<mx-scroll-field value="40" disabled aria-label="Weight"></mx-scroll-field>',
        );
        const numbers = [
          ...field.shadowRoot!.querySelectorAll<HTMLElement>(
            '.scroller div:not([hidden])',
          ),
        ];
        await force(numbers[0]!);
        const grayText = resolveComputed('color', 'GrayText');

        expect(getComputedStyle(field).opacity).toBe('1');
        expect(
          new Set(numbers.map((number) => getComputedStyle(number).color)),
        ).toEqual(new Set([grayText]));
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
          const read = async (
            attributes: string,
          ): Promise<readonly string[]> => {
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
        const zone = list.querySelector<HTMLElement>(
          '[data-drag-placeholder]',
        )!;
        await force(zone);

        expect(readEdge(zone)).toEqual(edge('CanvasText'));
      });
    });
  },
);

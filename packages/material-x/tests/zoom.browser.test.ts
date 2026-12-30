/**
 * `repo:RD-265` property 1 on the page: under a CSS `zoom` of an ancestor, a
 * component whose lengths a registered property moves has the size, the inline
 * padding and the corners that it has at `zoom: 1`, multiplied by the `zoom`,
 * at rest, during a press and while a selection changes (#1201). Firefox
 * applies a `zoom` twice to a registered length, so there a registered length
 * fails these rows. The oracle is the same component at `zoom: 1`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import {
  changeAt,
  drawingOf,
  mountZoomed,
  pressAt,
  type Drawing,
} from './zoom.fixtures.ts';

const ZOOM = 1.5;
/** What layout may round of a box or of its text, whose glyphs don't scale exactly. */
const PIXEL = 0.5;
/** In a press or a transition of the fast spatial row, whose time is 350 ms. */
const TIMES = [50, 139] as const;

const ICON = '<mx-icon>add</mx-icon>';
const LIST = (item: string) =>
  `<mx-list style="width: 200px">${item}</mx-list>`;

type ZoomCase = Readonly<{
  name: string;
  html: string;
  /** What is pressed, in the case's tree or in its element's shadow tree. */
  press: string;
  /** What gets `checked` or `selected`, where the case has a selection. */
  select?: readonly [selector: string, attribute: string, value?: string];
}>;

const CASES: readonly ZoomCase[] = [
  ...['xsmall', 'small', 'medium', 'large', 'xlarge'].map((size) => ({
    name: `mx-button, ${size}`,
    html: `<mx-button size="${size}">Label</mx-button>`,
    press: 'mx-button',
  })),
  {
    name: 'mx-switch-button',
    html: '<mx-switch-button>Label</mx-switch-button>',
    press: 'mx-switch-button',
    select: ['mx-switch-button', 'checked'],
  },
  {
    name: 'mx-icon-button',
    html: `<mx-icon-button aria-label="Add">${ICON}</mx-icon-button>`,
    press: 'mx-icon-button',
  },
  {
    name: 'mx-icon-button in mx-docked-toolbar',
    html: `<mx-docked-toolbar aria-label="Tools"><mx-icon-button aria-label="Add" size="xsmall">${ICON}</mx-icon-button></mx-docked-toolbar>`,
    press: 'mx-icon-button',
  },
  {
    name: 'mx-split-button',
    html: '<mx-split-button>Label</mx-split-button>',
    press: '.tail',
    select: ['mx-split-button', 'open'],
  },
  {
    name: 'mx-button-group',
    html: '<mx-button-group><mx-button>One</mx-button><mx-button>Two</mx-button><mx-button>Three</mx-button></mx-button-group>',
    press: 'mx-button:nth-child(2)',
  },
  {
    name: 'mx-connected-button-group',
    html: '<mx-connected-button-group><mx-switch-button value="a">One</mx-switch-button><mx-switch-button value="b">Two</mx-switch-button><mx-switch-button value="c">Three</mx-switch-button></mx-connected-button-group>',
    press: 'mx-switch-button:nth-child(2)',
    select: ['mx-connected-button-group', 'value', 'b'],
  },
  {
    name: 'mx-list-button-item',
    html: LIST('<mx-list-button-item>Label</mx-list-button-item>'),
    press: 'mx-list-button-item',
    select: ['mx-list-button-item', 'selected'],
  },
  {
    name: 'mx-list-button-item with a public shape',
    html: LIST(
      '<mx-list-button-item style="--md-list-item-container-shape: 12px">Label</mx-list-button-item>',
    ),
    press: 'mx-list-button-item',
  },
  {
    name: 'mx-list-link-item with actions',
    html: LIST(
      `<mx-list-link-item href="#a">Label<mx-icon-button slot="actions" aria-label="More">${ICON}</mx-icon-button></mx-list-link-item>`,
    ),
    press: 'mx-list-link-item',
    select: ['mx-list-link-item', 'selected'],
  },
  {
    name: 'mx-switch, not selected',
    html: '<mx-switch aria-label="Wi-Fi"></mx-switch>',
    press: 'mx-switch',
    select: ['mx-switch', 'checked'],
  },
  {
    name: 'mx-switch, selected',
    html: '<mx-switch checked aria-label="Wi-Fi"></mx-switch>',
    press: 'mx-switch',
  },
];

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();
});

/** What `draw` draws at `zoom: 1` and at the row's `zoom`. */
async function inBoth(
  html: string,
  draw: (frame: HTMLElement) => Promise<void> | void,
): Promise<readonly [plain: Drawing, zoomed: Drawing]> {
  const drawings: Drawing[] = [];

  for (const zoom of [1, ZOOM]) {
    // oxlint-disable-next-line no-await-in-loop -- one frame at a time
    const frame = await mountZoomed(html, zoom);
    // oxlint-disable-next-line no-await-in-loop -- one frame at a time
    await draw(frame);
    drawings.push(drawingOf(frame));
    // oxlint-disable-next-line no-await-in-loop -- one pointer
    await commands.pointerRelease();
    frame.remove();
  }

  return [drawings[0]!, drawings[1]!];
}

/** The values of `zoomed` that aren't `plain`'s, each as a sentence. */
function differences([plain, zoomed]: readonly [Drawing, Drawing]): string[] {
  return Object.entries(plain).flatMap(([name, value]) => {
    const other = zoomed[name];
    const same =
      typeof value === 'number' && typeof other === 'number'
        ? Math.abs(value - other) < PIXEL
        : value === other;

    return same ? [] : [`${name}: ${value} at zoom 1, ${other} at ${ZOOM}`];
  });
}

function find(frame: HTMLElement, selector: string): HTMLElement {
  return (
    frame.querySelector<HTMLElement>(selector) ??
    frame.firstElementChild!.shadowRoot!.querySelector<HTMLElement>(selector)!
  );
}

describe.each(CASES)(
  'repo:RD-265 property 1: $name under a CSS zoom',
  ({ html, press }) => {
    it('should be drawn at rest as at zoom 1', async () => {
      expect(differences(await inBoth(html, () => {}))).toEqual([]);
    });

    it.each(TIMES)(
      'should be drawn as at zoom 1, at %i ms of a press',
      async (ms) => {
        const drawings = await inBoth(html, async (frame) => {
          await pressAt(frame, find(frame, press), ms);
        });

        expect(differences(drawings)).toEqual([]);
      },
    );
  },
);

describe.each(CASES.filter(({ select }) => select))(
  'repo:RD-265 property 1: $name under a CSS zoom, as it changes',
  ({ html, select }) => {
    it.each(TIMES)(
      'should be drawn as at zoom 1, at %i ms of a change of its selection or opening',
      async (ms) => {
        const [selector, attribute, value = ''] = select!;
        const drawings = await inBoth(html, async (frame) => {
          await changeAt(
            frame,
            () => find(frame, selector).setAttribute(attribute, value),
            ms,
          );
        });

        expect(differences(drawings)).toEqual([]);
      },
    );
  },
);

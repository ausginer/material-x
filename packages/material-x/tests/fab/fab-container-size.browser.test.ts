/**
 * The size of a FAB's box at rest, extended or not: under a CSS `zoom` and by
 * `--md-fab-container-width` (#1177). The rows read the box that is drawn,
 * because a computed length leaves the `zoom` out.
 */
import { afterEach, describe, expect, it } from 'vitest';
import '../../src/fab/fab.ts';
import '../../src/fab/link-fab.ts';
import '../../src/icon/icon.ts';
import { nextFrame } from '../browser.ts';

const ZOOM = 1.5;

const FABS = (['mx-fab', 'mx-link-fab'] as const).flatMap((tag) =>
  (['regular', 'medium', 'large'] as const).map((size) => ({ tag, size })),
);

afterEach(() => {
  document.body.replaceChildren();
});

/** Adds a FAB in a box 400px wide, each with its own inline style. */
async function create(
  tag: 'mx-fab' | 'mx-link-fab',
  size: string,
  extended: string,
  fabStyle = '',
  boxStyle = '',
): Promise<HTMLElement> {
  const box = document.createElement('div');
  box.style.cssText = `inline-size: 400px; ${boxStyle}`;
  const fab = document.createElement(tag);
  fab.innerHTML =
    '<mx-icon slot="icon" aria-hidden="true">add</mx-icon>Compose';
  fab.setAttribute('size', size);
  fab.setAttribute('extended', extended);
  fab.style.cssText = fabStyle;
  box.append(fab);
  document.body.append(box);
  await nextFrame();
  return fab;
}

/** The box's width and height, and its inline padding before the icon. */
function sizeOf(fab: HTMLElement): readonly number[] {
  const { width, height, left } = fab
    .shadowRoot!.querySelector('.host')!
    .getBoundingClientRect();

  return [
    width,
    height,
    fab.querySelector('mx-icon')!.getBoundingClientRect().left - left,
  ];
}

describe.each(
  FABS.flatMap((fab) =>
    ['none', 'closed', 'open'].map((extended) => ({ ...fab, extended })),
  ),
)(
  '#1177: $size $tag with `extended="$extended"` under a zoom',
  ({ tag, size, extended }) => {
    it.each([
      { zoomed: 'an ancestor', fabStyle: '', boxStyle: `zoom: ${ZOOM}` },
      { zoomed: 'the FAB', fabStyle: `zoom: ${ZOOM}`, boxStyle: '' },
    ])(
      'should have its size and its inline padding multiplied once by a zoom on $zoomed',
      async ({ fabStyle, boxStyle }) => {
        const unzoomed = sizeOf(await create(tag, size, extended));
        const zoomed = sizeOf(
          await create(tag, size, extended, fabStyle, boxStyle),
        );

        // Within half a pixel, because a label's text has no exact multiple.
        expect(zoomed).toEqual(
          unzoomed.map((length): unknown => expect.closeTo(length * ZOOM, 0)),
        );
      },
    );
  },
);

describe.each(
  FABS.flatMap((fab) =>
    ['none', 'closed'].map((extended) => ({ ...fab, extended })),
  ),
)(
  '#1177: $size $tag with `extended="$extended"` and a width of its own',
  ({ tag, size, extended }) => {
    it.each([
      { value: '120px', width: 120 },
      { value: '50%', width: 200 },
    ])(
      'should be $width px wide in a box of 400px by --md-fab-container-width: $value',
      async ({ value, width }) => {
        const [actual] = sizeOf(
          await create(
            tag,
            size,
            extended,
            `--md-fab-container-width: ${value}`,
          ),
        );

        expect(actual).toBeCloseTo(width, 1);
      },
    );
  },
);

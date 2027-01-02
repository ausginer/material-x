/**
 * The fields while a phone's browser enlarges every text (#1347):
 * `mx-text-field`, `mx-multiline-text-field` and `mx-select` grow by their
 * lines and keep their paddings, and no text covers another. The three share
 * the styles of their parts. Chromium alone enlarges the text here.
 */
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { server } from 'vitest/browser';
import '../../src/icon/icon.ts';
import '../../src/select/select.ts';
import '../../src/text-field/multiline-text-field.ts';
import '../../src/text-field/text-field.ts';
import { nextPaint, settleAnimations } from '../browser.ts';
import { enlargeText, restoreText } from '../enlarged-text.fixtures.ts';

const TAGS = ['mx-text-field', 'mx-multiline-text-field', 'mx-select'] as const;

type Tag = (typeof TAGS)[number];
type Field = HTMLElementTagNameMap[Tag];

const FIELDS = TAGS.flatMap((tag) =>
  [false, true].map((outlined) => ({
    tag,
    outlined,
    variant: outlined ? 'outlined' : 'filled',
  })),
);

/** The heights of the lines, and the padding above and below them, in px. */
const LABEL_LINE = 16;
const VALUE_LINE = 24;
const FILLED_PADDING = 8;
const OUTLINED_PADDING = 16;

/** How far the lines of the raised label and of the value may overlap. */
const OVERLAPS = [
  [100, 1],
  [130, 1.5],
  [200, 2],
] as const;

/** What layout may round of an enlarged line. */
const PIXEL = 0.5;

/** The pseudo-elements that a page can draw on each field's element. */
const PAGE_PSEUDO_ELEMENTS = FIELDS.flatMap((field) =>
  // The `::after` of `mx-select` is its arrow.
  (field.tag === 'mx-select' ? ['::before'] : ['::before', '::after']).map(
    (pseudoElement) => ({ ...field, pseudoElement }),
  ),
);

type FieldInit = Readonly<{
  tag: Tag;
  outlined: boolean;
  value?: string;
  label?: string;
  style?: string;
  dir?: 'ltr' | 'rtl';
}>;

async function renderField({
  tag,
  outlined,
  value,
  label = 'Name',
  style = '',
  dir = 'ltr',
}: FieldInit): Promise<Field> {
  const field = document.createElement(tag);
  field.toggleAttribute('outlined', outlined);
  field.dir = dir;
  field.style.cssText = `inline-size: 300px; ${style}`;
  field.innerHTML = `
    <span slot="label">${label}</span>
    <mx-icon slot="lead">archive</mx-icon>
    ${tag === 'mx-select' ? '<mx-option>Ann</mx-option>' : ''}`;
  document.body.append(field);

  if (value) {
    field.value = value;
  }

  await nextPaint();
  await settleAnimations(field);

  return field;
}

type Span = Readonly<{ top: number; bottom: number; middle: number }>;

/** The edges and the middle of a part, from the container's top edge. */
function spanOf(field: Field, element: Element): Span {
  const { top: start } = field.getBoundingClientRect();
  const { top, bottom } = element.getBoundingClientRect();

  return {
    top: top - start,
    bottom: bottom - start,
    middle: (top + bottom) / 2 - start,
  };
}

function partOf(field: Field, selector: string): Span {
  return spanOf(field, field.shadowRoot!.querySelector(selector)!);
}

const containerOf = (field: Field) => partOf(field, '.notched-outline');
const labelOf = (field: Field) => partOf(field, '.label slot');
const valueOf = (field: Field) => partOf(field, '.input');
const iconOf = (field: Field) => spanOf(field, field.querySelector('mx-icon')!);

/**
 * The select's arrow is the host's `::after`, which has no box that a script
 * reads, so an element anchored to it is read in its place.
 */
function arrowOf(field: Field): Span {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    :host::after { anchor-name: --arrow; }
    .arrow-box { position: absolute; inset: anchor(--arrow inside); }`);
  field.shadowRoot!.adoptedStyleSheets.push(sheet);
  const box = document.createElement('div');
  box.className = 'arrow-box';
  field.shadowRoot!.append(box);

  return spanOf(field, box);
}

function expectNear(actual: number, expected: number, message?: string): void {
  expect(Math.abs(actual - expected), message).toBeLessThanOrEqual(PIXEL);
}

describe.runIf(server.browser === 'chromium')(
  'fields with every text enlarged (#1347)',
  () => {
    afterEach(restoreText);

    describe.each(FIELDS)('$variant $tag', ({ tag, outlined }) => {
      it.each(OVERLAPS)(
        'should keep the raised label clear of the value at %i%',
        async (percent, overlap) => {
          const field = await renderField({ tag, outlined, value: 'Ann' });
          await enlargeText(percent);

          expect(
            labelOf(field).bottom - valueOf(field).top,
          ).toBeLessThanOrEqual(overlap + 0.05);
        },
      );

      it.each([100, 130, 200])(
        'should be as high as its lines and its paddings at %i%',
        async (percent) => {
          const field = await renderField({ tag, outlined, value: 'Ann' });
          await enlargeText(percent);
          const scale = percent / 100;
          const container = containerOf(field);
          const value = valueOf(field);
          const padding = outlined ? OUTLINED_PADDING : FILLED_PADDING;
          const band = outlined ? 0 : LABEL_LINE * scale;

          expectNear(value.top, padding + band, 'above the value');
          expectNear(value.bottom - value.top, VALUE_LINE * scale, 'the value');
          expectNear(container.bottom - value.bottom, padding, 'below it');
        },
      );

      it.each([100, 130, 200])(
        `should have the middle of the raised label ${outlined ? 'on the top edge' : 'in the middle of its line below the padding'} at %i%`,
        async (percent) => {
          const field = await renderField({ tag, outlined, value: 'Ann' });
          await enlargeText(percent);

          expectNear(
            labelOf(field).middle,
            outlined ? 0 : FILLED_PADDING + (LABEL_LINE * percent) / 200,
          );
        },
      );

      it.each([
        ['with a value', 'Ann'],
        ['without a value', undefined],
      ])(
        'should have its icons and its label at rest in its middle at 200%, %s',
        async (_, value) => {
          const field = await renderField({ tag, outlined, value });
          await enlargeText(200);
          const { middle } = containerOf(field);

          expectNear(iconOf(field).middle, middle, 'the icon');

          if (tag === 'mx-select') {
            expectNear(arrowOf(field).middle, middle, 'the arrow');
          }

          if (!value) {
            expectNear(labelOf(field).middle, middle, 'the label');
          }
        },
      );

      it('should have its parts in their middles at 200% with an input line height of 30px', async () => {
        const [populated, empty] = await Promise.all(
          ['Ann', undefined].map(
            async (value) =>
              await renderField({
                tag,
                outlined,
                value,
                style: '--md-text-field-input-line-height: 30px',
              }),
          ),
        );
        await enlargeText(200);

        // The band and the line of 30px leave 5px above and below them.
        expectNear(
          labelOf(populated!).middle,
          outlined ? 0 : 5 + LABEL_LINE,
          'the raised label',
        );
        expectNear(
          labelOf(empty!).middle,
          containerOf(empty!).middle,
          'the label at rest',
        );

        for (const field of [populated!, empty!]) {
          const { middle } = containerOf(field);

          expectNear(iconOf(field).middle, middle, 'the icon');

          if (tag === 'mx-select') {
            expectNear(arrowOf(field).middle, middle, 'the arrow');
          }
        }
      });

      it('should place its parts at 200% in right-to-left text as in left-to-right text', async () => {
        const [ltr, rtl] = await Promise.all(
          (['ltr', 'rtl'] as const).map(
            async (dir) =>
              await renderField({ tag, outlined, value: 'Ann', dir }),
          ),
        );
        await enlargeText(200);

        for (const read of [containerOf, labelOf, valueOf, iconOf]) {
          expect(read(rtl!)).toEqual(read(ltr!));
        }
      });
    });

    it.each(
      TAGS.flatMap(
        (tag) =>
          [
            [
              tag,
              'a container height of 40px',
              '--md-text-field-container-height: 40px',
              0,
            ],
            [
              tag,
              'a container height of 72px',
              '--md-text-field-container-height: 72px',
              8,
            ],
            [tag, 'a height of 100px', 'block-size: 100px', 8],
          ] as const,
      ),
    )(
      'should keep the raised label of a filled %s clear of the value at 200% with %s',
      async (tag, _, style, padding) => {
        const field = await renderField({
          tag,
          outlined: false,
          value: 'Ann',
          style,
        });
        await enlargeText(200);
        const label = labelOf(field);
        const value = valueOf(field);

        expectNear(label.middle, padding + LABEL_LINE);
        expectNear(value.top, padding + 2 * LABEL_LINE);
        expect(containerOf(field).bottom).toBeGreaterThanOrEqual(value.bottom);
      },
    );

    it.each(TAGS)(
      'should grow an outlined %s of 40px by its line alone at 200%',
      async (tag) => {
        const field = await renderField({
          tag,
          outlined: true,
          value: 'Ann',
          style: '--md-text-field-container-height: 40px',
        });
        await enlargeText(200);
        const value = valueOf(field);

        expectNear(value.top, 8, 'above the value');
        expectNear(value.bottom, 56, 'below the value');
        expectNear(containerOf(field).bottom, 64, 'the container');
        expectNear(labelOf(field).middle, 0, 'the label');
      },
    );

    it.each([
      ['filled', false],
      ['outlined', true],
    ])(
      'should keep the icon of a %s mx-multiline-text-field beside its first line at 200%',
      async (_, outlined) => {
        const tag = 'mx-multiline-text-field';
        const [one, two] = await Promise.all(
          ['One', 'One\nTwo'].map(
            async (value) => await renderField({ tag, outlined, value }),
          ),
        );
        await enlargeText(200);

        expectNear(iconOf(two!).middle, iconOf(one!).middle);
        expectNear(
          containerOf(two!).bottom - containerOf(one!).bottom,
          2 * VALUE_LINE,
        );
      },
    );
  },
);

/**
 * A page can put content of another size in the slot of an icon. At the text's
 * own size, it moves neither the label, the value nor another icon. An
 * `mx-select` has the leading slot alone.
 */
describe.each(FIELDS)(
  '$variant $tag with content that is no icon (#1347)',
  (init) => {
    async function renderWithBox(slot: string, size: number): Promise<Field> {
      const field = await renderField({ ...init, value: 'Ann' });
      const box = document.createElement('span');
      box.slot = slot;
      box.style.cssText = `display: inline-block; inline-size: ${size}px; block-size: ${size}px;`;

      if (slot === 'lead') {
        field.querySelector('mx-icon')!.remove();
      }

      field.append(box);
      await nextPaint();

      return field;
    }

    it('should have the middle of a leading box of 20px where an icon has it (#1400)', async () => {
      const plain = await renderField({ ...init, value: 'Ann' });
      const field = await renderWithBox('lead', 20);

      expect(spanOf(field, field.querySelector('[slot=lead]')!).middle).toBe(
        iconOf(plain).middle,
      );
    });

    it('should keep its label and its value in place beside a box of 72px', async () => {
      const plain = await renderField({ ...init, value: 'Ann' });
      const field = await renderWithBox(
        init.tag === 'mx-select' ? 'lead' : 'trail',
        72,
      );

      expect(labelOf(field)).toEqual(labelOf(plain));
      expect(valueOf(field).top).toBe(valueOf(plain).top);
    });

    it.runIf(init.tag !== 'mx-select')(
      'should keep its leading icon in place beside a trailing box of 72px',
      async () => {
        const plain = await renderField({ ...init, value: 'Ann' });

        expect(iconOf(await renderWithBox('trail', 72))).toEqual(iconOf(plain));
      },
    );

    it.runIf(init.tag === 'mx-select')(
      'should keep its arrow in place beside a leading box of 72px (#1400)',
      async () => {
        const plain = await renderField({ ...init, value: 'Ann' });

        expect(arrowOf(await renderWithBox('lead', 72))).toEqual(
          arrowOf(plain),
        );
      },
    );
  },
);

describe.each(PAGE_PSEUDO_ELEMENTS)(
  "$variant $tag with a page's own $pseudoElement (#1347)",
  ({ tag, outlined, pseudoElement }) => {
    it("should show the page's box and keep every part in place", async () => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(`
        .marked${pseudoElement} {
          content: '';
          position: absolute;
          inset: 4px 4px auto auto;
          inline-size: 10px;
          block-size: 10px;
          background: red;
        }`);
      document.adoptedStyleSheets.push(sheet);
      onTestFinished(() => {
        document.adoptedStyleSheets.splice(
          document.adoptedStyleSheets.indexOf(sheet),
          1,
        );
      });
      const plain = await renderField({ tag, outlined, value: 'Ann' });
      const field = await renderField({ tag, outlined, value: 'Ann' });
      field.classList.add('marked');
      await nextPaint();

      expect(getComputedStyle(field, pseudoElement).visibility).toBe('visible');

      for (const read of [containerOf, labelOf, valueOf, iconOf]) {
        expect(read(field)).toEqual(read(plain));
      }
    });
  },
);

describe('mx-select in a row aligned to the baseline (#1347)', () => {
  it.each([
    ['filled', 'where', false, 0],
    // The outlined container has no border at its bottom edge.
    ['outlined', '1px above where', true, -1],
  ])(
    'should start a %s container %s the container of a filled mx-text-field starts',
    async (_, __, outlined, distance) => {
      const row = document.createElement('div');
      row.style.cssText = 'display: flex; align-items: baseline;';
      const textField = await renderField({
        tag: 'mx-text-field',
        outlined: false,
        value: 'Ann',
      });
      const select = await renderField({
        tag: 'mx-select',
        outlined,
        value: 'Ann',
      });
      row.append(textField, select);
      document.body.append(row);
      await nextPaint();

      expect(spanOf(textField, select).top).toBeCloseTo(distance);
    },
  );
});

describe.each(FIELDS)(
  '$variant $tag with a label higher than its line (#1347)',
  ({ tag, outlined }) => {
    it(`should have the middle of the raised label ${outlined ? 'on the top edge' : 'in the middle of its band'}`, async () => {
      const field = await renderField({
        tag,
        outlined,
        value: 'Ann',
        label: 'Name<sup>*</sup>',
      });

      expectNear(
        labelOf(field).middle,
        outlined ? 0 : FILLED_PADDING + LABEL_LINE / 2,
      );
    });
  },
);

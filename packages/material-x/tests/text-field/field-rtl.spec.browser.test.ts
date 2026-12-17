/**
 * The fields in right-to-left text (#766): `mx-text-field`,
 * `mx-multiline-text-field` and `mx-select` draw the mirror image of the field
 * in left-to-right text. The three share the label's styles and the outline.
 */
import { describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import '../../src/select/select.ts';
import '../../src/text-field/multiline-text-field.ts';
import '../../src/text-field/text-field.ts';
import { nextFrame, settleAnimations } from '../browser.ts';

const TAGS = ['mx-text-field', 'mx-multiline-text-field', 'mx-select'] as const;

type Tag = (typeof TAGS)[number];
type Field = HTMLElementTagNameMap[Tag];
type Dir = 'ltr' | 'rtl';

/** What moves the label out of its place at rest, or nothing. */
type State = 'rest' | 'value' | 'focus';

type FieldInit = Readonly<{
  tag: Tag;
  outlined: boolean;
  icon?: boolean;
  /** The `dir` of the field itself. */
  dir?: Dir;
  /** The `dir` of the field's parent. */
  parentDir?: Dir;
}>;

const VARIANTS = [
  { variant: 'filled', outlined: false },
  { variant: 'outlined', outlined: true },
] as const;

const FIELDS = TAGS.flatMap((tag) =>
  VARIANTS.map((variant) => ({ tag, ...variant })),
);

async function createField({
  tag,
  outlined,
  icon = false,
  dir,
  parentDir,
}: FieldInit): Promise<Field> {
  const parent = document.createElement('div');
  const field = document.createElement(tag);

  field.toggleAttribute('outlined', outlined);
  field.style.inlineSize = '300px';
  field.innerHTML = `
    <span slot="label">Label</span>
    ${icon ? '<span slot="lead" style="display: inline-block; inline-size: 24px; block-size: 24px;"></span>' : ''}
    ${tag === 'mx-select' ? '<mx-option>Apple</mx-option>' : ''}`;

  if (dir) {
    field.dir = dir;
  }

  if (parentDir) {
    parent.dir = parentDir;
  }

  parent.append(field);
  document.body.append(parent);
  await nextFrame();

  return field;
}

/** Brings the field into the state, and starts the state's transitions. */
async function enter(field: Field, state: State): Promise<void> {
  if (state === 'value') {
    field.value = 'Apple';
  } else if (state === 'focus') {
    field.focus();
  }

  await nextFrame();
}

/** The outline's start section, its gap and its end section. */
function sectionsOf(field: Field): readonly Element[] {
  return [...field.shadowRoot!.querySelector('.notched-outline')!.children];
}

/** The distances of the element's two ends from the field's inline start edge. */
function inlineEnds(
  field: Field,
  element: Element,
): readonly [start: number, end: number] {
  const host = field.getBoundingClientRect();
  const { left, right } = element.getBoundingClientRect();

  return getComputedStyle(field).direction === 'rtl'
    ? [host.right - right, host.right - left]
    : [left - host.left, right - host.left];
}

async function readLabel(
  init: FieldInit,
  state: State,
): Promise<
  Readonly<{
    label: readonly [start: number, end: number];
    gap: readonly [start: number, end: number];
  }>
> {
  const field = await createField(init);
  await enter(field, state);
  await settleAnimations(field);

  return {
    label: inlineEnds(field, field.querySelector('[slot=label]')!),
    gap: inlineEnds(field, sectionsOf(field)[1]!),
  };
}

const PLACES = [
  { place: 'the field', dirs: { dir: 'rtl' } },
  { place: 'an ancestor', dirs: { parentDir: 'rtl' } },
] as const;

const LABEL_ROWS = FIELDS.flatMap((field) =>
  [false, true].flatMap((icon) =>
    (['rest', 'value', 'focus'] as const).flatMap((state) =>
      PLACES.map((place) => ({ ...field, icon, state, ...place })),
    ),
  ),
);

describe('field label in right-to-left text (#766)', () => {
  it.each(LABEL_ROWS)(
    'should place the $variant $tag label as in left-to-right text, state: $state, leading icon: $icon, with dir on $place',
    async ({ tag, outlined, icon, state, dirs }) => {
      const init = { tag, outlined, icon };
      const ltr = await readLabel(init, state);
      const rtl = await readLabel({ ...init, ...dirs }, state);

      expect(rtl.label[0]).toBeCloseTo(ltr.label[0], 0);
      expect(rtl.label[1]).toBeCloseTo(ltr.label[1], 0);
    },
  );

  it.each(
    LABEL_ROWS.filter(({ outlined, state }) => outlined && state !== 'rest'),
  )(
    'should place the $variant $tag label inside the gap, state: $state, leading icon: $icon, with dir on $place',
    async ({ tag, outlined, icon, state, dirs }) => {
      const { label, gap } = await readLabel(
        { tag, outlined, icon, ...dirs },
        state,
      );

      expect(label[0]).toBeGreaterThan(gap[0]);
      expect(label[1]).toBeLessThan(gap[1]);
    },
  );

  it.each(FIELDS)(
    'should place the $variant $tag label of a left-to-right field in a right-to-left ancestor as in left-to-right text',
    async ({ tag, outlined }) => {
      const init = { tag, outlined, icon: true };
      const ltr = await readLabel(init, 'value');
      const nested = await readLabel(
        { ...init, dir: 'ltr', parentDir: 'rtl' },
        'value',
      );

      expect(nested.label[0]).toBeCloseTo(ltr.label[0], 0);
      expect(nested.label[1]).toBeCloseTo(ltr.label[1], 0);
    },
  );
});

/** The radii of the section's corners, on its left and on its right. */
function readRadii(
  section: Element,
): Readonly<{ left: readonly string[]; right: readonly string[] }> {
  const style = getComputedStyle(section);

  return {
    left: [style.borderTopLeftRadius, style.borderBottomLeftRadius],
    right: [style.borderTopRightRadius, style.borderBottomRightRadius],
  };
}

describe('field outline corners in right-to-left text (#766)', () => {
  it.each(
    TAGS.flatMap((tag) =>
      (['rest', 'value'] as const).map((state) => ({ tag, state })),
    ),
  )(
    'should round the four outer corners of the outlined $tag and no corner at the gap, state: $state',
    async ({ tag, state }) => {
      const { values } = await commands.resolveTokenContract({
        contract:
          tag === 'mx-select' ? 'select.outlined' : 'text-field.outlined',
        state: 'default',
        tokens: ['container.shape'],
      });
      const radius = values['container.shape']!;
      const field = await createField({ tag, outlined: true, dir: 'rtl' });
      await enter(field, state);
      await settleAnimations(field);
      const [left, gap, right] = sectionsOf(field)
        .toSorted(
          (a, b) =>
            a.getBoundingClientRect().left - b.getBoundingClientRect().left,
        )
        .map(readRadii);

      expect({ left, gap, right }).toEqual({
        left: { left: [radius, radius], right: ['0px', '0px'] },
        gap: { left: ['0px', '0px'], right: ['0px', '0px'] },
        right: { left: ['0px', '0px'], right: [radius, radius] },
      });
    },
    120_000,
  );
});

/**
 * Where a half of the gap's top edge is drawn, from the gap's left side. A
 * pseudo-element has no box to ask for, so this applies its transform to the
 * place that layout gives it.
 */
function readHalf(
  gap: Element,
  pseudo: '::before' | '::after',
): readonly [left: number, right: number] {
  const style = getComputedStyle(gap, pseudo);
  const left = Number.parseFloat(style.left);
  const width = Number.parseFloat(style.width);
  const origin = Number.parseFloat(style.transformOrigin);
  const { a: scale } = new DOMMatrixReadOnly(style.transform);

  return [
    left + origin * (1 - scale),
    left + origin + (width - origin) * scale,
  ];
}

/**
 * Holds the gap's two halves in the middle of the time of their change.
 * WebKit runs no transition of the halves and opens the gap at once, in either
 * direction of text (#823), so in Playwright's WebKit and in Safari an
 * animation makes the change.
 */
function holdOutline(field: Field): void {
  const gap = sectionsOf(field)[1]!;
  const halves =
    server.browser === 'webkit' || server.browser === 'safari'
      ? ['::before', '::after'].map((pseudoElement) =>
          gap.animate(
            { transform: ['scaleX(1)', 'scaleX(0)'] },
            { duration: 100, pseudoElement },
          ),
        )
      : field
          .shadowRoot!.getAnimations()
          .filter(
            (animation) =>
              animation instanceof CSSTransition &&
              animation.transitionProperty === 'transform' &&
              (animation.effect as KeyframeEffect).target === gap,
          );

  expect(halves).toHaveLength(2);

  for (const half of halves) {
    half.pause();
    half.currentTime = Number(half.effect!.getComputedTiming().duration) / 2;
  }
}

describe('field outline gap (#766)', () => {
  it.each(
    TAGS.flatMap((tag) =>
      (['ltr', 'rtl'] as const).map((dir) => ({ tag, dir })),
    ),
  )(
    'should open the gap of the outlined $tag from its middle to its two ends in $dir text',
    async ({ tag, dir }) => {
      const field = await createField({ tag, outlined: true, dir });
      const gap = sectionsOf(field)[1]!;
      // Firefox starts a transition only from a style that it has computed.
      readHalf(gap, '::before');
      readHalf(gap, '::after');
      await enter(field, 'value');
      holdOutline(field);
      const { width } = gap.getBoundingClientRect();
      const [left, right] = [
        readHalf(gap, '::before'),
        readHalf(gap, '::after'),
      ].toSorted((a, b) => a[0] - b[0]);

      // What is left of the edge touches the gap's ends, and its middle is open.
      expect(left![0]).toBeCloseTo(0, 1);
      expect(right![1]).toBeCloseTo(width, 1);
      expect(left![1]).toBeLessThan(width / 2 - 1);
      expect(right![0]).toBeGreaterThan(width / 2 + 1);
    },
  );
});

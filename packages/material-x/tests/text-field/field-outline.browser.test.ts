/**
 * The top edge of an outlined field without a label (#1109): `mx-text-field`,
 * `mx-multiline-text-field` and `mx-select` have a gap in it only for a label.
 * The three share the outline and its styles.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../../src/select/select.ts';
import '../../src/text-field/multiline-text-field.ts';
import '../../src/text-field/text-field.ts';
import { nextPaint, pixels, settleAnimations } from '../browser.ts';

const TAGS = ['mx-text-field', 'mx-multiline-text-field', 'mx-select'] as const;

type Tag = (typeof TAGS)[number];
type Field = HTMLElementTagNameMap[Tag];

type FieldInit = Readonly<{
  hasValue?: boolean;
  isFocused?: boolean;
  isInError?: boolean;
  isDisabled?: boolean;
  hasIcon?: boolean;
  dir?: 'ltr' | 'rtl';
}>;

/** Renders an outlined field without a label. */
async function renderField(
  tag: Tag,
  {
    hasValue = false,
    isFocused = false,
    isInError = false,
    isDisabled = false,
    hasIcon = false,
    dir = 'ltr',
  }: FieldInit,
): Promise<Field> {
  const field = document.createElement(tag);
  field.setAttribute('outlined', '');
  field.toggleAttribute('error', isInError);
  field.toggleAttribute('disabled', isDisabled);
  field.dir = dir;
  field.style.inlineSize = '300px';

  if (hasIcon) {
    const icon = document.createElement('span');
    icon.slot = 'lead';
    icon.style.cssText =
      'display: inline-block; inline-size: 24px; block-size: 24px;';
    field.append(icon);
  }

  if (tag === 'mx-select') {
    const option = document.createElement('mx-option');
    option.textContent = 'Apple';
    field.append(option);
  }

  document.body.append(field);

  if (hasValue) {
    field.value = 'Apple';
  }

  if (isFocused) {
    field.focus();
  }

  await nextPaint();
  await settleAnimations(field);

  return field;
}

function addLabel(field: Field): HTMLElement {
  const label = document.createElement('span');
  label.slot = 'label';
  label.textContent = 'Fruit';
  field.append(label);

  return label;
}

/**
 * The part of the top edge that no section of the outline draws. The first and
 * the last section draw theirs whole. The two halves between them are
 * pseudo-elements, which shrink by a transform as the gap opens.
 */
function readGap(field: Field): number {
  const [first, middle, last] =
    field.shadowRoot!.querySelector('.notched-outline')!.children;
  const start = first!.getBoundingClientRect();
  const end = last!.getBoundingClientRect();
  const room =
    getComputedStyle(field).direction === 'rtl'
      ? start.left - end.right
      : end.left - start.right;

  return ['::before', '::after'].reduce((rest, half) => {
    const { width, transform } = getComputedStyle(middle!, half);

    return rest - Number.parseFloat(width) * new DOMMatrix(transform).a;
  }, room);
}

const STATES = [
  ['at rest', {}],
  ['with a value', { hasValue: true }],
  ['focused', { isFocused: true }],
  ['focused with a value', { hasValue: true, isFocused: true }],
  ['in error with a value', { hasValue: true, isInError: true }],
  ['in error and focused', { isFocused: true, isInError: true }],
  ['disabled with a value', { hasValue: true, isDisabled: true }],
] as const;

const LAYOUTS = [
  ['left-to-right text', { dir: 'ltr' }],
  ['left-to-right text with a leading icon', { dir: 'ltr', hasIcon: true }],
  ['right-to-left text', { dir: 'rtl' }],
  ['right-to-left text with a leading icon', { dir: 'rtl', hasIcon: true }],
] as const;

describe.each(TAGS)('%s outlined without a label (#1109)', (tag) => {
  let padding: number;

  beforeAll(async () => {
    const { values } = await commands.resolveTokenContract({
      contract: 'text-field.outlined',
      state: 'default',
      tokens: ['label.populated.padding'],
    });

    padding = pixels(values['label.populated.padding']!);
  }, 120_000);

  describe.each(LAYOUTS)('in %s', (_, layout) => {
    it.each(STATES)(
      'should have no gap in its top edge %s',
      async (__, init) => {
        const field = await renderField(tag, { ...layout, ...init });

        expect(readGap(field)).toBeCloseTo(0, 1);
      },
    );
  });

  it('should have no gap in its top edge when a page gives the label part a padding', async () => {
    const style = document.createElement('style');
    style.textContent = `${tag}::part(label) { padding-inline: 8px; }`;
    document.body.append(style);

    const field = await renderField(tag, { hasValue: true });

    expect(readGap(field)).toBeCloseTo(0, 1);
  });

  it.each([
    ['with a value', { hasValue: true }],
    ['focused', { isFocused: true }],
  ] as const)(
    'should have the gap %s exactly while it has a label',
    async (_, init) => {
      const field = await renderField(tag, init);

      expect(readGap(field), 'before the label').toBeCloseTo(0, 1);

      const label = addLabel(field);
      await nextPaint();
      await settleAnimations(field);

      expect(readGap(field), 'with the label').toBeCloseTo(
        label.getBoundingClientRect().width + 2 * padding,
        1,
      );

      label.remove();
      await nextPaint();
      await settleAnimations(field);

      expect(readGap(field), 'after the label').toBeCloseTo(0, 1);
    },
  );
});

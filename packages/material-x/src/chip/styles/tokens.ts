import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import * as CSSVariable from '@ydinjs/tproc/variable.js';
import { createFullShapeFix } from '../../core/styles/utils.ts';
import {
  createChipExtensions,
  createChipGrouper,
  createChipRenderer,
  createChipTokenSelector,
} from './utils.ts';

/** The set that gives the paddings that the variant sets don't (`RD-154` 13). */
const CHIPS_SET_NAME = 'md.comp.chips';

const CHIP_TOKENS = [
  'container.height',
  'container.shape',
  'container.color',
  'container.elevation',
  'container.opacity',
  'outline.color',
  'outline.width',
  'outline.opacity',
  'label-text.type',
  'label-text.color',
  'label-text.opacity',
  'icon.color',
  'icon.size',
  'icon.opacity',
  'state-layer.color',
  'state-layer.opacity',
  'focus-layer.color',
  'focus-layer.opacity',
  'focus.indicator.color',
  'focus.indicator.thickness',
  'focus.indicator.outline.offset',
];

const INPUT_CHIP_TOKENS = [
  ...CHIP_TOKENS,
  'remove-icon.color',
  'remove-icon.size',
  'remove-icon.opacity',
  'avatar.size',
  'avatar.shape',
  'avatar.opacity',
];

/** A full corner, the avatar's, is half of the element's size. */
const fixFullShape = createFullShapeFix('50%');

/** The tokens that every chip derives from its set's. */
const DERIVED_TOKENS = {
  'ripple.color': CSSVariable.ref('state-layer.color'),
  'ripple.opacity': CSSVariable.ref('state-layer.opacity'),
  level: CSSVariable.ref('container-elevation'),
};

function createPackage(
  setName: string,
  elevated: boolean,
  names: readonly string[],
  selectable = true,
  ...bases: readonly TokenPackage[]
): TokenPackage {
  const processor = t
    .set(setName)
    .group(createChipGrouper(elevated))
    .select(
      createChipTokenSelector(names),
      (path) => selectable || !path.startsWith('selected.'),
    )
    .adjustTokens(fixFullShape)
    .renderDeclarations(createChipRenderer(elevated));

  return (elevated ? processor : processor.append('default', DERIVED_TOKENS))
    .extend(createChipExtensions(...bases))
    .build();
}

function createVariantPackages(setName: string) {
  const flat = computed(() => createPackage(setName, false, CHIP_TOKENS));
  const elevated = computed(() =>
    createPackage(setName, true, CHIP_TOKENS, true, flat.value),
  );

  return [flat, elevated] as const;
}

export const [assistTokens, assistElevatedTokens]: readonly [
  ReadonlySignal<TokenPackage>,
  ReadonlySignal<TokenPackage>,
] = createVariantPackages('md.comp.assist-chip');

export const [suggestionTokens, suggestionElevatedTokens]: readonly [
  ReadonlySignal<TokenPackage>,
  ReadonlySignal<TokenPackage>,
] = createVariantPackages('md.comp.suggestion-chip');

export const [filterTokens, filterElevatedTokens]: readonly [
  ReadonlySignal<TokenPackage>,
  ReadonlySignal<TokenPackage>,
] = createVariantPackages('md.comp.filter-chip');

/** The input chip is flat only, and this unit draws no selected input chip. */
export const inputTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createPackage(
    'md.comp.input-chip',
    false,
    INPUT_CHIP_TOKENS.filter((name) => name !== 'container.color'),
    false,
  ),
);

/**
 * The paddings of the assist, filter and suggestion chips: the space before
 * and after the label, and before a leading icon or the checkmark.
 */
export const paddingTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set({
      'leading-space': `${CHIPS_SET_NAME}.filter.padding.leading`,
      'trailing-space': `${CHIPS_SET_NAME}.filter.padding.trailing`,
      'icon.leading-space': `${CHIPS_SET_NAME}.with-leading-icon.padding.leading`,
    })
    .build(),
);

/**
 * The input chip's paddings: before the label, a leading icon or the avatar,
 * and after the remove icon.
 */
export const inputPaddingTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set({
      'leading-space': `${CHIPS_SET_NAME}.input.padding.leading`,
      'icon.leading-space': `${CHIPS_SET_NAME}.with-leading-icon.padding.leading`,
      'avatar.leading-space': `${CHIPS_SET_NAME}.input.with-avatar.padding.leading`,
      'remove-icon.trailing-space': `${CHIPS_SET_NAME}.with-trailing-icon.padding.trailing`,
    })
    .build(),
);

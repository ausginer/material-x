import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import * as CSSVariable from '@ydinjs/tproc/variable.js';
import { createFullShapeFix } from '../../core/styles/utils.ts';
import {
  createChipExtensions,
  createChipGrouper,
  createChipRenderer,
  createChipTokenSelector,
} from './utils.ts';

const SET_NAME = 'md.comp.chips';

const CHIP_TOKENS = [
  'container.height',
  'container.shape',
  'container.shape.pressed',
  'container.shape.round',
  'container.elevation',
  'outline.color',
  'outline.width',
  'outline.opacity',
  'label-text.type',
  'label-text.color',
  'label-text.opacity',
  'leading-icon.color',
  'leading-icon.size',
  'leading-icon.opacity',
  'state-layer.color',
  'state-layer.opacity',
  'focused.state-layer.opacity',
  'focused.indicator.color',
  'focused.indicator.thickness',
  'focused.indicator.offset',
  'gap.horizontal',
  'padding.leading',
  'with-leading-icon.padding.leading',
];

const FILTER_CHIP_TOKENS = [
  ...CHIP_TOKENS,
  'container.color',
  'container.opacity',
  'padding.trailing',
];

const INPUT_CHIP_TOKENS = [
  ...CHIP_TOKENS,
  'trailing-icon.color',
  'trailing-icon.size',
  'trailing-icon.opacity',
  'avatar.size',
  'avatar.shape',
  'avatar.opacity',
  'with-avatar.padding.leading',
  'with-trailing-icon.padding.trailing',
];

/** What a chip's sheet reads beside the set's tokens. */
const SPECIAL_TOKENS = {
  'ripple.color': CSSVariable.ref('state-layer.color'),
  'ripple.opacity': CSSVariable.ref('state-layer.opacity'),
  level: CSSVariable.ref('container-elevation'),
  // The spring that `pressed.container.shape.motion` names. A composite
  // token gives no stiffness and no damping, so they are named here.
  'press.stiffness': 'md.sys.motion.spring.fast.spatial.stiffness',
  'press.damping': 'md.sys.motion.spring.fast.spatial.damping',
  'corner.duration': motionEffects['expressive.fast-spatial.duration'],
  'corner.easing': motionEffects['expressive.fast-spatial'],
};

/**
 * A chip's full corner is half of its height, so that it mixes with the other
 * corners in one unit. The avatar's is half of the avatar.
 */
const fullShapeFixes = [
  createFullShapeFix(
    `calc(${CSSVariable.ref('container.height')} / 2)`,
    (entry) => entry === 'container.shape.round',
  ),
  createFullShapeFix('50%', (entry) => entry === 'avatar.shape'),
];

function createFlatPackage(
  chip: 'filter' | 'input',
  names: readonly string[],
): TokenPackage {
  return t
    .set(SET_NAME)
    .group(createChipGrouper(chip))
    .select(createChipTokenSelector(names))
    .adjustTokens(...fullShapeFixes)
    .renderDeclarations(createChipRenderer())
    .append('default', SPECIAL_TOKENS)
    .extend(createChipExtensions())
    .build();
}

/** Draws every filter chip. */
export const filterTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createFlatPackage('filter', FILTER_CHIP_TOKENS),
);

/**
 * What an elevated filter chip draws over the flat one's: its container's
 * color, opacity and level, and no outline. The set gives it no selected color
 * and nothing disabled. So a selected one takes a flat selected chip's color,
 * and a disabled one, selected or not, takes a flat selected disabled chip's
 * fill and a flat chip's level at rest (`repo:RD-287` properties 6 and 7).
 */
export const filterElevatedTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(SET_NAME)
    .group(createChipGrouper('filter', true))
    .select(createChipTokenSelector(FILTER_CHIP_TOKENS))
    .renderDeclarations(createChipRenderer(true))
    .append('selected.default', {
      'container.color': `${SET_NAME}.selected.container.color`,
    })
    .append('disabled', {
      'container.color': `${SET_NAME}.selected.disabled.container.color`,
      'container.opacity': `${SET_NAME}.selected.disabled.container.opacity`,
      'container.elevation': `${SET_NAME}.container.elevation`,
    })
    .extend(createChipExtensions())
    .build(),
);

/** The input chip is flat, and the package draws no selected one. */
export const inputTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createFlatPackage('input', INPUT_CHIP_TOKENS),
);

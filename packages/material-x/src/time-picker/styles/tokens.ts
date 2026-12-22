import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { Grouper, TokenSet } from '@ydinjs/tproc/utils.js';

const SET_NAME = 'md.comp.time-pickers';

/** The tokens of one element alone, by the start of their names. */
const INLINE = /^inline\./u;
const MODAL = /^(?:modal|dial|gap\.actions|padding)\b/u;

function without(other: RegExp): Grouper {
  return (tokenName) =>
    // CSS draws a full corner as half of the box, which each layout sizes.
    other.test(tokenName) || tokenName.endsWith('unselected.shape')
      ? null
      : { path: 'default', tokenName };
}

/** A type style of the system, by the parts that a rule declares. */
function type(name: string, style: string): TokenSet {
  return Object.fromEntries(
    ['font', 'weight', 'size', 'tracking'].map((part) => [
      `${name}.${part}`,
      `md.sys.typescale.${style}.${part}`,
    ]),
  );
}

/*
 * Values that `md.comp.time-pickers` doesn't give (`components/time-pickers`,
 * "Specs", "Color", "States" and "Measurements"):
 * - the fields' colours, types and corner, and the outline of the field that is
 *   typed or that the dial sets;
 * - the error's and the disabled colours, and the support text;
 * - the distance between two values of a scroll field of 120px;
 * - the focus on the fields, and the transitions.
 */
const NAMED_TOKENS: TokenSet = {
  'field.color': 'md.sys.color.surface-container-lowest',
  'field.shape': 'md.sys.shape.corner.large',
  'field.row.height': '52px',
  'value.color': 'md.sys.color.on-surface',
  ...type('value', 'emphasized.display-large'),
  'near.color': 'md.sys.color.outline',
  ...type('near', 'display-medium'),
  'active.color': 'md.sys.color.primary',
  'active.outline.width': '2px',
  'state-layer.color': 'md.sys.color.on-surface',
  'effects.easing': motionEffects['expressive.fast-effects'],
  'effects.duration': motionEffects['expressive.fast-effects.duration'],
  'spatial.easing': motionEffects['expressive.fast-spatial'],
  'spatial.duration': motionEffects['expressive.fast-spatial.duration'],
};

const INLINE_NAMED_TOKENS: TokenSet = {
  'field.height.with-period': '140px',
  'field.row.height.with-period': '60px',
  'error.field.color': 'md.sys.color.error-container',
  'error.value.color': 'md.sys.color.on-error-container',
  'error.color': 'md.sys.color.error',
  'support.color': 'md.sys.color.on-surface-variant',
  ...type('support', 'body-small'),
  'support.line-height': 'md.sys.typescale.body-small.line-height',
  'disabled.opacity': 0.38,
};

const MODAL_NAMED_TOKENS: TokenSet = {
  'outer-ring.radius': '101px',
  'inner-ring.radius': '73px',
  'container.elevation': 'md.comp.dialog.container.elevation',
  'scrim.color': 'md.sys.color.scrim',
  'scrim.opacity': 0.32,
  'enter.easing': motionEffects['expressive.default-effects'],
  'enter.duration': motionEffects['expressive.default-effects.duration'],
};

export const inlineTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(SET_NAME)
    .group(without(MODAL))
    .append('default', { ...NAMED_TOKENS, ...INLINE_NAMED_TOKENS })
    .build(),
);

export const modalTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(SET_NAME)
    .group(without(INLINE))
    .append('default', { ...NAMED_TOKENS, ...MODAL_NAMED_TOKENS })
    .build(),
);

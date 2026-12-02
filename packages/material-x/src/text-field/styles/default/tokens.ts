import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { ProcessorAdjuster, TokenSet } from '@ydinjs/tproc/utils.js';
import {
  createTextFieldExtensions,
  createTextFieldScopedDeclarationRenderer,
  disabledTokenSelector,
  errorTokenSelector,
  groupTextFieldTokens,
  notDisabledTokenSelector,
  notErrorTokenSelector,
  textFieldAllowedTokensSelector,
} from '../../../core/styles/field/utils.ts';

// While there are no tokens for the sizes in this set, they are defined in the
// measurements section of https://m3.material.io/components/text-fields/specs.
const SPECIAL_FILLED_TOKENS: TokenSet = {
  'container.icon.padding.inline': '12px',
  'container.padding.inline': '16px',
  'supporting-text.row-gap': '4px',
  'supporting-text.column-gap': '16px',
  'supporting-text.padding-inline': '16px',
  'container.focus.padding.block': '8px',
  'input-text.prefix.gap': '2px',
  'input-text.suffix.gap': '2px',
  'focus.easing': motionEffects['expressive.fast-spatial'],
  'focus.duration': motionEffects['expressive.fast-spatial.duration'],
  'state-layer.color': 'md.comp.filled-text-field.hover.state-layer.color',
  // It looks like there is some misalignment in token names since
  // active-indicator.height is apparently active-indicator.thickness but they
  // coexist. So here we rename it to active-indicator.thickness to have them
  // aligned.
  'active-indicator.thickness':
    'md.comp.filled-text-field.active-indicator.height',
  // TODO: remove after https://bugzilla.mozilla.org/show_bug.cgi?id=1827404
  // is closed.
  'label-text.populated.scale': '0.75',
};

/*
 * The set's focused active indicator has a height token, 2dp, and a thickness
 * token, the system's focus indicator thickness, 3dp, and the grouping gives
 * both one name. The thickness is the requirement (#426).
 */
const SPECIAL_FILLED_FOCUS_TOKENS: TokenSet = {
  'active-indicator.thickness':
    'md.comp.filled-text-field.focus.active-indicator.thickness',
};

function createPackage(adjuster: ProcessorAdjuster = (processor) => processor) {
  return adjuster(
    t
      .set('md.comp.filled-text-field')
      .group(groupTextFieldTokens)
      .select(textFieldAllowedTokensSelector),
  ).build();
}

export const defaultTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createPackage((processor) =>
    processor
      .select(notDisabledTokenSelector, notErrorTokenSelector)
      .append('default', SPECIAL_FILLED_TOKENS)
      .append('focus', SPECIAL_FILLED_FOCUS_TOKENS)
      .extend(createTextFieldExtensions())
      .renderDeclarations(createTextFieldScopedDeclarationRenderer()),
  ),
);

export const defaultErrorTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createPackage((processor) =>
    processor
      .select(notDisabledTokenSelector, errorTokenSelector)
      .extend(createTextFieldExtensions(defaultTokens.value))
      .renderDeclarations(createTextFieldScopedDeclarationRenderer()),
  ),
);

export const defaultDisabledTokens: ReadonlySignal<TokenPackage> = computed(
  () =>
    createPackage((processor) =>
      processor
        .select(disabledTokenSelector, notErrorTokenSelector)
        .extend(createTextFieldExtensions(defaultTokens.value))
        .renderDeclarations(createTextFieldScopedDeclarationRenderer()),
    ),
);

import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { ProcessorAdjuster, TokenSet } from '@ydinjs/tproc/utils.js';
import {
  createTextFieldExtensions,
  createTextFieldScopedDeclarationRenderer,
  disabledTokenSelector,
  errorTokenSelector,
  notDisabledTokenSelector,
  notErrorTokenSelector,
  textFieldAllowedTokensSelector,
} from '../../../core/styles/field/utils.ts';
import {
  groupSelectFieldTokens,
  notDeprecatedFieldTokenSelector,
} from '../utils.ts';

/**
 * The field's measurements, which no token of the select's sets gives. They
 * are the measurements section of https://m3.material.io/components/menus/specs
 * for an exposed dropdown menu, which are the text field's.
 */
export const SPECIAL_FIELD_TOKENS: TokenSet = {
  // The set's `text-field.container.height` is deprecated. Its value stays.
  'container.height': '56px',
  'container.icon.padding.inline': '12px',
  'container.padding.inline': '16px',
  'supporting-text.row-gap': '4px',
  'supporting-text.column-gap': '16px',
  'supporting-text.padding-inline': '16px',
  'container.focus.padding.block': '8px',
  'focus.easing': motionEffects['expressive.fast-spatial'],
  'focus.duration': motionEffects['expressive.fast-spatial.duration'],
  // The dropdown arrow turns over with the menu's growth.
  'arrow.easing': motionEffects['expressive.fast-spatial'],
  'arrow.duration': motionEffects['expressive.fast-spatial.duration'],
  // The label at rest, which the text field draws in its placeholder's color.
  'input-text.placeholder.color':
    'md.comp.filled-select.text-field.label-text.color',
  // TODO: remove after https://bugzilla.mozilla.org/show_bug.cgi?id=1827404
  // is closed.
  'label-text.populated.scale': '0.75',
};

function createFieldPackage(
  adjuster: ProcessorAdjuster = (processor) => processor,
) {
  return adjuster(
    t
      .set('md.comp.filled-select')
      .group(groupSelectFieldTokens)
      .select(textFieldAllowedTokensSelector, notDeprecatedFieldTokenSelector),
  ).build();
}

export const defaultTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createFieldPackage((processor) =>
    processor
      .select(notDisabledTokenSelector, notErrorTokenSelector)
      .append('default', SPECIAL_FIELD_TOKENS)
      .extend(createTextFieldExtensions())
      .renderDeclarations(createTextFieldScopedDeclarationRenderer()),
  ),
);

export const defaultErrorTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createFieldPackage((processor) =>
    processor
      .select(notDisabledTokenSelector, errorTokenSelector)
      .extend(createTextFieldExtensions(defaultTokens.value))
      .renderDeclarations(createTextFieldScopedDeclarationRenderer()),
  ),
);

export const defaultDisabledTokens: ReadonlySignal<TokenPackage> = computed(
  () =>
    createFieldPackage((processor) =>
      processor
        .select(disabledTokenSelector, notErrorTokenSelector)
        .extend(createTextFieldExtensions(defaultTokens.value))
        .renderDeclarations(createTextFieldScopedDeclarationRenderer()),
    ),
);

import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import { pseudoClass } from '@ydinjs/tproc/selector.js';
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
import { defaultTokens } from '../default/tokens.ts';
import {
  createMenuPackage,
  groupSelectFieldTokens,
  notDeprecatedFieldTokenSelector,
} from '../utils.ts';

const OUTLINED = pseudoClass('state', 'outlined');

// As the outlined text field's, from the measurements section of
// https://m3.material.io/components/menus/specs.
const SPECIAL_OUTLINED_TOKENS: TokenSet = {
  'label.populated.padding': '4px',
  'outline.width.max': 'md.comp.outlined-select.text-field.focus.outline.width',
  'outline.transition.easing': motionEffects['expressive.fast-effects'],
  'outline.transition.duration':
    motionEffects['expressive.fast-effects.duration'],
};

/**
 * `md.comp.outlined-select.text-field.container.color` would fill the field.
 * M3's outlined select is unfilled, as the outlined text field, whose set has
 * no container color.
 */
function notContainerColorSelector(_: string, tokenName?: string): boolean {
  return tokenName !== 'container.color';
}

function createPackage(adjuster: ProcessorAdjuster = (processor) => processor) {
  return adjuster(
    t
      .set('md.comp.outlined-select')
      .group(groupSelectFieldTokens)
      .select(
        textFieldAllowedTokensSelector,
        notDeprecatedFieldTokenSelector,
        notContainerColorSelector,
      ),
  ).build();
}

export const outlinedTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createPackage((processor) =>
    processor
      .select(notDisabledTokenSelector, notErrorTokenSelector)
      .append('default', SPECIAL_OUTLINED_TOKENS)
      .extend(createTextFieldExtensions(defaultTokens.value))
      .renderDeclarations(createTextFieldScopedDeclarationRenderer(OUTLINED)),
  ),
);

export const outlinedErrorTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createPackage((processor) =>
    processor
      .select(notDisabledTokenSelector, errorTokenSelector)
      .extend(createTextFieldExtensions(outlinedTokens.value))
      .renderDeclarations(createTextFieldScopedDeclarationRenderer(OUTLINED)),
  ),
);

export const outlinedDisabledTokens: ReadonlySignal<TokenPackage> = computed(
  () =>
    createPackage((processor) =>
      processor
        .select(disabledTokenSelector, notErrorTokenSelector)
        .extend(createTextFieldExtensions(outlinedTokens.value))
        .renderDeclarations(createTextFieldScopedDeclarationRenderer(OUTLINED)),
    ),
);

export const outlinedMenuTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createMenuPackage('md.comp.outlined-select', OUTLINED),
);

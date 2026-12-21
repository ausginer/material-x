import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t } from '@ydinjs/tproc/index.js';
import {
  pseudoClass,
  pseudoElement,
  selector,
} from '@ydinjs/tproc/selector.js';
import type {
  DeclarationBlockRenderer,
  TokenPackage,
} from '@ydinjs/tproc/TokenPackage.js';
import {
  createAllowedTokensSelector,
  type Grouper,
  type ProcessorAdjuster,
} from '@ydinjs/tproc/utils.js';
import {
  defaultFilledTokens,
  defaultSwitchFilledTokens,
  defaultSwitchTokens,
  defaultTokens,
} from '../default/tokens.ts';
import {
  BUTTON_STATE_MAP,
  pointerStateGuard,
  buttonAllowedTokensSelector,
  mainTokenSelector,
  switchTokenSelector,
  createButtonExtensions,
  createScopedDeclarationRenderer,
  fixFullShape,
  groupButtonTokens,
  pressAtRest,
  notDisabledTokenSelector,
  omitSelectedShape,
  readToolbarColors,
} from '../utils.ts';

export const DEFAULTS = ['small', 'filled'] as const;
export const COLORS = ['filled', 'tonal', 'standard'] as const;
export const SIZES = ['small', 'xsmall', 'medium', 'large', 'xlarge'] as const;

export const VARIANTS = [
  'small',
  'filled',
  'tonal',
  'standard',
  'xsmall',
  'medium',
  'large',
  'xlarge',
] as const;

const WIDTHS = ['wide', 'narrow'] as const;

function variantScope(variant: string) {
  if ((DEFAULTS as readonly string[]).includes(variant)) {
    return undefined;
  }

  if ((COLORS as readonly string[]).includes(variant)) {
    return {
      name: 'color',
      value: variant,
    };
  }

  if ((SIZES as readonly string[]).includes(variant)) {
    return {
      name: 'size',
      value: variant,
    };
  }

  return undefined;
}

/** A default variant's colors read a toolbar's, as the default button's do. */
function createVariantRenderer(variant: string): DeclarationBlockRenderer {
  const scope = variantScope(variant);
  const renderer = createScopedDeclarationRenderer(scope);

  return scope ? renderer : readToolbarColors(renderer);
}

const createPackage = (
  setName: string,
  renderer: DeclarationBlockRenderer,
  adjuster: ProcessorAdjuster = (processor) => processor,
): TokenPackage =>
  adjuster(
    t
      .set(setName)
      .group(groupButtonTokens)
      .select(buttonAllowedTokensSelector)
      .adjustTokens(fixFullShape)
      .renderDeclarations(renderer),
  ).build();

export const variantTokens: ReadonlyArray<ReadonlySignal<TokenPackage>> =
  VARIANTS.map((variant) =>
    computed(() => {
      const setName = `md.comp.icon-button.${variant}`;

      return createPackage(
        setName,
        createVariantRenderer(variant),
        (processor) =>
          processor
            .select(mainTokenSelector)
            .append('default', {
              ...(variant === 'standard'
                ? { 'container.color': 'transparent' }
                : {}),
              'state-layer.color': `${setName}.pressed.state-layer.color`,
              'press-layer.opacity': `${setName}.pressed.state-layer.opacity`,
              'focus-layer.color': `${setName}.focused.state-layer.color`,
              ...((SIZES as readonly string[]).includes(variant)
                ? pressAtRest(setName)
                : {}),
            })
            .extend(
              createButtonExtensions(
                defaultTokens.value,
                defaultFilledTokens.value,
              ),
            ),
      );
    }),
  );

export const variantSwitchTokens: ReadonlyArray<ReadonlySignal<TokenPackage>> =
  VARIANTS.map((variant) =>
    computed(() => {
      const setName = `md.comp.icon-button.${variant}`;

      return createPackage(
        setName,
        createVariantRenderer(variant),
        (processor) =>
          processor
            .select(
              switchTokenSelector,
              notDisabledTokenSelector,
              omitSelectedShape,
            )
            .append('unselected.default', {
              'state-layer.color': `${setName}.unselected.pressed.state-layer.color`,
              'focus-layer.color': `${setName}.unselected.focused.state-layer.color`,
            })
            .append('selected.default', {
              ...(variant === 'standard'
                ? { 'container.color': 'transparent' }
                : {}),
              'state-layer.color': `${setName}.selected.pressed.state-layer.color`,
              'focus-layer.color': `${setName}.selected.focused.state-layer.color`,
            })
            .extend(
              createButtonExtensions(
                defaultTokens.value,
                defaultFilledTokens.value,
                defaultSwitchTokens.value,
                defaultSwitchFilledTokens.value,
              ),
            ),
      );
    }),
  );

function widthGroup(width: string): Grouper {
  const prefix = `${width}.`;

  return (tokenName) => {
    if (!tokenName.includes(prefix)) {
      return null;
    }

    return groupButtonTokens(tokenName.replace(prefix, ''));
  };
}

function createWidthRenderer(
  size: string,
  width: string,
): DeclarationBlockRenderer {
  const sizeAttribute = DEFAULTS.includes(size)
    ? null
    : pseudoClass('state', size);
  const widthAttribute = pseudoClass('state', width);
  const slotted = pseudoElement('slotted', widthAttribute);

  return (path, declarations) => {
    const stateParam = path === 'default' ? null : BUTTON_STATE_MAP[path];
    const selectors = [
      selector(
        ':host',
        sizeAttribute,
        widthAttribute,
        stateParam,
        pointerStateGuard(path),
      ),
    ];

    if (path === 'default') {
      const hostSelector = selector(':host', sizeAttribute);
      selectors.push(`${hostSelector} ${slotted}`);
    }

    return {
      path,
      declarations,
      selectors,
    };
  };
}

const widthAllowedTokenSelector = createAllowedTokensSelector([
  'leading-space',
  'trailing-space',
]);

// No extend() here — width packages are standalone overrides, not part of the
// button state inheritance chain. Extending from base tokens would cause delta
// deduplication to silently drop rules where the override value happens to
// match the base.
const createWidthPackage = (size: string, width: string): TokenPackage =>
  t
    .set(`md.comp.icon-button.${size}`)
    .group(widthGroup(width))
    .select(mainTokenSelector, widthAllowedTokenSelector)
    .adjustTokens(fixFullShape)
    .renderDeclarations(createWidthRenderer(size, width))
    .build();

export const widthTokens: ReadonlyArray<ReadonlySignal<TokenPackage>> =
  WIDTHS.flatMap((width) =>
    SIZES.map((size) => computed(() => createWidthPackage(size, width))),
  );

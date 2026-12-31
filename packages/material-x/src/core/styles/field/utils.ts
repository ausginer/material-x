import type { ReadonlySignal } from '@preact/signals-core';
import { pseudoClass, selector, type Param } from '@ydinjs/tproc/selector.js';
import type {
  DeclarationBlockRenderer,
  TokenPackage,
} from '@ydinjs/tproc/TokenPackage.js';
import type { ExtensionCallback } from '@ydinjs/tproc/TokenPackageProcessor.js';
import {
  createAllowedTokensSelector,
  type Grouper,
  type GroupSelector,
} from '@ydinjs/tproc/utils.js';

export const TEXT_FIELD_STATES = [
  'default',
  'hover',
  'focus',
  'disabled',
] as const;
const ERROR_STATE = [null, 'error'];

const TEXT_FIELD_STATE_MAP: Readonly<Record<string, Param>> = {
  hover: pseudoClass('hover'),
  focus: pseudoClass('focus-within'),
  disabled: pseudoClass('disabled'),
};

export const textFieldAllowedTokensSelector: GroupSelector =
  createAllowedTokensSelector([
    'supporting-text.font',
    'supporting-text.weight',
    'supporting-text.size',
    'supporting-text.tracking',
    'supporting-text.line-height',
    'supporting-text.color',
    'support-text.gap',
    'container.height',
    'container.padding.inline',
    'container.icon.padding.inline',
    'container.focus.padding.block',
    'input-text.suffix.color',
    'input-text.prefix.color',
    'input-text.prefix.gap',
    'input-text.suffix.gap',
    'label-text.font',
    'label-text.weight',
    'label-text.size',
    'label-text.tracking',
    'label-text.line-height',
    'label-text.color',
    'caret.color',
    'trailing-icon.size',
    'trailing-icon.color',
    'leading-icon.size',
    'leading-icon.color',
    'label-text.populated.size',
    'label-text.populated.line-height',
    'input-text.font',
    'input-text.weight',
    'input-text.size',
    'input-text.tracking',
    'input-text.line-height',
    'input-text.color',
    'active-indicator.color',
    'container.shape.top-left',
    'container.shape.top-right',
    'container.shape.bottom-right',
    'container.shape.bottom-left',
    'container.color',
    'state-layer.opacity',
    'state-layer.color',
    'focus.easing',
    'focus.duration',
    'active-indicator.thickness',
    'trailing-icon.opacity',
    'leading-icon.opacity',
    'supporting-text.opacity',
    'input-text.opacity',
    'label-text.opacity',
    'active-indicator.opacity',
    'container.opacity',
    'container.shape',

    // Outlined
    'outline.color',
    'outline.width',
    'outline.opacity',
  ]);

export function createTextFieldExtensions(
  ...bases: readonly TokenPackage[]
): ExtensionCallback {
  const baseDefault = bases.map((b) => b.effective('default') ?? {});
  const baseHover = bases.map((b) => b.effective('hover') ?? {});
  const baseFocus = bases.map((b) => b.effective('focus') ?? {});
  const baseDisabled = bases.map((b) => b.effective('disabled') ?? {});

  return (m) => {
    const defaultState = m.state('default').extends(...baseDefault);
    const hoverState = m.state('hover').extends(defaultState, ...baseHover);
    const focusState = m.state('focus').extends(defaultState, ...baseFocus);
    m.state('disabled').extends(defaultState, ...baseDisabled);

    /*
     * An error state takes its plain state's tokens, and the error's own win
     * where both give one, as the error blocks come after the plain ones (#165).
     * `error.default` has no parent, so it gives only the error's own tokens.
     * `error.focus` lists `focus` last, so its block declares each of its own
     * values that differs from `focus`'s, even where `error.default` gives the
     * same: `error.hover`'s block comes earlier and also matches a hovered,
     * focused field, whose focus values win (#437).
     */
    const errorState = m.state('error.default').extends();
    m.state('error.hover').extends(hoverState, errorState);
    m.state('error.focus').extends(errorState, focusState);
  };
}
export const groupTextFieldTokens: Grouper = (tokenName) => {
  const parts = tokenName.split('.');
  let error: string | undefined;
  let state = 'default';
  const nameParts: string[] = [];

  for (const part of parts) {
    if (part === 'error') {
      error = 'error';
      continue;
    }

    if (TEXT_FIELD_STATES.includes(part)) {
      state = part;
      continue;
    }

    nameParts.push(part);
  }

  const newTokenName = nameParts.join('.');

  return {
    path: error ? `${error}.${state}` : state,
    tokenName:
      newTokenName === 'active-indicator.height'
        ? 'active-indicator.thickness'
        : newTokenName,
  };
};

const ALLOWED_DISABLED_TOKENS = [
  'container.color',
  'container.opacity',
  'label-text.color',
  'label-text.opacity',
];

export function disabledTokenSelector(
  path: string,
  tokenName?: string,
): boolean {
  return path === 'disabled' && ALLOWED_DISABLED_TOKENS.includes(tokenName);
}

export function notDisabledTokenSelector(
  path: string,
  tokenName?: string,
): boolean {
  return !disabledTokenSelector(path, tokenName);
}

export function errorTokenSelector(path: string): boolean {
  return path.startsWith('error');
}

export function notErrorTokenSelector(path: string): boolean {
  return !errorTokenSelector(path);
}

export function createTextFieldScopedDeclarationRenderer(
  scope?: Param | null,
): DeclarationBlockRenderer {
  return (path, declarations) => {
    let state: string;
    let error: string | undefined;

    const index = path.indexOf('.');
    if (index < 0) {
      state = path;
    } else {
      error = path.slice(0, index);
      state = path.slice(index + 1);
    }

    /*
     * A disabled field in error is drawn as when only disabled: no token
     * combines the two (#326). It keeps its error state for the page.
     *
     * A hovered, focused field draws its focus values (#437). A scoped
     * package's hover block outranks the base package's focus block by its
     * scope, so it doesn't match a focused field, in a `:where()` that keeps
     * its specificity against the disabled blocks. No scoped field draws a
     * state layer, which a focused field keeps.
     */
    return {
      path,
      declarations,
      selectors: [
        selector(
          ':host',
          scope,
          error ? pseudoClass('state', error) : null,
          error ? pseudoClass('not', ':disabled') : null,
          state === 'default' ? null : TEXT_FIELD_STATE_MAP[state],
          scope && state === 'hover'
            ? pseudoClass('where', ':not(:focus-within)')
            : null,
        ),
      ],
    };
  };
}

export function renderTextFieldStylesInOrder(
  tokens: ReadonlyArray<ReadonlySignal<TokenPackage>>,
): string {
  return ERROR_STATE.flatMap((error) =>
    TEXT_FIELD_STATES.flatMap((state) =>
      tokens.map((pack) =>
        pack.value.render({ state: error ? `${error}.${state}` : state }),
      ),
    ),
  ).join('\n\n');
}

/** A rule's selector: each of `parts` after each of `conditions`. */
function selectParts(
  conditions: readonly string[],
  ...parts: readonly string[]
): string {
  return conditions
    .flatMap((condition) => parts.map((part) => `${condition} ${part}`))
    .join(',\n');
}

/**
 * The rules that raise the label and show the prefix and the suffix, while the
 * field has the focus or shows a value.
 *
 * @param populated - The start of a selector that matches while the field shows
 * a value. The selector of a part of the field follows it.
 */
export function renderRaisedLabel(populated: string): string {
  const conditions = [':host(:focus-within)', populated];

  /*
   * The label scales around its middle, so the translation is the distance
   * from the middle at rest to the middle of the band of the populated line
   * height, which starts at the filled padding (#162):
   *
   *   padding + populated line height / 2 − placement height / 2
   *
   * Where a phone's browser enlarges the text, the input's line grows, and the
   * distance grows by half of that. No length has that growth, but a percentage
   * is of the label's enlarged height. So the formula subtracts 50% and adds
   * half of the label's line height, which cancel each other at the text's own
   * size. It is exact while the input's line height is the label's, as in the
   * tokens.
   *
   * TODO: restore after https://bugzilla.mozilla.org/show_bug.cgi?id=1827404
   * is closed.
   *
   * scale: calc(var(--_label-text-populated-size) / var(--_label-text-size));
   */
  return `
${selectParts(conditions, '.prefix', '.suffix')} {
  transform: scaleY(1);
  visibility: visible;
}

${selectParts(conditions, '.label :has-slotted')} {
  translate: 0
    calc(
      var(--_filled-padding-block-start) +
        (
          var(--_label-text-populated-line-height) +
            var(--_label-text-line-height) - var(--_placement-height)
        ) /
        2 - 50%
    );
  scale: var(--_label-text-populated-scale);
}`;
}

/**
 * The rules that place the raised label of an outlined field on the outline and
 * open the outline's gap for it. They follow `renderRaisedLabel()`'s.
 *
 * @param populated - As `renderRaisedLabel()`'s, for an outlined field.
 * @param gap - The selector of the element that opens the gap while the field
 * shows a value: the outline, or an element that it inherits from.
 */
export function renderRaisedOutlinedLabel(
  populated: string,
  gap: string,
): string {
  const focused = ':host([outlined]:focus-within)';

  /*
   * Since the populated label should be placed at the border of the text
   * field, we have to do some sophisticated computations here.
   *
   * So, the idea, considering the schema of the outlined sheet, is the
   * following:
   * - move label to the left edge of the field (x1 = -1 * (b + I + c)); no
   * `o` here because border is _inside_ the padding (border-box).
   * - move label back to where the notch is placed (x = x1 + b + e)
   *
   * So, the final formula is the following:
   * x = b + e - b - I - c       | b is removed; let's reduce.
   *
   * x = e - I - c               | note that `I` could be 0 if there is no
   *                             | leading icon.
   *
   * `translate` is physical, so in right-to-left text x has the opposite sign.
   *
   * The label's middle goes from the middle of the placement height to the top
   * edge, with a percentage as in `renderRaisedLabel()`.
   */
  return `
${focused},
${gap} {
  --_notched-outline-notch-open: 1;
}

${selectParts([focused, populated], '.label :has-slotted')} {
  translate: calc(
      var(--_label-translate-direction, 1) *
        (
          var(--_label-populated-padding) -
            var(
              --md-text-field-leading-icon-size,
              var(--_leading-icon-size-actual, 0px)
            ) -
            var(--_leading-icon-gap, 0px)
        )
    )
    calc((var(--_label-text-line-height) - var(--_placement-height)) / 2 - 50%);
}`;
}

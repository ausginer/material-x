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

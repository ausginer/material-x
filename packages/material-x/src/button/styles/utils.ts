import type { ReadonlySignal } from '@preact/signals-core';
import type { ResolveAdjuster } from '@ydinjs/tproc/resolve.js';
import { pseudoClass, selector, type Param } from '@ydinjs/tproc/selector.js';
import type {
  DeclarationBlockRenderer,
  TokenPackage,
} from '@ydinjs/tproc/TokenPackage.js';
import type { ExtensionCallback } from '@ydinjs/tproc/TokenPackageProcessor.js';
import {
  createAllowedTokensSelector,
  type GroupResult,
  type GroupSelector,
  type TokenSet,
} from '@ydinjs/tproc/utils.js';
import * as CSSVariable from '@ydinjs/tproc/variable.js';
import {
  createFullShapeFix,
  disabledTokenSelector,
  notDisabledTokenSelector,
} from '../../core/styles/utils.ts';

export const BUTTON_STATES = [
  'default',
  'hovered',
  'focused',
  'pressed',
  'disabled',
] as const;

export const SELECTION_STATES = ['unselected', 'selected'] as const;

export const BUTTON_STATE_MAP: Readonly<Record<string, Param>> = {
  hovered: pseudoClass('hover'),
  focused: pseudoClass('focus-within'),
  pressed: pseudoClass('active'),
  disabled: pseudoClass('disabled'),
};

export function groupButtonTokens(tokenName: string): GroupResult {
  const parts = tokenName.split('.');
  let selection: string | undefined;
  let state = 'default';

  const nameParts = [];
  for (const part of parts) {
    if (SELECTION_STATES.includes(part)) {
      selection = part;
      continue;
    }

    if (BUTTON_STATES.includes(part)) {
      state = part;
      continue;
    }

    nameParts.push(part);
  }

  return {
    path: selection ? `${selection}.${state}` : state,
    tokenName: nameParts.join('.'),
  };
}

export function createButtonExtensions(
  ...bases: readonly TokenPackage[]
): ExtensionCallback {
  const baseDefault = bases.map((b) => b.effective('default') ?? {});
  const baseHovered = bases.map((b) => b.effective('hovered') ?? {});
  const baseFocused = bases.map((b) => b.effective('focused') ?? {});
  const basePressed = bases.map((b) => b.effective('pressed') ?? {});
  const baseDisabled = bases.map((b) => b.effective('disabled') ?? {});

  return (m) => {
    const defaultState = m.state('default').extends(...baseDefault);
    m.state('hovered').extends(defaultState, ...baseHovered);
    m.state('focused').extends(defaultState, ...baseFocused);
    m.state('pressed').extends(defaultState, ...basePressed);
    m.state('disabled').extends(defaultState, ...baseDisabled);

    const unselectedDefault = m
      .state('unselected.default')
      .extends(defaultState, ...baseDefault);
    m.state('unselected.hovered').extends(
      defaultState,
      unselectedDefault,
      ...baseDefault,
    );
    m.state('unselected.focused').extends(
      defaultState,
      unselectedDefault,
      ...baseDefault,
    );
    m.state('unselected.pressed').extends(
      defaultState,
      unselectedDefault,
      ...baseDefault,
    );

    const selectedDefault = m
      .state('selected.default')
      .extends(unselectedDefault);
    m.state('selected.hovered').extends(unselectedDefault, selectedDefault);
    m.state('selected.focused').extends(unselectedDefault, selectedDefault);
    m.state('selected.pressed').extends(unselectedDefault, selectedDefault);
  };
}

export const fixFullShape: ResolveAdjuster = createFullShapeFix(
  CSSVariable.ref('shape.full'),
  (entry) => entry.includes('container.shape'),
);

export const buttonAllowedTokensSelector: GroupSelector =
  createAllowedTokensSelector([
    'container.color',
    'container.color.reverse',
    'container.elevation',
    'container.height',
    'container.opacity',
    'container.shape',
    'container.shape.round',
    'container.shape.square',
    'container.shadow-color',
    'icon.color',
    'icon.size',
    'icon.opacity',
    'icon-label-space',
    'label-text',
    'label-text.color',
    'label-text.color.reverse',
    'label-text.opacity',
    'leading-space',
    'trailing-space',
    'outline.color',
    'outline.width',
    'outlined.outline.width',
    'color.duration',
    'color.easing',
    'shape.duration',
    'shape.easing',
    'ripple.color',
    'ripple.opacity',
    'shadow.color',
    'state-layer.color',
    'state-layer.opacity',
    'level',
  ]);

export { disabledTokenSelector, notDisabledTokenSelector };

/**
 * The general `md.comp.button` set still carries the obsolete, non-Expressive
 * baseline inline spacing (`leading-space`/`trailing-space` = 24px). Only the
 * per-size sets (`md.comp.button.<size>`) hold the correct Expressive values —
 * small (the default) is 16px. This selector drops those two tokens so they
 * never enter a base/variant package's effective values, leaving the size layer
 * as their single source. Do not apply it to the size packages.
 */
const OBSOLETE_BASE_SPACING = new Set(['leading-space', 'trailing-space']);

export function omitBaseSpacing(_path: string, tokenName?: string): boolean {
  return !tokenName || !OBSOLETE_BASE_SPACING.has(tokenName);
}

export function switchTokenSelector(path: string): boolean {
  return SELECTION_STATES.some((s) => path.includes(s));
}

export function mainTokenSelector(path: string): boolean {
  return !switchTokenSelector(path);
}

export function omitSelectedShape(path: string, tokenName?: string): boolean {
  if (!tokenName) {
    return true;
  }

  return !(
    path.startsWith('selected') && tokenName.startsWith('container.shape')
  );
}

const checkedState = pseudoClass('state', 'checked');
const disabledState = pseudoClass('state', 'disabled');

/**
 * Keeps a hover or press rule off a disabled button. The `disabled` custom
 * state covers both of its sources, its own `disabled` and its group's, and
 * `:where()` leaves the rule's specificity as it is.
 */
export const notDisabled: Param = pseudoClass(
  'where',
  pseudoClass('not', disabledState),
);

/** The guard of a state's rule: {@link notDisabled} for hover and press. */
export function pointerStateGuard(state: string): Param | null {
  return state === 'hovered' || state === 'pressed' ? notDisabled : null;
}

export type ButtonScope = Readonly<{
  name: string;
  value: string;
}>;

/**
 * Builds a `DeclarationBlockRenderer` that maps token paths to `:host` CSS
 * selectors, expanding across three independent dimensions:
 *
 * **Dimension 1 — scope** (how the color/variant is addressed):
 *   - Custom-state form → `:host(:state(standard)…)`
 *
 * **Dimension 2 — checked** (only for `selected.*` token paths):
 *   - Custom-state form → `:state(checked)`
 *
 * **Dimension 3 — disabled** (only for `disabled` token paths):
 *   - Native form        → `:disabled`  (element's own `disabled` attr)
 *   - Custom-state form  → `:state(disabled)`  (written by the button from its group's value)
 *
 * A hovered or pressed selector also takes {@link notDisabled}.
 *
 * Dimensions 2 and 3 are crossed via `flatMap`, so the output is:
 *   - Default/other tokens:  1 selector  (scope only)
 *   - Selected tokens:       1 selector  (scope + :state(checked))
 *   - Disabled tokens:       2 selectors (scope × disabled)
 *   - Selected+disabled:     2 selectors (scope × checked × disabled)
 *
 * Example output for `disabled`:
 * ```css
 * :host(:state(standard):disabled),
 * :host(:state(standard):state(disabled))
 * ```
 */
/**
 * The pressed geometry of a button and its spring, named at rest, from a set
 * whose pressed state has them. `.host` mixes the geometry at rest and
 * pressed by the press, which the spring moves (`repo:RD-156` properties 2
 * and 4).
 *
 * @param setName - A button or icon button set, such as
 *   `md.comp.button.medium`.
 * @returns The tokens to append to the set's resting state.
 */
export function pressAtRest(setName: string): TokenSet {
  return {
    'container.shape.pressed': `${setName}.pressed.container.shape`,
    'press.stiffness': `${setName}.pressed.container.corner-size.motion.spring.stiffness`,
    'press.damping': `${setName}.pressed.container.corner-size.motion.spring.damping`,
  };
}

/** The tokens of a pressed state that apply at rest, as `pressAtRest`'s. */
const PRESSED_GEOMETRY = ['container.shape', 'inner-corner.corner-size'];

/**
 * Whether a state's block is pressed geometry alone, which the package
 * declares at rest under its pressed names, so that the block isn't rendered.
 * The token contract keeps the pressed state.
 */
export function isPressedGeometry(
  path: string,
  declarations: TokenSet,
): boolean {
  return (
    path.split('.').at(-1) === 'pressed' &&
    Object.keys(declarations).every((name) => PRESSED_GEOMETRY.includes(name))
  );
}

export function createScopedDeclarationRenderer(
  scope?: ButtonScope,
): DeclarationBlockRenderer {
  return (path, declarations) => {
    if (isPressedGeometry(path, declarations)) {
      return null;
    }

    // path format: "state" or "selection.state"  e.g. "pressed" / "selected.hovered"
    let state: string;
    let selection: string | undefined;

    const index = path.indexOf('.');
    if (index < 0) {
      state = path;
    } else {
      selection = path.slice(0, index);
      state = path.slice(index + 1);
    }

    // Dimension 1: scope — always the custom-state form only.
    const scopeBases = [
      [scope ? pseudoClass('state', scope.value) : undefined],
    ];

    // Dimension 2: checked selector variants.
    // Selected tokens use :state(checked); unselected use no extra param.
    const checkedVariants = selection === 'selected' ? [checkedState] : [null];

    // Dimension 3: disabled selector variants.
    // Disabled tokens need both :disabled (native attr) and :state(disabled)
    // (custom state that the button writes from its group's value); all other states use a single param.
    const stateVariants =
      state === 'disabled'
        ? [BUTTON_STATE_MAP['disabled'], disabledState]
        : [state === 'default' ? null : BUTTON_STATE_MAP[state]];

    // Cross all three dimensions to produce all required selectors.
    return {
      path,
      declarations,
      selectors: scopeBases.flatMap((base) =>
        checkedVariants.flatMap((c) =>
          stateVariants.map((s) =>
            selector(':host', ...base, c, s, pointerStateGuard(state)),
          ),
        ),
      ),
    };
  };
}

export function renderStylesInOrder(
  tokens: ReadonlyArray<ReadonlySignal<TokenPackage>>,
): string {
  return BUTTON_STATES.flatMap((state) =>
    tokens.map((pack) => pack.value.render({ state })),
  ).join('\n\n');
}

export function renderSwitchStylesInOrder(
  tokens: ReadonlyArray<ReadonlySignal<TokenPackage>>,
): string {
  return SELECTION_STATES.flatMap((selection) =>
    BUTTON_STATES.map((state) => `${selection}.${state}`),
  )
    .flatMap((state) => tokens.map((pack) => pack.value.render({ state })))
    .join('\n\n');
}

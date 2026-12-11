import type { ReadonlySignal } from '@preact/signals-core';
import { pseudoClass, selector, type Param } from '@ydinjs/tproc/selector.js';
import type {
  DeclarationBlockRenderer,
  TokenPackage,
} from '@ydinjs/tproc/TokenPackage.js';
import type { ExtensionCallback } from '@ydinjs/tproc/TokenPackageProcessor.js';
import type { GroupResult } from '@ydinjs/tproc/utils.js';

/** The interaction states of a chip's tokens, in the order their rules win. */
export const CHIP_STATES = [
  'default',
  'hovered',
  'focused',
  'pressed',
  'disabled',
] as const;

const STATE_NAMES: Readonly<Record<string, string>> = {
  hover: 'hovered',
  focus: 'focused',
  pressed: 'pressed',
  disabled: 'disabled',
};

const STATE_PARAMS: Readonly<Record<string, Param>> = {
  hovered: pseudoClass('hover'),
  focused: pseudoClass('focus-within'),
  pressed: pseudoClass('active'),
  disabled: pseudoClass('state', 'disabled'),
};

/** Keeps a press rule off a disabled chip. */
const notDisabled = pseudoClass(
  'where',
  pseudoClass('not', pseudoClass('state', 'disabled')),
);

/**
 * Keeps a hover rule off a disabled chip and a pressed one, so that a pressed
 * chip draws the pressed state over the rest state, as its tokens extend it.
 */
const notDisabledOrPressed = pseudoClass(
  'where',
  pseudoClass(
    'not',
    `${pseudoClass('state', 'disabled')}, ${pseudoClass('active')}`,
  ),
);

/**
 * A chip's parts as the variant sets name them, by the name of the private
 * property that draws them: the leading icon is `icon`, and the input chip's
 * trailing icon is its remove button's `remove-icon`.
 */
const PART_NAMES: Readonly<Record<string, string>> = {
  'leading-icon': 'icon',
  'trailing-icon': 'remove-icon',
};

/**
 * Groups a variant set's tokens by state, for the flat chip or the elevated
 * one. A token's path is its state, after `selected.` for a selected filter
 * chip's. `flat.` and `elevated.` choose the chip, and the tokens of the other
 * one are left out, as are the dragged state's, which no chip has. The
 * `with-…` prefixes, which name the content that a token draws, are dropped.
 * The focused state's state layer is the focus layer, which the focus
 * indicator's trigger draws rather than the host's `:focus-within`. An
 * elevated chip's `container.elevation` is `elevated.container.elevation`.
 */
export function createChipGrouper(
  elevated: boolean,
): (tokenName: string) => GroupResult | null {
  return (tokenName) => {
    if (tokenName.startsWith('focus.indicator.')) {
      return elevated ? null : { path: 'default', tokenName };
    }

    let variant: string | undefined;
    let selection: string | undefined;
    let state = 'default';
    const nameParts: string[] = [];

    for (const part of tokenName.split('.')) {
      if (part === 'flat' || part === 'elevated') {
        variant = part;
      } else if (part === 'selected' || part === 'unselected') {
        selection = part;
      } else if (part === 'dragged') {
        return null;
      } else if (part in STATE_NAMES) {
        state = STATE_NAMES[part]!;
      } else if (!part.startsWith('with-')) {
        nameParts.push(PART_NAMES[part] ?? part);
      }
    }

    if ((variant === 'elevated') !== elevated) {
      return null;
    }

    if (state === 'focused' && nameParts[0] === 'state-layer') {
      nameParts[0] = 'focus-layer';
    }

    // The elevated chip's levels have a property of their own, so that no
    // rule of the flat chip's, such as a selected flat chip's pressed level,
    // reaches an elevated chip.
    if (elevated && nameParts.join('.') === 'container.elevation') {
      nameParts.unshift('elevated');
    }

    return {
      path: selection === 'selected' ? `selected.${state}` : state,
      tokenName: nameParts.join('.'),
    };
  };
}

/**
 * Renders a chip's state path as the host's selector: `selected.` adds the
 * `selected` state, and an elevated package adds the `elevated` state.
 */
export function createChipRenderer(
  elevated: boolean,
): DeclarationBlockRenderer {
  return (path, declarations) => {
    const index = path.indexOf('.');
    const isSelected = index >= 0;
    const state = isSelected ? path.slice(index + 1) : path;

    return {
      path,
      declarations,
      selectors: [
        selector(
          ':host',
          elevated ? pseudoClass('state', 'elevated') : null,
          isSelected ? pseudoClass('state', 'selected') : null,
          state === 'default' ? null : STATE_PARAMS[state],
          state === 'hovered' ? notDisabledOrPressed : null,
          state === 'pressed' ? notDisabled : null,
        ),
      ],
    };
  };
}

/**
 * Makes each state carry the tokens of the states under it: an interaction
 * state the rest state's, and a selected state the unselected one's and the
 * selected rest state's.
 */
export function createChipExtensions(): ExtensionCallback {
  return (m) => {
    const rest = m.state('default').extends();
    const selectedRest = m.state('selected.default').extends(rest);

    for (const state of CHIP_STATES.slice(1)) {
      const unselected = m.state(state).extends(rest);
      m.state(`selected.${state}`).extends(selectedRest, unselected);
    }
  };
}

/** Selects the tokens that a chip draws, by their names after grouping. */
export function createChipTokenSelector(
  names: readonly string[],
): (path: string, tokenName?: string) => boolean {
  const allowed = new Set(names);

  return (_, tokenName) => !tokenName || allowed.has(tokenName);
}

/**
 * Renders each package's rules state by state, the unselected rule before the
 * selected one, and a package after the one before it, so that a later rule
 * of the same specificity wins: an elevated chip's container colour over a
 * selected flat chip's.
 */
export function renderChipTokens(
  packages: ReadonlyArray<ReadonlySignal<TokenPackage>>,
): string {
  const states = CHIP_STATES.flatMap((state) => [state, `selected.${state}`]);

  return packages
    .flatMap((pack) => states.map((state) => pack.value.render({ state })))
    .filter(Boolean)
    .join('\n\n');
}

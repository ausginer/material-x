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
  'pressed',
  'disabled',
] as const;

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

const STATE_PARAMS: Readonly<Record<string, readonly Param[]>> = {
  default: [],
  hovered: [pseudoClass('hover'), notDisabledOrPressed],
  pressed: [pseudoClass('active'), notDisabled],
  disabled: [pseudoClass('state', 'disabled')],
};

/**
 * The container's corners by the names that the sheets read. The sheets mix
 * them, so all of them apply at rest, and no rule changes one by a state.
 */
const CORNER_NAMES: Readonly<Record<string, string>> = {
  'unselected.container.shape': 'container.shape',
  'selected.container.shape': 'container.shape.round',
  'input.with-avatar.unselected.container.shape': 'container.shape.round',
  'pressed.container.shape': 'container.shape.pressed',
};

/**
 * Groups the tokens of `md.comp.chips` by state, for the filter chip, flat or
 * elevated, or the input chip. A group's path is its state, after `selected.`
 * for a selected chip's. The other chip's tokens are left out, and so are the
 * selected state's for the input chip and the dragged state's, which no chip
 * has. The `focused.` tokens keep their names and apply at rest, because the
 * sheets draw them on the focus indicator's trigger.
 */
export function createChipGrouper(
  chip: 'filter' | 'input',
  elevated = false,
): (tokenName: string) => GroupResult | null {
  return (tokenName) => {
    const parts = tokenName.split('.');

    if (
      parts.includes('dragged') ||
      parts.includes('elevated') !== elevated ||
      parts.includes(chip === 'filter' ? 'input' : 'filter') ||
      (chip === 'input' && parts.includes('selected'))
    ) {
      return null;
    }

    const cornerName = CORNER_NAMES[tokenName];

    if (cornerName) {
      return { path: 'default', tokenName: cornerName };
    }

    const state = parts.find((part) => part in STATE_PARAMS) ?? 'default';

    return {
      path: parts.includes('selected') ? `selected.${state}` : state,
      tokenName: parts
        .filter(
          (part) =>
            part !== state &&
            ![chip, 'elevated', 'selected', 'unselected'].includes(part),
        )
        .join('.'),
    };
  };
}

/**
 * Renders a chip's state path as the host's selector: `selected.` adds the
 * `selected` state, and an elevated package adds the `elevated` state.
 */
export function createChipRenderer(elevated = false): DeclarationBlockRenderer {
  return (path, declarations) => {
    const index = path.indexOf('.');
    const isSelected = index >= 0;

    return {
      path,
      declarations,
      selectors: [
        selector(
          ':host',
          elevated ? pseudoClass('state', 'elevated') : null,
          isSelected ? pseudoClass('state', 'selected') : null,
          ...STATE_PARAMS[isSelected ? path.slice(index + 1) : path]!,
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

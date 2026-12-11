import {
  pseudoClass,
  pseudoElement,
  selector,
  type Param,
} from '@ydinjs/tproc/selector.js';
import type { DeclarationBlockRenderer } from '@ydinjs/tproc/TokenPackage.js';
import {
  createAllowedTokensSelector,
  type GroupResult,
  type GroupSelector,
} from '@ydinjs/tproc/utils.js';

const STATE_NAMES = ['pressed', 'selected'] as const;

export const BUTTON_GROUP_SIZES = [
  'xsmall',
  'small',
  'medium',
  'large',
  'xlarge',
] as const;

export const BUTTON_GROUP_ALLOWED_TOKENS: readonly string[] = [
  'between-space',
  'inner-corner.corner-size',
];

export const STANDARD_ALLOWED_TOKENS: readonly string[] = [
  ...BUTTON_GROUP_ALLOWED_TOKENS,
  'interaction.width.multiplier',
];

export const CONNECTED_ALLOWED_TOKENS: readonly string[] =
  BUTTON_GROUP_ALLOWED_TOKENS;

export const CONNECTED_ALLOWED_TOKENS_WITH_SHAPE: readonly string[] = [
  ...BUTTON_GROUP_ALLOWED_TOKENS,
  'container.shape',
];

/**
 * The path of the declarations that every member takes at rest: the group's
 * pressed geometry and spring, which the member's press mixes in and moves
 * (`repo:RD-156` properties 2 and 4). The token contract keeps the pressed
 * state.
 */
export const MEMBER_PATH = 'member';

export function groupButtonGroupTokens(tokenName: string): GroupResult {
  const parts = tokenName.split('.');
  let state = 'default';
  const nameParts = [];

  for (const part of parts) {
    if (STATE_NAMES.includes(part)) {
      state = part;
      continue;
    }

    nameParts.push(part);
  }

  return {
    path: state,
    tokenName: nameParts.join('.'),
  };
}

export const standardAllowedTokensSelector: GroupSelector =
  createAllowedTokensSelector(STANDARD_ALLOWED_TOKENS);

export const connectedAllowedTokensSelector: GroupSelector =
  createAllowedTokensSelector(CONNECTED_ALLOWED_TOKENS);

export const connectedAllowedTokensWithShapeSelector: GroupSelector =
  createAllowedTokensSelector(CONNECTED_ALLOWED_TOKENS_WITH_SHAPE);

const selectedState = pseudoClass('state', 'checked');
const slottedMember = pseudoElement('slotted', '*');
const slottedSelectedState = pseudoElement('slotted', selectedState);

type ButtonGroupRendererOptions = Readonly<{
  scope?: Param | null;
  useHostStates?: boolean;
  useSlottedStates?: boolean;
}>;

export function createButtonGroupDeclarationRenderer({
  scope = null,
  useHostStates,
  useSlottedStates,
}: ButtonGroupRendererOptions): DeclarationBlockRenderer {
  const hostSelector = selector(':host', scope);

  return (path, declarations) => {
    if (path === 'default') {
      return {
        path,
        declarations,
        selectors: [hostSelector],
      };
    }

    if (path === 'pressed') {
      return null;
    }

    if (path === MEMBER_PATH) {
      return {
        path,
        declarations,
        selectors: [`${hostSelector} ${slottedMember}`],
      };
    }

    if (useHostStates) {
      return {
        path,
        declarations,
        selectors: [selector(':host', scope, selectedState)],
      };
    }

    if (useSlottedStates) {
      return {
        path,
        declarations,
        selectors: [`${hostSelector} ${slottedSelectedState}`],
      };
    }

    return null;
  };
}

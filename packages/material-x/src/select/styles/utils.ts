import type { Grouper } from '@ydinjs/tproc/utils.js';
import { groupTextFieldTokens } from '../../core/styles/field/utils.ts';

const FIELD_PREFIX = 'text-field.';

/**
 * Groups a select set's field tokens, `text-field.*`, as the text field's own
 * set is grouped, and leaves out the `menu.*` tokens: `mx-menu` draws the
 * select's menu from `md.comp.menus`.
 */
export const groupSelectFieldTokens: Grouper = (tokenName) =>
  tokenName.startsWith(FIELD_PREFIX)
    ? groupTextFieldTokens(tokenName.slice(FIELD_PREFIX.length))
    : null;

// The field tokens of the select's sets that are deprecated. The height stays
// as a special token.
const DEPRECATED_FIELD_TOKENS = ['caret.color', 'container.height'];

/** Leaves out the deprecated field tokens of a select's set. */
export function notDeprecatedFieldTokenSelector(
  _: string,
  tokenName?: string,
): boolean {
  return !DEPRECATED_FIELD_TOKENS.includes(tokenName!);
}

import css from '../../../core/styles/field/outlined.styles.css';
import {
  renderRaisedOutlinedLabel,
  renderTextFieldStylesInOrder,
} from '../../../core/styles/field/utils.ts';
import {
  outlinedDisabledTokens,
  outlinedErrorTokens,
  outlinedTokens,
} from './tokens.ts';

const tokens = renderTextFieldStylesInOrder([
  outlinedTokens,
  outlinedErrorTokens,
  outlinedDisabledTokens,
]);

const populated = ':host([outlined]:state(populated))';

const styles: string = [
  tokens,
  css,
  renderRaisedOutlinedLabel(populated, populated),
].join('\n\n');

export default styles;

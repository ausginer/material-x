import css from '../../../core/styles/field/outlined.styles.css';
import {
  renderRaisedOutlinedLabel,
  renderTextFieldStylesInOrder,
} from '../../../core/styles/field/utils.ts';
import { TEXT_SHOWN } from '../utils.ts';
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

const populated = `:host([outlined]) ${TEXT_SHOWN}`;

const styles: string = [
  tokens,
  css,
  renderRaisedOutlinedLabel(populated, `${populated} .notched-outline`),
].join('\n\n');

export default styles;

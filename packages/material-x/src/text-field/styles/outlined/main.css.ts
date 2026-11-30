import css from '../../../core/styles/field/outlined.styles.css';
import { renderTextFieldStylesInOrder } from '../../../core/styles/field/utils.ts';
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

const styles: string = [tokens, css].join('\n\n');

export default styles;

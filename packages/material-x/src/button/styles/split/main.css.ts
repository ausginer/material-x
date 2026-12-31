import { renderStylesInOrder } from '../utils.ts';
import css from './main.styles.css';
import {
  disabledOutlinedTokens,
  sizeTokens,
  splitDefaultTokens,
} from './tokens.ts';

const tokens = renderStylesInOrder([
  splitDefaultTokens,
  ...sizeTokens,
  disabledOutlinedTokens,
]);

const styles: string = [tokens, css].join('\n\n');

export default styles;

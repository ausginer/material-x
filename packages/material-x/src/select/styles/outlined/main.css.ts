import css from '../../../core/styles/field/outlined.styles.css';
import { renderTextFieldStylesInOrder } from '../../../core/styles/field/utils.ts';
import {
  outlinedDisabledTokens,
  outlinedErrorTokens,
  outlinedMenuTokens,
  outlinedTokens,
} from './tokens.ts';

const tokens = renderTextFieldStylesInOrder([
  outlinedTokens,
  outlinedErrorTokens,
  outlinedDisabledTokens,
]);

const menu = outlinedMenuTokens.value.render();

const styles: string = [tokens, menu, css].join('\n\n');

export default styles;

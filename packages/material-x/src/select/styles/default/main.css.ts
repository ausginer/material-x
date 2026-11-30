import cssDisabled from '../../../core/styles/field/disabled.styles.css';
import cssField from '../../../core/styles/field/field.styles.css';
import { renderTextFieldStylesInOrder } from '../../../core/styles/field/utils.ts';
import css from './main.styles.css';
import {
  defaultDisabledTokens,
  defaultErrorTokens,
  defaultMenuTokens,
  defaultTokens,
} from './tokens.ts';

const tokens = renderTextFieldStylesInOrder([
  defaultTokens,
  defaultErrorTokens,
]);

const menu = defaultMenuTokens.value.render();

const disabled = defaultDisabledTokens.value.render();

const styles: string = [
  tokens,
  menu,
  cssField,
  css,
  disabled,
  cssDisabled,
].join('\n\n');

export default styles;

import cssDisabled from '../../../core/styles/field/disabled.styles.css';
import css from '../../../core/styles/field/field.styles.css';
import {
  renderRaisedLabel,
  renderTextFieldStylesInOrder,
} from '../../../core/styles/field/utils.ts';
import { TEXT_SHOWN } from '../utils.ts';
import cssInput from './input.styles.css';
import {
  defaultDisabledTokens,
  defaultErrorTokens,
  defaultTokens,
} from './tokens.ts';

const tokens = renderTextFieldStylesInOrder([
  defaultTokens,
  defaultErrorTokens,
]);

const disabled = defaultDisabledTokens.value.render();

const styles: string = [
  tokens,
  cssInput,
  css,
  renderRaisedLabel(TEXT_SHOWN),
  disabled,
  cssDisabled,
].join('\n\n');

export default styles;

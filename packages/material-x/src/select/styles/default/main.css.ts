import cssDisabled from '../../../core/styles/field/disabled.styles.css';
import cssField from '../../../core/styles/field/field.styles.css';
import {
  renderRaisedLabel,
  renderTextFieldStylesInOrder,
} from '../../../core/styles/field/utils.ts';
import css from './main.styles.css';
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
  cssField,
  renderRaisedLabel(':host(:state(populated))'),
  css,
  disabled,
  cssDisabled,
].join('\n\n');

export default styles;

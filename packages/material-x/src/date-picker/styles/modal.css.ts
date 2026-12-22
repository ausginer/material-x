import { elevationTokens } from '../../core/styles/elevation/tokens.ts';
import css from './modal.styles.css';
import month from './month.styles.css';
import { inputTokens, modalTokens } from './tokens.ts';

const styles: string = [
  modalTokens.value.render(),
  inputTokens.value.render(),
  elevationTokens.value.render(),
  month,
  css,
].join('\n\n');

export default styles;

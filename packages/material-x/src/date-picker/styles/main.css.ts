import { elevationTokens } from '../../core/styles/elevation/tokens.ts';
import dialog from './dialog.styles.css';
import css from './main.styles.css';
import month from './month.styles.css';
import { inputTokens, modalTokens } from './tokens.ts';

const styles: string = [
  modalTokens.value.render(),
  inputTokens.value.render(),
  elevationTokens.value.render(),
  month,
  dialog,
  css,
].join('\n\n');

export default styles;

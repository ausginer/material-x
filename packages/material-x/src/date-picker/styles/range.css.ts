import { elevationTokens } from '../../core/styles/elevation/tokens.ts';
import dialog from './dialog.styles.css';
import month from './month.styles.css';
import css from './range.styles.css';
import { inputTokens, modalTokens, rangeTokens } from './tokens.ts';

const styles: string = [
  modalTokens.value.render(),
  rangeTokens.value.render(),
  inputTokens.value.render(),
  elevationTokens.value.render(),
  month,
  dialog,
  css,
].join('\n\n');

export default styles;

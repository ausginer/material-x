import { elevationTokens } from '../../core/styles/elevation/tokens.ts';
import css from './main.styles.css';
import { dialogTokens, fullScreenDialogTokens } from './tokens.ts';

const styles: string = [
  dialogTokens.value.render(),
  fullScreenDialogTokens.value.render(),
  elevationTokens.value.render(),
  css,
].join('\n\n');

export default styles;

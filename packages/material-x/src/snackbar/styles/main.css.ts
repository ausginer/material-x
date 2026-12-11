import { elevationTokens } from '../../core/styles/elevation/tokens.ts';
import css from './main.styles.css';
import { snackbarTokens } from './tokens.ts';

const styles: string = [
  snackbarTokens.value.render(),
  elevationTokens.value.render(),
  css,
].join('\n\n');

export default styles;

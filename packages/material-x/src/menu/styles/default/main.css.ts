import css from './main.styles.css';
import { commonTokens, standardTokens, vibrantTokens } from './tokens.ts';

const styles: string = [
  commonTokens.value.render(),
  standardTokens.value.render(),
  vibrantTokens.value.render(),
  css,
].join('\n\n');

export default styles;

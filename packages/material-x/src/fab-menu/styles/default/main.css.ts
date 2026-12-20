import css from './main.styles.css';
import { colorTokens, commonTokens, fabStartTokens } from './tokens.ts';

const tokens = [commonTokens, ...fabStartTokens, ...colorTokens]
  .map((pack) => pack.value.render())
  .join('\n\n');

const styles: string = [tokens, css].join('\n\n');

export default styles;

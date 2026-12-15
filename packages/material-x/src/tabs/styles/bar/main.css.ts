import css from './main.styles.css';
import { dividerTokens, primaryTokens, secondaryTokens } from './tokens.ts';

const tokens = [primaryTokens, secondaryTokens, dividerTokens]
  .map((pack) => pack.value.render())
  .join('\n\n');

const styles: string = [tokens, css].join('\n\n');

export default styles;

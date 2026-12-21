import css from './main.styles.css';
import {
  dockedTokens,
  standardColorTokens,
  vibrantColorTokens,
} from './tokens.ts';

const tokens = [dockedTokens, standardColorTokens, vibrantColorTokens]
  .map((pack) => pack.value.render())
  .join('\n\n');

const styles: string = [tokens, css].join('\n\n');

export default styles;

import css from './main.styles.css';
import {
  horizontalItemTokens,
  navigationBarTokens,
  verticalItemTokens,
} from './tokens.ts';

const tokens = [navigationBarTokens, verticalItemTokens, horizontalItemTokens]
  .map((pack) => pack.value.render())
  .join('\n\n');

const styles: string = [tokens, css].join('\n\n');

export default styles;

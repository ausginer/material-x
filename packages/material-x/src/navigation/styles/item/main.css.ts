import { focusTokens } from '../../../core/styles/focus/tokens.ts';
import css from './main.styles.css';
import { navigationItemTokens } from './tokens.ts';

const tokens = [navigationItemTokens, focusTokens]
  .map((pack) => pack.value.render())
  .join('\n\n');

const styles: string = [tokens, css].join('\n\n');

export default styles;

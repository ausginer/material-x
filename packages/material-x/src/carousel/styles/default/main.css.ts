import { focusTokens } from '../../../core/styles/focus/tokens.ts';
import css from './main.styles.css';
import { rearrangementTokens } from './tokens.ts';

const styles: string = [
  focusTokens.value.render(),
  rearrangementTokens.value.render(),
  css,
].join('\n\n');

export default styles;

import { focusTokens } from '../../../core/styles/focus/tokens.ts';
import css from './main.styles.css';

const tokens = focusTokens.value.render();

const styles: string = [tokens, css].join('\n\n');

export default styles;

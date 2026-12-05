import css from './main.styles.css';
import { searchViewTokens } from './tokens.ts';

const tokens = searchViewTokens.value.render();

const styles: string = [tokens, css].join('\n\n');

export default styles;

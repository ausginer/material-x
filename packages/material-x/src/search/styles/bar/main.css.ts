import css from './main.styles.css';
import { searchBarTokens } from './tokens.ts';

const tokens = searchBarTokens.value.render();

const styles: string = [tokens, css].join('\n\n');

export default styles;

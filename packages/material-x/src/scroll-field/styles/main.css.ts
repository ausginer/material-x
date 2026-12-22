import css from './main.styles.css';
import { defaultTokens } from './tokens.ts';

const styles: string = [defaultTokens.value.render(), css].join('\n\n');

export default styles;

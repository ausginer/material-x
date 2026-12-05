import css from './main.styles.css';
import { badgeTokens } from './tokens.ts';

const tokens = badgeTokens.value.render();

const styles: string = [tokens, css].join('\n\n');

export default styles;

import css from './main.styles.css';
import { plainTooltipTokens } from './tokens.ts';

const styles: string = [
  plainTooltipTokens.value.render(),

  css,
].join('\n\n');

export default styles;

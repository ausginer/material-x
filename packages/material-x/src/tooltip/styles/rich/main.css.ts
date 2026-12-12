import { elevationTokens } from '../../../core/styles/elevation/tokens.ts';
import css from './main.styles.css';
import { richTooltipTokens } from './tokens.ts';

const styles: string = [
  richTooltipTokens.value.render(),
  elevationTokens.value.render(),
  css,
].join('\n\n');

export default styles;

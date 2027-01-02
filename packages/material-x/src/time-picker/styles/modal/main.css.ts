import { elevationTokens } from '../../../core/styles/elevation/tokens.ts';
import fields from '../fields.styles.css';
import { modalTokens, toggleTokens } from '../tokens.ts';
import dial from './dial.styles.css';
import css from './main.styles.css';

const styles: string = [
  toggleTokens.value.render(),
  modalTokens.value.render(),
  elevationTokens.value.render(),
  fields,
  css,
  dial,
].join('\n\n');

export default styles;

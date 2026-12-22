import { elevationTokens } from '../../../core/styles/elevation/tokens.ts';
import fields from '../fields.styles.css';
import { modalTokens } from '../tokens.ts';
import dial from './dial.styles.css';
import css from './main.styles.css';

const styles: string = [
  modalTokens.value.render(),
  elevationTokens.value.render(),
  fields,
  dial,
  css,
].join('\n\n');

export default styles;

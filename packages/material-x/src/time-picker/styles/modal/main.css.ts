import { elevationTokens } from '../../../core/styles/elevation/tokens.ts';
import fields from '../fields.styles.css';
import { modalTokens } from '../tokens.ts';
import css from './main.styles.css';

const styles: string = [
  modalTokens.value.render(),
  elevationTokens.value.render(),
  fields,
  css,
].join('\n\n');

export default styles;

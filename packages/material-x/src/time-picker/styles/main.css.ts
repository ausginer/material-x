import fields from './fields.styles.css';
import css from './main.styles.css';
import { inlineTokens, supportTokens } from './tokens.ts';

const styles: string = [
  inlineTokens.value.render(),
  supportTokens.value.render(),
  fields,
  css,
].join('\n\n');

export default styles;

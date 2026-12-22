import fields from '../fields.styles.css';
import { inlineTokens } from '../tokens.ts';
import css from './main.styles.css';

const styles: string = [inlineTokens.value.render(), fields, css].join('\n\n');

export default styles;

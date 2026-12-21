import { renderStylesInOrder } from '../utils.ts';
import css from './main.styles.css';
import { variantTokens, widthTokens } from './tokens.ts';

const tokens = renderStylesInOrder([...variantTokens, ...widthTokens]);

const styles: string = [tokens, css].join('\n\n');

export default styles;

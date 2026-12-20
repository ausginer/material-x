import { defaultSizeMainTokens } from '../size/tokens.ts';
import { renderStylesInOrder, renderToolbarColorReset } from '../utils.ts';
import css from './main.styles.css';
import { defaultFilledTokens, defaultTokens } from './tokens.ts';

const tokens = renderStylesInOrder([
  defaultTokens,
  defaultFilledTokens,
  defaultSizeMainTokens,
]);

const styles: string = [tokens, renderToolbarColorReset(), css].join('\n\n');

export default styles;

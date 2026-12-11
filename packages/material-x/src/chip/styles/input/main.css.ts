import { inputPaddingTokens, inputTokens } from '../tokens.ts';
import { renderChipTokens } from '../utils.ts';
import css from './main.styles.css';

const styles: string = [
  inputPaddingTokens.value.render(),
  renderChipTokens([inputTokens]),
  css,
].join('\n\n');

export default styles;

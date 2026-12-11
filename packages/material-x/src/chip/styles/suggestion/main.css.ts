import {
  suggestionElevatedTokens,
  suggestionTokens,
  paddingTokens,
} from '../tokens.ts';
import { renderChipTokens } from '../utils.ts';

const styles: string = [
  paddingTokens.value.render(),
  renderChipTokens([suggestionTokens, suggestionElevatedTokens]),
].join('\n\n');

export default styles;

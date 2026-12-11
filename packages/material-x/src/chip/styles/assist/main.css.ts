import {
  assistElevatedTokens,
  assistTokens,
  paddingTokens,
} from '../tokens.ts';
import { renderChipTokens } from '../utils.ts';

const styles: string = [
  paddingTokens.value.render(),
  renderChipTokens([assistTokens, assistElevatedTokens]),
].join('\n\n');

export default styles;

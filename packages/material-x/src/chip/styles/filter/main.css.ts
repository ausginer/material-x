import {
  filterElevatedTokens,
  filterTokens,
  paddingTokens,
} from '../tokens.ts';
import { renderChipTokens } from '../utils.ts';
import css from './main.styles.css';

const styles: string = [
  paddingTokens.value.render(),
  renderChipTokens([filterTokens, filterElevatedTokens]),
  css,
].join('\n\n');

export default styles;

import { filterElevatedTokens, filterTokens } from '../tokens.ts';
import { renderChipTokens } from '../utils.ts';
import css from './main.styles.css';

const styles: string = [
  renderChipTokens([filterTokens, filterElevatedTokens]),
  css,
].join('\n\n');

export default styles;

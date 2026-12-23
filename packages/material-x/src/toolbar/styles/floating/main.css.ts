import { nativeElevationTokens } from '../../../core/styles/elevation/tokens.ts';
import css from './main.styles.css';
import {
  fabTokens,
  floatingTokens,
  standardColorTokens,
  vibrantColorTokens,
} from './tokens.ts';

const tokens = [
  floatingTokens,
  fabTokens,
  standardColorTokens,
  vibrantColorTokens,
  nativeElevationTokens,
]
  .map((pack) => pack.value.render())
  .join('\n\n');

const styles: string = [tokens, css].join('\n\n');

export default styles;

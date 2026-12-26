import {
  elevationTokens,
  nativeElevationTokens,
} from '../../core/styles/elevation/tokens.ts';
import css from './main.styles.css';
import { sideSheetTokens } from './tokens.ts';

const styles: string = [
  sideSheetTokens.value.render(),
  elevationTokens.value.render(),
  nativeElevationTokens.value.render(),
  css,
].join('\n\n');

export default styles;

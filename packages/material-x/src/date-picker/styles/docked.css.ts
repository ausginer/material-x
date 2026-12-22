import { nativeElevationTokens } from '../../core/styles/elevation/tokens.ts';
import css from './docked.styles.css';
import month from './month.styles.css';
import { dockedTokens } from './tokens.ts';

const styles: string = [
  dockedTokens.value.render(),
  nativeElevationTokens.value.render(),
  month,
  css,
].join('\n\n');

export default styles;

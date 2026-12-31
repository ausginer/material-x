import { nativeElevationTokens } from '../../../core/styles/elevation/tokens.ts';
import css from './main.styles.css';

const styles: string = [nativeElevationTokens.value.render(), css].join('\n\n');

export default styles;

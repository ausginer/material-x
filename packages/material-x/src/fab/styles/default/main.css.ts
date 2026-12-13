import { nativeElevationTokens } from '../../../core/styles/elevation/tokens.ts';
import { defaultColorTokens } from '../color/tokens.ts';
import { renderFABStylesInOrder } from '../utils.ts';
import css from './main.styles.css';
import { defaultTokens } from './tokens.ts';

const tokens = renderFABStylesInOrder([defaultTokens, defaultColorTokens]);

const styles: string = [tokens, nativeElevationTokens.value.render(), css].join(
  '\n\n',
);

export default styles;

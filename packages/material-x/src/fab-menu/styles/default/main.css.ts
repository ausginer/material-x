import { createElevationLayers } from '../../../core/styles/elevation/tokens.ts';
import { FAB_MENU_STATES } from '../utils.ts';
import css from './main.styles.css';
import {
  closeButtonTokens,
  commonTokens,
  fabStartTokens,
  itemTokens,
} from './tokens.ts';

const closeElevationTokens = createElevationLayers('.close');

const styles: string = [
  commonTokens.value.render(),
  ...fabStartTokens.map((tokens) => tokens.value.render()),
  // A later state wins, whichever color gives it.
  ...FAB_MENU_STATES.flatMap((state) =>
    [...closeButtonTokens, ...itemTokens].map((tokens) =>
      tokens.value.render({ state }),
    ),
  ),
  closeElevationTokens.value.render(),
  css,
].join('\n\n');

export default styles;

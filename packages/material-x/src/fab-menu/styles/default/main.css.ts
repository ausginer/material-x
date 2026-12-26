import { FAB_MENU_ITEM_STATES } from '../utils.ts';
import css from './main.styles.css';
import { commonTokens, fabSizeTokens, itemTokens } from './tokens.ts';

const styles: string = [
  commonTokens.value.render(),
  ...fabSizeTokens.map((tokens) => tokens.value.render()),
  // A later state wins, whichever color gives it.
  ...FAB_MENU_ITEM_STATES.flatMap((state) =>
    itemTokens.map((tokens) => tokens.value.render({ state })),
  ),
  css,
].join('\n\n');

export default styles;

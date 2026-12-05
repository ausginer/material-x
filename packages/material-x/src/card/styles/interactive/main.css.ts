import { defaultTokens } from '../default/tokens.ts';
import { elevatedTokens } from '../elevated/tokens.ts';
import { outlinedTokens } from '../outlined/tokens.ts';
import css from './main.styles.css';
import {
  interactiveDefaultTokens,
  interactiveElevatedTokens,
  interactiveOutlinedTokens,
} from './tokens.ts';

/**
 * The enabled tokens are `mx-card`'s packages, rendered again; the states are
 * this unit's. A variant's blocks follow the filled card's, as on `mx-card`,
 * and a press's follow a hover's, since a pressed card is hovered too.
 */
const styles: string = [
  defaultTokens,
  interactiveDefaultTokens,
  elevatedTokens,
  interactiveElevatedTokens,
  outlinedTokens,
  interactiveOutlinedTokens,
]
  .flatMap((pack) =>
    ['default', 'hovered', 'pressed'].map((state) =>
      pack.value.render({ state }),
    ),
  )
  .filter(Boolean)
  .concat(css)
  .join('\n\n');

export default styles;

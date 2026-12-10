import { MEMBER_PATH } from '../utils.ts';
import css from './main.styles.css';
import { connectedTokens } from './tokens.ts';

// The pressed inner corners apply to every member at rest, and the member's
// press mixes them in (`repo:RD-156` property 4).
const tokens = connectedTokens
  .flatMap((set) =>
    ['default', 'selected', MEMBER_PATH].map((state) =>
      set.value.render({ state }),
    ),
  )
  .join('\n\n');

const styles: string = [tokens, css].join('\n\n');

export default styles;

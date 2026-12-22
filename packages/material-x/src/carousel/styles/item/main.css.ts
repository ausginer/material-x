import css from './main.styles.css';
import { itemTokens } from './tokens.ts';

// A press follows a hover, since a pressed item is hovered too.
const tokens = ['default', 'hovered', 'pressed', 'disabled'].map((state) =>
  itemTokens.value.render({ state }),
);

const styles: string = [...tokens, css].join('\n\n');

export default styles;

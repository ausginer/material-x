import css from './main.styles.css';
import {
  collapsedRailTokens,
  expandedRailTokens,
  horizontalItemTokens,
  navigationRailTokens,
  railItemTokens,
  verticalItemTokens,
} from './tokens.ts';

const tokens = [
  navigationRailTokens,
  collapsedRailTokens,
  expandedRailTokens,
  railItemTokens,
  verticalItemTokens,
  horizontalItemTokens,
]
  .map((pack) => pack.value.render())
  .join('\n\n');

const styles: string = [tokens, css].join('\n\n');

export default styles;

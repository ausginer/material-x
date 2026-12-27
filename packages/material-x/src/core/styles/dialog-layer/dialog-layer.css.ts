import css from './dialog-layer.styles.css';
import { dialogLayerTokens } from './tokens.ts';

const tokens = dialogLayerTokens.value.render();

const styles: string = [tokens, css].join('\n\n');

export default styles;

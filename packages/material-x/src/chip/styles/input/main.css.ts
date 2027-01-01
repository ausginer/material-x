import { inputTokens } from '../tokens.ts';
import { renderChipTokens } from '../utils.ts';
import css from './main.styles.css';

const styles: string = [renderChipTokens([inputTokens]), css].join('\n\n');

export default styles;

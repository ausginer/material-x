/**
 * The start of a selector of a control's later sibling, which matches while the
 * control shows a text. The control always has a placeholder, so the engine
 * keeps the match before the upgrade, with scripts off, and for a `number`
 * field whose text isn't a number.
 */
export const TEXT_SHOWN = '.input:not(:placeholder-shown) ~';

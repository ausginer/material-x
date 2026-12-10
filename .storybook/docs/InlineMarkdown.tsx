import { Markdown } from '@storybook/addon-docs/blocks';
import type { JSX } from 'react';

/**
 * Text from the custom elements manifest, with its inline Markdown rendered:
 * a code span is a `code` element.
 */
export function InlineMarkdown({
  text,
}: Readonly<{ text: string }>): JSX.Element {
  return <Markdown options={{ forceInline: true }}>{text}</Markdown>;
}

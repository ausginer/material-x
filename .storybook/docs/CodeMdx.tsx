import { CodeOrSourceMdx } from '@storybook/addon-docs/blocks';
import type { ComponentProps, JSX } from 'react';

const DARK = { dark: true };

/**
 * MDX's `code`. A fenced block renders as a dark `Source`, as an imported
 * `./Source.tsx` block does, because the docs frame draws every code block on
 * a dark background. `CodeOrSourceMdx` passes `dark` to `Source` only, so
 * inline code is unchanged.
 */
export function CodeMdx(
  props: ComponentProps<typeof CodeOrSourceMdx>,
): JSX.Element {
  return <CodeOrSourceMdx {...props} {...DARK} />;
}

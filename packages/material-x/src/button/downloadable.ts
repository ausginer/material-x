import { setAttribute, Str } from '@ydinjs/core/attribute.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

/**
 * The link icon button's `download`: present, the link downloads its
 * destination, under the value's name when it has one.
 */
@trait
export class Downloadable extends AnyElement {
  @attribute(Str) accessor download!: string | null;
}

export type DownloadableProps = Props<typeof Downloadable>;

/**
 * Mirrors `download` from `host` to a shadow-DOM anchor.
 */
export function useDownloadable(
  host: ControlledElement,
  target: HTMLAnchorElement,
): void {
  useAttributes(host, {
    download(_, value) {
      setAttribute(target, 'download', value);
    },
  });
}

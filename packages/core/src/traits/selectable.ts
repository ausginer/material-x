import { Bool } from '../attribute.ts';
import { AnyElement, attribute, type Props } from './attribute-traits.ts';
import { trait } from './composition.ts';

/**
 * Element trait that exposes a presence-based `selected` boolean field.
 */
@trait
export class Selectable extends AnyElement {
  @attribute(Bool) accessor selected!: boolean;
}

/**
 * Framework-facing props derived from {@link Selectable}.
 */
export type SelectableProps = Props<typeof Selectable>;

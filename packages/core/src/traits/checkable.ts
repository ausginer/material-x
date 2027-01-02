import { Bool } from '../attribute.ts';
import { AnyElement, attribute, type Props } from './attribute-traits.ts';
import { trait } from './composition.ts';

/**
 * Element trait that exposes a presence-based `checked` boolean field.
 */
@trait
export class Checkable extends AnyElement {
  @attribute(Bool) accessor checked!: boolean;
}

/**
 * Framework-facing props derived from {@link Checkable}.
 */
export type CheckableProps = Props<typeof Checkable>;

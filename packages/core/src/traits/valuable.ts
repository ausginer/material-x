import { Str } from '../attribute.ts';
import { AnyElement, attribute, type Props } from './attribute-traits.ts';
import { trait } from './composition.ts';

/**
 * Element trait that exposes a string-backed nullable `value` field.
 */
@trait
export class Valuable extends AnyElement {
  @attribute(Str) accessor value!: string | null;
}

/**
 * Framework-facing props derived from {@link Valuable}.
 */
export type ValuableProps = Props<typeof Valuable>;

import { Str } from '../attribute.ts';
import { transfer, useAttributes } from '../controllers/useAttributes.ts';
import type { ControlledElement } from '../element.ts';
import { AnyElement, attribute, type Props } from './attribute-traits.ts';
import { trait } from './composition.ts';

/**
 * Element trait that exposes a string-backed nullable `name` field.
 */
@trait
export class Nameable extends AnyElement {
  @attribute(Str) accessor name!: string | null;
}

/**
 * Framework-facing props derived from {@link Nameable}.
 */
export type NameableProps = Props<typeof Nameable>;

/**
 * Wires the `name` attribute of `host` to the corresponding attribute on
 * `target` via a transfer callback.
 */
export function useNameable(
  host: Nameable & ControlledElement,
  target: HTMLElement,
): void {
  useAttributes(host, { name: transfer(target, 'name') });
}

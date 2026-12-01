import { Bool } from '../attribute.ts';
import { transfer, useAttributes } from '../controllers/useAttributes.ts';
import type { ControlledElement } from '../element.ts';
import { AnyElement, attribute, type Props } from './attribute-traits.ts';
import { trait } from './composition.ts';

/**
 * Element trait that exposes a presence-based `disabled` boolean field.
 */
@trait
export class Disableable extends AnyElement {
  @attribute(Bool) accessor disabled!: boolean;
}

/**
 * Framework-facing props derived from {@link Disableable}.
 */
export type DisableableProps = Props<typeof Disableable>;

/**
 * Wires the `disabled` attribute of `host` to the corresponding attribute on
 * `target` via a transfer callback.
 */
export function useDisableable(
  host: Disableable & ControlledElement,
  target: HTMLElement,
): void {
  useAttributes(host, { disabled: transfer(target, 'disabled') });
}

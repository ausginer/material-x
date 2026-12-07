// oxlint-disable typescript/no-extraneous-class, eslint/class-methods-use-this, max-classes-per-file
import { describe, expectTypeOf, it } from 'vitest';
import { definePart, type Part, withParts } from '../src/parts.ts';

declare const template: HTMLTemplateElement;
declare const $ripple: Part<'ripple'>;

describe('definePart', () => {
  it('should type a descriptor by its name', () => {
    expectTypeOf(definePart('ripple', template)).toEqualTypeOf<
      Part<'ripple'>
    >();
  });

  it('should take descriptors as sub-parts', () => {
    expectTypeOf(definePart('outline', template, [$ripple])).toEqualTypeOf<
      Part<'outline'>
    >();
  });

  it('should refuse a sub-part that is not a descriptor', () => {
    // @ts-expect-error A sub-part is a descriptor.
    definePart('outline', template, ['ripple']);
  });
});

describe('withParts', () => {
  it('should decorate a class with descriptors', () => {
    @withParts($ripple)
    class WithRipple {}

    expectTypeOf(WithRipple).toBeConstructibleWith();
  });

  it('should refuse an argument that is not a descriptor', () => {
    // @ts-expect-error An argument is a descriptor.
    withParts('ripple');
    // @ts-expect-error An argument is a descriptor.
    withParts({ name: 'ripple' });
  });

  it('should refuse a method', () => {
    class Host {
      // @ts-expect-error `@withParts` decorates a class.
      @withParts($ripple)
      method(): void {}
    }

    expectTypeOf(Host).toBeConstructibleWith();
  });
});

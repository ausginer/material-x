// oxlint-disable typescript/no-unsafe-type-assertion, max-classes-per-file, eslint/class-methods-use-this
import { describe, expectTypeOf, it } from 'vitest';
import { Bool, Num, Str, type ConverterOf } from '../../src/attribute.ts';
import {
  AnyElement,
  attribute,
  converters,
  type ConverterFor,
  type Props,
} from '../../src/traits/attribute-traits.ts';
import { trait } from '../../src/traits/composition.ts';

type Size = 'small' | 'large';

@trait
class Disableable extends AnyElement {
  @attribute(Bool) accessor disabled!: boolean;
}

@trait
class Linkable extends AnyElement {
  @attribute(Str) accessor href!: string | null;
}

@trait
class Sized extends AnyElement {
  @attribute(Str as ConverterOf<Size>) accessor size!: Size | null;
  @attribute(Num) accessor count!: number | null;
}

@trait
class Focusing extends AnyElement {
  override focus(_options?: FocusOptions): void {}
}

declare const NARROW: ConverterOf<'a' | 'b'>;

describe('attribute', () => {
  it('should accept a converter that reads the accessor', () => {
    @trait
    class Checked extends AnyElement {
      @attribute(Bool) accessor checked!: boolean;
    }

    expectTypeOf<Checked['checked']>().toEqualTypeOf<boolean>();
  });

  it('should accept a narrowed converter that reads a literal union accessor', () => {
    expectTypeOf<Sized['size']>().toEqualTypeOf<Size | null>();
  });

  it("should reject a converter of another type than the accessor's", () => {
    @trait
    class WrongConverter extends AnyElement {
      // @ts-expect-error: a string converter on a boolean
      @attribute(Str) accessor disabled!: boolean;
    }

    expectTypeOf<WrongConverter>().toExtend<HTMLElement>();
  });

  it('should reject a converter that reads null into an accessor that cannot be null', () => {
    @trait
    class WrongNullability extends AnyElement {
      // @ts-expect-error: Str reads null
      @attribute(Str) accessor label!: string;
    }

    expectTypeOf<WrongNullability>().toExtend<HTMLElement>();
  });

  it('should reject a converter narrower than the accessor', () => {
    @trait
    class NarrowConverter extends AnyElement {
      // @ts-expect-error: it couldn't write every value of the accessor
      @attribute(NARROW) accessor href!: string | null;
    }

    expectTypeOf<NarrowConverter>().toExtend<HTMLElement>();
  });

  it('should reject a converter wider than a literal union accessor', () => {
    @trait
    class WideConverter extends AnyElement {
      // @ts-expect-error: Str reads any string into a Size
      @attribute(Str) accessor size!: Size | null;
    }

    expectTypeOf<WideConverter>().toExtend<HTMLElement>();
  });

  it('should reject the decorator on a field', () => {
    @trait
    class OnField extends AnyElement {
      // @ts-expect-error: a field isn't an accessor
      @attribute(Bool) disabled = false;
    }

    expectTypeOf<OnField>().toExtend<HTMLElement>();
  });

  it('should reject the decorator on a method', () => {
    @trait
    class OnMethod extends AnyElement {
      // @ts-expect-error: a method isn't an accessor
      @attribute(Bool) toggle(): void {}
    }

    expectTypeOf<OnMethod>().toExtend<HTMLElement>();
  });

  it('should reject the decorator on a getter', () => {
    @trait
    class OnGetter extends AnyElement {
      // @ts-expect-error: a getter isn't an accessor
      @attribute(Bool) get active(): boolean {
        return this.isConnected;
      }
    }

    expectTypeOf<OnGetter>().toExtend<HTMLElement>();
  });

  it('should reject the decorator on a static accessor', () => {
    @trait
    class OnStatic extends AnyElement {
      // @ts-expect-error: a static accessor isn't an instance's
      @attribute(Bool) static accessor shared = false;
    }

    expectTypeOf<OnStatic>().toExtend<HTMLElement>();
  });

  it('should reject the decorator on a private accessor', () => {
    @trait
    class OnPrivate extends AnyElement {
      // @ts-expect-error: a private accessor has no attribute
      @attribute(Bool) accessor #open!: boolean;

      get open(): boolean {
        return this.#open;
      }
    }

    expectTypeOf<OnPrivate>().toExtend<HTMLElement>();
  });

  it('should reject the decorator on a class', () => {
    // @ts-expect-error: a class isn't an accessor
    @attribute(Bool)
    class OnClass extends AnyElement {}

    expectTypeOf<OnClass>().toExtend<HTMLElement>();
  });

  it('should reject the decorator without a converter', () => {
    @trait
    class Bare extends AnyElement {
      // @ts-expect-error: TS1240, `attribute` takes the converter
      @attribute accessor disabled!: boolean;
    }

    expectTypeOf<Bare>().toExtend<HTMLElement>();
  });

  it("should leave a decorated accessor's type its declared one", () => {
    expectTypeOf<Linkable['href']>().toEqualTypeOf<string | null>();
  });
});

describe('converters', () => {
  it("should give a trait's converter of each attribute accessor", () => {
    expectTypeOf(converters(Sized)).toEqualTypeOf<{
      readonly size: ConverterFor<Size | null>;
      readonly count: ConverterFor<number | null>;
    }>();
  });

  it('should give no key for a trait without attribute members', () => {
    const table = converters(Focusing);

    expectTypeOf<keyof typeof table>().toBeNever();
  });

  it('should spread the tables of several traits', () => {
    expectTypeOf({
      ...converters(Disableable),
      ...converters(Linkable),
    }).toEqualTypeOf<{
      disabled: ConverterFor<boolean>;
      href: ConverterFor<string | null>;
    }>();
  });
});

describe('Props', () => {
  it("should make a trait's attribute members optional props", () => {
    expectTypeOf<Props<typeof Disableable>>().toEqualTypeOf<{
      disabled?: boolean;
    }>();
  });

  it('should give no props for a trait without attribute members', () => {
    expectTypeOf<keyof Props<typeof Focusing>>().toBeNever();
  });

  it('should give no props for a getter', () => {
    @trait
    class WithGetter extends AnyElement {
      @attribute(Bool) accessor disabled!: boolean;

      get active(): boolean {
        return this.isConnected;
      }
    }

    expectTypeOf<Props<typeof WithGetter>>().toEqualTypeOf<{
      disabled?: boolean;
    }>();
  });

  it('should combine the props of a tuple of traits', () => {
    expectTypeOf<
      Props<readonly [typeof Disableable, typeof Linkable]>
    >().toEqualTypeOf<{ disabled?: boolean } & { href?: string | null }>();
  });

  it('should reject a value of the wrong type', () => {
    // @ts-expect-error: `disabled` is a boolean
    const props: Props<typeof Disableable> = { disabled: 'yes' };

    expectTypeOf(props).not.toBeNever();
  });
});

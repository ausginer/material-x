import { ControlledElement } from '@ydinjs/core/element.js';
import { expect, it } from 'vitest';
import files from '../files.json' with { type: 'json' };

/**
 * The runtime shape of every custom element that a runtime entry of
 * `files.json` defines, compared with a stored snapshot:
 *
 * - its tag and class name;
 * - `observedAttributes`, with duplicates removed in first-occurrence order;
 * - the reflection of each observed attribute that has an accessor of the same
 *   name, both ways;
 * - `instanceof` against every trait;
 * - its own statics, sorted by name;
 * - each prototype level's own keys up to `ControlledElement`, sorted by name.
 *
 * Every module is imported after `customElements.define` is wrapped, so the
 * wrapper sees each tag that an entry defines.
 */

/** Values set through the property; the attribute is read after each. */
const PROPERTY_SAMPLES: readonly unknown[] = [true, false, 'x', null, 1];

/** Values set on the attribute, `null` removing it; the property is read after each. */
const ATTRIBUTE_SAMPLES: ReadonlyArray<string | null> = [null, '', 'x', '1'];

const entries = import.meta.glob<unknown>('../src/**/*.ts');

const defined = new Map<string, CustomElementConstructor>();
const define = customElements.define.bind(customElements);
customElements.define = (name, constructor, options) => {
  defined.set(name, constructor);
  define(name, constructor, options);
};

for (const entry of files.runtime) {
  // oxlint-disable-next-line no-await-in-loop
  await entries[`../src/${entry}.ts`]!();
}

const { Checkable } = await import('@ydinjs/core/traits/checkable.js');
const { Disableable } = await import('@ydinjs/core/traits/disableable.js');
const { Linkable } = await import('@ydinjs/core/traits/linkable.js');
const { Nameable } = await import('@ydinjs/core/traits/nameable.js');
const { Selectable } = await import('@ydinjs/core/traits/selectable.js');
const { Typeable } = await import('@ydinjs/core/traits/typeable.js');
const { Valuable } = await import('@ydinjs/core/traits/valuable.js');
const { ButtonLike } = await import('../src/button/ButtonCore.ts');
const { IconButtonLike } = await import('../src/button/IconButtonCore.ts');
const { FABLike } = await import('../src/fab/fab-like.ts');
const { FABMenuLike } = await import('../src/fab-menu/fab-menu-like.ts');
const { KeepOpen } = await import('../src/core/traits/keep-open.ts');
const { SelectLike } = await import('../src/select/select-like.ts');
const { ScrollFieldLike } =
  await import('../src/scroll-field/scroll-field-like.ts');
const { TimePickerLike } =
  await import('../src/time-picker/time-picker-like.ts');
const { ModalTimePickerModeLike } =
  await import('../src/time-picker/modal-time-picker.ts');
const { TimePickerModeLike } =
  await import('../src/time-picker/time-picker.ts');
const { SliderLike } = await import('../src/slider/slider-like.ts');
const { SplitButtonLike } = await import('../src/button/split-button-like.ts');
const { ButtonGroupLike } =
  await import('../src/button-group/ButtonGroupCore.ts');
const { CardLike } = await import('../src/card/card-like.ts');
const { CarouselLike } = await import('../src/carousel/carousel-like.ts');
const { Indeterminable } = await import('../src/checkbox/indeterminable.ts');
const { BadgeLike } = await import('../src/badge/badge-like.ts');
const { DividerLike } = await import('../src/divider/divider-like.ts');
const { LoadingIndicatorLike } =
  await import('../src/loading-indicator/loading-indicator-like.ts');
const { ProgressIndicatorLike } =
  await import('../src/progress-indicator/progress-indicator-like.ts');
const { TextFieldLike } = await import('../src/text-field/TextFieldCore.ts');
const { NavigationBarLike } =
  await import('../src/navigation/navigation-bar-like.ts');
const { NavigationRailLike } =
  await import('../src/navigation/navigation-rail-like.ts');
const { SearchViewLike } = await import('../src/search/search-view.ts');
const { BottomSheetLike } = await import('../src/bottom-sheet/bottom-sheet.ts');
const { DatePickerLike } =
  await import('../src/date-picker/date-picker-like.ts');
const { SideSheetLike } = await import('../src/side-sheet/side-sheet.ts');
const { DialogLike } = await import('../src/dialog/dialog.ts');
const { RichTooltipLike } = await import('../src/tooltip/rich-tooltip.ts');
const { FilterChipLike } = await import('../src/chip/filter-chip.ts');
const { InputChipLike } = await import('../src/chip/input-chip.ts');
const { SnackbarLike } = await import('../src/snackbar/snackbar.ts');
const { TabsLike } = await import('../src/tabs/tabs-like.ts');
const { FocusForwarding } =
  await import('../src/core/traits/focus-forwarding.ts');

/** Every trait, by name. Only the import lines above change with the trait API. */
const TRAITS: Readonly<Record<string, unknown>> = {
  Checkable,
  Disableable,
  Linkable,
  Nameable,
  Selectable,
  Typeable,
  Valuable,
  ButtonLike,
  IconButtonLike,
  FABLike,
  FABMenuLike,
  KeepOpen,
  SelectLike,
  ScrollFieldLike,
  TimePickerLike,
  ModalTimePickerModeLike,
  TimePickerModeLike,
  SliderLike,
  SplitButtonLike,
  ButtonGroupLike,
  CardLike,
  CarouselLike,
  BadgeLike,
  Indeterminable,
  DividerLike,
  LoadingIndicatorLike,
  ProgressIndicatorLike,
  TextFieldLike,
  NavigationBarLike,
  NavigationRailLike,
  SearchViewLike,
  BottomSheetLike,
  DatePickerLike,
  SideSheetLike,
  DialogLike,
  RichTooltipLike,
  FilterChipLike,
  InputChipLike,
  SnackbarLike,
  TabsLike,
  FocusForwarding,
};

type Reading = string | number | boolean | null | Readonly<{ error: string }>;

/** A JSON value for what was read: `undefined` and other kinds become text. */
function encode(value: unknown): Reading {
  if (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return value;
  }

  return `<${typeof value}>`;
}

function attempt(read: () => unknown): Reading {
  try {
    return encode(read());
  } catch (error) {
    // Each engine words the message in its own way.
    return { error: (error as Error).name };
  }
}

function keyName(key: string | symbol): string {
  return typeof key === 'symbol' ? `symbol:${key.description}` : key;
}

function descriptorKind(descriptor: PropertyDescriptor): string {
  if (descriptor.get && descriptor.set) {
    return 'get+set';
  }

  if (descriptor.get) {
    return 'get';
  }

  if (descriptor.set) {
    return 'set';
  }

  return typeof descriptor.value === 'function' ? 'function' : 'value';
}

/** Whether `name` is an accessor somewhere on the element's prototype chain. */
function hasAccessor(element: HTMLElement, name: string): boolean {
  for (
    let level: object | null = Object.getPrototypeOf(element);
    level;
    level = Object.getPrototypeOf(level)
  ) {
    const descriptor = Object.getOwnPropertyDescriptor(level, name);

    if (descriptor) {
      // An accessor's descriptor has no `value`.
      return !('value' in descriptor);
    }
  }

  return false;
}

function reflection(tag: string, name: string) {
  const property = Object.fromEntries(
    PROPERTY_SAMPLES.map((sample) => {
      const element = document.createElement(tag);

      return [
        JSON.stringify(sample),
        attempt(() => {
          Reflect.set(element, name, sample);

          return element.getAttribute(name);
        }),
      ];
    }),
  );
  const attribute = Object.fromEntries(
    ATTRIBUTE_SAMPLES.map((sample) => {
      const element = document.createElement(tag);

      return [
        JSON.stringify(sample),
        attempt(() => {
          if (sample === null) {
            element.removeAttribute(name);
          } else {
            element.setAttribute(name, sample);
          }

          return Reflect.get(element, name);
        }),
      ];
    }),
  );

  return { name, property, attribute };
}

/**
 * An object's own keys, sorted by name. Engines list some of them in different
 * orders, such as a class constructor's `length`, `name` and `prototype`. So
 * the order isn't part of the shape; `observedAttributes` keeps the traits'
 * order.
 */
function sortedKeys(target: object): Array<string | symbol> {
  return Reflect.ownKeys(target).toSorted((a, b) => {
    const left = keyName(a);
    const right = keyName(b);

    if (left === right) {
      return 0;
    }

    return left < right ? -1 : 1;
  });
}

/**
 * Each own static's name, and its value when the value is a primitive or an
 * array of primitives. `observedAttributes` is recorded without duplicates in
 * the shape's own field, so its value isn't repeated here.
 */
function statics(constructor: CustomElementConstructor) {
  return sortedKeys(constructor).map((key) => {
    const value: unknown = Reflect.get(constructor, key);
    const primitive =
      value === null ||
      (typeof value !== 'object' && typeof value !== 'function');
    const primitives =
      Array.isArray(value) &&
      value.every((item) => item === null || typeof item !== 'object');

    return key !== 'observedAttributes' && (primitive || primitives)
      ? { key: keyName(key), value: primitive ? encode(value) : value }
      : { key: keyName(key) };
  });
}

function prototypeChain(constructor: CustomElementConstructor) {
  const levels = [];

  for (
    let level: object = constructor.prototype as object;
    level !== ControlledElement.prototype;
    level = Object.getPrototypeOf(level) as object
  ) {
    levels.push({
      constructor: (level as { constructor: { name: string } }).constructor
        .name,
      keys: sortedKeys(level).map((key) => {
        const descriptor = Object.getOwnPropertyDescriptor(level, key)!;

        return {
          key: keyName(key),
          kind: descriptorKind(descriptor),
          enumerable: descriptor.enumerable ?? false,
        };
      }),
    });
  }

  return levels;
}

function elementShape(tag: string, constructor: CustomElementConstructor) {
  const sample = document.createElement(tag);
  const observed: readonly string[] = [
    ...new Set(
      (constructor as { observedAttributes?: readonly string[] })
        .observedAttributes ?? [],
    ),
  ];

  return {
    tag,
    className: constructor.name,
    observedAttributes: observed,
    reflection: observed
      .filter((name) => hasAccessor(sample, name))
      // A scroll field throws at a `lang` that is no language tag, as the
      // samples are.
      .filter((name) => name !== 'lang')
      .map((name) => reflection(tag, name)),
    instanceOf: Object.fromEntries(
      Object.entries(TRAITS).map(([name, trait]) => [
        name,
        sample instanceof (trait as new () => unknown),
      ]),
    ),
    statics: statics(constructor),
    prototype: prototypeChain(constructor),
  };
}

it('should keep the runtime shape of every element', async () => {
  const shapes = [...defined]
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(([tag, constructor]) => elementShape(tag, constructor));

  await expect(`${JSON.stringify(shapes, null, 2)}\n`).toMatchFileSnapshot(
    './__snapshots__/traits-baseline.json',
  );
});

it("should define no chip of Material's older sets (repo:RD-287)", () => {
  expect(
    ['assist', 'suggestion'].filter((kind) => defined.has(`mx-${kind}-chip`)),
  ).toEqual([]);
});

# @ydinjs/core

A framework-agnostic foundation for building custom elements. It provides a controller-based lifecycle, a trait composition system for attribute-backed properties, and a set of ready-made controllers for common Web Components patterns.

## Installation

```bash
npm install @ydinjs/core
```

## Core Concepts

### ControlledElement

`ControlledElement` is the base class for all custom elements. It forwards DOM lifecycle callbacks to registered controllers and exposes `ElementInternals`.

```ts
import { ControlledElement, use, getInternals } from '@ydinjs/core/element.js';

class MyElement extends ControlledElement {
  constructor() {
    super();
    use(this, myController); // register a controller
    const internals = getInternals(this); // access ElementInternals
  }
}

customElements.define('my-element', MyElement);
```

An `ElementController` is any object with optional lifecycle methods:

```ts
import type { ElementController } from '@ydinjs/core/element.js';

const myController: ElementController = {
  connected() {
    /* element connected to DOM */
  },
  disconnected() {
    /* element disconnected */
  },
  attrChanged(name, oldValue, newValue) {
    /* observed attribute changed */
  },
};
```

### Attribute Converters

`Bool`, `Num`, and `Str` map HTML attributes to typed JS properties.

```ts
import { Bool, Num, Str } from '@ydinjs/core/attribute.js';
```

| Converter | HTML attribute     | JS property        |
| --------- | ------------------ | ------------------ |
| `Bool`    | presence / absence | `true` / `false`   |
| `Num`     | `"42"`             | `42` / `null`      |
| `Str`     | `"hello"`          | `"hello"` / `null` |

`setAttribute(element, name, value)` sets an attribute, or removes it when `value` is `null`.

### Traits

A trait is a plain class. It adds attribute-backed properties, or methods and accessors, to an element class without manual `observedAttributes` wiring. A component names its base and its traits once, in the annotation of a constant:

```ts
import { Bool, Str } from '@ydinjs/core/attribute.js';
import { ControlledElement } from '@ydinjs/core/element.js';
import { AnyElement, attribute } from '@ydinjs/core/traits/attribute-traits.js';
import {
  compose,
  trait,
  type Composed,
} from '@ydinjs/core/traits/composition.js';

@trait
export class Labelled extends AnyElement {
  @attribute(Bool) accessor disabled!: boolean;
  @attribute(Str) accessor label!: string | null;
}

const MyCore: Composed<typeof ControlledElement, [typeof Labelled]> =
  compose(ControlledElement);

class MyElement extends MyCore {
  constructor() {
    super();
    // this.disabled → boolean
    // this.label    → string | null
  }
}
```

`@ydinjs/vite-traits-plugin` is a required build step. In a trait's own build it compiles `@trait`, and turns each `@attribute(Converter) accessor` line into a getter and a setter that read and write the attribute through the converter. In a component's build it copies the traits' members into the class, in list order, except one whose key the component or a later trait supplies, merges `observedAttributes` with the base's, and brands the class, so `element instanceof Labelled` is `true`. A module that needs a trait's converters, such as one forwarding its attributes, reads them as `converters(Labelled)`, which the plugin compiles into the trait's generated table. Without the plugin, a trait's or a component's module fails when it is evaluated: `@trait`, `@attribute()`, `converters()` and `compose()` throw.

Pre-built traits:

```ts
import { Disableable } from '@ydinjs/core/traits/disableable.js'; // disabled: boolean
import { Valuable } from '@ydinjs/core/traits/valuable.js'; // value: string | null
import { Checkable } from '@ydinjs/core/traits/checkable.js'; // checked: boolean, indeterminate: boolean
```

### Controllers

A component calls its hooks in its constructor.

| Import | Purpose |
| --- | --- |
| `@ydinjs/core/controllers/useShadowDOM.js` | Attach shadow root, adopt stylesheets |
| `@ydinjs/core/controllers/useAttributes.js` | Mirror host attributes to an internal element |
| `@ydinjs/core/controllers/useARIA.js` | Sync `aria-*` host attributes to a target element; `setOwnARIA` sets the component's own value under the host's |
| `@ydinjs/core/controllers/useClickActivation.js` | Replace a click on the host with a click on its internal native control |
| `@ydinjs/core/controllers/useFormActivation.js` | Submit or reset the host's form, as a native submit or reset button does |
| `@ydinjs/core/controllers/useFormDisabled.js` | A form-associated host's disabled state, from its own `disabled` or a `<fieldset>` |
| `@ydinjs/core/controllers/useFormReset.js` | A form-associated host's form reset |
| `@ydinjs/core/controllers/useFormStateRestore.js` | The browser's restore of a form-associated host's state, after a navigation or by autofill |
| `@ydinjs/core/controllers/useImplicitSubmission.js` | Submit the host's form at Enter through its first submit button, as a native text field does |
| `@ydinjs/core/controllers/useCSSProps.js` | Read and parse the host's computed CSS variables; `parseMs` reads a CSS time in milliseconds |
| `@ydinjs/core/controllers/useConnected.js` | Connected / disconnected callbacks |
| `@ydinjs/core/controllers/useRovingTabindex.js` | Roving focus over a composite's items, with or without selection following focus |
| `@ydinjs/core/controllers/useMutationObserver.js` | DOM mutation tracking |
| `@ydinjs/core/controllers/useIntersectionObserver.js` | Element intersection tracking |
| `@ydinjs/core/controllers/useResizeObserver.js` | Element resize tracking |

### Utils

```ts
import { toggleState } from '@ydinjs/core/utils/DOM.js';

toggleState(internals, 'checked', true); // add/remove a custom state from ElementInternals.states
```

| Import | Purpose |
| --- | --- |
| `@ydinjs/core/utils/DOM.js` | `toggleState` and `switchState` for the custom states of `ElementInternals`, and DOM helpers |
| `@ydinjs/core/utils/ActiveDescendant.js` | The active item of a widget whose focus stays on one element: `aria-activedescendant`, clamped navigation and scrolling the item into view |
| `@ydinjs/core/utils/Typeahead.js` | Find the item that the user's typing names, as a listbox's or a menu's typeahead |
| `@ydinjs/core/utils/slottedItems.js` | `trackSlottedItems` finds a component's items among the elements that reach its slot, also through a slot that a page's own element forwards to it, and follows their changes, for `useRovingTabindex` |
| `@ydinjs/core/utils/AttributeClaimer.js` | Write attributes on a consumer's element only while the consumer hasn't |
| `@ydinjs/core/utils/spring.js` | `Spring` moves a numeric CSS property as a damped spring with Web Animations, keeping its velocity when its target changes. `startTogether` starts several springs with one computation of the style. `springTransition` draws a spring as a CSS `linear()` easing and its duration |

## Building a Component

```ts
import { ControlledElement } from '@ydinjs/core/element.js';
import { AnyElement, attribute } from '@ydinjs/core/traits/attribute-traits.js';
import {
  compose,
  trait,
  type Composed,
} from '@ydinjs/core/traits/composition.js';
import { Disableable } from '@ydinjs/core/traits/disableable.js';
import { useShadowDOM } from '@ydinjs/core/controllers/useShadowDOM.js';
import {
  useAttributes,
  transfer,
} from '@ydinjs/core/controllers/useAttributes.js';
import { Str } from '@ydinjs/core/attribute.js';

@trait
class Colored extends AnyElement {
  @attribute(Str) accessor color!: string | null;
}

const MyButtonCore: Composed<
  typeof ControlledElement,
  [typeof Colored, typeof Disableable]
> = compose(ControlledElement);

const template = document.createElement('template');
template.innerHTML = `<button type="button"><slot></slot></button>`;

const styles = new CSSStyleSheet();
styles.replaceSync(`
  :host { display: inline-flex; }
  button { all: inherit; cursor: pointer; }
  :host([disabled]) button { opacity: 0.38; pointer-events: none; }
`);

class MyButton extends MyButtonCore {
  static override readonly formAssociated = true;

  constructor() {
    super();
    useShadowDOM(this, [template], [styles]);

    const button = this.shadowRoot!.querySelector('button')!;
    useAttributes(this, {
      disabled: transfer(button, 'disabled'),
    });
  }
}

customElements.define('my-button', MyButton);
```

## License

Apache-2.0

# @ydinjs/material-x

Material X is a set of framework-agnostic Web Components for Material Design 3 (Expressive), with a token-driven styling system.

Material X aims to follow the [Material Design 3 specification](https://m3.material.io) fully. Google creates and publishes the specification. Material X is an independent project and isn't affiliated with, sponsored by or endorsed by Google.

Project status: early-stage / pre-release.

## Components

- `mx-badge`
- `mx-bottom-sheet`
- `mx-button`
- `mx-icon-button`
- `mx-link-button`
- `mx-link-icon-button`
- `mx-split-button`
- `mx-switch-button`
- `mx-switch-icon-button`
- `mx-button-group`
- `mx-connected-button-group`
- `mx-card`
- `mx-link-card`
- `mx-button-card`
- `mx-carousel`
- `mx-carousel-item`
- `mx-carousel-button-item`
- `mx-carousel-link-item`
- `mx-checkbox`
- `mx-filter-chip`
- `mx-input-chip`
- `mx-chip-set`
- `mx-modal-date-picker`
- `mx-dialog`
- `mx-divider`
- `mx-fab`
- `mx-link-fab`
- `mx-fab-menu`
- `mx-fab-menu-item`
- `mx-icon`
- `mx-circular-progress-indicator`
- `mx-linear-progress-indicator`
- `mx-loading-indicator`
- `mx-list`
- `mx-list-item`
- `mx-list-button-item`
- `mx-list-link-item`
- `mx-sortable-list`
- `mx-menu`
- `mx-menu-item`
- `mx-navigation-bar`
- `mx-navigation-rail`
- `mx-navigation-item`
- `mx-radio`
- `mx-scroll-field`
- `mx-search-bar`
- `mx-search-view`
- `mx-select`
- `mx-option`
- `mx-side-sheet`
- `mx-slider`
- `mx-snackbar`
- `mx-switch`
- `mx-tabs`
- `mx-tab`
- `mx-tab-panel`
- `mx-link-tabs`
- `mx-link-tab`
- `mx-text-field`
- `mx-multiline-text-field`
- `mx-modal-time-picker`
- `mx-time-picker`
- `mx-docked-toolbar`
- `mx-floating-toolbar`
- `mx-tooltip`
- `mx-rich-tooltip`
- `mx-top-app-bar`

## Installation

```bash
npm install @ydinjs/material-x
```

## Quick Start (Vanilla)

```js
import '@ydinjs/material-x/button/button.js';
import '@ydinjs/material-x/button/icon-button.js';

const button = document.createElement('mx-button');
button.textContent = 'Save';
document.body.append(button);
```

## Quick Start (React)

```jsx
import { useState } from 'react';
import '@ydinjs/material-x/button/button.js';
import '@ydinjs/material-x/button/switch-button.js';

export function App() {
  const [enabled, setEnabled] = useState(false);

  return (
    <>
      <mx-button>Save</mx-button>
      <mx-switch-button
        checked={enabled}
        onChange={() => {
          setEnabled((value) => !value);
        }}
      >
        Notifications
      </mx-switch-button>
    </>
  );
}
```

## Local Demo

```bash
aube run docs:dev   # start Storybook locally
aube run docs:build # build the demo
```

## Usage Notes

A choice, and each other state that an attribute sets, is your app's: the component fires an event, and your app sets the state. The text of a field and the number of a slider or a scroll field are the user's, and the component changes them. A component that opens a surface, such as a dialog, a menu or a bottom sheet, owns whether it is open.

- For switch variants, update `checked` in response to `change`.
- For `mx-button-group` / `mx-connected-button-group`, provide an accessible group label (`aria-label` or `aria-labelledby`) in your app.
- For `mx-text-field`, always provide a visible or explicit accessible label.

Form-associated components take part in their `<form>` as native controls do, with no wrappers:

- `mx-checkbox`, `mx-radio`, `mx-switch`, `mx-switch-button`, `mx-switch-icon-button`, `mx-select`, `mx-slider`, `mx-scroll-field`, `mx-time-picker`, `mx-text-field` and `mx-multiline-text-field` submit a value under their `name`.
- `mx-button` and `mx-icon-button` submit or reset the form, by their `type`.
- `mx-fab` and `mx-split-button` submit nothing: they only follow a disabled `<fieldset>` around them, as every form-associated component does.

## Page styles and resets

A component's own styles are defaults. A page's rule on a component's element, such as `mx-card { padding: 8px; }`, overrides them, as it overrides a native element's.

A universal reset is such a rule. Tailwind's preflight, for example, sets `margin`, `padding`, `border` and `box-sizing` on every element and on its `::before` and `::after`, and so on the components' elements too. A card loses its padding, a divider its insets and a checkbox its outline. To give the components their own styles back, import the package's restore file after the reset, in the reset's layer:

```css
@import 'tailwindcss';
@import '@ydinjs/material-x/preflight-restore.css' layer(base);
```

With a reset that isn't in a layer, import the file after it, without `layer()`. A rule of your own that names a component's element, such as `mx-card { … }`, still applies with the restore.

## Reduced motion and the document's sheets

Under `prefers-reduced-motion: reduce`, the components' motion takes no time. Loading material-x adds one sheet to `document.adoptedStyleSheets`, with `push`, for that. A page that assigns `document.adoptedStyleSheets` keeps the sheets that it reads from it, material-x's included:

```js
document.adoptedStyleSheets = [...document.adoptedStyleSheets, pageSheet];
```

## Shapes

Material's 35 shapes, from Compose's `MaterialShapes`, are CSS files: `@ydinjs/material-x/shape/<name>.css` defines `--md-shape-<name>` as a `polygon()`. Import the files of the shapes that the page uses, into the document rather than into a shadow root's stylesheet, and clip any element with them:

```css
@import '@ydinjs/material-x/shape/cookie-9-sided.css';

.avatar {
  aspect-ratio: 1;
  clip-path: var(--md-shape-cookie-9-sided);
}
```

The shape fills the element's box, so a box that isn't square stretches it. Every shape has 120 points, so a transition between two of them morphs one into the other. `<name>` is the shape's name in kebab case, with each number as a word of its own, such as `circle`, `clam-shell` or `cookie-9-sided`.

## License

Apache-2.0

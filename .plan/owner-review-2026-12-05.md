## material-x owner review

1. Keep the logic in the constructor when the class has no public methods that need private fields or methods. `TextField` is an example of a class that does need them. This applies to `mx-select` and `mx-menu`.
2. `mx-option` duplicated the logic of the `setAttribute` utility. It should use the existing utility.
3. `formDisabled` and `formReset` look like good candidates for separate controllers in `@ydinjs/core`.
4. There are several unnecessary aliases, such as `const root = host.shadowRoot!;`.
5. `useHostCheckableCore` created a `<button>` programmatically and moved the existing `mx-switch` content into it. Reparenting content this way is strictly forbidden because it makes the DOM structure hard to trace. If `useHostCheckableCore` needs a button as its activator, the component that uses it should provide one in its own template. The name `useHostCheckableCore` could also be clearer about what it does.
6. Under our naming convention, `@packages/material-x/src/menu/menu-item-core.ts` implies an `mx-menu-item-core` custom element.

# The JSDoc of `@ydinjs/core` by the rule: what was taken, and where each fact went

Written by the implementer on 2027-01-01, for [#1295](https://github.com/ausginer/material-x/issues/1295), on `core/jsdoc-1` from `123f97c75`. The contract is [`repo:RD-260`](../decisions/RD-260.md) properties 1 to 6 and 9, and [`documentation.md` §5](../../.agents/docs/documentation.md#5-source-comments). In `@ydinjs/core`, only comments changed. One line of the site's code changed, as [the site's build](#the-sites-build) says.

## What was taken

A JSDoc was taken when it breaks §5.4: its first paragraph doesn't say when one needs the thing, a use that needs several calls has no example, rare cases come before or among what every caller needs, or a fact isn't at its member.

| Declaration | What broke the rule |
| --- | --- |
| `useRovingTabindex` | No example, and the cases of the tab stop's choice before the conditions |
| `RovingTabStopUpdate`, `getCurrent`, `applyTabStop` | They take the facts that are theirs: when to call, when one needs it, and what the component undoes |
| `trackSlottedItems`, `nested` | No example, and the changes that `nested` adds were in the function's text |
| `useARIA`, `setOwnARIA` | Neither said when one needs it, and the two have no example of their use together |
| `useClickActivation` | Each case of a listener was described, and not what the reader does |
| `useFormActivation` | No example with `useClickActivation`, which a correct use needs, and that condition was in the middle |
| `useImplicitSubmission` | The rules of Enter and the way to stop it were in two dense paragraphs |
| `useCSSProps` | No example, and the two conditions were at the end of the remarks |
| `ControlledElement` | It said what it isn't, and not when one needs it. No example |
| `compose` | The example was inside the first sentence, and the conditions of the build were missing |
| `useDisableableLinkable` | The condition to call `useLinkable` and the effects were one paragraph, with no example |
| `useValidatable`, both signatures | The first sentence was about the anchor of the message, and not what the function is for |
| `Typeahead`, `ActiveDescendant`, `AttributeClaimer`, and `set` of the last two | A use needs several calls, and there was no example. Three facts moved to `set` |

`useImplicitSubmission`, `useClickActivation` and `useValidatable` have no example, because one call with the signature's arguments is their whole use.

## What was left

**For later, because an open pull request changes the file.** #1178, on `material-x/date-pickers-1`, changes three files. Their JSDoc stays as it is:

- `attribute.ts`: the converters and their types.
- `controllers/useAttributes.ts`: `useAttributes`, `transfer` and `via`, whose use together has no example.
- `traits/attribute-traits.ts`: `attribute`, `converters` and `Props`.

**Because it follows the rule.** Each is short, says first what the thing is, and its signature shows its use:

- `element.ts`: `use`, `internals`, `ElementController`, `CustomElement`, `CustomElementStatics` and the two types of a restored state.
- `useConnected`, `useFormDisabled`, `useFormReset`, `useFormStateRestore`, `useIntersectionObserver`, `useMutationObserver`, `useResizeObserver` and `useShadowDOM`.
- `RovingAxis`, `RovingEnd`, and the members `getAxis`, `onKeyFocus`, `stopAtEnds` and `onEnd`. `isItem`. `ARIATransformer`. `parseMs` and `CSSVariableError`.
- `composition.ts`: `bound`, `impl` and the types. `trait` too: its use is `@trait` above a class, which a fenced example can't show, because an editor ends the text at the `@`.
- The traits and their `use*` functions in `checkable.ts`, `disableable.ts`, `nameable.ts`, `selectable.ts`, `typeable.ts` and `valuable.ts`, `Linkable`, `useLinkable`, and `Validatable` with its members.
- `utils/DOM.ts` and `utils/runtime.ts`, and the other members of `Typeahead`, `ActiveDescendant` and `AttributeClaimer`, with their constructors.
- `utils/spring.ts`: `Spring` and `startTogether` were done in #1315, and `springTransition` and its two types are short.

A declaration without a JSDoc stays without one. JSDoc on what no other module uses is outside the rule.

## Where each fact went

Each quotation is from the new JSDoc. A script compared each one with its file, with the line breaks taken out.

### `useRovingTabindex`, its options and `RovingTabStopUpdate`

In `packages/core/src/controllers/useRovingTabindex.ts`.

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| C1 | It registers roving focus over the items of a composite, such as a radio group, tabs or a toolbar | `useRovingTabindex` | "Makes the items of a composite, such as a radio group, tabs or a toolbar, one stop of the Tab key" |
| C2 | The items are what `getItems` returns, in tree order, from the host's slots or its shadow tree | `@param getItems` | "Returns the component's items now, in tree order, from the host's slots or its shadow tree." |
| C3 | `getItems` is called at each choice of the tab stop and at each key | `@param getItems` | "It is called at each key and each time the tab stop is chosen." |
| C4 | The hook finds no item in a slot itself and observes nothing | `useRovingTabindex`, conditions | "because the hook observes neither the items nor their attributes. It follows only focus and the host's connection itself." |
| C5 | `trackSlottedItems` gives the function for the elements of a slot | `@param getItems`, the example | "For the elements of a slot, `trackSlottedItems` in `@ydinjs/core/utils/slottedItems.js` gives this function." |
| C6 | When an item can take focus: no `disabled`, and no `hidden` or computed `display: none` on it or up to the host | `useRovingTabindex` | "when it has no `disabled` attribute, and neither it nor an element between it and the host has a `hidden` attribute or a computed `display` of `none`." |
| C7 | A `<slot>` of a page's own element around the host is such an element | `useRovingTabindex` | "the `<slot>` that does so is one of these elements." |
| C8 | That holds with an open and with a closed shadow root | — | It went. The sentence on the `<slot>` is true of both, and the reader does the same in both. |
| C9 | At most one item is the tab stop, with `tabIndex` 0, and every other item has -1 | `useRovingTabindex` | "The hook gives the tab stop `tabIndex` 0 and every other item -1, unless `options.applyTabStop` applies the tab stop." |
| C10 | An element that stops being an item gets back the `tabindex` from before, or none, at the next choice that the component asks for | `RovingTabStopUpdate` | "Without {@link RovingTabindexOptions.applyTabStop}, an element that is no longer an item then gets back the `tabindex` attribute that it had before the hook first wrote on it, or none." |
| C11 | With `applyTabStop`, the component applies the tab stop and the hook writes no `tabindex` | `applyTabStop` | "The hook then writes no `tabindex` on any item and gives none back." |
| C12 | While focus is in an item that can take focus, or in an element slotted into it, that item is the tab stop | `useRovingTabindex` | "is the item that focus is in." And: "An item that can't take focus is passed over" An element slotted into the item is a variant of focus that is in the item. |
| C13 | Otherwise it is the current item, the item that focus was in last, while it is an item, or the first item | `useRovingTabindex` | "it is the current item that `options.getCurrent` returns, else the item that focus was in last, else the first item." |
| C14 | When no item can take focus, it is the first of these three that a computed `display` alone hides, and why | — | It went. The caller does nothing differently for it, because a hidden item can't be reached either way. The comment in `getTabStop` has the reason, and this row keeps the fact. What the caller sees is now said: "when none can, Tab doesn't reach the items." |
| C15 | The tab stop is chosen again when focus enters or leaves an item and when the host connects | `useRovingTabindex`, conditions | "It follows only focus and the host's connection itself." |
| C16 | The component asks for a choice after each change of its items, its current item, an item's `hidden` or `disabled`, and the `hidden` of a `<slot>` that passes items on | `RovingTabStopUpdate`, and a link in the conditions | "Call it after each change of the component's items, of its current item, of an item's `hidden` or `disabled` attribute, and of the `hidden` attribute of a `<slot>` that passes items on." |
| C17 | The calls of one task make one choice, in a microtask, and a call reads no style | `RovingTabStopUpdate` | "The tab stop is chosen in a microtask, once for all the calls of one task, and a call reads no style." |
| C18 | `Home`, `End` and the arrows of `getAxis` move focus, and the arrows wrap | `useRovingTabindex` | "`Home` and `End` move focus to the first and the last item that can take focus. The arrows of `options.getAxis` move it to the previous and the next one, and wrap at both ends unless `options.stopAtEnds` is set." |
| C19 | With `stopAtEnds`, an arrow past an end moves nothing, prevents nothing and calls `onEnd` | `stopAtEnds`, `onEnd`, unchanged | "moves nothing, and its default isn't prevented." And: "Called, when the ends stop, with the end that an arrow key would move past" |
| C20 | A key acts only without a modifier, with its default not prevented, and from inside an item | `useRovingTabindex` | "A key does nothing when it has a modifier (`Shift`, `Alt`, `Ctrl`, `Meta`), when its default is already prevented, or when it doesn't come from inside an item." |
| C21 | A key that moves focus prevents its default, and then calls `onKeyFocus` | `useRovingTabindex`, and `onKeyFocus`, unchanged | "A key that moves focus prevents its default." And: "It is called with the item that a key moved focus to, once focus is on it." |
| C22 | The hook writes no ARIA and changes no selection | `useRovingTabindex`, conditions | "The hook writes no ARIA and changes no selection." |
| C23 | Hide an item with `hidden`: after a style change alone, the keys follow at once and the tab stop only at the next choice | `useRovingTabindex`, conditions | "When a style change alone hides or shows an item, the keys follow it at once, but the tab stop stays as it is until it is chosen again." |
| C24 | The host has an open shadow root when the function is called, also when no item is in it | `@param host` | "It must have an open shadow root when this function is called, also when no item is in it" |
| C25 | `getCurrent` is called with the items each time the tab stop is chosen, except while it goes to a focused item | — | It went. The function only returns the current item, so its caller does the same whenever it is called. `getCurrent` now says what the answer does: "It is the tab stop while focus is in no item, unless it can't take focus." |
| C26 | `applyTabStop` is called once for each item, in order, with whether it is the tab stop | `applyTabStop` | "it is called once for each item, in the items' order, with whether that item is the tab stop." |
| C27 | No call tells `applyTabStop` that an element stopped being an item, and the component undoes what it applied | `applyTabStop` | "The component undoes what the function applied to an element that stops being an item, because no call tells the function of it." |

### `trackSlottedItems` and `nested`

In `packages/core/src/utils/slottedItems.ts`.

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| C28 | It finds the items among the elements that reach the slot, and follows their changes | `trackSlottedItems` | "Finds a component's items among the elements that a page puts in its slot, and tells the component when they change." |
| C29 | When an element reaches the slot, and the `<slot>` that passes it on is no item | `trackSlottedItems` | "An element reaches `slot` when it is assigned to it, or when a `<slot>` of another shadow tree that is assigned to it passes the element on" And: "That `<slot>` is no item." |
| C30 | It is for a component that has no other way to know its items, and serves `useRovingTabindex` | `trackSlottedItems`, the example | "Use it when the component has no other way to know its items" |
| C31 | `onChange` runs after a change of the slot's content, an item's `hidden` or `disabled`, the `hidden` of a passing `<slot>`, and a later definition | `@param onChange` | "after each change of the slot's content, of an item's `hidden` or `disabled` attribute, or of the `hidden` attribute of a `<slot>` that passes elements on, and when a slotted element is defined later." |
| C32 | With `nested`, it also runs for four changes inside the elements' subtrees | `nested` | "when an element is added to or removed from the subtrees of the slot's elements, when a `<slot>` in them passes other elements on, when `hidden` or `disabled` changes on any element in them, and when an element in them is defined later." |
| C33 | A name's definition is awaited at most once at a time, and the wait keeps no element reachable | — | It went. Nobody does anything differently for it, and the comments on `awaited` and on the wait in `read` have it. |
| C34 | Call it while the component is constructed, before the first `slotchange` | `trackSlottedItems` | "Call the function while the component is constructed, before `slot` has its first `slotchange`" |
| C35 | The items are followed for the slot's whole life, also out of the document | `trackSlottedItems` | "They are followed for the slot's whole life, also while the component is out of the document." |
| C36 | `nested` takes the items from the elements and their light-DOM descendants, in tree order | `nested` | "Takes the items from the slot's elements and their light-DOM descendants, in tree order" |
| C37 | A nested `<slot>` stands for what reaches it. Shadow trees are not searched | `nested` | "Shadow trees are not searched. A `<slot>` of a shadow tree among the descendants stands for the elements that reach it, and their descendants." |
| C38 | Give `isItem` with `nested` | `nested` | "Give `isItem` with it: without it, every HTML element is an item." |

### `useARIA` and `setOwnARIA`

In `packages/core/src/controllers/useARIA.ts`.

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| C39 | It copies the `aria-*` attributes from the host to the target | `useARIA` | "Mirrors the `aria-*` attributes that a page writes on a component's host" |
| C40 | A change is written in a microtask, or at the next connect if that is first | `useARIA` | "A later change of the host's attribute is written in a microtask, or when the host connects if that is first." |
| C41 | A call of `setOwnARIA` before the microtask writes the value at once, and the microtask writes it again | — | It went. The same value is written twice, so nobody does anything differently. |
| C42 | It doesn't matter whether the host is connected | `useARIA` | "For a change, it doesn't matter whether the host is connected." |
| C43 | An attribute that the host loses is transformed from `null` | `ARIATransformer`, unchanged | "or `null` if the host doesn't have the attribute." |
| C44 | The host's current attributes are copied on each connect | `useARIA` | "An attribute that the host already has when you call the function is written to `target` when the host connects." And: "each connect writes the host's attributes again." The caller reads `target` after the connect, and writes a value that `setOwnARIA` can't set again after it. |
| C45 | A transformed `null` gives the own value or no attribute. Any other value comes first, whatever the order of the changes | `useARIA`, `setOwnARIA`, `ARIATransformer` | "`target` has it while the mirrored value is `null`." And: "whatever the order in which the two change." And: "or no attribute if there is none." |
| C46 | A value written in another way isn't kept, and the last write stands | `useARIA` | "A value that is written to `target` in another way isn't kept: the last write stands" |
| C47 | A connect doesn't remove what was written to the target after the host's loss, nor an attribute that the host never had | — | It went. These are two cases of "the last write stands", and in both the caller uses `setOwnARIA`. |
| C48 | Attributes outside `aria-*` are ignored | `useARIA` | "Attributes outside the `aria-*` namespace, such as `role`, aren't mirrored." |
| C49 | The transformer runs before each write and is the identity by default | `@param transform` | "Changes each value before it is written" And: "By default, the host's value is written as it is." |
| C50 | `setOwnARIA` keeps the value, which the target has while the mirrored value is `null` | `setOwnARIA` | "The own value is kept, and `target` has it while the mirrored value is `null`." |
| C51 | What the mirrored value is | `setOwnARIA` | "The mirrored value is the transformer's answer, or the host's value if there is no transformer." |
| C52 | Without a mirrored host, the value is written to the target | `setOwnARIA` | "If no host is mirrored to `target`, the value is written to it." |
| C53 | Call `setOwnARIA` after `useARIA` | `setOwnARIA` | "Call it after {@link useARIA}. A value set before is written, but isn't kept." |

### `useClickActivation`

In `packages/core/src/controllers/useClickActivation.ts`.

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| C54 | It replaces a `click` aimed at the host with the control's | `useClickActivation` | "The hook stops it and calls the control's `click()` in its place." |
| C55 | What such a `click` is: the page's `click()` or `dispatchEvent()`, or a `<label>`'s when the host is form-associated | `useClickActivation` | "A `click` is aimed at the host when its target is the host itself." And: "the page's `host.click()` and, when the host is form-associated, its `<label>`" The case of `dispatchEvent()` has the host as its target too. |
| C56 | A `click` from inside the shadow tree passes through unchanged | `useClickActivation` | "A `click` that starts inside the shadow tree, such as a press's, passes through unchanged." |
| C57 | The listener is a capture listener, added when the hook is called, in the constructor, before those that the page adds later | `useClickActivation` | "Call the hook in the host's constructor, so that its listener runs before the ones that the page adds to the host later." |
| C58 | A capture listener runs before it when it is above the host, or added to the host before the call, by the page before an upgrade or by the constructor | `useClickActivation` | "It is a listener above the host, or one added to the host before the hook was called." One sentence is true of the two variants. |
| C59 | The constructor's capture listeners run in the order of their calls | — | It is the platform's rule for listeners. What follows from it is in the row above. |
| C60 | An earlier capture listener sees the `click` and then its replacement | `useClickActivation` | "A capture listener that runs before the hook's gets the `click` at the host first" |
| C61 | Every other listener outside the shadow tree sees the replacement alone, once | `useClickActivation` | "It gets the control's `click` alone, once." |
| C62 | The replacement's `isTrusted` is false, and it has no coordinates, `detail` or modifier keys, also for a pressed `<label>` | `useClickActivation` | "Its `isTrusted` is false, and it has no coordinates, `detail` or modifier keys, also when a person pressed the `<label>`" |
| C63 | A `click` that was canceled before isn't replaced, the control isn't activated, and the later listeners get the canceled `click` | `useClickActivation` | "Cancel the `click` there to keep the control from being activated. The later listeners then get that canceled `click`." |
| C64 | While the control is disabled, its `click()` does nothing and no later listener gets a `click`. An earlier capture listener still does | `useClickActivation` | "While the control is disabled, it gets no `click`, because the control's `click()` does nothing." And: "first, also while the control is disabled." |

### `useFormActivation`

In `packages/core/src/controllers/useFormActivation.ts`.

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| C65 | It acts as a native submit or reset button of the host's form | `useFormActivation` | "Makes a form-associated button host submit or reset the form that it is in, by its `type`, as a native button does." |
| C66 | What each `type` does, with submit as the default and the host as the submitter | `useFormActivation` | "`type="submit"`, the default, requests the submission with the host as its submitter, `type="reset"` resets the form, and `type="button"` does nothing." |
| C67 | The native control can't reach the outer form | `useFormActivation` | "can't do it, because it belongs to no form of the page." |
| C68 | The hook gives `target` a command on itself and acts on it | `@param target` | "Leave its `command` and `commandForElement` alone: the hook sets both, and acts on that command." |
| C69 | It runs after the `click` has finished dispatching, and only if no listener canceled it | `useFormActivation` | "The submission or the reset runs after the `click` has finished dispatching. To stop it, cancel the `click` in any listener." |
| C70 | A `click` aimed at the host reaches `target` through `useClickActivation`, which the component calls | `useFormActivation`, the sentence after the list, the example | "The caller also calls `useClickActivation`, from `@ydinjs/core/controllers/useClickActivation.js`. Without it, a `click` aimed at the host, such as the page's `host.click()`, doesn't reach `target`." |
| C71 | Out of the document, an activation does nothing | `useFormActivation` | "While the host is out of the document, an activation submits and resets nothing." |
| C72 | The form's listener that names the submitter lives only while the submission is requested | — | It went. Nobody does anything differently for it, and the comment in the code has it. |
| C73 | A host that submits is a submit button for `useImplicitSubmission` | `useFormActivation` | "Enter in a host of `useImplicitSubmission` clicks the form's first submit button, and a host that submits is one." |
| C74 | The browser's own implicit submission looks for native buttons alone | `useFormActivation` | "Enter in a native `<input>` of the page doesn't click it, because the browser looks for native buttons alone." |
| C75 | The host is form-associated, and its `type` is optional | `@param host`, unchanged | "Form-associated custom-element host. Its optional `type` field selects the behavior and defaults to `"submit"`." |

### `useImplicitSubmission`

In `packages/core/src/controllers/useImplicitSubmission.ts`.

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| C76 | It submits the form at Enter, as the browser does for a native text field, for a host with one line of typed text | `useImplicitSubmission` | "Submits the host's form when the user presses Enter in the host, as the browser does for a native text field. Use it for a form-associated host with one line of typed text." |
| C77 | A native `<input>` in a shadow tree belongs to no form of the page | `useImplicitSubmission` | "A native `<input>` in a shadow tree belongs to no form of the page, so the browser submits nothing for it." |
| C78 | Enter clicks the first submit button in the order of the controls, and nothing is submitted when it is disabled | `useImplicitSubmission` | "Enter clicks the first one in the order of the form's controls, and submits nothing when that button is disabled." |
| C79 | What a submit button is | `useImplicitSubmission` | "A submit button is a control whose `type` is `"submit"`, except an `<input type="image">`, or a host of `useFormActivation` whose activation submits the form." |
| C80 | Without a submit button, the host is the form's one single-line text field, and a host with a `hidden` target isn't one | `useImplicitSubmission` | "Enter submits the form only when the host is its one single-line text field, native or a host of this hook. A host whose `target` is `hidden` isn't one." |
| C81 | It acts on `keypress`, in a task after it, so `change` comes first | `useImplicitSubmission` | "so the field's `change` comes first." |
| C82 | `preventDefault()` on the `keydown` or the `keypress` stops it, from any listener | `useImplicitSubmission` | "call `preventDefault()` on the `keydown` or the `keypress`, from any listener." |
| C83 | Only a `charCode` of 13 counts | — | It is how the hook tells the keys apart, and the comment in the code has it. Which keys submit is in the next row. |
| C84 | Enter with Shift submits, and with Control in Firefox alone | — | It went. The component does nothing for either key. The comment in the code has the case of Control, and this row keeps the fact. |
| C85 | An Enter without a `keypress`, such as an input method's, submits nothing | `useImplicitSubmission` | "An Enter that the browser gives no `keypress`, such as one that confirms a word of an input method, submits nothing" |
| C86 | When the host is out of the document by then, nothing is submitted | `useImplicitSubmission` | "When the host is out of the document by then, nothing is submitted." |

### `useCSSProps`

In `packages/core/src/controllers/useCSSProps.ts`.

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| C87 | It reads computed CSS variables of the host and parses each | `useCSSProps` | "Gives a component's script the values that its styles keep in CSS variables" And: "They are read and parsed once in a connection" |
| C88 | It uses `getComputedStyle()` | — | It is how the hook reads. What it costs is said: "so the browser doesn't have to compute the style at each use." |
| C89 | They are read at the first call in a connection, and later calls return the same until the host connects again | `@param props` | "They are read at the first call of the returned function in a connection, and a later change doesn't reach the values until the host connects again." |
| C90 | A parser's error is thrown by that call, and the next call reads again | `@returns` | "An error that a parser throws is thrown by that call, and the next call reads again." |
| C91 | The host is connected at the call, and the caller ends its work at the disconnect. Otherwise the style is empty and a parser may throw | `useCSSProps`, the last sentences | "so it ends its work when the host disconnects. On a disconnected host with no values kept, the style is empty, and a parser may throw." |
| C92 | The variables don't depend on the host's state | `@param props` | "Name only variables that don't depend on the host's state." |

### `ControlledElement`

In `packages/core/src/element.ts`.

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| C93 | It passes the lifecycle and attribute callbacks to the registered controllers. The old text named three of the eight | `ControlledElement` | "This class passes each callback to every {@link ElementController} that {@link use} registered" |
| C94 | It has no reactivity of its own | `ControlledElement` | "The class has no reactivity of its own: a change of a property runs nothing." |

### `compose`

In `packages/core/src/traits/composition.ts`.

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| C95 | It names a component's base and its traits, in the constant's type | `compose`, conditions, the example | "The constant's type names the base and the traits, as in the example, because the build reads them there." |
| C96 | One class extends the constant | `compose`, conditions | "One class extends it, and nothing else uses it." |
| C97 | The build replaces the constant with the base and copies the members into the class | `compose` | "The build copies the members into the class" |
| C98 | A later trait's member and the component's own replace a trait's | `compose` | "A later trait's member replaces an earlier trait's of the same name, and the component's own replaces both." |
| C99 | A trait that composes other traits passes its bound and gets it back | `compose` | "A trait that composes other traits passes its bound, and gets the bound back." |
| C100 | It throws in a module that wasn't built | `@throws`, unchanged | "When `base` isn't a bound: the module wasn't built." |

### `useDisableableLinkable`

In `packages/core/src/traits/linkable.ts`.

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| C101 | It gives an anchor a disabled treatment and returns the function that turns it on and off | `useDisableableLinkable` | "Makes a shadow-DOM anchor behave as a disabled link, and returns the function that turns this on and off." |
| C102 | The caller calls it with the host's disabled state, from each of its sources | `useDisableableLinkable`, conditions | "It calls the returned function with the host's disabled state from all of its sources" |
| C103 | Call it after `useLinkable` | `useDisableableLinkable`, conditions | "It calls {@link useLinkable} first." |
| C104 | While disabled, the anchor has no `href` and no `tabindex`, `role="link"` and the own `aria-disabled` | `@param target` | "it has no `href` and no `tabindex` then, and its `role` is `link`." And: "Leave its own `aria-disabled` to the returned function." |
| C105 | Each `click` on the anchor is stopped and its default prevented | `useDisableableLinkable` | "each `click` on it is stopped and its default prevented." |
| C106 | It can't take focus from a press, Tab or `focus()` | `useDisableableLinkable` | "the anchor can't take focus, from a press, <kbd>Tab</kbd> or `focus()`" |
| C107 | The role keeps it a link, so a host's `aria-label` names it and `aria-disabled` applies | `useDisableableLinkable` | "It is still a link to assistive technology, so a host's `aria-label` names it, and it is announced as disabled." |
| C108 | On re-enable, the anchor gets the host's `href` and its `tabindex` from before, and loses the role and the own `aria-disabled` | `@param target` | "When it is enabled again, it gets the host's `href` and the `tabindex` that it had before, and loses the `role`." |
| C109 | A host's `aria-disabled` is `useARIA`'s | `@param target` | "A host's `aria-disabled` reaches it through `useARIA`." |
| C110 | An enabled anchor without `href` has no link role, as a plain `<a>` | — | It went. It is what a plain `<a>` does, and the hook changes nothing of it. |

### `useValidatable`, both signatures

In `packages/core/src/traits/validatable.ts`.

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| C111 | The target, or `anchor`, is where the reported message points | both | "points the validation message that the browser reports at that control." And: "points the validation message that the browser reports at `anchor`." |
| C112 | The own `aria-invalid` and `aria-required` are `"true"` while `error` and `required` are set | the first | "It sets the component's own `aria-invalid` to `"true"` while `error` is set, and its own `aria-required` to `"true"` while `required` is set." |
| C113 | With `useARIA`, a host's attribute comes first | the first | "a host's `aria-invalid` or `aria-required` comes first." |
| C114 | For an element that is its own control, the internals carry the two | the second | "It sets the internals' `ariaInvalid` to `"true"` while `error` is set, and their `ariaRequired` to `"true"` while `required` is set." |
| C115 | The host's attributes come before the internals | the second | "attributes come first, as the platform reads an attribute before the internals." |
| C116 | It sets no custom state | both | "It sets no custom state, so a component that styles one sets it itself." |

### `Typeahead`

In `packages/core/src/utils/Typeahead.ts`.

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| C117 | The three rules of a string, a match and a repeated character | `Typeahead`, unchanged | "is the characters typed less than `delay` milliseconds apart." And: "is the first item whose label starts with the string, case insensitively" And: "moves through the items whose label starts with that character" |
| C118 | The caller decides which keys are characters, and reads `isTyping` before a space activates | `Typeahead`, unchanged, the example | "The caller decides which keys are characters." |

### `ActiveDescendant` and `set`

In `packages/core/src/utils/ActiveDescendant.ts`.

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| C119 | It is for a widget whose focus stays on one element | `ActiveDescendant` | "The active item of a composite widget whose focus stays on one element" |
| C120 | The owner has the active item as its `ariaActiveDescendantElement`, or none | `ActiveDescendant`, `@param owner` | "Each change gives the active item to the focused element as its `ariaActiveDescendantElement`" And: "The focused element, or its `ElementInternals`, that has the active item as its active descendant." |
| C121 | Navigation is clamped and doesn't wrap | `move`, unchanged | "stops at the first and the last." |
| C122 | Each change scrolls the item into the container's view, and no ancestor or page | `ActiveDescendant` | "It scrolls the container alone, and no ancestor of it or the page." |
| C123 | The caller owns the items, their order and which can be active | `ActiveDescendant`, conditions | "which ones exist, their order, and which can be active, such as the enabled ones." |
| C124 | The container scrolls in its block axis, from top to bottom | `ActiveDescendant`, conditions | "The container scrolls in its block axis, from top to bottom." |
| C125 | A scale of the container is read, so the item is revealed where the end of the transition shows it | `set` | "It can be called while an opening transition scales the container: the item is in view when the transition ends." |

### `AttributeClaimer` and `set`

In `packages/core/src/utils/AttributeClaimer.ts`.

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| C126 | It writes only while the owner hasn't written | `AttributeClaimer` | "only while that owner gives them no value." |
| C127 | What an own value is, and that someone else's is never written over or removed | `AttributeClaimer` | "A value that someone else wrote is never written over or removed." |
| C128 | After someone else removes an attribute, a later `set` writes it again | `AttributeClaimer`, `set` | "An attribute that someone else removed is written again by the next {@link set} that gives it a string" And: "So an attribute that someone else removed is written again." |
| C129 | How it differs from `setOwnARIA` | `AttributeClaimer` | "For the attributes that a host mirrors to an element of its own shadow tree, use `setOwnARIA`" |
| C130 | One instance per element, and `release` at the end | `AttributeClaimer` | "The caller creates one instance per element, and calls {@link release} when the claims end." |
| C131 | Another writer's change earlier in the same task is seen, and so is one that the element makes in reaction to a write | — | It went. These are two variants of "anyone else writes or removes that attribute", and the caller does the same in both. The comments on `#write` and `#disownReactions` have them. |

## What the old text didn't say

| The new text | What shows it |
| --- | --- |
| `useRovingTabindex`: when no item can take focus, Tab doesn't reach the items | An item that can't take focus is disabled or isn't rendered |
| `trackSlottedItems`: a `slotchange` alone doesn't tell of an item that is disabled later | The second row of the probe |
| `useFormActivation`: leave the `command` and `commandForElement` of `target` alone | The code sets both and listens for that command |
| `ControlledElement`: an override calls `super`'s callback | The row of `ControlledElement`: without it, the controller doesn't run |
| `compose`: the constant is at the top level, isn't exported and has no other use | [The plugin's document](../../.agents/docs/trait-flattener-plugin.md) |
| `useDisableableLinkable`: write no `href`, `tabindex` or `role` while the anchor is disabled | The code gives back the values from before the disable, and removes the role |
| `useDisableableLinkable`: what happens when `useLinkable` is called second | The [review's readings](../reviews/core-jsdoc-1/checks/readings.txt): the disabled anchor gets the `href` and takes focus |
| `ActiveDescendant`: the caller shows which item is active | The class writes no class, state or style on an item |

## The witnesses

- **The examples:** `.scripts/checks/jsdoc-examples.ts` ends without an error. The [probe](probes/examples.browser.test.ts.txt) has the 11 examples, copied by a script without their imports, and its 12 rows pass in Chromium ([output](checks/examples.txt)). The twelfth row reads what the listeners of `useClickActivation` get. It ran as a file of `packages/core/tests/` and isn't kept there.
- **Comments alone:** the [comparison](probes/same-build.mjs.txt) of core's build from `123f97c75` and from this branch finds the 68 JavaScript and declaration files equal without comments, and finds a difference when one number is changed ([output](checks/same-build.txt)).
- **What an editor shows:** the [hover](checks/hover.txt) on the built declarations gives the whole text before the tags for each of the 22 JSDoc ([probe](probes/hover.mjs.txt), [names](probes/hover-names.json.txt)). TypeDoc ends with 0 errors and 10 warnings, and none names a declaration that changed here in its text.
- `fmt`, `lint` and `typecheck` of core pass.

## The site's build

At `e039cace7` the site's build stopped at Home, `/material-x`, with `ENOENT` on `packages/core/element.ts`, in [run 53077581952](https://github.com/ausginer/material-x/actions/runs/53077581952). Home counts the third-party packages that the built JavaScript imports, and `packages/site/src/home/dependencies.ts` followed each `import('…')` in a built file, also one in a comment. The types on the fences of six examples, such as `given host: import('../element.ts').ControlledElement`, are in the built comments, and no built file `element.ts` exists.

The JSDoc stays as it is, because the fence's type is the form that `documentation.md` §5.4 asks for. The site now leaves out an `import()` on a comment's line.

- **The row** is HM2's _"should count each package that a build imports, directly or through core, once"_. Its fixture, `packages/site/tests/fixture/packages/core/element.mjs`, now has such an example, which names `comment-party`. The old expression counts `comment-party` as a third package there and throws the `ENOENT` on the real builds. The new one finds the two packages of the fixture, and none in the real builds.
- **The site's rows:** the four files that read Home, the components' pages, the descriptions and the output pass in Chromium, 412 rows, on a fresh build. A run of all rows was stopped before its end, because the machine was under a load of 30 to 50. Four rows had failed in it by then: two of FN3, which allow 1 s, one of RM11, after 4 s, and one of PL-7, at its limit of 240 s. They weren't run again alone, so `verify` decides them.
- **The limits:** a comment that follows code on its line is still read, so the count could be too high. An `import()` in code whose line starts with a comment or with `*`, as in `/* lazy */ const a = import('x')`, is left out, so the count could be too low. No built file has such a line, and HM2's row of the real builds reads the imports with a parser, so it would fail.

## The answers to the feature proof

The [feature proof](../reviews/core-jsdoc-1/feature-proof-claude.md) of `40d34272b` has seven findings. Each one is right and is repaired. The tables above have the repaired text.

| Finding | The repair |
| --- | --- |
| `reviewer-1` | `RovingTabStopUpdate` limits the `tabindex` that an element gets back to a component without `applyTabStop`, and says that the component undoes what `applyTabStop` applied |
| `reviewer-2` | The class `AttributeClaimer` says that the next `set` writes a removed attribute again, and how the caller keeps it removed. Its first sentence says "gives them no value", because "hasn't written them" was wrong after a removal too |
| `reviewer-3` | The conditions on `target` in `useFormActivation` and `useDisableableLinkable`, and on `props` in `useCSSProps`, are in their `@param`. The lists of the other changed JSDoc have no condition on one parameter of a function. Those of the class `ActiveDescendant` stay there, because §5.4 has a constructor link to its class for the conditions |
| `reviewer-4` | `useDisableableLinkable` says what the other order does |
| `reviewer-5` | Two sentences went: C84 and C131. C44 went too, and is back for `reviewer-8` |
| `reviewer-6` | Both sentences say that the function tells the hook to choose the tab stop again |
| `reviewer-7` | The pull request's description names the site's expression and its fixture |

On the repaired text, core's build is equal to the one from `123f97c75` without comments, the examples type-check, and the [hover](checks/hover.txt) gives each text whole. The site builds from an empty content store. No example changed, so the probe didn't run again.

## The answer to the recheck

The [recheck](../reviews/core-jsdoc-1/recheck-claude.md) of `bdc5ffad7` has one finding, `reviewer-8`. It is right and is repaired, and the rows C40, C42, C44 and C46 have the repaired text.

- **When to read `target`:** an attribute that the host already has is written when the host connects, and the caller reads `target` after that. The microtask, and the statement that the connection doesn't matter, are now said of a later change alone.
- **When to write to `target`:** each connect writes the host's attributes again, and a value that `setOwnARIA` can't set, such as element references, is written again after each connect and each change of the host's attribute. `useTextFieldARIA` in `material-x` does both.

Only comments changed: `useARIA.ts` is equal to the one of `813458112` without them. The recheck's probe has read the behavior that the text describes, so no probe ran again. The examples type-check, `fmt`, `lint` and `typecheck` of core pass, and the [hover](checks/hover.txt) gives the text whole.

## An observation outside the unit

`useCheckable` says that it wires the host's `checked` to the target. For a target that isn't an `<input>`, the code follows the host's `aria-checked` instead, and `checked` does nothing. No package calls the function. Its text and its code stay as they are here, because which of the two is wrong is a question of behavior.

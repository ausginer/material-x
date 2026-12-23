# The text of `accessibility.md` for #950

For the pull request of project documents that completes #950's property 5. Read against `main` at `be900149d`, where each old text below occurs once. The text is true once the unit's pull request is on `main`.

## 1. Button, _Fulfilled requirements_, the bullet on the host's `aria-*` attributes. Its last sentence.

Old:

```md
Every native container of the package that is a `<button>` or an `<a>` does the same, except the chips, as their section says.
```

New:

```md
Every native container of the package that is a `<button>` or an `<a>` does the same, and the input chip does it for one of its two buttons, as the Chips section says.
```

## 2. Chips, _Fulfilled requirements_, a new bullet after this one, which stays.

The two bullets:

```md
- `disabled` sets the native `disabled` of the chip's buttons.
- A name or a description that the page gives a chip, by `aria-label`, `aria-labelledby` or `aria-describedby` or by the two element properties, reaches the chip's button, as in the Button section. So does the text of a tooltip around it. In an input chip, that is the primary button, and the remove button has none of them. With `removeonly`, the description is the remove button's, and `removelabel` alone names it (`src/chip/ChipCore.ts`, `src/chip/hooks/useButtonARIA.ts`, `src/core/utils/useARIAReferences.ts`; `tests/core/utils/useARIAReferences.browser.test.ts`, `tests/chip/chip.browser.test.ts`).
```

## 3. Chips, _Missing requirements_. This bullet goes.

Old:

```md
- **`aria-labelledby` and `aria-describedby` on a chip don't reach its button** ([#950](https://github.com/ausginer/material-x/issues/950)). The chips copy their ids into the shadow tree, where they don't resolve, so the button keeps the label's name. The text of a tooltip around a chip doesn't describe the button either. An `aria-label` does reach it, the primary button in an input chip (`src/chip/ChipCore.ts`, `src/chip/input-chip.ts`).
```

No text takes its place.

## 4. Tooltips, _Fulfilled requirements_, the first bullet. This sentence.

Old:

```md
The text reaches the node that takes focus of every focusable element of the package except the chips, and in a split button the leading button's.
```

New:

```md
The text reaches the node that takes focus of every focusable element of the package. In a split button, that is the leading button, and in an input chip the primary button, or the remove button with `removeonly`.
```

## 5. Tooltips, _Missing requirements_. This bullet goes.

Old:

```md
- **The description doesn't reach the control of a chip** ([#950](https://github.com/ausginer/material-x/issues/950)).
```

No text takes its place.

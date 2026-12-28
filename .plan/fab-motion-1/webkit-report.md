# The report to WebKit, ready to paste

The owner sends it at <https://bugs.webkit.org/enter_bug.cgi?product=WebKit>, component _Animations_, with [`webkit-report-page.html`](webkit-report-page.html) attached. One web search on 2026-12-28 found no report of it. The nearest ones are 236197, on logical properties in `transition-property`, and 310435, on logical shorthands with `var()` and `revert`.

## Title

A transition of a logical property with var() jumps to its end value while a registered custom property of the same element is in transition

## Text

```text
While a registered custom property of an element is in transition, some other
transitions of that element draw their end value at once. They draw the right
value again as soon as the custom property's transition has ended.

STEPS TO REPRODUCE
1. Open the attached page.
2. Read the values that it prints after 1 second.

Each box moves a length from 100px to 300px in 2 seconds, with linear easing.
In B, D and E, a registered <number>, --n, moves too. Nothing reads --n.

  A  inline-size: var(--size)
  B  inline-size: var(--size), and --n moves
  C  margin-left: var(--size), with a constant padding: var(--constant)
  D  margin-left: var(--size), with a constant padding: var(--constant),
     and --n moves
  E  width: var(--size), and --n moves

EXPECTED
About 200px in each box.

ACTUAL
About 200px in A, C and E, and 300px, the end value, in B and D.

Chromium 158 and Firefox 159 draw about 200px in each box.

WHEN IT HAPPENS, AS FAR AS WE READ IT
- A logical property that moves, such as inline-size or margin-inline-start,
  whose value before or after the change has a var(). With literal values on
  both sides it moves as it should.
- A padding shorthand with a var() of which only one side moves. When all four
  sides move, it moves as it should.
- A physical property, such as margin-left or padding-left, on an element that
  also has a constant padding or padding-inline-start with a var(). Without
  that declaration it moves as it should.
- width, column-gap, opacity and color with a var() move as they should, each
  on an element with no such declaration.

WORKAROUND
Register the length itself as a custom property, and give that property the
transition in place of the one that reads it.

VERSION
Playwright's WebKit 27.2 on Linux. We haven't read it in Safari.
```

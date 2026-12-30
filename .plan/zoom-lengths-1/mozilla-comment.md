# The comment for Mozilla, ready to paste

Mozilla has the fault already: [bug 2105683](https://bugzilla.mozilla.org/show_bug.cgi?id=2105683), _A registered `<length>` custom property set in em is zoomed twice under CSS zoom when substituted into calc()_, opened 2026-12-15, NEW on 2026-12-28. It names `em` and `calc()`, and the fault needs neither. So the owner sends a comment on that bug and no new report, with [`mozilla-page.html`](mozilla-page.html) attached.

## Text

```text
This needs neither em nor calc(). It also happens with a length in px, with a
plain var(), and with the syntax <length-percentage>.

STEPS TO REPRODUCE
1. Open the attached page. It has four boxes in a section with zoom: 1.5, and
   each is 100px wide before the zoom.
2. Read the widths that it prints.

EXPECTED
150px for each box.

ACTUAL, in Firefox 159.0
  literal width: 100px                       150px
  var() of an unregistered property          150px
  var() of a registered <length>             225px
  var() of a registered <length-percentage>  225px

Chromium 158.0.8127.18 and WebKit 27.2 give 150px for each box. All three are
Playwright's builds on Linux.

WHY IT MATTERS TO US
We register lengths so that a transition can move them. On a page with a zoom,
the buttons, the list items and the switches of our component library got the
wrong size or corners in Firefox. The workaround is to register a <number>,
calc(<length> / 1px), and to multiply it by 1px where it is used.
```

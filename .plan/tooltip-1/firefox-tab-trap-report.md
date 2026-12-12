# Draft: a Firefox bug report on Tab past a slotted shadow host of `display: contents`

**A draft for the owner to file, written by the architect on 2026-12-10 for #680 from [`anchor-trap-min`](probes/anchor-trap-min.browser.test.ts.txt)'s reduction and the other probes' [readings](checks/anchor-ruling.txt) and [readings](checks/anchor-host.txt).** Nothing is posted upstream. The readings come from Playwright's Firefox 159, in Vitest's frame. The owner reproduces the test case in a released Firefox, by hand, before filing it. The suggested component is _Core :: DOM: UI Events & Focus Handling_.

---

**Summary:** Tab can't leave a focusable shadow host of `display: contents` that is slotted into another shadow host of `display: contents`

**Steps to reproduce:**

1. Open the test case below.
2. Click _Before_, and press Tab: focus moves to _Inner_.
3. Press Tab again.

**Expected:** focus moves to _After_, as in Chromium 158 and WebKit 27.2.

**Actual:** focus stays on _Inner_. Each further Tab keeps it there, and Shift+Tab moves to _Before_. With two inner hosts in the outer host's slot, Tab moves from the first to the second, then back to the first, and repeats.

**Test case:**

```html
<!doctype html>
<button>Before</button>
<outer-host><inner-host></inner-host></outer-host>
<button>After</button>
<script>
  customElements.define(
    'inner-host',
    class extends HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: 'open' }).innerHTML =
          '<style>:host { display: contents; }</style><button>Inner</button>';
      }
    },
  );
  customElements.define(
    'outer-host',
    class extends HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: 'open' }).innerHTML =
          '<style>:host { display: contents; }</style><slot></slot>';
      }
    },
  );
</script>
```

**What changes it, read in Firefox 159:**

- **Focus leaves the inner host normally** when the outer host is `display: inline`, `block`, `inline-flex` or `inline-grid`, when the outer element is a `<span>` of `display: contents` without a shadow root, or when the inner host is not in another host.
- **It is trapped whether or not either shadow root has `delegatesFocus`.**
- **It is trapped wherever the slot is in the outer shadow tree:** directly in the shadow root, in a `<div>` of `display: contents`, `block` or `flex`, in a `<button>`, in an `<a href>`, in an open `<dialog>`, and as a slot of `display: inline`. A popover element after the slot doesn't change it.

**Notes:** a library that wraps a control in a shadow host of `display: contents`, so that the control is the page's layout item, and nests such hosts, gets this trap in Firefox alone. We found no existing report of it. The search results put focus navigation through frameless shadow hosts near bug 1430701, and we haven't read that bug's state.

---

**For the owner, not for the report:** in the same Firefox, the package's own `mx-search-bar`, `mx-button`, `mx-search-view` and `mx-dialog`, whose hosts are `display: contents`, don't trap Tab past two slotted `mx-icon-button` elements, while the test case's hosts do with the same slot structure. The architect didn't find the difference, and the report doesn't need it.

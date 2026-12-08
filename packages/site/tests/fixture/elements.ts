/**
 * The fixture's own custom elements, for the cases that no material-x element
 * has on the site's pages.
 */

/** A sheet with `text`, as material-x gives its sheets theirs. */
function sheetOf(text: string): CSSStyleSheet {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(text);
  return sheet;
}

/**
 * Opens a popover of its own root on its connection, as `mx-top-app-bar`
 * opens its scroll sentinel, which draws nothing.
 */
export class Pop extends HTMLElement {
  readonly #tip: HTMLElement;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.adoptedStyleSheets = [
      sheetOf(
        '[popover]{visibility:hidden;inset:auto;width:10px;height:10px;margin:0;padding:0;border:0}',
      ),
    ];
    root.innerHTML = '<div class="tip" popover="manual">tip</div>';
    this.#tip = root.querySelector('.tip')!;
  }

  connectedCallback(): void {
    this.#tip.showPopover();
  }
}

/**
 * A link whose sheet holds a declaration that Chromium doesn't parse, a
 * grouping rule and a rule keyed on its custom state, which it writes in its
 * constructor.
 */
export class Odd extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open', delegatesFocus: true });
    root.adoptedStyleSheets = [
      sheetOf(
        ':host{display:block;-moz-osx-font-smoothing:grayscale}' +
          ':host(:state(on)){color:rgb(200,0,0)}' +
          '@media (width >= 0){a{text-decoration:none}}',
      ),
    ];
    root.innerHTML = '<a part="impl" href="#odd">odd</a>';
    this.attachInternals().states.add('on');
  }
}

/**
 * Writes its custom state in a later task, so that the layout after the
 * definition's microtasks differs from the one before (PL-4's witness).
 */
export class Late extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.adoptedStyleSheets = [
      sheetOf(
        ':host{display:block;width:20px;height:20px}' +
          ':host(:state(late)){width:40px}',
      ),
    ];
    const internals = this.attachInternals();
    setTimeout(() => {
      internals.states.add('late');
    });
  }
}

customElements.define('x-pop', Pop);
customElements.define('x-odd', Odd);
customElements.define('x-late', Late);

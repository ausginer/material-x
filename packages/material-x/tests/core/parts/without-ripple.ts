import template from './ripple-host.tpl.html' with { type: 'html' };

/** A host over the same template, whose class lists no part. */
export class WithoutRipple extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(
      template.content.cloneNode(true),
    );
  }
}

customElements.define('test-without-ripple', WithoutRipple);

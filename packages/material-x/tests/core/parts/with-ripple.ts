import { withParts } from '@ydinjs/core/parts.js';
import { $ripple } from '../../../src/core/animations/ripple/ripple.ts';
import template from './ripple-host.tpl.html' with { type: 'html' };

/** A host whose class lists the ripple's part. */
@withParts($ripple)
export class WithRipple extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(
      template.content.cloneNode(true),
    );
  }
}

customElements.define('test-with-ripple', WithRipple);

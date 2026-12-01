// oxlint-disable typescript/prefer-optional-chain, typescript/no-unsafe-call, typescript/no-unsafe-member-access -- the brand install and the converters as the build emits them
import {
  Num,
  setAttribute as __mxflat_setAttribute,
} from '@ydinjs/core/attribute.js';

// Another package's built JavaScript of a layer (b) trait, as its own build
// emits it: the converter table and observedAttributes hoisted and exported
// under their build-only names, and the brand installed as a static method.
const __mxflat_converters_Openable__f78120b2 = { count: Num };
const $openable = Symbol('Openable');
const __mxflat_Openable_observedAttributes_ce5e9b1a = ['count'];

class Openable {
  static observedAttributes = __mxflat_Openable_observedAttributes_ce5e9b1a;

  static [Symbol.hasInstance](o) {
    return o != null && o[$openable] === true;
  }

  get count() {
    return Num.from(this.getAttribute('count'));
  }

  set count(value) {
    __mxflat_setAttribute(this, 'count', Num.to(value));
  }
}

export {
  $openable,
  Openable,
  __mxflat_converters_Openable__f78120b2,
  __mxflat_Openable_observedAttributes_ce5e9b1a,
};

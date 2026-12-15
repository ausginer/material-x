// A build that imports one third-party package directly and through core, and
// another through core alone.
import { element } from '@ydinjs/core/element.js';
import { label } from './label.mjs';

export default element(label);

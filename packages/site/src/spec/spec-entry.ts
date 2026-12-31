/**
 * The spec page's entry (`repo:RD-162` properties 4 and 5): the toolbar and its
 * controls, the filter's and the status's elements, and the page's scripts. The
 * card's element is the site entry's, which the Roadmap page also uses.
 */
import '@ydinjs/material-x/button-group/connected-button-group.js';
import '@ydinjs/material-x/button/button.js';
import '@ydinjs/material-x/button/link-icon-button.js';
import '@ydinjs/material-x/button/switch-button.js';
import '@ydinjs/material-x/snackbar/snackbar.js';
import '@ydinjs/material-x/text-field/text-field.js';
import '@ydinjs/material-x/toolbar/docked-toolbar.js';
import { setUpTokenCopy } from './token-copy.ts';
import { setUpTreeFilter } from './tree-filter.ts';
import { setUpView } from './view.ts';

setUpView(document);
setUpTokenCopy(document);
setUpTreeFilter(document);

/**
 * The spec page's entry (`repo:RD-162` properties 4 and 5, `repo:RD-288`): the
 * toolbar and its controls, the elements of the filter, the status, the previous
 * and the next page and the tree's button, and the page's scripts. The agents'
 * card's element is the site entry's, which the Roadmap page also uses.
 */
import '@ydinjs/material-x/button-group/connected-button-group.js';
import '@ydinjs/material-x/button/button.js';
import '@ydinjs/material-x/button/link-icon-button.js';
import '@ydinjs/material-x/button/switch-button.js';
import '@ydinjs/material-x/card/link-card.js';
import '@ydinjs/material-x/snackbar/snackbar.js';
import '@ydinjs/material-x/text-field/text-field.js';
import '@ydinjs/material-x/toolbar/docked-toolbar.js';
import { setUpSectionMark } from './section-mark.ts';
import { setUpTokenCopy } from './token-copy.ts';
import { setUpTreeControls } from './tree-controls.ts';
import { setUpTreeFilter } from './tree-filter.ts';
import { setUpView } from './view.ts';

setUpView(document);
setUpTokenCopy(document);
setUpTreeFilter(document);
setUpSectionMark(document);
setUpTreeControls(document);

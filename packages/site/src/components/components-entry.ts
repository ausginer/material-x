/**
 * The entry of `/material-x/components/` and of the component pages
 * (`repo:RD-172` property 15): the material-x elements that the pages draw, the
 * previews and the instances included, and the filter, the playground, the copy
 * buttons, the page tree's two controls and the opening of the extended FABs in
 * an entry's own rows. The page inlines the section bar's script. The chrome's entry defines the chrome's
 * elements, `mx-card` and `mx-icon` among them.
 */
import '@ydinjs/material-x/badge/badge.js';
import '@ydinjs/material-x/bottom-sheet/bottom-sheet.js';
import '@ydinjs/material-x/button-group/button-group.js';
import '@ydinjs/material-x/button-group/connected-button-group.js';
import '@ydinjs/material-x/button/button.js';
import '@ydinjs/material-x/button/link-icon-button.js';
import '@ydinjs/material-x/button/split-button.js';
import '@ydinjs/material-x/button/switch-button.js';
import '@ydinjs/material-x/button/switch-icon-button.js';
import '@ydinjs/material-x/card/link-card.js';
import '@ydinjs/material-x/carousel/carousel.js';
import '@ydinjs/material-x/carousel/carousel-button-item.js';
import '@ydinjs/material-x/checkbox/checkbox.js';
import '@ydinjs/material-x/chip/chip-set.js';
import '@ydinjs/material-x/chip/filter-chip.js';
import '@ydinjs/material-x/date-picker/modal-date-picker.js';
import '@ydinjs/material-x/dialog/dialog.js';
import '@ydinjs/material-x/divider/divider.js';
import '@ydinjs/material-x/fab/fab.js';
import '@ydinjs/material-x/fab-menu/fab-menu.js';
import '@ydinjs/material-x/list/list.js';
import '@ydinjs/material-x/list/list-button-item.js';
import '@ydinjs/material-x/list/list-item.js';
import '@ydinjs/material-x/loading-indicator/loading-indicator.js';
import '@ydinjs/material-x/menu/menu.js';
import '@ydinjs/material-x/menu/menu-item.js';
import '@ydinjs/material-x/progress-indicator/circular-progress-indicator.js';
import '@ydinjs/material-x/progress-indicator/linear-progress-indicator.js';
import '@ydinjs/material-x/radio/radio.js';
import '@ydinjs/material-x/scroll-field/scroll-field.js';
import '@ydinjs/material-x/select/option.js';
import '@ydinjs/material-x/select/select.js';
import '@ydinjs/material-x/side-sheet/side-sheet.js';
import '@ydinjs/material-x/slider/slider.js';
import '@ydinjs/material-x/snackbar/snackbar.js';
import '@ydinjs/material-x/switch/switch.js';
import '@ydinjs/material-x/tabs/link-tab.js';
import '@ydinjs/material-x/tabs/link-tabs.js';
import '@ydinjs/material-x/tabs/tab.js';
import '@ydinjs/material-x/tabs/tab-panel.js';
import '@ydinjs/material-x/tabs/tabs.js';
import '@ydinjs/material-x/text-field/text-field.js';
import '@ydinjs/material-x/toolbar/floating-toolbar.js';
import '@ydinjs/material-x/tooltip/tooltip.js';
import { setUpTokenCopy } from '../spec/token-copy.ts';
import { setUpTreeControls } from '../spec/tree-controls.ts';
import { setUpPlayground } from './playground.ts';
import { setUpStatusFilter } from './status-filter.ts';
import { setUpUnfolding } from './unfolding.ts';

setUpStatusFilter(document);
setUpPlayground(document);
setUpTokenCopy(document);
setUpTreeControls(document);
setUpUnfolding(document);

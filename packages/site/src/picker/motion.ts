/*
 * The motion of the picker's popover, which is `mx-menu`'s, from tproc's
 * springs (`repo:RD-244` property 4). The build runs this module and gives
 * `picker.ts` its text as `PICKER_MOTION_CSS`, because a script that imported
 * tproc's module would hold every spring of it.
 */
import motion from '@ydinjs/tproc/default/motion-effects.js';

/** The custom properties that `picker.styles.css` reads. */
export function renderPickerMotion(): string {
  return `.picker {
  --picker-fade-duration: ${motion['expressive.fast-effects.duration']};
  --picker-fade-easing: ${motion['expressive.fast-effects']};
  --picker-growth-duration: ${motion['expressive.fast-spatial.duration']};
  --picker-growth-easing: ${motion['expressive.fast-spatial']};
}
`;
}

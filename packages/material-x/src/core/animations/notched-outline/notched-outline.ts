import { definePart, type Part } from '@ydinjs/core/parts.js';
import notchedOutlineTemplate from './notched-outline.tpl.html' with { type: 'html' };

/**
 * The notched outline's element, `<div class="notched-outline">` with its
 * three sections, which a template places with `<!--#notched-outline-->` and
 * the class lists with `@withParts($notchedOutline)`.
 */
export const $notchedOutline: Part<'notched-outline'> = definePart(
  'notched-outline',
  notchedOutlineTemplate,
);

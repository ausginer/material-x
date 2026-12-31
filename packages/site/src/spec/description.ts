import type { SpecPage } from './copy.ts';

/** The sentence is Google's, and a link's preview is read without the page. */
const NOTICE =
  "Material Design 3's guidance, by Google LLC, copied under CC BY 4.0, modified.";

/** The description of a page of the spec copy (`repo:RD-240` property 2). */
export function describePage({ sentence }: SpecPage): string {
  return `${sentence}${/[.!?]$/u.test(sentence) ? '' : '.'} ${NOTICE}`;
}

import { HEADING } from '../home/heading.ts';

/** The picture of every page's link preview, which the build draws. */
export const PICTURE: Readonly<{
  /** The path under the base. */
  path: string;
  width: number;
  height: number;
  alt: string;
}> = {
  path: 'link-preview.png',
  width: 1200,
  height: 630,
  alt: `The name ydinjs, the heading “${HEADING.join(' ')}” and the ydinjs mark, nested rounded squares around a dot, on a rounded plate`,
};

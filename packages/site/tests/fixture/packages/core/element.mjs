import 'other-party';
import 'third-party';

/**
 * The type in this comment isn't an import of the build.
 *
 * ```ts given host: import('comment-party').Host
 * element(host);
 * ```
 */
export const element = (label) => label;

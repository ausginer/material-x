/**
 * Where a line of a component page's table may break (#851): after each dot of
 * a token's name, after each slash of an import path, and where the browser
 * breaks a line itself, at a space and after a hyphen.
 */

/** After each dot of a token's name, which starts with `md.`. */
const NAME_BREAK = /(?<=\bmd(?:\.[\w-]+)*\.)(?=[\w-])/u;

/** After each slash of an import path. */
const PATH_BREAK = /(?<=\/)(?=\S)/u;

/**
 * `text` as its parts between the breaks that the browser doesn't make: after
 * the dots of its tokens' names, or after the slashes of its import path when
 * `isPath` is true.
 */
export function cutAtBreaks(text: string, isPath = false): string[] {
  return text.split(isPath ? PATH_BREAK : NAME_BREAK);
}

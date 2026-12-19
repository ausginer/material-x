/**
 * Where a line of a component page's table may break (#851): after each dot of
 * a token's name, after each slash of an import path, and at each space. A
 * word with a hyphen keeps to one line, because a line would otherwise also
 * break after its hyphen.
 */

/** A run of a cell's text that keeps to one line. */
export type Segment = Readonly<{
  text: string;
  /** Whether it holds a hyphen, so the page keeps it whole. */
  whole: boolean;
  /** Whether a line may break before it, with no space there. */
  breakBefore: boolean;
}>;

/** After each dot of a token's name, which starts with `md.`. */
const NAME_BREAK = /(?<=\bmd(?:\.[\w-]+)*\.)(?=[\w-])/u;

/** After each slash of an import path. */
const PATH_BREAK = /(?<=\/)(?=\S)/u;

/** A word with a hyphen, which the split keeps as its own part. */
const HYPHENATED = /(\S*-\S*)/u;

/**
 * `text` as the segments between its breaks: after the dots of its tokens'
 * names, or after the slashes of its import path when `isPath` is true.
 */
export function cutAtBreaks(text: string, isPath = false): Segment[] {
  return text.split(isPath ? PATH_BREAK : NAME_BREAK).flatMap((part, index) =>
    part
      .split(HYPHENATED)
      .filter(Boolean)
      .map((run, runIndex) => ({
        text: run,
        whole: run.includes('-'),
        breakBefore: index > 0 && runIndex === 0,
      })),
  );
}

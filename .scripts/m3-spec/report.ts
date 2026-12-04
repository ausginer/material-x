/** The pull's report (`RD-94` property 7), as plain Markdown. */
import type { Gap, SetLeftOut } from './build.ts';
import type { PageLeftOut, PartLeftOut, Unruled } from './convert.ts';

export type PullReport = Readonly<{
  target: string;
  date: string;
  /** The release that every content file of the pull came from. */
  release: string | null;
  /** The store's release that the build used. */
  store: string | null;
  /** The releases of the copy's pages before the pull. */
  previousReleases: readonly string[];
  added: readonly string[];
  removed: readonly string[];
  changed: ReadonlyArray<
    Readonly<{ address: string; parts: readonly string[] }>
  >;
  /** The addresses whose load requested no content file. */
  noContent: readonly string[];
  pagesLeftOut: readonly PageLeftOut[];
  partsLeftOut: ReadonlyArray<PartLeftOut & Readonly<{ address: string }>>;
  unruled: ReadonlyArray<Unruled & Readonly<{ address: string }>>;
  hidden: ReadonlyArray<
    Readonly<{ address: string; sections: number; blocks: number }>
  >;
  /** The links whose slug no page of the manifest has, by page. */
  unknownLinks: ReadonlyArray<Readonly<{ address: string; href: string }>>;
  gaps: ReadonlyArray<Gap & Readonly<{ page: string }>>;
  setsLeftOut: ReadonlyArray<SetLeftOut & Readonly<{ page: string }>>;
}>;

function list(title: string, lines: readonly string[]): string[] {
  return [
    `## ${title}: ${lines.length}`,
    '',
    ...lines.map((line) => `- ${line}`),
    '',
  ];
}

export function report(result: PullReport): string {
  return [
    '# Material 3 spec copy: pull report',
    '',
    `- target: ${result.target}`,
    `- date: ${result.date}`,
    `- site release: ${result.release ?? 'none'}; the copy's before the pull: ${result.previousReleases.join(', ') || 'none'}; the store's: ${result.store ?? 'unknown'}`,
    '',
    ...list('Pages added', result.added),
    ...list('Pages removed', result.removed),
    ...list(
      'Pages changed',
      result.changed.map((page) => `${page.address}: ${page.parts.join(', ')}`),
    ),
    ...list('Addresses that requested no content file', result.noContent),
    ...list(
      'Pages left out',
      result.pagesLeftOut.map((page) => `${page.address}: ${page.reason}`),
    ),
    ...list(
      'Parts left out',
      result.partsLeftOut.map(
        (part) => `${part.address}, ${part.tab}: ${part.what} (${part.signal})`,
      ),
    ),
    ...list(
      'Pages with hidden content left out',
      result.hidden.map(
        (page) =>
          `${page.address}: ${page.sections} sections, ${page.blocks} blocks`,
      ),
    ),
    ...list(
      'Links to a page outside the manifest, kept at their absolute address',
      result.unknownLinks.map((link) => `${link.address}: <${link.href}>`),
    ),
    ...list(
      'Signals that no rule covers',
      result.unruled.map(
        (signal) =>
          `${signal.address}, ${signal.tab}: ${signal.signal}: ${signal.text}`,
      ),
    ),
    ...list(
      'Sets and tokens left out of generated tables',
      result.setsLeftOut.map((set) =>
        set.signal
          ? `${set.page}, ${set.set} (\`${set.tokenSetName}\`): the set, marked ${set.signal}`
          : `${set.page}, ${set.set} (\`${set.tokenSetName}\`): ${set.tokens?.length ?? 0} deprecated ${set.tokens?.length === 1 ? 'token' : 'tokens'}`,
      ),
    ),
    ...list(
      'Gaps of the token modules',
      result.gaps.map((gap) => `${gap.page}, ${gap.module}: ${gap.name}`),
    ),
  ].join('\n');
}

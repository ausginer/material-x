/**
 * The syntax highlighting of the site's code, which only the build runs
 * (`repo:RD-245` property 2). Shiki's grammars read the code, and a theme of the
 * site's own maps their scopes to the site's kinds, which the pages' style sheet
 * colors.
 */
import {
  bundledLanguages,
  codeToTokensBase,
  type BundledLanguage,
  type ThemeRegistrationRaw,
} from 'shiki';
import { cutMarkup, type MarkupPiece } from '../components/markup.ts';
import { snippetFiles, type Snippet } from './snippets.ts';
import { pieceClass, syntaxClass, type SyntaxKind } from './syntax.ts';

/** The theme's name for the text that keeps the block's color. */
const PLAIN = 'plain';

/**
 * The scopes of each kind. As in every TextMate theme, a part has the kind of
 * its innermost scope that the theme names, so the punctuation of a string or of
 * a comment has the kind of the whole.
 */
const SCOPES: Readonly<Record<SyntaxKind | typeof PLAIN, readonly string[]>> = {
  keyword: ['keyword.control', 'storage'],
  name: ['entity.name', 'support.class', 'support.function', 'markup.heading'],
  attribute: [
    'entity.other.attribute-name',
    'meta.object-literal.key',
    'support.type.property-name',
    'variable.css',
  ],
  string: ['string', 'markup.inline.raw'],
  constant: ['constant.language', 'constant.numeric', 'constant.other.color'],
  comment: ['comment'],
  // The grammar counts an object key's colon to the key.
  [PLAIN]: ['punctuation.separator.key-value'],
};

/** The theme's colors are the kinds' names, which Shiki gives back as they are. */
const THEME: ThemeRegistrationRaw = {
  name: 'site-syntax',
  fg: PLAIN,
  bg: PLAIN,
  settings: Object.entries(SCOPES).map(([kind, scope]) => ({
    scope: [...scope],
    settings: { foreground: kind },
  })),
};

/** A part of a code that has a kind, by its offsets in the code's text. */
type Token = Readonly<{ start: number; end: number; kind: SyntaxKind }>;

/** Throws when `language` is missing or isn't one of Shiki's. */
async function readTokens(
  text: string,
  language: BundledLanguage,
): Promise<Token[]> {
  // Shiki takes code without a language as plain text.
  if (!(language in bundledLanguages)) {
    throw new Error(
      `Shiki has no language ${language}, which this example names:\n${text}`,
    );
  }

  const lines = await codeToTokensBase(text, {
    lang: language,
    theme: THEME,
    // Shiki leaves the rest of a line plain after a time limit, and reports
    // nothing, so on a slow machine a line would lose its colors (#1367).
    tokenizeTimeLimit: 0,
  });
  const tokens: Token[] = [];

  for (const { offset, content, color } of lines.flat()) {
    if (color !== PLAIN) {
      const kind = color as SyntaxKind;
      const last = tokens.at(-1);
      const end = offset + content.length;

      // The grammar divides one string or one name into several parts.
      if (last?.end === offset && last.kind === kind) {
        tokens[tokens.length - 1] = { ...last, end };
      } else {
        tokens.push({ start: offset, end, kind });
      }
    }
  }

  return tokens;
}

function escapeHTML(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/** The HTML of `text` from `start` to `end`, which cut no token of it. */
function writeHTML(
  text: string,
  tokens: readonly Token[],
  start = 0,
  end: number = text.length,
): string {
  let html = '';
  let at = start;

  for (const token of tokens) {
    if (token.start >= start && token.end <= end) {
      html += `${escapeHTML(text.slice(at, token.start))}<span class="${syntaxClass(token.kind)}">${escapeHTML(text.slice(token.start, token.end))}</span>`;
      at = token.end;
    }
  }

  return html + escapeHTML(text.slice(at, end));
}

/** The HTML of `text`, highlighted as `language`. Its text is `text`. */
export async function highlight(
  text: string,
  language: BundledLanguage,
): Promise<string> {
  return writeHTML(text, await readTokens(text, language));
}

/** The HTML of a snippet, each of its files highlighted as its language. */
export async function highlightSnippet(snippet: Snippet): Promise<string> {
  const files = await Promise.all(
    snippetFiles(snippet).map(({ text, language }) =>
      highlight(text, language),
    ),
  );

  return files.join('\n\n');
}

/**
 * The HTML of a playground's markup, highlighted whole and then cut into the
 * pieces that a narrow window lays out, each in an element of its own.
 */
export async function highlightPlayground(markup: string): Promise<string> {
  const tokens = await readTokens(markup, 'html');
  const writePieces = (
    pieces: readonly MarkupPiece[],
    start: number,
    end: number,
  ): string => {
    let html = '';
    let at = start;

    for (const piece of pieces) {
      html += `${writeHTML(markup, tokens, at, piece.start)}<span class="${pieceClass(piece.kind)}">${writePieces(piece.pieces, piece.start, piece.end)}</span>`;
      at = piece.end;
    }

    return html + writeHTML(markup, tokens, at, end);
  };

  return writePieces(cutMarkup(markup), 0, markup.length);
}

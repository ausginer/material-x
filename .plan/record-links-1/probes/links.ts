// Reports every relative Markdown link, in the files given, whose target file
// is missing or whose anchor names no heading of the target. Fenced code and
// inline code spans are skipped, because GitHub renders them as code.
// Usage: node links.ts <file.md>...
import { existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

function stripCode(line: string): string {
  return line.replace(/(`+)[^`]*?\1/g, (span) => ' '.repeat(span.length));
}

// GitHub's slug of a heading's rendered text.
function slug(heading: string): string {
  return heading
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .replace(/ /g, '-');
}

const anchorCache = new Map<string, Set<string>>();

async function anchorsOf(file: string): Promise<Set<string>> {
  const cached = anchorCache.get(file);
  if (cached) {
    return cached;
  }
  const counts = new Map<string, number>();
  const anchors = new Set<string>();
  let fenced = false;
  for (const line of (await readFile(file, 'utf8')).split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) {
      fenced = !fenced;
    }
    if (fenced) {
      continue;
    }
    for (const m of line.matchAll(/<a\s+(?:id|name)="([^"]+)"/g)) {
      anchors.add(m[1]!);
    }
    const heading = /^#{1,6} (.*?)\s*#*\s*$/.exec(line);
    if (!heading) {
      continue;
    }
    const base = slug(heading[1]!);
    const n = counts.get(base) ?? 0;
    counts.set(base, n + 1);
    anchors.add(n ? `${base}-${n}` : base);
  }
  anchorCache.set(file, anchors);
  return anchors;
}

const linkPattern =
  /\]\(\s*(?:<([^>]+)>|([^)\s]+))(?:\s+"[^"]*")?\s*\)|^\s*\[[^\]]+\]:\s*(\S+)/g;

for (const file of process.argv.slice(2)) {
  let fenced = false;
  const lines = (await readFile(file, 'utf8')).split('\n');
  for (const [index, raw] of lines.entries()) {
    if (/^\s*(```|~~~)/.test(raw)) {
      fenced = !fenced;
      continue;
    }
    if (fenced) {
      continue;
    }
    for (const m of stripCode(raw).matchAll(linkPattern)) {
      const target = m[1] ?? m[2] ?? m[3]!;
      if (/^[a-z][a-z0-9+.-]*:/i.test(target)) {
        continue;
      }
      const hash = target.indexOf('#');
      const path = hash < 0 ? target : target.slice(0, hash);
      const anchor = hash < 0 ? '' : decodeURIComponent(target.slice(hash + 1));
      const resolved = path
        ? resolve(dirname(file), decodeURIComponent(path))
        : file;
      const where = `${file}:${index + 1}`;
      if (!existsSync(resolved)) {
        console.log(`${where}: missing ${target}`);
        continue;
      }
      if (!anchor || statSync(resolved).isDirectory()) {
        continue;
      }
      if (resolved.endsWith('.md')) {
        if (!(await anchorsOf(resolved)).has(anchor)) {
          console.log(`${where}: anchor ${target}`);
        }
      } else if (!/^L\d+(-L\d+)?$/.test(anchor)) {
        console.log(`${where}: anchor ${target}`);
      }
    }
  }
}

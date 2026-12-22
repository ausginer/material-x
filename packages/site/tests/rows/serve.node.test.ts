/*
 * The rows' server when an answer fails (#901): a page that arrives in parts is
 * cut, and a file that has sent nothing yet is a missing one.
 */
import { afterEach, describe, expect, it } from 'vitest';
import {
  serveSite,
  type ServeOptions,
  type SiteServer,
} from '../support/serve.ts';
import { DIST, readBuiltFile } from '../support/site.ts';

/** The length of a page's first part, which is ASCII. */
const FIRST_PART = 100;

let server: SiteServer | undefined;

async function serve(options?: ServeOptions): Promise<string> {
  server = await serveSite(DIST, undefined, options);
  return server.url;
}

afterEach(async () => {
  await server?.close();
  server = undefined;
});

describe('serveSite', () => {
  // An error that the server leaves unhandled fails the run.
  it('should cut a page whose pause rejects after its first part', async () => {
    const pause = Promise.withResolvers<never>();
    const url = await serve({
      splitPage: () => [FIRST_PART],
      pause: () => pause.promise,
    });
    const { status, body } = await fetch(url);
    const reader = body!.pipeThrough(new TextDecoderStream()).getReader();
    let text = '';

    while (text.length < FIRST_PART) {
      // oxlint-disable-next-line no-await-in-loop -- one chunk after another
      text += (await reader.read()).value ?? '';
    }

    pause.reject(new Error('The page has closed'));

    await expect(reader.read()).rejects.toThrow();
    expect([status, text]).toEqual([
      200,
      (await readBuiltFile('index.html')).slice(0, FIRST_PART),
    ]);
  });

  it("should answer a missing file with 404 and the site's 404.html", async () => {
    const answer = await fetch(`${await serve()}missing/`);

    expect([answer.status, await answer.text()]).toEqual([
      404,
      await readBuiltFile('404.html'),
    ]);
  });

  it("should answer a file whose hold rejects with 404 and the site's 404.html", async () => {
    const url = await serve({
      hold: () => Promise.reject(new Error('The file is refused')),
    });
    const answer = await fetch(url);

    expect([answer.status, await answer.text()]).toEqual([
      404,
      await readBuiltFile('404.html'),
    ]);
  });
});

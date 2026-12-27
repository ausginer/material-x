import { spawn } from 'node:child_process';

/**
 * Holds an exclusive `flock(1)` on `path` until the returned function runs. The
 * holder is a child process that exits when its standard input closes, which
 * this process's exit does too, so a run that died leaves no lock behind.
 */
export async function lock(path: string): Promise<() => Promise<void>> {
  const holder = spawn(
    'flock',
    ['--exclusive', path, 'sh', '-c', 'echo held && exec cat'],
    { stdio: ['pipe', 'pipe', 'inherit'] },
  );

  await new Promise<void>((done, reject) => {
    holder.stdout.once('data', () => done());
    holder.once('error', reject);
    holder.once('exit', (code) =>
      reject(new Error(`flock exited with ${code} before it held ${path}`)),
    );
  });

  return async () =>
    await new Promise<void>((done) => {
      holder.removeAllListeners('exit');
      holder.once('exit', () => done());
      holder.stdin.end();
    });
}

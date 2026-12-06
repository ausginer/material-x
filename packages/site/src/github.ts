/**
 * The repository's star count, read once per build. It is the only network
 * read of a build, and a build that can't read it draws the GitHub button
 * without a count (`repo:RD-139` property 8).
 */
async function readStarCount(): Promise<number | null> {
  try {
    const response = await fetch(
      'https://api.github.com/repos/ausginer/material-x',
      {
        headers: { accept: 'application/vnd.github+json' },
        signal: AbortSignal.timeout(5000),
      },
    );

    if (!response.ok) {
      return null;
    }

    const { stargazers_count: count } = (await response.json()) as Readonly<{
      stargazers_count?: unknown;
    }>;

    return typeof count === 'number' ? count : null;
  } catch {
    return null;
  }
}

export const starCount: number | null = await readStarCount();

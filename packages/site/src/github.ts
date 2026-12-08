/**
 * The repository's star count, read once per build. It is the only network
 * read of a build, and a build that can't read it draws the GitHub button
 * without a count (`repo:RD-139` property 8).
 *
 * The site's tests build the site more than once and compare the builds, so
 * their setup reads the count once and gives it to each build as
 * `MX_STAR_COUNT`, empty for no count (#652).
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

const givenCount = process.env['MX_STAR_COUNT'];

export const starCount: number | null =
  givenCount === undefined
    ? await readStarCount()
    : givenCount
      ? Number(givenCount)
      : null;

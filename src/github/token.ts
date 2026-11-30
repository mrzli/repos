import { runCommand } from '../shared/process.ts';

export async function readGitHubToken(): Promise<string> {
  let token = '';

  try {
    token = await runCommand('gh', ['auth', 'token']);
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;

    if ((cause as { code?: unknown } | undefined)?.code === 'ENOENT') {
      throw new Error(
        'The GitHub CLI (`gh`) is not installed. Install it from ' +
          'https://cli.github.com/, run `gh auth login`, then try again.',
      );
    }

    const message = error instanceof Error ? error.message : String(error);

    throw new Error(
      `Could not get a GitHub token from the GitHub CLI. ` +
        `Run \`gh auth login\`, then try again.\n${message}`,
    );
  }

  if (token.length === 0) {
    throw new Error(
      'The GitHub CLI returned no token. Run `gh auth login`, then try again.',
    );
  }

  return token;
}

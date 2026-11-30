import { runCommand } from '../shared/process.mjs';

export async function readGitHubToken() {
  let token = '';

  try {
    token = await runCommand('gh', ['auth', 'token']);
  } catch (error) {
    if (error.cause?.code === 'ENOENT') {
      throw new Error(
        'The GitHub CLI (`gh`) is not installed. Install it from ' +
          'https://cli.github.com/, run `gh auth login`, then try again.',
      );
    }

    throw new Error(
      `Could not get a GitHub token from the GitHub CLI. ` +
        `Run \`gh auth login\`, then try again.\n${error.message}`,
    );
  }

  if (token.length === 0) {
    throw new Error(
      'The GitHub CLI returned no token. Run `gh auth login`, then try again.',
    );
  }

  return token;
}

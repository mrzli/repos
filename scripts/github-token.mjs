import { runCommand } from './process.mjs';

export async function readGitHubToken(cwd) {
  let token = '';

  try {
    token = await runCommand('gh', ['auth', 'token'], cwd);
  } catch (error) {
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

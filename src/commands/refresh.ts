import { readGitHubToken } from '../github/token.ts';
import { README_FILE, README_PATH, REPOSITORY_ROOT } from '../shared/paths.ts';
import { runCommand } from '../shared/process.ts';
import { writeReadme } from '../readme/write.ts';
import { reportGitHubProgress } from './progress.ts';

const BRANCH = 'master';
const COMMIT_MESSAGE = 'update repo list';

function git(...args: string[]): Promise<string> {
  return runCommand('git', args, REPOSITORY_ROOT);
}

function reportStep(message: string): void {
  console.error(message);
}

async function main(): Promise<void> {
  reportStep('Checking the branch and working tree...');
  const branch = await git('branch', '--show-current');
  if (branch !== BRANCH) {
    throw new Error(
      `Refusing to refresh: the current branch is ` +
        `'${branch || '(detached HEAD)'}', not '${BRANCH}'.`,
    );
  }

  if ((await git('status', '--porcelain')).length > 0) {
    throw new Error(
      'Refusing to refresh: the working tree has uncommitted changes. ' +
        'Commit or stash them, then run `npm run refresh` again.',
    );
  }

  reportStep('Fetching from the remote...');
  await git('fetch');
  reportStep('Checking for unpushed commits...');
  const unpushedCount = Number(
    await git('rev-list', '--count', '@{upstream}..HEAD'),
  );
  if (unpushedCount > 0) {
    throw new Error(
      `Refusing to refresh: ${BRANCH} has ${unpushedCount} unpushed ` +
        'commit(s). Push or reset them, then run `npm run refresh` again.',
    );
  }

  reportStep('Reading the GitHub token...');
  const token = await readGitHubToken();

  reportStep('Pulling with fast-forward only...');
  await git('pull', '--ff-only');

  const repositoryCount = await writeReadme(
    token,
    README_PATH,
    reportGitHubProgress,
  );

  if ((await git('status', '--porcelain', '--', README_FILE)).length === 0) {
    console.error(
      `${README_FILE} is unchanged (${repositoryCount} repositories). ` +
        'Nothing to commit or push.',
    );
    return;
  }

  reportStep(`Committing ${README_FILE}...`);
  await git('commit', '--message', COMMIT_MESSAGE, '--', README_FILE);
  reportStep('Pushing...');
  await git('push');

  console.error(
    `Committed and pushed ${README_FILE} with ${repositoryCount} repositories.`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});

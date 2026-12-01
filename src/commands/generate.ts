import { readGitHubToken } from '../github/token.ts';
import { README_FILE, README_PATH } from '../shared/paths.ts';
import { writeReadme } from '../readme/write.ts';
import { reportGitHubProgress, reportStatus } from './progress.ts';

async function main(): Promise<void> {
  const token = await readGitHubToken();
  const repositoryCount = await writeReadme(
    token,
    README_PATH,
    reportGitHubProgress,
  );

  reportStatus(`Wrote ${README_FILE} with ${repositoryCount} repositories.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});

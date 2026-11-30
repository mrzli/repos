import { readGitHubToken } from './github-token.mjs';
import { README_FILE, README_PATH, REPOSITORY_ROOT } from './paths.mjs';
import { writeReadme } from './readme.mjs';

async function main() {
  const token = await readGitHubToken(REPOSITORY_ROOT);
  const repositoryCount = await writeReadme(token, README_PATH);

  console.error(`Wrote ${README_FILE} with ${repositoryCount} repositories.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});

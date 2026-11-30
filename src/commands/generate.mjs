import { readGitHubToken } from '../github/token.mjs';
import { README_FILE, README_PATH } from '../shared/paths.mjs';
import { writeReadme } from '../readme/write.mjs';

async function main() {
  const token = await readGitHubToken();
  const repositoryCount = await writeReadme(token, README_PATH);

  console.error(`Wrote ${README_FILE} with ${repositoryCount} repositories.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});

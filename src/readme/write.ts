import { writeFile } from 'node:fs/promises';
import { loadRepositoryData } from '../github/api.ts';
import type { GitHubProgressCallback } from '../github/progress.ts';
import { createReadme } from './markdown.ts';

export async function writeReadme(
  token: string,
  outputPath: string,
  onProgress: GitHubProgressCallback,
): Promise<number> {
  const { username, organizations, repositories } = await loadRepositoryData(
    token,
    onProgress,
  );
  const markdown = createReadme(username, organizations, repositories);
  await writeFile(outputPath, markdown, 'utf8');

  return repositories.length;
}

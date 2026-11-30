import { writeFile } from 'node:fs/promises';
import { loadRepositoryData } from '../github/api.ts';
import { createReadme } from './markdown.ts';

export async function writeReadme(
  token: string,
  outputPath: string,
): Promise<number> {
  const { username, organizations, repositories } =
    await loadRepositoryData(token);
  const markdown = createReadme(username, organizations, repositories);
  await writeFile(outputPath, markdown, 'utf8');

  return repositories.length;
}

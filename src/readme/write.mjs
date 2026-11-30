import { writeFile } from 'node:fs/promises';
import { loadRepositoryData } from '../github/api.mjs';
import { createReadme } from './markdown.mjs';

export async function writeReadme(token, outputPath) {
  const { username, organizations, repositories } =
    await loadRepositoryData(token);
  const markdown = createReadme(username, organizations, repositories);
  await writeFile(outputPath, markdown, 'utf8');

  return repositories.length;
}

import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPOSITORY_ROOT = fileURLToPath(new URL('../..', import.meta.url));
export const README_FILE = 'README.md';
export const README_PATH = join(REPOSITORY_ROOT, README_FILE);

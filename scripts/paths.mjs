import { fileURLToPath } from 'node:url';

export const REPOSITORY_ROOT = fileURLToPath(new URL('..', import.meta.url));
export const README_FILE = 'README.md';
export const README_PATH = fileURLToPath(
  new URL(`../${README_FILE}`, import.meta.url),
);

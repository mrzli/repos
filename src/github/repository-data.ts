import type { GitHubRepository } from './raw-types.ts';

export type Visibility = 'public' | 'private' | 'internal';

export type Repository = {
  id: number;
  name: string;
  owner: string;
  description: string | null | undefined;
  archived: boolean;
  visibility: Visibility;
  url: string;
};

type RepositoryCandidate = {
  [Key in keyof Repository]: Key extends 'visibility'
    ? string | undefined
    : Repository[Key] | undefined;
};

const VISIBILITIES: readonly string[] = ['public', 'private', 'internal'];

export function normalizeRepository(repo: GitHubRepository): Repository {
  const data: RepositoryCandidate = {
    id: repo.id,
    name: repo.name,
    owner: repo.owner?.login,
    description: repo.description,
    archived: repo.archived,
    visibility: repo.visibility ?? (repo.private ? 'private' : 'public'),
    url: repo.html_url,
  };

  validateRepositoryData(data);
  return data;
}

export function compareRepositories(
  left: Pick<Repository, 'owner' | 'name'>,
  right: Pick<Repository, 'owner' | 'name'>,
): number {
  return (
    left.owner.localeCompare(right.owner) ||
    left.name.localeCompare(right.name)
  );
}

function validateRepositoryData(
  repo: RepositoryCandidate,
): asserts repo is Repository {
  const missingFields: string[] = [];

  if (!Number.isInteger(repo.id)) {
    missingFields.push('id');
  }
  if (typeof repo.name !== 'string' || repo.name.length === 0) {
    missingFields.push('name');
  }
  if (typeof repo.owner !== 'string' || repo.owner.length === 0) {
    missingFields.push('owner');
  }
  if (typeof repo.archived !== 'boolean') {
    missingFields.push('archived');
  }
  if (
    typeof repo.visibility !== 'string' ||
    !VISIBILITIES.includes(repo.visibility)
  ) {
    missingFields.push('visibility');
  }
  if (typeof repo.url !== 'string' || repo.url.length === 0) {
    missingFields.push('url');
  }

  if (missingFields.length > 0) {
    throw new Error(
      `Repository data is missing or invalid for ` +
        `'${repo.owner ?? '<unknown>'}/${repo.name ?? '<unknown>'}': ` +
        `${missingFields.join(', ')}.`,
    );
  }
}

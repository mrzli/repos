import {
  compareRepositories,
  normalizeRepository,
  type Repository,
} from './repository-data.ts';
import { getNextPageUrl } from './pagination.ts';
import type { GitHubProgressCallback } from './progress.ts';
import type {
  GitHubMembership,
  GitHubRepository,
  GitHubUser,
} from './raw-types.ts';

const API_BASE_URL = 'https://api.github.com';
const API_VERSION = '2026-03-10';
const PER_PAGE = 100;

export type RepositoryData = {
  username: string;
  organizations: string[];
  repositories: Repository[];
};

export async function loadRepositoryData(
  token: string,
  onProgress: GitHubProgressCallback,
): Promise<RepositoryData> {
  onProgress({ type: 'loading-user' });
  const userResponse = await githubRequest(`${API_BASE_URL}/user`, token);
  const user = (await userResponse.json()) as GitHubUser;

  if (typeof user.login !== 'string' || user.login.length === 0) {
    throw new Error('GitHub did not return a valid authenticated user.');
  }

  onProgress({ type: 'loaded-user', username: user.login });

  onProgress({ type: 'loading-personal-repositories' });
  const personalRepositories = await fetchAll<GitHubRepository>(
    '/user/repos?affiliation=owner&visibility=all',
    token,
  );
  onProgress({
    type: 'loaded-personal-repositories',
    repositoryCount: personalRepositories.length,
  });

  const { organizations, repositories: organizationRepositories } =
    await loadOrganizationData(token, onProgress);

  return {
    username: user.login,
    organizations,
    repositories: mergeRepositories(
      personalRepositories,
      organizationRepositories,
    ),
  };
}

async function loadOrganizationData(
  token: string,
  onProgress: GitHubProgressCallback,
): Promise<{
  organizations: string[];
  repositories: GitHubRepository[];
}> {
  onProgress({ type: 'loading-organizations' });
  const memberships = await fetchAll<GitHubMembership>(
    '/user/memberships/orgs?state=active',
    token,
  );
  const ownedOrganizations = memberships.filter(
    (membership) => membership.role === 'admin',
  );
  const organizations: string[] = [];
  const organizationRepositories: GitHubRepository[] = [];

  const organizationNames = ownedOrganizations.map((membership) => {
    const organization = membership.organization?.login;

    if (typeof organization !== 'string' || organization.length === 0) {
      throw new Error(
        'GitHub returned an organization membership without a login.',
      );
    }

    return organization;
  });

  onProgress({
    type: 'found-organizations',
    organizations: [...organizationNames].sort((left, right) =>
      left.localeCompare(right),
    ),
  });

  for (const [index, organization] of organizationNames.entries()) {
    organizations.push(organization);

    const repositories = await fetchAll<GitHubRepository>(
      `/orgs/${encodeURIComponent(organization)}/repos?type=all`,
      token,
    );

    organizationRepositories.push(...repositories);
    onProgress({
      type: 'loaded-organization-repositories',
      organization,
      repositoryCount: repositories.length,
      position: index + 1,
      total: organizationNames.length,
    });
  }

  return {
    organizations: organizations.sort((left, right) =>
      left.localeCompare(right),
    ),
    repositories: organizationRepositories,
  };
}

function mergeRepositories(
  personalRepositories: GitHubRepository[],
  organizationRepositories: GitHubRepository[],
): Repository[] {
  const repositoriesById = new Map<number, Repository>();

  for (const repo of personalRepositories) {
    const normalized = normalizeRepository(repo);
    repositoriesById.set(normalized.id, normalized);
  }

  for (const repo of organizationRepositories) {
    const normalized = normalizeRepository(repo);
    repositoriesById.set(normalized.id, normalized);
  }

  return [...repositoriesById.values()].sort(compareRepositories);
}

async function fetchAll<Item>(path: string, token: string): Promise<Item[]> {
  const separator = path.includes('?') ? '&' : '?';
  let nextUrl: string | null =
    `${API_BASE_URL}${path}${separator}per_page=${PER_PAGE}`;
  const items: Item[] = [];

  while (nextUrl) {
    const response = await githubRequest(nextUrl, token);
    const page: unknown = await response.json();

    if (!Array.isArray(page)) {
      throw new Error(`Expected a list from GitHub for ${path}.`);
    }

    items.push(...(page as Item[]));
    nextUrl = getNextPageUrl(response.headers.get('link'));
  }

  return items;
}

async function githubRequest(url: string, token: string): Promise<Response> {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': API_VERSION,
      'User-Agent': 'github-repository-inventory-script',
    },
  });

  if (!response.ok) {
    let message = response.statusText;

    try {
      const body = (await response.json()) as { message?: string };
      message = body.message ?? message;
    } catch {
      // Keep the HTTP status text when GitHub does not return JSON.
    }

    throw new Error(
      `GitHub API request failed (${response.status}): ${message}`,
    );
  }

  return response;
}

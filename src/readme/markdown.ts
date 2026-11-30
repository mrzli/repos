import {
  compareRepositories,
  type Repository,
} from '../github/repository-data.ts';

export function createReadme(
  username: string,
  organizations: readonly string[],
  repositories: readonly Repository[],
): string {
  const lines: string[] = [
    '# Repos',
    '',
    'My repositories, grouped by account and organization.',
    '',
    '**A** = archived, **P** = private. Private repository links require access and will not be accessible to visitors.',
    '',
    ...createOwnerLines(username, repositories, false),
  ];

  for (const organization of organizations) {
    lines.push(
      '',
      ...createOwnerLines(organization, repositories, true),
    );
  }

  return `${lines.join('\n')}\n`;
}

function createOwnerLines(
  owner: string,
  repositories: readonly Repository[],
  organization: boolean,
): string[] {
  const ownerRepositories = repositories
    .filter((repo) => repo.owner === owner)
    .sort(compareRepositories);
  const heading = organization ? `## ${owner} (Org)` : `## ${owner}`;

  return [
    heading,
    '',
    ...createRepositoryLines(ownerRepositories),
  ];
}

function createRepositoryLines(repositories: readonly Repository[]): string[] {
  return repositories.length === 0
    ? ['> No repositories.']
    : repositories.map(createRepositoryLine);
}

function createRepositoryLine(repo: Repository): string {
  const markers = [
    repo.archived ? '**A**' : null,
    repo.visibility === 'private' ? '**P**' : null,
    repo.visibility === 'internal' ? '**I**' : null,
  ].filter((marker) => marker !== null);

  const description =
    typeof repo.description === 'string' && repo.description.length > 0
      ? `_${repo.description}_`
      : '&lt;NO-DESCRIPTION&gt;';

  return [
    '-',
    ...markers,
    `[${repo.name}](${repo.url})`,
    '-',
    description,
  ].join(' ');
}

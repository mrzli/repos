import type { GitHubProgressEvent } from '../github/progress.ts';

function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function formatGitHubProgress(event: GitHubProgressEvent): string {
  switch (event.type) {
    case 'loading-user':
      return 'Loading the authenticated GitHub user...';
    case 'loaded-user':
      return `Loaded the authenticated GitHub user ${event.username}.`;
    case 'loading-personal-repositories':
      return 'Loading personal repositories...';
    case 'loaded-personal-repositories':
      return (
        `Loaded ${pluralize(event.repositoryCount, 'personal repository', 'personal repositories')}.`
      );
    case 'loading-organizations':
      return 'Loading organizations...';
    case 'found-organizations':
      return event.organizations.length === 0
        ? 'Found no organizations.'
        : `Found ${pluralize(event.organizations.length, 'organization', 'organizations')}: ` +
            `${event.organizations.join(', ')}.`;
    case 'loaded-organization-repositories':
      return (
        `Loaded ${pluralize(event.repositoryCount, 'repository', 'repositories')} from ` +
        `${event.organization} (${event.position}/${event.total}).`
      );
  }
}

// Writes to stderr directly, because Bun prints `console.error` output in red
// on a terminal, and red is kept for failures.
export function reportStatus(message: string): void {
  process.stderr.write(`${message}\n`);
}

export function reportGitHubProgress(event: GitHubProgressEvent): void {
  reportStatus(formatGitHubProgress(event));
}

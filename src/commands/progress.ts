import type { GitHubProgressEvent } from '../github/progress.ts';

export function formatGitHubProgress(event: GitHubProgressEvent): string {
  switch (event.type) {
    case 'loading-user':
      return 'Loading the authenticated GitHub user...';
    case 'loaded-user':
      return `Loaded the authenticated GitHub user ${event.username}.`;
    case 'loading-personal-repositories':
      return 'Loading personal repositories...';
    case 'loaded-personal-repositories':
      return `Loaded ${event.repositoryCount} personal repositories.`;
    case 'loading-organizations':
      return 'Loading organizations...';
    case 'found-organizations':
      return event.organizations.length === 0
        ? 'Found no organizations.'
        : `Found ${event.organizations.length} organizations: ` +
            `${event.organizations.join(', ')}.`;
    case 'loaded-organization-repositories':
      return (
        `Loaded ${event.repositoryCount} repositories from ` +
        `${event.organization} (${event.position}/${event.total}).`
      );
  }
}

export function reportGitHubProgress(event: GitHubProgressEvent): void {
  console.error(formatGitHubProgress(event));
}

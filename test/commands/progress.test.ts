import { describe, expect, test } from 'bun:test';
import { formatGitHubProgress } from '../../src/commands/progress.ts';

describe('formatGitHubProgress', () => {
  test('formats the user steps', () => {
    expect(formatGitHubProgress({ type: 'loading-user' })).toBe(
      'Loading the authenticated GitHub user...',
    );
    expect(formatGitHubProgress({ type: 'loaded-user', username: 'mrzli' })).toBe(
      'Loaded the authenticated GitHub user mrzli.',
    );
  });

  test('formats the personal repository steps', () => {
    expect(formatGitHubProgress({ type: 'loading-personal-repositories' })).toBe(
      'Loading personal repositories...',
    );
    expect(
      formatGitHubProgress({
        type: 'loaded-personal-repositories',
        repositoryCount: 42,
      }),
    ).toBe('Loaded 42 personal repositories.');
  });

  test('formats the organization steps', () => {
    expect(formatGitHubProgress({ type: 'loading-organizations' })).toBe(
      'Loading organizations...',
    );
    expect(
      formatGitHubProgress({
        type: 'found-organizations',
        organizations: ['a', 'b'],
      }),
    ).toBe('Found 2 organizations: a, b.');
    expect(
      formatGitHubProgress({ type: 'found-organizations', organizations: [] }),
    ).toBe('Found no organizations.');
    expect(
      formatGitHubProgress({
        type: 'loaded-organization-repositories',
        organization: 'mrzli-jslib',
        repositoryCount: 12,
        position: 3,
        total: 7,
      }),
    ).toBe('Loaded 12 repositories from mrzli-jslib (3/7).');
  });
});

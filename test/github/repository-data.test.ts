import { describe, expect, test } from 'bun:test';
import type { GitHubRepository } from '../../src/github/raw-types.ts';
import {
  compareRepositories,
  normalizeRepository,
} from '../../src/github/repository-data.ts';

function rawRepository(
  overrides: Partial<GitHubRepository> = {},
): GitHubRepository {
  return {
    id: 7,
    name: 'tool',
    owner: { login: 'alice' },
    description: 'A tool',
    archived: false,
    visibility: 'public',
    html_url: 'https://github.com/alice/tool',
    ...overrides,
  };
}

describe('normalizeRepository', () => {
  test('maps the GitHub fields to the normalized repository', () => {
    expect(normalizeRepository(rawRepository())).toEqual({
      id: 7,
      name: 'tool',
      owner: 'alice',
      description: 'A tool',
      archived: false,
      visibility: 'public',
      url: 'https://github.com/alice/tool',
    });
  });

  test('keeps an explicit visibility', () => {
    const repo = normalizeRepository(
      rawRepository({ visibility: 'internal', private: true }),
    );

    expect(repo.visibility).toBe('internal');
  });

  test('falls back to private when visibility is absent and private is true', () => {
    const { visibility: _visibility, ...raw } = rawRepository({
      private: true,
    });

    expect(normalizeRepository(raw).visibility).toBe('private');
  });

  test('falls back to public when visibility is absent and private is false', () => {
    const { visibility: _visibility, ...raw } = rawRepository({
      private: false,
    });

    expect(normalizeRepository(raw).visibility).toBe('public');
  });

  test('falls back to public when visibility and private are both absent', () => {
    const { visibility: _visibility, ...raw } = rawRepository();

    expect(normalizeRepository(raw).visibility).toBe('public');
  });

  test('accepts a null description', () => {
    expect(normalizeRepository(rawRepository({ description: null }))).toMatchObject(
      { description: null },
    );
  });

  test('names a single missing field in the error', () => {
    const { html_url: _url, ...raw } = rawRepository();

    expect(() => normalizeRepository(raw)).toThrow(
      "Repository data is missing or invalid for 'alice/tool': url.",
    );
  });

  test('names every missing field in the error', () => {
    expect(() => normalizeRepository({})).toThrow(
      "Repository data is missing or invalid for '<unknown>/<unknown>': " +
        'id, name, owner, archived, url.',
    );
  });

  test('rejects an unknown visibility', () => {
    expect(() =>
      normalizeRepository(rawRepository({ visibility: 'secret' })),
    ).toThrow(
      "Repository data is missing or invalid for 'alice/tool': visibility.",
    );
  });

  test('rejects an empty name and a non-integer id', () => {
    expect(() =>
      normalizeRepository(rawRepository({ id: 1.5, name: '' })),
    ).toThrow(
      "Repository data is missing or invalid for 'alice/': id, name.",
    );
  });
});

describe('compareRepositories', () => {
  const alphaApple = { owner: 'alpha', name: 'apple' };
  const alphaBanana = { owner: 'alpha', name: 'banana' };
  const betaApple = { owner: 'beta', name: 'apple' };

  test('orders by owner first', () => {
    expect(compareRepositories(alphaBanana, betaApple)).toBeLessThan(0);
    expect(compareRepositories(betaApple, alphaBanana)).toBeGreaterThan(0);
  });

  test('orders by name within the same owner', () => {
    expect(compareRepositories(alphaApple, alphaBanana)).toBeLessThan(0);
    expect(compareRepositories(alphaBanana, alphaApple)).toBeGreaterThan(0);
  });

  test('returns zero for the same owner and name', () => {
    expect(compareRepositories(alphaApple, { ...alphaApple })).toBe(0);
  });

  test('sorts a list by owner and then name', () => {
    const sorted = [betaApple, alphaBanana, alphaApple].sort(
      compareRepositories,
    );

    expect(sorted).toEqual([alphaApple, alphaBanana, betaApple]);
  });
});

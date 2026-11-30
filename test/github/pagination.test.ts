import { describe, expect, test } from 'bun:test';
import { getNextPageUrl } from '../../src/github/pagination.ts';

describe('getNextPageUrl', () => {
  test('returns null when there is no Link header', () => {
    expect(getNextPageUrl(null)).toBeNull();
  });

  test('returns null for an empty header', () => {
    expect(getNextPageUrl('')).toBeNull();
  });

  test('returns the next URL when the header has a next link', () => {
    const header =
      '<https://api.github.com/user/repos?page=2>; rel="next", ' +
      '<https://api.github.com/user/repos?page=5>; rel="last"';

    expect(getNextPageUrl(header)).toBe(
      'https://api.github.com/user/repos?page=2',
    );
  });

  test('finds the next link when it is not first', () => {
    const header =
      '<https://api.github.com/user/repos?page=1>; rel="prev", ' +
      '<https://api.github.com/user/repos?page=3>; rel="next", ' +
      '<https://api.github.com/user/repos?page=5>; rel="last"';

    expect(getNextPageUrl(header)).toBe(
      'https://api.github.com/user/repos?page=3',
    );
  });

  test('returns null on the last page, which has no next link', () => {
    const header =
      '<https://api.github.com/user/repos?page=1>; rel="first", ' +
      '<https://api.github.com/user/repos?page=4>; rel="prev"';

    expect(getNextPageUrl(header)).toBeNull();
  });
});

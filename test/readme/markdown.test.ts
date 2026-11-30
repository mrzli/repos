import { describe, expect, test } from 'bun:test';
import type { Repository } from '../../src/github/repository-data.ts';
import { createReadme } from '../../src/readme/markdown.ts';

const HEADER = [
  '# Repos',
  '',
  'My repositories, grouped by account and organization.',
  '',
  '**A** = archived, **P** = private. Private repository links require access and will not be accessible to visitors.',
  '',
];

function repo(overrides: Partial<Repository> & Pick<Repository, 'owner' | 'name'>): Repository {
  return {
    id: 1,
    description: 'Some description',
    archived: false,
    visibility: 'public',
    url: `https://github.com/${overrides.owner}/${overrides.name}`,
    ...overrides,
  };
}

function readme(lines: string[]): string {
  return `${[...HEADER, ...lines].join('\n')}\n`;
}

describe('createReadme', () => {
  test('lists the personal account first, then organizations in the given order', () => {
    const result = createReadme(
      'alice',
      ['zeta-org', 'alpha-org'],
      [
        repo({ owner: 'alpha-org', name: 'a', description: 'in alpha' }),
        repo({ owner: 'zeta-org', name: 'z', description: 'in zeta' }),
        repo({ owner: 'alice', name: 'mine', description: 'personal' }),
      ],
    );

    expect(result).toBe(
      readme([
        '## alice',
        '',
        '- [mine](https://github.com/alice/mine) - _personal_',
        '',
        '## zeta-org (Org)',
        '',
        '- [z](https://github.com/zeta-org/z) - _in zeta_',
        '',
        '## alpha-org (Org)',
        '',
        '- [a](https://github.com/alpha-org/a) - _in alpha_',
      ]),
    );
  });

  test('sorts repositories by name within an owner', () => {
    const result = createReadme(
      'alice',
      [],
      [
        repo({ owner: 'alice', name: 'beta', description: 'b' }),
        repo({ owner: 'alice', name: 'alpha', description: 'a' }),
      ],
    );

    expect(result).toBe(
      readme([
        '## alice',
        '',
        '- [alpha](https://github.com/alice/alpha) - _a_',
        '- [beta](https://github.com/alice/beta) - _b_',
      ]),
    );
  });

  test('shows "No repositories." for an owner without repositories', () => {
    const result = createReadme('alice', ['empty-org'], []);

    expect(result).toBe(
      readme([
        '## alice',
        '',
        '> No repositories.',
        '',
        '## empty-org (Org)',
        '',
        '> No repositories.',
      ]),
    );
  });

  test('marks archived, private, and internal repositories', () => {
    const result = createReadme(
      'alice',
      [],
      [
        repo({ owner: 'alice', name: 'a-archived', archived: true, description: 'd' }),
        repo({ owner: 'alice', name: 'b-private', visibility: 'private', description: 'd' }),
        repo({ owner: 'alice', name: 'c-internal', visibility: 'internal', description: 'd' }),
        repo({
          owner: 'alice',
          name: 'd-both',
          archived: true,
          visibility: 'private',
          description: 'd',
        }),
        repo({ owner: 'alice', name: 'e-plain', description: 'd' }),
      ],
    );

    expect(result).toBe(
      readme([
        '## alice',
        '',
        '- **A** [a-archived](https://github.com/alice/a-archived) - _d_',
        '- **P** [b-private](https://github.com/alice/b-private) - _d_',
        '- **I** [c-internal](https://github.com/alice/c-internal) - _d_',
        '- **A** **P** [d-both](https://github.com/alice/d-both) - _d_',
        '- [e-plain](https://github.com/alice/e-plain) - _d_',
      ]),
    );
  });

  test('shows a placeholder for missing or empty descriptions', () => {
    const result = createReadme(
      'alice',
      [],
      [
        repo({ owner: 'alice', name: 'a-null', description: null }),
        repo({ owner: 'alice', name: 'b-undefined', description: undefined }),
        repo({ owner: 'alice', name: 'c-empty', description: '' }),
      ],
    );

    expect(result).toBe(
      readme([
        '## alice',
        '',
        '- [a-null](https://github.com/alice/a-null) - &lt;NO-DESCRIPTION&gt;',
        '- [b-undefined](https://github.com/alice/b-undefined) - &lt;NO-DESCRIPTION&gt;',
        '- [c-empty](https://github.com/alice/c-empty) - &lt;NO-DESCRIPTION&gt;',
      ]),
    );
  });

  test('ignores repositories of owners that are not listed', () => {
    const result = createReadme(
      'alice',
      [],
      [repo({ owner: 'stranger', name: 'x' })],
    );

    expect(result).toBe(readme(['## alice', '', '> No repositories.']));
  });
});

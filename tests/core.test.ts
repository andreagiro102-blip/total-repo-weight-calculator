import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildReposCSV,
  formatRelativeDate,
  formatSizeKB,
  sanitizeFilenameSegment,
} from '../src/utils/format';
import { normalizeInstanceUrl } from '../src/services/gitlab';
import { fetchGitHubRepos } from '../src/services/github';
import type { RepoItem } from '../src/types';

const sampleRepo: RepoItem = {
  id: 1,
  name: '=cmd',
  full_name: '=evil/repo',
  html_url: 'https://github.com/org/repo',
  description: null,
  private: true,
  fork: false,
  archived: false,
  size: 2048,
  language: 'TypeScript',
  stargazers_count: 12,
  forks_count: 1,
  updated_at: '2026-12-01T10:00:00Z',
  pushed_at: '2026-12-01T10:00:00Z',
  default_branch: 'main',
  owner: { login: 'org', avatar_url: '' },
};

test('formatSizeKB formats KB, MB, and GB accurately', () => {
  assert.equal(formatSizeKB(0), '0 KB');
  assert.equal(formatSizeKB(512), '512 KB');
  assert.equal(formatSizeKB(2048), '2.00 MB');
  assert.equal(formatSizeKB(150 * 1024), '150.0 MB');
  assert.equal(formatSizeKB(2 * 1024 * 1024), '2.00 GB');
});

test('formatRelativeDate handles invalid dates safely', () => {
  assert.equal(formatRelativeDate('not-a-date'), '—');
  assert.equal(formatRelativeDate(new Date().toISOString()), 'Today');
});

test('buildReposCSV neutralizes formula injection and escapes quotes', () => {
  const csv = buildReposCSV([sampleRepo]);
  const lines = csv.split('\n');
  assert.equal(lines.length, 2);
  assert.match(lines[1], /^"'=evil\/repo"/);
});

test('sanitizeFilenameSegment strips slashes and unsafe characters', () => {
  assert.equal(sanitizeFilenameSegment('gitlab-org/sub-group'), 'gitlab-org_sub-group');
  assert.equal(sanitizeFilenameSegment('   '), 'export');
});

test('normalizeInstanceUrl adds https:// and strips trailing slashes', () => {
  assert.equal(normalizeInstanceUrl('gitlab.company.com///'), 'https://gitlab.company.com');
  assert.equal(normalizeInstanceUrl('https://gitlab.com/'), 'https://gitlab.com');
  assert.equal(normalizeInstanceUrl(''), 'https://gitlab.com');
});

test('fetchGitHubRepos uses /user/repos when PAT matches target username', async () => {
  const requestedUrls: string[] = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    requestedUrls.push(url);
    if (url.endsWith('/user')) {
      return new Response(
        JSON.stringify({
          login: 'Alice',
          name: 'Alice',
          avatar_url: '',
          html_url: 'https://github.com/Alice',
          bio: null,
          public_repos: 1,
          type: 'User',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    return new Response(JSON.stringify([sampleRepo]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    const res = await fetchGitHubRepos({ username: 'alice', token: 'ghp_test' });
    assert.equal(res.repos.length, 1);
    assert.ok(requestedUrls.some((u) => u.includes('/user/repos?')));
  } finally {
    globalThis.fetch = origFetch;
  }
});

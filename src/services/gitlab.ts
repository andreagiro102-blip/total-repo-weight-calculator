import { RateLimitInfo, RepoItem, UserProfile } from '../types';
import { FetchResult } from './github';

export interface GitLabFetchOptions {
  username?: string;
  token?: string;
  instanceUrl?: string;
  includeOrgRepos?: boolean;
  onProgress?: (loadedCount: number, page: number) => void;
}

interface GitLabUserRaw {
  id: number;
  username: string;
  name: string;
  avatar_url: string;
  web_url: string;
  bio?: string | null;
}

interface GitLabGroupRaw {
  id: number;
  path: string;
  full_path: string;
  name: string;
  avatar_url: string | null;
  web_url: string;
  description?: string | null;
}

interface GitLabProjectRaw {
  id: number;
  name: string;
  path_with_namespace: string;
  web_url: string;
  description: string | null;
  visibility?: 'private' | 'internal' | 'public';
  forked_from_project?: unknown;
  archived?: boolean;
  star_count?: number;
  forks_count?: number;
  last_activity_at: string;
  default_branch?: string;
  namespace?: {
    path?: string;
    full_path?: string;
    avatar_url?: string | null;
  };
  statistics?: {
    repository_size?: number;
    storage_size?: number;
    lfs_objects_size?: number;
    packages_size?: number;
    job_artifacts_size?: number;
  };
}

export function normalizeInstanceUrl(raw?: string): string {
  const trimmed = (raw || 'https://gitlab.com').trim().replace(/\/+$/, '');
  if (!trimmed) return 'https://gitlab.com';
  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

function makeInlineGroupAvatar(label: string): string {
  const initial = (label.trim().charAt(0) || 'G').toUpperCase().replace(/[^A-Z0-9]/, 'G');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#FC6D26"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#FAF8F5" font-family="sans-serif" font-weight="700" font-size="30">${initial}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function parseGitLabRateLimit(headers: Headers): RateLimitInfo | null {
  const limit = headers.get('ratelimit-limit');
  const remaining = headers.get('ratelimit-remaining');
  const reset = headers.get('ratelimit-reset');
  if (limit && remaining && reset) {
    return {
      limit: Number(limit),
      remaining: Number(remaining),
      reset: Number(reset),
    };
  }
  return null;
}

async function gitlabFetch(url: string, token?: string): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (token?.trim()) {
    headers['PRIVATE-TOKEN'] = token.trim();
  }

  const res = await fetch(url, { headers });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error(
        'Invalid or expired GitLab token. Please check your Personal Access Token (needs read_api scope).'
      );
    }
    if (res.status === 403) {
      throw new Error(
        'GitLab API access forbidden. Ensure your token has the read_api scope or check instance permissions.'
      );
    }
    if (res.status === 404) {
      throw new Error(
        'GitLab user or group not found. Please check the username and instance URL.'
      );
    }
    let details = '';
    try {
      const errJson = await res.json();
      if (errJson?.message) {
        details = `: ${
          typeof errJson.message === 'string'
            ? errJson.message
            : JSON.stringify(errJson.message)
        }`;
      }
    } catch {
      // ignore
    }
    throw new Error(`GitLab API error (${res.status})${details}`);
  }

  return res;
}

function mapGitLabProject(p: GitLabProjectRaw, fallbackAvatar: string): RepoItem {
  const stats = p.statistics;
  const repoBytes = stats?.repository_size ?? 0;
  const storageBytes = stats?.storage_size ?? repoBytes;
  const lfsBytes = stats?.lfs_objects_size ?? 0;
  const packagesBytes = stats?.packages_size ?? 0;
  const artifactsBytes = stats?.job_artifacts_size ?? 0;

  // Prefer storage_size if available, otherwise repository_size
  const totalKB = Math.round((storageBytes > 0 ? storageBytes : repoBytes) / 1024);

  return {
    id: p.id,
    name: p.name,
    full_name: p.path_with_namespace,
    html_url: p.web_url,
    description: p.description,
    private: p.visibility !== 'public',
    fork: Boolean(p.forked_from_project),
    archived: Boolean(p.archived),
    size: totalKB,
    language: null, // GitLab project list doesn't return primary language inline without N+1 calls
    stargazers_count: p.star_count ?? 0,
    forks_count: p.forks_count ?? 0,
    updated_at: p.last_activity_at,
    pushed_at: p.last_activity_at,
    default_branch: p.default_branch || 'main',
    owner: {
      login: p.namespace?.full_path || p.namespace?.path || 'gitlab',
      avatar_url: p.namespace?.avatar_url || fallbackAvatar,
    },
    storageBreakdown: stats
      ? {
          repositoryKB: Math.round(repoBytes / 1024),
          lfsKB: Math.round(lfsBytes / 1024),
          packagesKB: Math.round(packagesBytes / 1024),
          artifactsKB: Math.round(artifactsBytes / 1024),
        }
      : undefined,
  };
}

export async function fetchGitLabRepos(
  options: GitLabFetchOptions
): Promise<FetchResult & { missingStatsWarning?: boolean }> {
  const baseUrl = normalizeInstanceUrl(options.instanceUrl);
  const apiBase = `${baseUrl}/api/v4`;
  const cleanToken = options.token?.trim() || undefined;
  const cleanUsername = options.username?.trim() || undefined;

  let profile: UserProfile;
  let rateLimit: RateLimitInfo | null = null;
  let projectsEndpointBase: string;

  if (cleanToken && !cleanUsername) {
    // Authenticated own account
    const userRes = await gitlabFetch(`${apiBase}/user`, cleanToken);
    rateLimit = parseGitLabRateLimit(userRes.headers);
    const user: GitLabUserRaw = await userRes.json();

    profile = {
      login: user.username,
      name: user.name,
      avatar_url: user.avatar_url,
      html_url: user.web_url,
      bio: user.bio || null,
      public_repos: 0,
      type: 'User',
      provider: 'gitlab',
      instanceUrl: baseUrl,
    };

    const scopeQuery = options.includeOrgRepos ? 'membership=true' : 'owned=true';
    projectsEndpointBase = `${apiBase}/projects?${scopeQuery}&statistics=true&per_page=100&order_by=last_activity_at`;
  } else if (cleanUsername) {
    // Try user lookup first
    const usersRes = await gitlabFetch(
      `${apiBase}/users?username=${encodeURIComponent(cleanUsername)}`,
      cleanToken
    );
    rateLimit = parseGitLabRateLimit(usersRes.headers);
    const users: GitLabUserRaw[] = await usersRes.json();

    if (Array.isArray(users) && users.length > 0) {
      const user = users[0];
      profile = {
        login: user.username,
        name: user.name,
        avatar_url: user.avatar_url,
        html_url: user.web_url,
        bio: user.bio || null,
        public_repos: 0,
        type: 'User',
        provider: 'gitlab',
        instanceUrl: baseUrl,
      };
      projectsEndpointBase = `${apiBase}/users/${user.id}/projects?statistics=true&per_page=100&order_by=last_activity_at`;
    } else {
      // Fallback to group lookup
      const groupRes = await gitlabFetch(
        `${apiBase}/groups/${encodeURIComponent(cleanUsername)}`,
        cleanToken
      );
      rateLimit = parseGitLabRateLimit(groupRes.headers);
      const group: GitLabGroupRaw = await groupRes.json();

      profile = {
        login: group.full_path || group.path,
        name: group.name,
        avatar_url: group.avatar_url || makeInlineGroupAvatar(group.name || group.path),
        html_url: group.web_url,
        bio: group.description || null,
        public_repos: 0,
        type: 'Group',
        provider: 'gitlab',
        instanceUrl: baseUrl,
      };
      projectsEndpointBase = `${apiBase}/groups/${group.id}/projects?include_subgroups=true&statistics=true&per_page=100&order_by=last_activity_at`;
    }
  } else {
    throw new Error('Please enter a GitLab username/group or provide a Personal Access Token.');
  }

  const allProjects: GitLabProjectRaw[] = [];
  let page = 1;
  const maxPages = 20;

  while (page <= maxPages) {
    const res = await gitlabFetch(`${projectsEndpointBase}&page=${page}`, cleanToken);
    const latestRateLimit = parseGitLabRateLimit(res.headers);
    if (latestRateLimit) rateLimit = latestRateLimit;

    const batch: GitLabProjectRaw[] = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;

    allProjects.push(...batch);
    options.onProgress?.(allProjects.length, page);

    if (batch.length < 100) break;
    page += 1;
  }

  const uniqueMap = new Map<number, RepoItem>();
  let anyStats = false;
  for (const proj of allProjects) {
    if (proj.statistics && (proj.statistics.storage_size || proj.statistics.repository_size)) {
      anyStats = true;
    }
    uniqueMap.set(proj.id, mapGitLabProject(proj, profile.avatar_url));
  }

  const sortedRepos = Array.from(uniqueMap.values()).sort((a, b) => b.size - a.size);
  profile.public_repos = sortedRepos.filter((r) => !r.private).length;

  return {
    profile,
    repos: sortedRepos,
    rateLimit,
    missingStatsWarning: sortedRepos.length > 0 && !anyStats && !cleanToken,
  };
}

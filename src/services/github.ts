import { RateLimitInfo, RepoItem, UserProfile } from '../types';

const GITHUB_API = 'https://api.github.com';

export interface FetchResult {
  profile: UserProfile;
  repos: RepoItem[];
  rateLimit: RateLimitInfo | null;
}

export interface FetchOptions {
  username?: string;
  token?: string;
  includeOrgRepos?: boolean;
  onProgress?: (loadedCount: number, page: number) => void;
}

function parseRateLimit(headers: Headers): RateLimitInfo | null {
  const limit = headers.get('x-ratelimit-limit');
  const remaining = headers.get('x-ratelimit-remaining');
  const reset = headers.get('x-ratelimit-reset');
  if (limit && remaining && reset) {
    return {
      limit: Number(limit),
      remaining: Number(remaining),
      reset: Number(reset),
    };
  }
  return null;
}

async function githubFetch(url: string, token?: string): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  if (token?.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }

  const res = await fetch(url, { headers });

  if (!res.ok) {
    const rateLimit = parseRateLimit(res.headers);
    if (res.status === 401) {
      throw new Error(
        'Invalid or expired GitHub token. Please check your Personal Access Token and try again.'
      );
    }
    if (res.status === 403 && rateLimit && rateLimit.remaining === 0) {
      const resetDate = new Date(rateLimit.reset * 1000).toLocaleTimeString();
      throw new Error(
        `GitHub API rate limit exceeded (${rateLimit.limit} req/hr). Resets at ${resetDate}. Add a GitHub token to increase the limit to 5,000 req/hr.`
      );
    }
    if (res.status === 404) {
      throw new Error(
        'GitHub user or organization not found. Please check the username and try again.'
      );
    }
    let details = '';
    try {
      const errJson = await res.json();
      if (errJson?.message) details = `: ${errJson.message}`;
    } catch {
      // ignore json parse error
    }
    throw new Error(`GitHub API error (${res.status})${details}`);
  }

  return res;
}

export async function fetchGitHubRepos(options: FetchOptions): Promise<FetchResult> {
  const cleanToken = options.token?.trim() || undefined;
  const cleanUsername = options.username?.trim() || undefined;

  let profile: UserProfile | null = null;
  let rateLimit: RateLimitInfo | null = null;
  let reposEndpointBase = '';

  if (cleanToken && !cleanUsername) {
    // Authenticated mode for own account (public + private repos)
    const userRes = await githubFetch(`${GITHUB_API}/user`, cleanToken);
    rateLimit = parseRateLimit(userRes.headers);
    profile = await userRes.json();

    const affiliation = options.includeOrgRepos
      ? 'owner,collaborator,organization_member'
      : 'owner';
    reposEndpointBase = `${GITHUB_API}/user/repos?per_page=100&affiliation=${affiliation}&sort=updated`;
  } else if (cleanUsername) {
    // If a PAT is also provided and target matches the authenticated user, use /user/repos
    // so private repositories are included (GitHub's /users/{u}/repos returns public only).
    if (cleanToken) {
      try {
        const selfRes = await githubFetch(`${GITHUB_API}/user`, cleanToken);
        const selfProfile: UserProfile = await selfRes.json();
        if (selfProfile.login.toLowerCase() === cleanUsername.toLowerCase()) {
          rateLimit = parseRateLimit(selfRes.headers);
          profile = selfProfile;
          const affiliation = options.includeOrgRepos
            ? 'owner,collaborator,organization_member'
            : 'owner';
          reposEndpointBase = `${GITHUB_API}/user/repos?per_page=100&affiliation=${affiliation}&sort=updated`;
        }
      } catch {
        // Fall through to standard target lookup (will surface auth error if token is invalid)
      }
    }

    if (!profile) {
      const userRes = await githubFetch(
        `${GITHUB_API}/users/${encodeURIComponent(cleanUsername)}`,
        cleanToken
      );
      rateLimit = parseRateLimit(userRes.headers);
      profile = await userRes.json();

      if (profile!.type === 'Organization') {
        reposEndpointBase = `${GITHUB_API}/orgs/${encodeURIComponent(cleanUsername)}/repos?per_page=100&type=all`;
      } else {
        reposEndpointBase = `${GITHUB_API}/users/${encodeURIComponent(cleanUsername)}/repos?per_page=100&type=owner&sort=updated`;
      }
    }
  } else {
    throw new Error('Please enter a GitHub username or provide a Personal Access Token.');
  }

  const allRepos: RepoItem[] = [];
  let page = 1;
  const maxPages = 30; // Safety cap: 3,000 repos

  while (page <= maxPages) {
    const res = await githubFetch(`${reposEndpointBase}&page=${page}`, cleanToken);
    const latestRateLimit = parseRateLimit(res.headers);
    if (latestRateLimit) rateLimit = latestRateLimit;

    const batch: RepoItem[] = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) {
      break;
    }

    allRepos.push(...batch);
    options.onProgress?.(allRepos.length, page);

    if (batch.length < 100) {
      break;
    }
    page += 1;
  }

  // Deduplicate by repo id just in case pagination shifted
  const uniqueMap = new Map<number, RepoItem>();
  for (const repo of allRepos) {
    uniqueMap.set(repo.id, repo);
  }

  const sortedRepos = Array.from(uniqueMap.values()).sort((a, b) => b.size - a.size);

  return {
    profile: profile!,
    repos: sortedRepos,
    rateLimit,
  };
}

export type Provider = 'github' | 'gitlab';

export type AuthMode = 'public' | 'authenticated' | 'demo';

export interface UserProfile {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  public_repos: number;
  total_private_repos?: number;
  type: 'User' | 'Organization' | 'Group' | string;
  provider?: Provider;
  instanceUrl?: string;
}

export interface StorageBreakdown {
  repositoryKB: number;
  lfsKB: number;
  packagesKB: number;
  artifactsKB: number;
}

export interface RepoItem {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  private: boolean;
  fork: boolean;
  archived: boolean;
  size: number; // in KB (GitHub API standard / normalized from GitLab bytes)
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  pushed_at: string;
  default_branch: string;
  owner: {
    login: string;
    avatar_url: string;
  };
  storageBreakdown?: StorageBreakdown;
}

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number; // Unix timestamp in seconds
}

export interface FilterState {
  search: string;
  includeForks: boolean;
  includeArchived: boolean;
  visibility: 'all' | 'public' | 'private';
  language: string;
  ownerFilter: string;
}

export type SortField = 'size' | 'name' | 'updated_at' | 'stargazers_count';
export type SortDirection = 'asc' | 'desc';

import { useState, useMemo, useEffect } from 'react';
import {
  Download,
  RefreshCw,
  LogOut,
  Search,
  ExternalLink,
  Info,
  Sun,
  Moon,
  RotateCcw,
} from 'lucide-react';
import {
  AuthMode,
  FilterState,
  Provider,
  RateLimitInfo,
  RepoItem,
  UserProfile,
} from './types';
import { fetchGitHubRepos } from './services/github';
import { fetchGitLabRepos } from './services/gitlab';
import { DEMO_PROFILE, DEMO_RATE_LIMIT, DEMO_REPOS } from './data/demoData';
import { exportReposToCSV, exportReposToJSON } from './utils/format';
import { BrandMark } from './components/BrandMark';
import { ConnectPanel } from './components/ConnectPanel';
import { SummaryCards } from './components/SummaryCards';
import { StorageCharts } from './components/StorageCharts';
import { RepoTable } from './components/RepoTable';

const SESSION_TOKEN_KEY = 'total_repo_weight_token';
const THEME_STORAGE_KEY = 'trw_theme';

function safeStorageGet(storage: 'local' | 'session', key: string): string | null {
  try {
    return (storage === 'local' ? window.localStorage : window.sessionStorage).getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(storage: 'local' | 'session', key: string, value: string): void {
  try {
    (storage === 'local' ? window.localStorage : window.sessionStorage).setItem(key, value);
  } catch {
    // ignore storage access or quota errors
  }
}

function safeStorageRemove(storage: 'local' | 'session', key: string): void {
  try {
    (storage === 'local' ? window.localStorage : window.sessionStorage).removeItem(key);
  } catch {
    // ignore storage access errors
  }
}

const DEFAULT_FILTERS: FilterState = {
  search: '',
  includeForks: true,
  includeArchived: true,
  visibility: 'all',
  language: 'all',
};

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    const params = new URLSearchParams(window.location.search);
    const qTheme = params.get('theme');
    if (qTheme === 'dark' || qTheme === 'light') return qTheme;
    const stored = safeStorageGet('local', THEME_STORAGE_KEY);
    return stored === 'dark' ? 'dark' : 'light';
  });

  const [savedToken, setSavedToken] = useState<string>(
    () => (typeof window === 'undefined' ? '' : safeStorageGet('session', SESSION_TOKEN_KEY) || '')
  );
  const [provider, setProvider] = useState<Provider>('github');
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [repos, setRepos] = useState<RepoItem[]>([]);
  const [rateLimit, setRateLimit] = useState<RateLimitInfo | null>(null);
  const [gitlabStatsNotice, setGitlabStatsNotice] = useState(false);

  const [loading, setLoading] = useState(false);
  const [progressText, setProgressText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showConnect, setShowConnect] = useState(true);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage quota errors
    }
  }, [theme]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('demo') === '1') {
      handleLoadDemo();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleFetchPublic = async ({
    provider: selectedProvider,
    username,
    instanceUrl,
  }: {
    provider: Provider;
    username: string;
    instanceUrl?: string;
  }) => {
    setLoading(true);
    setError(null);
    setGitlabStatsNotice(false);
    setProvider(selectedProvider);
    const providerLabel = selectedProvider === 'gitlab' ? 'GitLab' : 'GitHub';
    setProgressText(`Fetching public ${providerLabel} repositories for @${username}...`);

    try {
      if (selectedProvider === 'gitlab') {
        const result = await fetchGitLabRepos({
          username,
          instanceUrl,
          onProgress: (count, page) =>
            setProgressText(`Loaded ${count} GitLab projects (page ${page})...`),
        });
        setProfile(result.profile);
        setRepos(result.repos);
        setRateLimit(result.rateLimit);
        setGitlabStatsNotice(Boolean(result.missingStatsWarning));
      } else {
        const result = await fetchGitHubRepos({
          username,
          onProgress: (count, page) =>
            setProgressText(`Loaded ${count} repositories (page ${page})...`),
        });
        setProfile({ ...result.profile, provider: 'github' });
        setRepos(result.repos);
        setRateLimit(result.rateLimit);
      }

      setAuthMode('public');
      setFilters(DEFAULT_FILTERS);
      setShowConnect(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error fetching repositories.');
    } finally {
      setLoading(false);
      setProgressText(null);
    }
  };

  const handleFetchAuthenticated = async ({
    provider: selectedProvider,
    token,
    targetUsername,
    instanceUrl,
    includeOrgRepos,
    rememberSession,
  }: {
    provider: Provider;
    token: string;
    targetUsername?: string;
    instanceUrl?: string;
    includeOrgRepos: boolean;
    rememberSession: boolean;
  }) => {
    setLoading(true);
    setError(null);
    setGitlabStatsNotice(false);
    setProvider(selectedProvider);
    const providerLabel = selectedProvider === 'gitlab' ? 'GitLab' : 'GitHub';
    setProgressText(`Authenticating with ${providerLabel} API...`);

    try {
      if (selectedProvider === 'gitlab') {
        const result = await fetchGitLabRepos({
          token,
          username: targetUsername,
          instanceUrl,
          includeOrgRepos,
          onProgress: (count, page) =>
            setProgressText(`Loaded ${count} GitLab projects (page ${page})...`),
        });
        setProfile(result.profile);
        setRepos(result.repos);
        setRateLimit(result.rateLimit);
      } else {
        const result = await fetchGitHubRepos({
          token,
          username: targetUsername,
          includeOrgRepos,
          onProgress: (count, page) =>
            setProgressText(`Loaded ${count} repositories (page ${page})...`),
        });
        setProfile({ ...result.profile, provider: 'github' });
        setRepos(result.repos);
        setRateLimit(result.rateLimit);
      }

      if (rememberSession) {
        safeStorageSet('session', SESSION_TOKEN_KEY, token);
      } else {
        safeStorageRemove('session', SESSION_TOKEN_KEY);
      }
      setSavedToken(token);
      setAuthMode('authenticated');
      setFilters(DEFAULT_FILTERS);
      setShowConnect(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication or API request failed.');
    } finally {
      setLoading(false);
      setProgressText(null);
    }
  };

  const handleLoadDemo = () => {
    setError(null);
    setGitlabStatsNotice(false);
    setProvider('github');
    setProfile({ ...DEMO_PROFILE, provider: 'github' });
    setRepos(DEMO_REPOS);
    setRateLimit(DEMO_RATE_LIMIT);
    setAuthMode('demo');
    setFilters(DEFAULT_FILTERS);
    setShowConnect(false);
  };

  const handleDisconnect = () => {
    safeStorageRemove('session', SESSION_TOKEN_KEY);
    setSavedToken('');
    setProfile(null);
    setRepos([]);
    setAuthMode(null);
    setRateLimit(null);
    setError(null);
    setGitlabStatsNotice(false);
    setShowConnect(true);
  };

  const availableLanguages = useMemo(() => {
    const langs = new Set<string>();
    let hasUnknown = false;
    for (const r of repos) {
      if (r.language) {
        langs.add(r.language);
      } else {
        hasUnknown = true;
      }
    }
    const sorted = Array.from(langs).sort((a, b) => a.localeCompare(b));
    if (hasUnknown && sorted.length > 0) sorted.push('Unknown');
    return sorted;
  }, [repos]);

  const hasPrivateRepos = useMemo(() => repos.some((r) => r.private), [repos]);

  const hasActiveFilters = useMemo(() => {
    return (
      filters.search.trim() !== '' ||
      !filters.includeForks ||
      !filters.includeArchived ||
      filters.visibility !== 'all' ||
      filters.language !== 'all'
    );
  }, [filters]);

  const filteredRepos = useMemo(() => {
    return repos.filter((r) => {
      if (!filters.includeForks && r.fork) return false;
      if (!filters.includeArchived && r.archived) return false;
      if (filters.visibility === 'public' && r.private) return false;
      if (filters.visibility === 'private' && !r.private) return false;
      if (filters.language !== 'all' && (r.language || 'Unknown') !== filters.language) {
        return false;
      }
      if (filters.search.trim()) {
        const q = filters.search.toLowerCase();
        const inName = r.full_name.toLowerCase().includes(q);
        const inDesc = (r.description || '').toLowerCase().includes(q);
        if (!inName && !inDesc) return false;
      }
      return true;
    });
  }, [repos, filters]);

  const activeProvider = profile?.provider || provider;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--ink)' }}
    >
      {/* Architectural Top Bar */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <BrandMark className="w-7 h-7 shrink-0" />
            <div className="flex items-baseline gap-2.5 min-w-0">
              <span className="font-display font-bold text-[15px] tracking-[-0.02em] truncate">
                Total Repo Weight
              </span>
              <span
                className="hidden sm:inline-block font-mono text-[10px] uppercase tracking-[0.08em] px-1.5 py-0.5 rounded-[3px]"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--ink-secondary)',
                }}
              >
                MIT · Client-Side
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {profile && (
              <div
                className="hidden md:flex items-center gap-3 pr-2 mr-1 font-mono text-[11px]"
                style={{
                  color: 'var(--ink-secondary)',
                  borderRight: '1px solid var(--border)',
                }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{
                      backgroundColor:
                        activeProvider === 'gitlab' ? 'var(--gitlab)' : 'var(--accent)',
                    }}
                  />
                  <span>{activeProvider === 'gitlab' ? 'GITLAB' : 'GITHUB'}</span>
                </span>

                {authMode && (
                  <span style={{ color: 'var(--ink-muted)' }}>
                    {authMode === 'authenticated'
                      ? 'AUTH_PAT'
                      : authMode === 'demo'
                      ? 'SAMPLE_DATA'
                      : 'PUBLIC_API'}
                  </span>
                )}

                {rateLimit && (
                  <span title="Remaining API requests">
                    {rateLimit.remaining.toLocaleString()}/{rateLimit.limit.toLocaleString()}
                  </span>
                )}
              </div>
            )}

            {profile && (
              <>
                <button
                  type="button"
                  onClick={() => setShowConnect((s) => !s)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[5px] text-xs font-medium transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--ink)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {showConnect ? 'Close' : 'Switch Account'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleDisconnect}
                  title="Clear session and disconnect"
                  aria-label="Clear session and disconnect"
                  className="p-1.5 rounded-[5px] transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--ink-secondary)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'light' ? 'Switch to dark obsidian theme' : 'Switch to light paper theme'}
              aria-label="Toggle color theme"
              data-testid="theme-toggle"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[5px] font-mono text-[11px] transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--ink-secondary)',
                border: '1px solid var(--border)',
              }}
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Paper</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`flex-1 w-full ${
          !profile && showConnect ? 'bg-drafting-grid flex items-center' : ''
        }`}
      >
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
          {/* Hero / Connect Section */}
          {showConnect && (
            <section className="trw-enter">
              {!profile ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start py-2 sm:py-6">
                  {/* Editorial Spec Column */}
                  <div className="lg:col-span-5 space-y-6 lg:pt-2">
                    <div className="space-y-4">
                      <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em]" style={{ color: 'var(--ink-secondary)' }}>
                        <span
                          className="w-2 h-2 rounded-[2px]"
                          style={{ backgroundColor: 'var(--accent)' }}
                        />
                        <span>Storage Telemetry · GitHub &amp; GitLab</span>
                      </div>

                      <h1 className="font-display text-3xl sm:text-[42px] font-bold tracking-[-0.03em] leading-[1.06]">
                        Measure what your Git repositories actually weigh.
                      </h1>

                      <p
                        className="text-sm sm:text-[15px] leading-relaxed max-w-md"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        Audit total disk footprint across any public profile, organization, or
                        self-hosted GitLab group. Inspect storage distribution by repo or language,
                        flag heavy forks, and export clean reports directly from your browser.
                      </p>
                    </div>

                    {/* Architectural Technical Spec Ledger */}
                    <div
                      className="pt-4 space-y-0 font-mono text-xs"
                      style={{ borderTop: '1px solid var(--border)' }}
                    >
                      <div
                        className="py-2.5 flex items-baseline justify-between gap-4"
                        style={{ borderBottom: '1px solid var(--border)' }}
                      >
                        <span style={{ color: 'var(--ink-muted)' }}>EXECUTION</span>
                        <span className="text-right">100% browser · zero backend</span>
                      </div>
                      <div
                        className="py-2.5 flex items-baseline justify-between gap-4"
                        style={{ borderBottom: '1px solid var(--border)' }}
                      >
                        <span style={{ color: 'var(--ink-muted)' }}>PROVIDERS</span>
                        <span className="text-right">GitHub, GitLab &amp; self-hosted</span>
                      </div>
                      <div
                        className="py-2.5 flex items-baseline justify-between gap-4"
                        style={{ borderBottom: '1px solid var(--border)' }}
                      >
                        <span style={{ color: 'var(--ink-muted)' }}>PRIVATE REPOS</span>
                        <span className="text-right">Read-only PAT · stays local</span>
                      </div>
                      <div className="py-2.5 flex items-baseline justify-between gap-4">
                        <span style={{ color: 'var(--ink-muted)' }}>EXPORTS</span>
                        <span className="text-right">Treemap, CSV &amp; structured JSON</span>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Connect Instrument */}
                  <div className="lg:col-span-7">
                    <ConnectPanel
                      loading={loading}
                      progressText={progressText}
                      error={error}
                      initialToken={savedToken}
                      initialProvider={provider}
                      onFetchPublic={handleFetchPublic}
                      onFetchAuthenticated={handleFetchAuthenticated}
                      onLoadDemo={handleLoadDemo}
                    />
                  </div>
                </div>
              ) : (
                <div className="max-w-3xl mx-auto">
                  <ConnectPanel
                    loading={loading}
                    progressText={progressText}
                    error={error}
                    initialToken={savedToken}
                    initialProvider={provider}
                    onFetchPublic={handleFetchPublic}
                    onFetchAuthenticated={handleFetchAuthenticated}
                    onLoadDemo={handleLoadDemo}
                  />
                </div>
              )}
            </section>
          )}

          {/* Dashboard */}
          {profile && (
            <section className="space-y-5 trw-enter">
              {gitlabStatsNotice && (
                <div
                  className="flex items-start gap-3 p-4 rounded-[6px] text-xs"
                  style={{
                    backgroundColor: 'var(--gitlab-soft)',
                    border: '1px solid color-mix(in srgb, var(--gitlab) 35%, transparent)',
                  }}
                >
                  <Info
                    className="w-4 h-4 shrink-0 mt-0.5"
                    style={{ color: 'var(--gitlab)' }}
                  />
                  <div>
                    <p className="font-semibold">
                      GitLab omits storage statistics for unauthenticated requests
                    </p>
                    <p
                      className="mt-0.5 leading-relaxed"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      All public projects for <strong>@{profile.login}</strong> were listed, but
                      GitLab&apos;s REST API requires a read-only Personal Access Token (
                      <code className="font-mono">read_api</code>) to return{' '}
                      <code className="font-mono">statistics.storage_size</code>. Open{' '}
                      <strong>Switch Account → Private Token</strong> to view Git + LFS + Packages
                      weights.
                    </p>
                  </div>
                </div>
              )}

              {/* Account Identity & Export Strip */}
              <div className="surface-card rounded-[6px] px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={profile.avatar_url}
                    alt={profile.login}
                    className="w-11 h-11 rounded-[5px] shrink-0 object-cover"
                    style={{ border: '1px solid var(--border)' }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h1 className="font-display text-lg font-bold tracking-[-0.02em] truncate">
                        {profile.name || profile.login}
                      </h1>
                      <a
                        href={profile.html_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-mono transition-colors hover:underline"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        @{profile.login}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    {profile.bio && (
                      <p
                        className="text-xs truncate max-w-2xl mt-0.5"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        {profile.bio}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => exportReposToCSV(filteredRepos, profile.login)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] font-mono text-xs font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--ink)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <Download className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    <span>Export CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => exportReposToJSON(filteredRepos, profile.login)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] font-mono text-xs font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--ink)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <Download className="w-3.5 h-3.5" style={{ color: 'var(--private)' }} />
                    <span>Export JSON</span>
                  </button>
                </div>
              </div>

              {/* Precision Filter Toolbar */}
              <div className="surface-card rounded-[6px] px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search
                    className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--ink-muted)' }}
                  />
                  <input
                    type="text"
                    value={filters.search}
                    onChange={(e) =>
                      setFilters((f) => ({ ...f, search: e.target.value }))
                    }
                    placeholder="Filter by repository name or description..."
                    className="w-full rounded-[5px] pl-8 pr-3 py-1.5 text-xs focus:outline-none transition-colors"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border)',
                      color: 'var(--ink)',
                    }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <label
                    className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-[5px] cursor-pointer select-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border)',
                      color: 'var(--ink)',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={filters.includeForks}
                      onChange={(e) =>
                        setFilters((f) => ({ ...f, includeForks: e.target.checked }))
                      }
                      className="trw-checkbox"
                    />
                    <span>Forks</span>
                  </label>

                  <label
                    className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-[5px] cursor-pointer select-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border)',
                      color: 'var(--ink)',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={filters.includeArchived}
                      onChange={(e) =>
                        setFilters((f) => ({ ...f, includeArchived: e.target.checked }))
                      }
                      className="trw-checkbox"
                    />
                    <span>Archived</span>
                  </label>

                  {hasPrivateRepos && (
                    <select
                      value={filters.visibility}
                      onChange={(e) =>
                        setFilters((f) => ({
                          ...f,
                          visibility: e.target.value as FilterState['visibility'],
                        }))
                      }
                      className="rounded-[5px] px-2.5 py-1.5 text-xs focus:outline-none cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border)',
                        color: 'var(--ink)',
                      }}
                    >
                      <option value="all">All visibility</option>
                      <option value="public">Public only</option>
                      <option value="private">Private only</option>
                    </select>
                  )}

                  {availableLanguages.length > 0 && (
                    <select
                      value={filters.language}
                      onChange={(e) =>
                        setFilters((f) => ({ ...f, language: e.target.value }))
                      }
                      className="rounded-[5px] px-2.5 py-1.5 text-xs focus:outline-none cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border)',
                        color: 'var(--ink)',
                      }}
                    >
                      <option value="all">All languages</option>
                      {availableLanguages.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang}
                        </option>
                      ))}
                    </select>
                  )}

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={() => setFilters(DEFAULT_FILTERS)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[5px] font-mono text-[11px] cursor-pointer transition-colors"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent)',
                      }}
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>
                        Reset ({filteredRepos.length}/{repos.length})
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Unified KPI Telemetry Strip */}
              <SummaryCards repos={filteredRepos} />

              {/* Treemap, Ranked Bars, Language Donut & Audit Ledger */}
              <StorageCharts repos={filteredRepos} />

              {/* Sortable Repository Breakdown Table */}
              <RepoTable repos={filteredRepos} />
            </section>
          )}
        </div>
      </main>

      {/* Minimal Architectural Colophon */}
      <footer
        className="py-4 mt-auto"
        style={{
          borderTop: '1px solid var(--border)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div
          className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[11px]"
          style={{ color: 'var(--ink-muted)' }}
        >
          <p>
            Total Repo Weight Calculator · Open-source client-side Git storage analyzer (MIT)
          </p>
          <p>
            GitHub reports Git object size in KB · GitLab PAT includes Git, LFS &amp; Packages
          </p>
        </div>
      </footer>
    </div>
  );
}

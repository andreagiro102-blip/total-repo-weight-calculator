import { useState, useMemo } from 'react';
import {
  Scale,
  Download,
  RefreshCw,
  LogOut,
  Search,
  Lock,
  Globe,
  Sparkles,
  ExternalLink,
  SlidersHorizontal,
  Info,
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
import { ConnectPanel } from './components/ConnectPanel';
import { SummaryCards } from './components/SummaryCards';
import { StorageCharts } from './components/StorageCharts';
import { RepoTable } from './components/RepoTable';

const SESSION_TOKEN_KEY = 'total_repo_weight_token';

const DEFAULT_FILTERS: FilterState = {
  search: '',
  includeForks: true,
  includeArchived: true,
  visibility: 'all',
  language: 'all',
  ownerFilter: 'all',
};

export default function App() {
  const [savedToken, setSavedToken] = useState<string>(
    () => sessionStorage.getItem(SESSION_TOKEN_KEY) || ''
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
        sessionStorage.setItem(SESSION_TOKEN_KEY, token);
      } else {
        sessionStorage.removeItem(SESSION_TOKEN_KEY);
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
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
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
    for (const r of repos) {
      if (r.language) langs.add(r.language);
    }
    return Array.from(langs).sort((a, b) => a.localeCompare(b));
  }, [repos]);

  const hasPrivateRepos = useMemo(() => repos.some((r) => r.private), [repos]);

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
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Scale className="w-5 h-5 text-zinc-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight text-white">
                  Total Repo Weight Calculator
                </span>
                <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono uppercase rounded bg-zinc-800 text-zinc-400 border border-zinc-700/60">
                  Open Source
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 hidden sm:block">
                GitHub &amp; GitLab Repository Storage Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {profile && (
              <span
                className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                  activeProvider === 'gitlab'
                    ? 'bg-orange-500/10 text-orange-300 border-orange-500/25'
                    : 'bg-zinc-800/80 text-zinc-300 border-zinc-700'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    activeProvider === 'gitlab' ? 'bg-orange-400' : 'bg-emerald-400'
                  }`}
                />
                <span>{activeProvider === 'gitlab' ? 'GitLab' : 'GitHub'}</span>
              </span>
            )}

            {authMode && (
              <div
                className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                  authMode === 'authenticated'
                    ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/25'
                    : authMode === 'demo'
                    ? 'bg-amber-500/10 text-amber-300 border-amber-500/25'
                    : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                }`}
              >
                {authMode === 'authenticated' && <Lock className="w-3 h-3" />}
                {authMode === 'public' && <Globe className="w-3 h-3" />}
                {authMode === 'demo' && <Sparkles className="w-3 h-3" />}
                <span>
                  {authMode === 'authenticated'
                    ? 'Authenticated'
                    : authMode === 'demo'
                    ? 'Demo Mode'
                    : 'Public Mode'}
                </span>
              </div>
            )}

            {rateLimit && (
              <div
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-400"
                title="API remaining requests"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>
                  {rateLimit.remaining.toLocaleString()}/{rateLimit.limit.toLocaleString()} API
                </span>
              </div>
            )}

            {profile && (
              <>
                <button
                  type="button"
                  onClick={() => setShowConnect((s) => !s)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{showConnect ? 'Hide Form' : 'Switch Account'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDisconnect}
                  title="Clear session and disconnect"
                  className="p-1.5 rounded-lg bg-zinc-900 hover:bg-rose-500/15 hover:text-rose-300 border border-zinc-800 text-zinc-400 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Hero / Connect Section */}
        {showConnect && (
          <section className="space-y-6">
            {!profile && (
              <div className="text-center max-w-2xl mx-auto space-y-3 pt-4">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  How heavy are your Git repositories?
                </h1>
                <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                  Calculate the total storage footprint of any{' '}
                  <strong className="text-zinc-200">GitHub</strong> or{' '}
                  <strong className="text-zinc-200">GitLab</strong> account in seconds. Use{' '}
                  <strong className="text-zinc-200">Public Mode</strong> with zero login, or{' '}
                  <strong className="text-zinc-200">Authenticate</strong> client-side to include
                  private repositories.
                </p>
              </div>
            )}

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
          </section>
        )}

        {/* Dashboard */}
        {profile && (
          <section className="space-y-6">
            {gitlabStatsNotice && (
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-orange-500/10 border border-orange-500/25 text-xs text-orange-200">
                <Info className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-orange-100">
                    GitLab hides exact storage statistics for unauthenticated requests
                  </p>
                  <p className="text-orange-200/80 mt-0.5 leading-relaxed">
                    We listed all public projects for <strong>@{profile.login}</strong>, but
                    GitLab&apos;s REST API requires a read-only Personal Access Token (
                    <code className="font-mono">read_api</code>) to return{' '}
                    <code className="font-mono">statistics.storage_size</code>. Click{' '}
                    <strong>Switch Account → Authenticate</strong> to see full Git + LFS +
                    Packages sizes.
                  </p>
                </div>
              </div>
            )}

            {/* Account Header Bar */}
            <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={profile.avatar_url}
                  alt={profile.login}
                  className="w-12 h-12 rounded-xl border border-zinc-700 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-bold text-white truncate">
                      {profile.name || profile.login}
                    </h2>
                    <a
                      href={profile.html_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-mono text-zinc-400 hover:text-emerald-400 transition-colors"
                    >
                      @{profile.login}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  {profile.bio && (
                    <p className="text-xs text-zinc-400 truncate max-w-xl mt-0.5">
                      {profile.bio}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => exportReposToCSV(filteredRepos, profile.login)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => exportReposToJSON(filteredRepos, profile.login)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Export JSON</span>
                </button>
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, search: e.target.value }))
                  }
                  placeholder="Filter repositories by name or description..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="inline-flex items-center gap-1 text-zinc-500 mr-1">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Filters:
                </span>

                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={filters.includeForks}
                    onChange={(e) =>
                      setFilters((f) => ({ ...f, includeForks: e.target.checked }))
                    }
                    className="rounded border-zinc-700 bg-zinc-900 text-emerald-500"
                  />
                  <span>Forks</span>
                </label>

                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={filters.includeArchived}
                    onChange={(e) =>
                      setFilters((f) => ({ ...f, includeArchived: e.target.checked }))
                    }
                    className="rounded border-zinc-700 bg-zinc-900 text-emerald-500"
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
                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  >
                    <option value="all">All Visibility</option>
                    <option value="public">Public Only</option>
                    <option value="private">Private Only</option>
                  </select>
                )}

                {availableLanguages.length > 0 && (
                  <select
                    value={filters.language}
                    onChange={(e) =>
                      setFilters((f) => ({ ...f, language: e.target.value }))
                    }
                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  >
                    <option value="all">All Languages</option>
                    {availableLanguages.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {/* KPI Cards */}
            <SummaryCards repos={filteredRepos} />

            {/* Charts, Treemap & Insights */}
            <StorageCharts repos={filteredRepos} />

            {/* Repository Table */}
            <RepoTable repos={filteredRepos} />
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-5 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
          <p>
            Total Repo Weight Calculator · 100% client-side open-source GitHub &amp; GitLab storage analyzer (MIT License)
          </p>
          <p>
            GitHub sizes reflect Git objects in KB; GitLab authenticated sizes include Git + LFS + Packages.
          </p>
        </div>
      </footer>
    </div>
  );
}

import React, { useState } from 'react';
import {
  Globe,
  KeyRound,
  Lock,
  Sparkles,
  ShieldCheck,
  ExternalLink,
  Search,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Server,
} from 'lucide-react';
import { Provider } from '../types';

interface ConnectPanelProps {
  loading: boolean;
  progressText: string | null;
  error: string | null;
  initialToken: string;
  initialProvider?: Provider;
  onFetchPublic: (options: {
    provider: Provider;
    username: string;
    instanceUrl?: string;
  }) => void;
  onFetchAuthenticated: (options: {
    provider: Provider;
    token: string;
    targetUsername?: string;
    instanceUrl?: string;
    includeOrgRepos: boolean;
    rememberSession: boolean;
  }) => void;
  onLoadDemo: () => void;
}

const GITHUB_EXAMPLES = ['torvalds', 'sindresorhus', 'vercel', 'tailwindlabs'];
const GITLAB_EXAMPLES = ['gitlab-org', 'fdroid', 'inkscape'];

export const ConnectPanel: React.FC<ConnectPanelProps> = ({
  loading,
  progressText,
  error,
  initialToken,
  initialProvider = 'github',
  onFetchPublic,
  onFetchAuthenticated,
  onLoadDemo,
}) => {
  const [provider, setProvider] = useState<Provider>(initialProvider);
  const [tab, setTab] = useState<'public' | 'auth'>(initialToken ? 'auth' : 'public');
  const [username, setUsername] = useState('');
  const [token, setToken] = useState(initialToken);
  const [showToken, setShowToken] = useState(false);
  const [targetUsername, setTargetUsername] = useState('');
  const [instanceUrl, setInstanceUrl] = useState('https://gitlab.com');
  const [includeOrgRepos, setIncludeOrgRepos] = useState(false);
  const [rememberSession, setRememberSession] = useState(Boolean(initialToken));

  const isGitLab = provider === 'gitlab';
  const examples = isGitLab ? GITLAB_EXAMPLES : GITHUB_EXAMPLES;
  const normalizedGitLabHost = (instanceUrl.trim() || 'https://gitlab.com').replace(/\/+$/, '');

  const handlePublicSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    onFetchPublic({
      provider,
      username: username.trim(),
      instanceUrl: isGitLab ? normalizedGitLabHost : undefined,
    });
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) return;
    onFetchAuthenticated({
      provider,
      token: token.trim(),
      targetUsername: targetUsername.trim() || undefined,
      instanceUrl: isGitLab ? normalizedGitLabHost : undefined,
      includeOrgRepos,
      rememberSession,
    });
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-sm">
        {/* Provider Selector Bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800/80 bg-zinc-950/90">
          <span className="text-xs font-medium text-zinc-400">Git Provider</span>
          <div className="inline-flex items-center p-1 rounded-xl bg-zinc-900 border border-zinc-800 gap-1">
            <button
              type="button"
              onClick={() => setProvider('github')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                !isGitLab
                  ? 'bg-zinc-800 text-white shadow-sm ring-1 ring-emerald-500/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>GitHub</span>
            </button>
            <button
              type="button"
              onClick={() => setProvider('gitlab')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                isGitLab
                  ? 'bg-zinc-800 text-white shadow-sm ring-1 ring-orange-500/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-orange-500" />
              <span>GitLab</span>
              <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-orange-500/15 text-orange-300">
                +Self-Hosted
              </span>
            </button>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="grid grid-cols-2 border-b border-zinc-800 bg-zinc-950/60 p-1.5 gap-1.5">
          <button
            type="button"
            onClick={() => setTab('public')}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium transition-all cursor-pointer ${
              tab === 'public'
                ? 'bg-zinc-800 text-white shadow-sm ring-1 ring-zinc-700'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
            }`}
          >
            <Globe className={`w-4 h-4 ${isGitLab ? 'text-orange-400' : 'text-emerald-400'}`} />
            <span>No Auth (Public Only)</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('auth')}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium transition-all cursor-pointer ${
              tab === 'auth'
                ? 'bg-zinc-800 text-white shadow-sm ring-1 ring-zinc-700'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
            }`}
          >
            <Lock className="w-4 h-4 text-indigo-400" />
            <span>Authenticate (Private + Public)</span>
          </button>
        </div>

        <div className="p-6">
          {isGitLab && (
            <div className="mb-4">
              <label
                htmlFor="gl-instance"
                className="block text-xs font-medium text-zinc-400 mb-1.5"
              >
                GitLab Instance URL (supports gitlab.com or self-hosted)
              </label>
              <div className="relative">
                <Server className="w-3.5 h-3.5 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="gl-instance"
                  type="url"
                  value={instanceUrl}
                  onChange={(e) => setInstanceUrl(e.target.value)}
                  placeholder="https://gitlab.com"
                  disabled={loading}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-3.5 py-2 text-xs font-mono text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 transition-all"
                />
              </div>
            </div>
          )}

          {tab === 'public' ? (
            <form onSubmit={handlePublicSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="provider-username"
                  className="block text-sm font-medium text-zinc-300 mb-1.5"
                >
                  {isGitLab
                    ? 'GitLab Username or Group'
                    : 'GitHub Username or Organization'}
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="provider-username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder={
                        isGitLab
                          ? 'e.g. gitlab-org, fdroid, your-username'
                          : 'e.g. torvalds, vercel, your-username'
                      }
                      disabled={loading}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading || !username.trim()}
                    className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-sm transition-colors cursor-pointer shrink-0 ${
                      isGitLab
                        ? 'bg-orange-500 hover:bg-orange-400 text-zinc-950'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950'
                    }`}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Analyzing...</span>
                      </>
                    ) : (
                      <span>Calculate Weight</span>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
                  <span>Try:</span>
                  {examples.map((example) => (
                    <button
                      key={example}
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setUsername(example);
                        onFetchPublic({
                          provider,
                          username: example,
                          instanceUrl: isGitLab ? normalizedGitLabHost : undefined,
                        });
                      }}
                      className="px-2 py-0.5 rounded-md bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 font-mono transition-colors cursor-pointer"
                    >
                      @{example}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-zinc-500">
                  {isGitLab
                    ? 'GitLab REST v4 · Auth recommended for storage stats'
                    : 'Public API · 60 requests/hr'}
                </span>
              </div>
            </form>
          ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {/* Privacy banner */}
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-200">
                <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-medium text-indigo-100">
                    100% Client-Side & Privacy-First
                  </p>
                  <p className="text-indigo-200/80 leading-relaxed">
                    Your Personal Access Token stays in your browser and talks directly to{' '}
                    <code className="font-mono text-indigo-100">
                      {isGitLab ? `${normalizedGitLabHost}/api/v4` : 'api.github.com'}
                    </code>
                    . No backend server ever sees it.{' '}
                    {isGitLab
                      ? 'Unlocks private projects plus full Git + LFS + Packages storage stats.'
                      : 'Unlocks private repos & raises the limit to 5,000 req/hr.'}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="provider-token"
                    className="text-sm font-medium text-zinc-300"
                  >
                    {isGitLab
                      ? 'GitLab Personal Access Token (read_api)'
                      : 'GitHub Personal Access Token'}
                  </label>
                  <a
                    href={
                      isGitLab
                        ? `${normalizedGitLabHost}/-/user_settings/personal_access_tokens?name=TotalRepoWeightCalculator&scopes=read_api`
                        : 'https://github.com/settings/tokens/new?description=Total%20Repo%20Weight%20Calculator&scopes=repo'
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    <span>Generate read-only token</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="provider-token"
                    type={showToken ? 'text' : 'password'}
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder={isGitLab ? 'glpat-...' : 'ghp_... or github_pat_...'}
                    disabled={loading}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-10 py-2.5 text-sm font-mono text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowToken((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                    aria-label={showToken ? 'Hide token' : 'Show token'}
                  >
                    {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="provider-target-user"
                  className="block text-xs font-medium text-zinc-400 mb-1.5"
                >
                  Target Username / {isGitLab ? 'Group' : 'Org'} (optional — leave blank for your own account + private repos)
                </label>
                <input
                  id="provider-target-user"
                  type="text"
                  value={targetUsername}
                  onChange={(e) => setTargetUsername(e.target.value)}
                  placeholder="Leave empty for your authenticated account"
                  disabled={loading}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeOrgRepos}
                      onChange={(e) => setIncludeOrgRepos(e.target.checked)}
                      className="rounded border-zinc-700 bg-zinc-950 text-indigo-500 focus:ring-indigo-500/40"
                    />
                    <span>
                      {isGitLab
                        ? 'Include group & member projects'
                        : 'Include organization & collaborator repositories'}
                    </span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-zinc-400 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberSession}
                      onChange={(e) => setRememberSession(e.target.checked)}
                      className="rounded border-zinc-700 bg-zinc-950 text-indigo-500 focus:ring-indigo-500/40"
                    />
                    <span>Remember token in this tab session only (sessionStorage)</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading || !token.trim()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors cursor-pointer shrink-0"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Fetching...</span>
                    </>
                  ) : (
                    <span>Analyze Account</span>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Progress or Error feedback */}
          {loading && progressText && (
            <div className="mt-4 flex items-center gap-2.5 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3.5 py-2.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              <span>{progressText}</span>
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-start gap-2.5 text-xs text-rose-200 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3.5 py-3">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Demo mode divider */}
          <div className="mt-5 pt-4 border-t border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-zinc-500">
              Just want to preview how the dashboard looks?
            </p>
            <button
              type="button"
              disabled={loading}
              onClick={onLoadDemo}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-800/90 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Load Demo Dataset</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

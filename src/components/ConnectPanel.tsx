import React, { useState } from 'react';
import {
  Globe,
  KeyRound,
  Lock,
  ShieldCheck,
  ExternalLink,
  Search,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Server,
  ArrowUpRight,
  ArrowRight,
} from 'lucide-react';
import { Provider } from '../types';
import { normalizeInstanceUrl } from '../services/gitlab';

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
  const normalizedGitLabHost = normalizeInstanceUrl(instanceUrl);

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
    <div className="w-full">
      <div className="surface-card rounded-[6px] overflow-hidden">
        {/* Top Instrument Bar: Provider Selection */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <span
            className="font-mono text-[11px] uppercase tracking-[0.08em]"
            style={{ color: 'var(--ink-secondary)' }}
          >
            Source Provider
          </span>

          <div
            className="inline-flex items-center p-0.5 rounded-[5px]"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              border: '1px solid var(--border)',
            }}
          >
            <button
              type="button"
              onClick={() => setProvider('github')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] text-xs font-medium transition-colors cursor-pointer"
              style={
                !isGitLab
                  ? {
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--ink)',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                    }
                  : { color: 'var(--ink-muted)' }
              }
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  backgroundColor: !isGitLab ? 'var(--accent)' : 'var(--border-strong)',
                }}
              />
              <span>GitHub</span>
            </button>

            <button
              type="button"
              onClick={() => setProvider('gitlab')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] text-xs font-medium transition-colors cursor-pointer"
              style={
                isGitLab
                  ? {
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--ink)',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                    }
                  : { color: 'var(--ink-muted)' }
              }
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  backgroundColor: isGitLab ? 'var(--gitlab)' : 'var(--border-strong)',
                }}
              />
              <span>GitLab</span>
              <span
                className="font-mono text-[10px] px-1 py-0.2 rounded-[3px]"
                style={{
                  backgroundColor: 'var(--gitlab-soft)',
                  color: 'var(--gitlab)',
                }}
              >
                Self-Hosted
              </span>
            </button>
          </div>
        </div>

        {/* Mode Switcher Tabs with Architectural Underline */}
        <div
          className="grid grid-cols-2"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <button
            type="button"
            onClick={() => setTab('public')}
            className="relative flex items-center justify-center gap-2 py-3 px-4 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            style={{
              color: tab === 'public' ? 'var(--ink)' : 'var(--ink-muted)',
              backgroundColor: tab === 'public' ? 'var(--bg-surface)' : 'transparent',
              borderRight: '1px solid var(--border)',
            }}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Public Lookup</span>
            {tab === 'public' && (
              <span
                className="absolute bottom-0 left-0 right-0 h-[2px]"
                style={{ backgroundColor: isGitLab ? 'var(--gitlab)' : 'var(--accent)' }}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => setTab('auth')}
            className="relative flex items-center justify-center gap-2 py-3 px-4 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            style={{
              color: tab === 'auth' ? 'var(--ink)' : 'var(--ink-muted)',
              backgroundColor: tab === 'auth' ? 'var(--bg-surface)' : 'transparent',
            }}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Private Token (PAT)</span>
            {tab === 'auth' && (
              <span
                className="absolute bottom-0 left-0 right-0 h-[2px]"
                style={{ backgroundColor: 'var(--private)' }}
              />
            )}
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-6">
          {isGitLab && (
            <div className="mb-4">
              <label
                htmlFor="gl-instance"
                className="block font-mono text-[11px] uppercase tracking-[0.06em] mb-1.5"
                style={{ color: 'var(--ink-secondary)' }}
              >
                GitLab Instance URL
              </label>
              <div className="relative">
                <Server
                  className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--ink-muted)' }}
                />
                <input
                  id="gl-instance"
                  type="url"
                  value={instanceUrl}
                  onChange={(e) => setInstanceUrl(e.target.value)}
                  placeholder="https://gitlab.com"
                  disabled={loading}
                  className="w-full rounded-[5px] pl-9 pr-3.5 py-2 text-xs font-mono focus:outline-none transition-colors"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border)',
                    color: 'var(--ink)',
                  }}
                />
              </div>
            </div>
          )}

          {tab === 'public' ? (
            <form onSubmit={handlePublicSubmit} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="provider-username"
                    className="font-mono text-[11px] uppercase tracking-[0.06em]"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {isGitLab ? 'Username or Group' : 'Username or Organization'}
                  </label>
                  <span
                    className="font-mono text-[11px]"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    {isGitLab ? 'REST v4 · public' : '60 req/hr · no login'}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                      style={{ color: 'var(--ink-muted)' }}
                    />
                    <input
                      id="provider-username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder={
                        isGitLab
                          ? 'gitlab-org, fdroid, your-handle'
                          : 'torvalds, vercel, your-handle'
                      }
                      disabled={loading}
                      className="w-full rounded-[5px] pl-10 pr-4 py-2.5 text-sm font-mono focus:outline-none transition-colors"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border)',
                        color: 'var(--ink)',
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !username.trim()}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[5px] disabled:opacity-45 disabled:cursor-not-allowed font-medium text-sm transition-colors cursor-pointer shrink-0"
                    style={{
                      backgroundColor: isGitLab ? 'var(--gitlab)' : 'var(--ink)',
                      color: isGitLab ? '#FAF8F5' : 'var(--bg-surface)',
                    }}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Measuring...</span>
                      </>
                    ) : (
                      <>
                        <span>Calculate Weight</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs">
                <span className="font-mono text-[11px] mr-1" style={{ color: 'var(--ink-muted)' }}>
                  TRY:
                </span>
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
                    className="px-2 py-0.5 rounded-[4px] font-mono text-[11px] transition-colors cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--ink-secondary)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    @{example}
                  </button>
                ))}
              </div>
            </form>
          ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {/* Client-side guarantee note */}
              <div
                className="flex items-start gap-2.5 p-3.5 rounded-[5px] text-xs"
                style={{
                  backgroundColor: 'var(--private-soft)',
                  border: '1px solid color-mix(in srgb, var(--private) 25%, transparent)',
                }}
              >
                <ShieldCheck
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: 'var(--private)' }}
                />
                <div className="space-y-0.5">
                  <p className="font-semibold">Direct browser-to-API connection</p>
                  <p className="leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                    Your Personal Access Token stays in browser memory and calls{' '}
                    <code className="font-mono">
                      {isGitLab ? `${normalizedGitLabHost}/api/v4` : 'api.github.com'}
                    </code>{' '}
                    directly.{' '}
                    {isGitLab
                      ? 'Unlocks private projects plus full Git + LFS + Packages stats.'
                      : 'Includes private repos and raises the quota to 5,000 req/hr.'}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="provider-token"
                    className="font-mono text-[11px] uppercase tracking-[0.06em]"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {isGitLab ? 'GitLab Token (read_api)' : 'GitHub Personal Access Token'}
                  </label>
                  <a
                    href={
                      isGitLab
                        ? `${normalizedGitLabHost}/-/user_settings/personal_access_tokens?name=TotalRepoWeightCalculator&scopes=read_api`
                        : 'https://github.com/settings/personal-access-tokens/new?name=Total+Repo+Weight+Calculator&description=Read-only+repository+metadata+for+Total+Repo+Weight+Calculator'
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] hover:underline"
                    style={{ color: 'var(--private)' }}
                    title={
                      isGitLab
                        ? 'Create a read_api Personal Access Token'
                        : 'Create a Fine-grained PAT with Metadata: Read-only (no write permissions needed)'
                    }
                  >
                    <span>Generate read-only token</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="relative">
                  <KeyRound
                    className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--ink-muted)' }}
                  />
                  <input
                    id="provider-token"
                    type={showToken ? 'text' : 'password'}
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder={isGitLab ? 'glpat-...' : 'ghp_... or github_pat_...'}
                    disabled={loading}
                    className="w-full rounded-[5px] pl-10 pr-10 py-2.5 text-sm font-mono focus:outline-none transition-colors"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border)',
                      color: 'var(--ink)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowToken((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                    style={{ color: 'var(--ink-muted)' }}
                    aria-label={showToken ? 'Hide token' : 'Show token'}
                  >
                    {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="provider-target-user"
                  className="block font-mono text-[11px] uppercase tracking-[0.06em] mb-1.5"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  Target {isGitLab ? 'User / Group' : 'User / Org'} (optional)
                </label>
                <input
                  id="provider-target-user"
                  type="text"
                  value={targetUsername}
                  onChange={(e) => setTargetUsername(e.target.value)}
                  placeholder="Leave blank to inspect your authenticated account"
                  disabled={loading}
                  className="w-full rounded-[5px] px-3.5 py-2 text-xs font-mono focus:outline-none transition-colors"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeOrgRepos}
                      onChange={(e) => setIncludeOrgRepos(e.target.checked)}
                      className="trw-checkbox"
                    />
                    <span>
                      {isGitLab
                        ? 'Include group & member projects'
                        : 'Include organization & collaborator repos'}
                    </span>
                  </label>
                  <label
                    className="flex items-center gap-2 text-xs cursor-pointer select-none"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    <input
                      type="checkbox"
                      checked={rememberSession}
                      onChange={(e) => setRememberSession(e.target.checked)}
                      className="trw-checkbox"
                    />
                    <span>Keep token in this tab only (sessionStorage)</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading || !token.trim()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[5px] disabled:opacity-45 disabled:cursor-not-allowed font-medium text-sm transition-colors cursor-pointer shrink-0"
                  style={{
                    backgroundColor: 'var(--private)',
                    color: '#FAF8F5',
                  }}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Fetching...</span>
                    </>
                  ) : (
                    <>
                      <span>Analyze Account</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Progress or Error feedback */}
          {loading && progressText && (
            <div
              className="mt-4 flex items-center gap-2.5 font-mono text-xs rounded-[5px] px-3.5 py-2.5"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                color: 'var(--ink)',
              }}
            >
              <Loader2
                className="w-3.5 h-3.5 animate-spin shrink-0"
                style={{ color: 'var(--accent)' }}
              />
              <span>{progressText}</span>
            </div>
          )}

          {error && (
            <div
              className="mt-4 flex items-start gap-2.5 text-xs rounded-[5px] px-3.5 py-3"
              style={{
                backgroundColor: 'var(--accent-soft)',
                border: '1px solid color-mix(in srgb, var(--accent) 30%, transparent)',
                color: 'var(--accent)',
              }}
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Sample Dataset Strip */}
          <div
            className="mt-5 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{ borderTop: '1px solid var(--border)' }}
          >
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              Want to inspect the dashboard before connecting an account?
            </p>
            <button
              type="button"
              disabled={loading}
              onClick={onLoadDemo}
              data-testid="load-demo-btn"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] font-mono text-xs font-medium transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--ink)',
                border: '1px solid var(--border)',
              }}
            >
              <span>Load Sample Dataset</span>
              <ArrowUpRight className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

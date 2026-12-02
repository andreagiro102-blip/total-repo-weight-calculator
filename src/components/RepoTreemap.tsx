import React, { useMemo, useState } from 'react';
import { ResponsiveContainer, Treemap, Tooltip } from 'recharts';
import { LayoutGrid, Layers } from 'lucide-react';
import { RepoItem } from '../types';
import { formatSizeKB, getLanguageColor } from '../utils/format';

interface RepoTreemapProps {
  repos: RepoItem[];
}

interface TreemapDatum {
  name: string;
  fullName: string;
  size: number;
  pctText: string;
  color: string;
  language: string;
  isPrivate?: boolean;
  isFork?: boolean;
  url?: string;
  repoCount?: number;
  [key: string]: unknown;
}

interface CustomCellProps {
  index?: number;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  name?: string;
  fullName?: string;
  size?: number;
  pctText?: string;
  color?: string;
  url?: string;
  depth?: number;
  hoveredKey?: string | null;
  onHover?: (key: string | null) => void;
}

const CustomizedTreemapCell: React.FC<CustomCellProps> = (props) => {
  const {
    index = 0,
    x = 0,
    y = 0,
    width = 0,
    height = 0,
    name = '',
    fullName = '',
    size = 0,
    pctText = '',
    color = '#365F87',
    url,
    depth,
    hoveredKey,
    onHover,
  } = props;

  if (depth !== 1 || width < 4 || height < 4) return null;

  const pad = 2;
  const rx = x + pad;
  const ry = y + pad;
  const rw = Math.max(0, width - pad * 2);
  const rh = Math.max(0, height - pad * 2);

  if (rw < 3 || rh < 3) return null;

  const cellKey = fullName || name;
  const isHovered = hoveredKey === cellKey;
  const isDimmed = hoveredKey !== null && !isHovered;
  const showTitle = rw > 72 && rh > 34;
  const showSize = rw > 72 && rh > 54;
  const showPct = rw > 120 && rh > 78;

  const clipId = `trw-cell-clip-${index}`;
  const fontSize = rw > 190 ? 13 : rw > 110 ? 12 : 11;
  const maxChars = Math.max(5, Math.floor((rw - 20) / (fontSize * 0.62)));
  const label = name.length > maxChars ? `${name.slice(0, maxChars - 1)}…` : name;

  return (
    <g
      onClick={() => {
        if (url) window.open(url, '_blank', 'noopener,noreferrer');
      }}
      onMouseEnter={() => onHover?.(cellKey)}
      onMouseLeave={() => onHover?.(null)}
      style={{ cursor: url ? 'pointer' : 'default' }}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={rx + 6} y={ry + 4} width={Math.max(0, rw - 12)} height={Math.max(0, rh - 8)} />
        </clipPath>
      </defs>

      <rect
        x={rx}
        y={ry}
        width={rw}
        height={rh}
        rx={3}
        ry={3}
        fill={color}
        fillOpacity={isDimmed ? 0.62 : 0.96}
        stroke={isHovered ? '#FAF8F5' : 'none'}
        strokeWidth={isHovered ? 1.5 : 0}
        style={{ transition: 'fill-opacity 140ms ease' }}
      />

      {/* Crisp subtle top architectural highlight edge */}
      <line
        x1={rx + 2}
        y1={ry + 0.75}
        x2={rx + rw - 2}
        y2={ry + 0.75}
        stroke="rgba(255,255,255,0.22)"
        strokeWidth={1}
        pointerEvents="none"
      />

      <g clipPath={`url(#${clipId})`} pointerEvents="none">
        {showTitle && (
          <text
            x={rx + 10}
            y={ry + 21}
            fill="#FAF8F5"
            stroke="none"
            fontSize={fontSize}
            fontWeight={600}
            fontFamily="'Space Grotesk', -apple-system, sans-serif"
            letterSpacing="-0.015em"
          >
            {label}
          </text>
        )}
        {showSize && (
          <text
            x={rx + 10}
            y={ry + 39}
            fill="rgba(250,248,245,0.88)"
            stroke="none"
            fontSize={11}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            {formatSizeKB(size)}
          </text>
        )}
        {showPct && pctText && (
          <text
            x={rx + 10}
            y={ry + rh - 10}
            fill="rgba(250,248,245,0.68)"
            stroke="none"
            fontSize={10.5}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            {pctText}% share
          </text>
        )}
      </g>
    </g>
  );
};

export const RepoTreemap: React.FC<RepoTreemapProps> = ({ repos }) => {
  const [groupBy, setGroupBy] = useState<'repo' | 'language'>('repo');
  const [hoveredName, setHoveredName] = useState<string | null>(null);

  const totalSizeKB = useMemo(() => repos.reduce((acc, r) => acc + r.size, 0), [repos]);

  const pct = (part: number) =>
    totalSizeKB > 0 ? ((part / totalSizeKB) * 100).toFixed(1) : '0.0';

  const treemapData: TreemapDatum[] = useMemo(() => {
    const nonEmpty = repos.filter((r) => r.size > 0);
    if (groupBy === 'repo') {
      const sorted = [...nonEmpty].sort((a, b) => b.size - a.size);
      const top = sorted.slice(0, 28).map((r) => ({
        name: r.name,
        fullName: r.full_name,
        size: r.size,
        pctText: totalSizeKB > 0 ? ((r.size / totalSizeKB) * 100).toFixed(1) : '0.0',
        color: getLanguageColor(r.language),
        language: r.language || 'Unknown',
        isPrivate: r.private,
        isFork: r.fork,
        url: r.html_url,
      }));
      if (sorted.length > 28) {
        const restSize = sorted.slice(28).reduce((acc, r) => acc + r.size, 0);
        top.push({
          name: `+${sorted.length - 28} others`,
          fullName: `${sorted.length - 28} smaller repositories`,
          size: restSize,
          pctText: totalSizeKB > 0 ? ((restSize / totalSizeKB) * 100).toFixed(1) : '0.0',
          color: '#6B675E',
          language: 'Mixed',
          isPrivate: false,
          isFork: false,
          url: '',
        });
      }
      return top;
    }

    const map = new Map<string, { size: number; count: number }>();
    for (const r of nonEmpty) {
      const lang = r.language || 'Unknown';
      const prev = map.get(lang) || { size: 0, count: 0 };
      map.set(lang, { size: prev.size + r.size, count: prev.count + 1 });
    }
    return Array.from(map.entries())
      .map(([lang, info]) => ({
        name: lang,
        fullName: `${lang} (${info.count} ${info.count === 1 ? 'repo' : 'repos'})`,
        size: info.size,
        pctText: totalSizeKB > 0 ? ((info.size / totalSizeKB) * 100).toFixed(1) : '0.0',
        color: getLanguageColor(lang === 'Unknown' ? null : lang),
        language: lang,
        repoCount: info.count,
      }))
      .sort((a, b) => b.size - a.size);
  }, [repos, groupBy, totalSizeKB]);

  const activeItem = useMemo(
    () => treemapData.find((d) => (d.fullName || d.name) === hoveredName) || null,
    [treemapData, hoveredName]
  );

  const legendLanguages = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of repos) {
      const lang = r.language || 'Unknown';
      map.set(lang, (map.get(lang) || 0) + r.size);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([name]) => ({
        name,
        color: getLanguageColor(name === 'Unknown' ? null : name),
      }));
  }, [repos]);

  if (treemapData.length === 0) return null;

  return (
    <div className="surface-card rounded-[6px] overflow-hidden">
      {/* Header Strip */}
      <div
        className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span
              className="font-mono text-[11px] uppercase tracking-[0.08em]"
              style={{ color: 'var(--ink-muted)' }}
            >
              FIG 01
            </span>
            <h2 className="font-display text-sm font-semibold tracking-[-0.01em]">
              Proportional Storage Treemap
            </h2>
          </div>
          <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--ink-muted)' }}>
            {activeItem ? (
              <span className="font-mono" style={{ color: 'var(--ink)' }}>
                {activeItem.fullName} · {formatSizeKB(activeItem.size)} ({activeItem.pctText}%)
              </span>
            ) : (
              'Block area scales linearly with disk footprint · Click any block to open repository'
            )}
          </p>
        </div>

        <div
          className="inline-flex items-center p-0.5 rounded-[5px] self-start sm:self-auto shrink-0"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            border: '1px solid var(--border)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setGroupBy('repo');
              setHoveredName(null);
            }}
            data-testid="treemap-by-repo"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] font-mono text-[11px] font-medium transition-colors cursor-pointer"
            style={
              groupBy === 'repo'
                ? {
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--ink)',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                  }
                : { color: 'var(--ink-muted)' }
            }
          >
            <LayoutGrid className="w-3 h-3" />
            <span>By Repo</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setGroupBy('language');
              setHoveredName(null);
            }}
            data-testid="treemap-by-lang"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] font-mono text-[11px] font-medium transition-colors cursor-pointer"
            style={
              groupBy === 'language'
                ? {
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--ink)',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                  }
                : { color: 'var(--ink-muted)' }
            }
          >
            <Layers className="w-3 h-3" />
            <span>By Language</span>
          </button>
        </div>
      </div>

      {/* Treemap Canvas */}
      <div
        className="p-3"
        style={{ backgroundColor: 'var(--bg-canvas)' }}
      >
        <div className="h-[310px] sm:h-[340px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <Treemap
              data={treemapData}
              dataKey="size"
              aspectRatio={16 / 9}
              stroke="none"
              isAnimationActive={false}
              content={
                <CustomizedTreemapCell
                  hoveredKey={hoveredName}
                  onHover={setHoveredName}
                />
              }
            >
              <Tooltip
                cursor={false}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const item = payload[0].payload as TreemapDatum;
                  return (
                    <div
                      className="rounded-[5px] px-3 py-2 text-xs shadow-lg"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-strong)',
                        color: 'var(--ink)',
                      }}
                    >
                      <p className="font-display font-semibold">{item.fullName}</p>
                      <p className="font-mono mt-1" style={{ color: 'var(--accent)' }}>
                        {formatSizeKB(item.size)} · {pct(item.size)}% of total
                      </p>
                      {groupBy === 'repo' && (
                        <div
                          className="flex items-center gap-2 mt-1 font-mono text-[10px]"
                          style={{ color: 'var(--ink-secondary)' }}
                        >
                          <span className="inline-flex items-center gap-1">
                            <span
                              className="w-2 h-2 rounded-[2px]"
                              style={{ backgroundColor: item.color }}
                            />
                            {item.language}
                          </span>
                          {item.isPrivate && (
                            <span style={{ color: 'var(--private)' }}>PRIVATE</span>
                          )}
                          {item.isFork && (
                            <span style={{ color: 'var(--warn)' }}>FORK</span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                }}
              />
            </Treemap>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Compact Color Key Footer */}
      <div
        className="px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]"
        style={{
          borderTop: '1px solid var(--border)',
          color: 'var(--ink-muted)',
        }}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {legendLanguages.map((lang) => (
            <span key={lang.name} className="inline-flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-[2px] shrink-0"
                style={{ backgroundColor: lang.color }}
              />
              <span>{lang.name}</span>
            </span>
          ))}
        </div>
        <span>
          {treemapData.length} {groupBy === 'repo' ? 'blocks' : 'languages'}
        </span>
      </div>
    </div>
  );
};

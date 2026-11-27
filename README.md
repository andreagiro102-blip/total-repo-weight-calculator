# RepoWeight

> 100% client-side, open-source dashboard to calculate and visualize the total storage weight of your **GitHub** and **GitLab** repositories.

![MIT License](https://img.shields.io/badge/license-MIT-emerald)
![React 19](https://img.shields.io/badge/React-19-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6)

## Preview

### Dashboard & Interactive Storage Treemap
![RepoWeight Dashboard and Treemap](./docs/dashboard-treemap.png)

### Charts & Automated Storage Insights
![RepoWeight Charts and Insights](./docs/charts-insights.png)

### Multi-Provider Connect Panel (GitHub & GitLab)
![RepoWeight Connect Panel](./docs/landing.png)

## Features

- **Multi-Provider Support**:
  - **GitHub** (users & organizations)
  - **GitLab** (`gitlab.com` + custom **self-hosted** GitLab instances)
- **Choose Your Auth Mode**:
  - **No Auth (Public Mode)**: Enter any username/org/group with zero login.
  - **Authenticated Mode (Client-Side PAT)**: Provide a read-only Personal Access Token to include **private repositories**, raise API rate limits (5,000 req/hr on GitHub), and unlock full Git + LFS + Packages stats on GitLab.
  - **Built-in Demo Dataset**: Preview the full dashboard with one click.
- **Privacy-First Architecture**: Zero backend servers. Tokens stay in your browser (memory or optional tab-only `sessionStorage`) and talk directly to `api.github.com` or your GitLab instance.
- **Rich Visualizations**:
  - **Interactive Storage Treemap** (group by repository or by language, click any block to open the repo)
  - **Top 10 Heaviest Repositories** horizontal bar chart
  - **Storage by Language** donut chart
  - **Original vs Forks** & **Public vs Private** storage breakdown
  - **Automated Storage Insights** (top-3 concentration, heavy forks >= 10 MB, archived repos)
- **Filter, Sort & Export**: Search by name/description, filter by forks/archived/visibility/language, sort by size/stars/updated, and export filtered results to **CSV** or **JSON**.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Build for Production

```bash
npm run build
```

Deploy the generated `dist/` folder to **GitHub Pages**, **Vercel**, **Netlify**, or **Cloudflare Pages** — no backend required.

## Notes on Storage Sizes

- **GitHub**: Uses the GitHub REST API `size` field (in KB), which measures Git repository objects (does not include Git LFS, Release assets, or Packages).
- **GitLab**: Uses `statistics.storage_size` (which includes repository, LFS objects, packages, and job artifacts) when authenticated with a `read_api` token.

## License

MIT — see [LICENSE](./LICENSE).

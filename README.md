# Total Repo Weight Calculator

> 100% client-side, open-source dashboard to calculate and visualize the total storage weight of your **GitHub** and **GitLab** repositories.

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-10b981?style=flat-square&logo=github)](https://andreagiro102-blip.github.io/total-repo-weight-calculator/)
![MIT License](https://img.shields.io/badge/license-MIT-emerald?style=flat-square)
![React 19](https://img.shields.io/badge/React-19-61dafb?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=flat-square)

<p align="center">
  <img src="./docs/demo.gif" alt="Total Repo Weight Calculator presentation preview" width="800">
</p>

<p align="center">
  <em>
    Full HD 16:9 Presentation Video: <a href="./docs/presentation-github.mp4"><code>docs/presentation-github.mp4</code></a> ·
    Vertical 9:16 Social Video (Reels / Shorts / TikTok): <a href="./docs/social-vertical.mp4"><code>docs/social-vertical.mp4</code></a>
  </em>
</p>

---

## How to Use

You can use **Total Repo Weight Calculator** directly in your browser (zero install) or run it locally.

### Option A — Use Online (Recommended, 1 Click)

1. Open the live web app: **[https://andreagiro102-blip.github.io/total-repo-weight-calculator/](https://andreagiro102-blip.github.io/total-repo-weight-calculator/)**
2. Choose your provider at the top of the card: **GitHub** or **GitLab** (also supports custom self-hosted GitLab URLs).
3. Pick one of the three modes:
   - **No Auth (Public Only)**: Type any username or organization (e.g. `torvalds`, `vercel`, or your own username) and click **Calculate Weight**. No login required.
   - **Authenticate (Private + Public)**: Paste a read-only Personal Access Token to include **private repositories**, raise the GitHub rate limit from 60 to 5,000 req/hr, and unlock full Git + LFS + Packages stats on GitLab.
     - Click **"Generate read-only token"** inside the app to open the pre-filled GitHub/GitLab token page.
     - Your token **never leaves your browser** — requests go directly from your browser to `api.github.com` or your GitLab instance.
   - **Load Demo Dataset**: Click **Load Demo Dataset** at the bottom of the card to explore the full dashboard immediately without entering any account.
4. Explore the dashboard:
   - Toggle **Forks**, **Archived**, **Visibility**, **Language**, or search by name/description to recalculate totals in real time.
   - Click any block in the **Interactive Storage Treemap** to open that repository directly.
   - Click **Export CSV** or **Export JSON** to download the filtered report.

### Option B — Run Locally

```bash
git clone https://github.com/andreagiro102-blip/total-repo-weight-calculator.git
cd total-repo-weight-calculator
npm install
npm run dev
```

Then open **`http://localhost:5173`** in your browser.

---

## Preview

### Dashboard & Interactive Storage Treemap
![Total Repo Weight Calculator Dashboard and Treemap](./docs/dashboard-treemap.png)

### Charts & Automated Storage Insights
![Total Repo Weight Calculator Charts and Insights](./docs/charts-insights.png)

### Multi-Provider Connect Panel (GitHub & GitLab)
![Total Repo Weight Calculator Connect Panel](./docs/landing.png)

---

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

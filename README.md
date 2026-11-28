# Total Repo Weight Calculator

> 100% client-side, open-source storage instrument to measure and audit the total disk footprint of your **GitHub** and **GitLab** repositories.

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-D64222?style=flat-square&logo=github)](https://andreagiro102-blip.github.io/total-repo-weight-calculator/)
![MIT License](https://img.shields.io/badge/license-MIT-171614?style=flat-square)
![React 19](https://img.shields.io/badge/React-19-2B6CB0?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-365F87?style=flat-square)

<p align="center">
  <img src="./docs/demo.gif" alt="Total Repo Weight Calculator live interactive walkthrough" width="840">
</p>

<p align="center">
  <em>
    16:9 Full HD Presentation Video: <a href="./docs/presentation-github.mp4"><code>docs/presentation-github.mp4</code></a> ·
    9:16 Vertical Social Video (Reels / Shorts / TikTok): <a href="./docs/social-vertical.mp4"><code>docs/social-vertical.mp4</code></a>
  </em>
</p>

---

## How to Use

Run **Total Repo Weight Calculator** directly in your browser (zero install, zero backend) or start it locally.

### Option A — Use Online (1 Click)

1. Open the live web app: **[https://andreagiro102-blip.github.io/total-repo-weight-calculator/](https://andreagiro102-blip.github.io/total-repo-weight-calculator/)**
2. Choose your provider: **GitHub** or **GitLab** (supports `gitlab.com` and custom self-hosted instances).
3. Select a mode:
   - **Public Lookup**: Enter any username, organization, or GitLab group (e.g. `torvalds`, `vercel`, or your handle) and click **Calculate Weight**.
   - **Private Token (PAT)**: Paste a read-only Personal Access Token to include **private repositories**, raise GitHub's limit from 60 to 5,000 req/hr, and unlock full Git + LFS + Packages stats on GitLab.
     - Click **Generate read-only token** inside the form to open the pre-filled GitHub/GitLab token page.
     - Your token **never leaves your browser** — all requests go directly from your browser to `api.github.com` or your GitLab instance.
   - **Load Sample Dataset**: Click **Load Sample Dataset** to explore the full dashboard immediately with realistic mixed public, private, archived, and forked repos.
4. Explore and export:
   - Filter live by **Forks**, **Archived**, **Visibility**, **Language**, or search query to recalculate totals and charts in real time.
   - Toggle the **Proportional Storage Treemap** between **By Repo** and **By Language**, or click any block to open the repository directly.
   - Switch between **Paper Light** and **Obsidian Dark** themes from the top bar.
   - Export filtered results to **CSV** or **JSON**.

### Option B — Run Locally

```bash
git clone https://github.com/andreagiro102-blip/total-repo-weight-calculator.git
cd total-repo-weight-calculator
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## Interface

### Dashboard & Proportional Storage Treemap (Paper Light)
![Total Repo Weight Calculator Dashboard and Treemap](./docs/dashboard-treemap.png)

### Ranked Weights, Interactive Language Donut & Storage Audit Ledger
![Total Repo Weight Calculator Charts and Audit Ledger](./docs/charts-insights.png)

### Obsidian Dark Mode
![Total Repo Weight Calculator Dark Mode](./docs/dashboard-dark.png)

### Multi-Provider Connect Panel (GitHub & GitLab)
![Total Repo Weight Calculator Connect Panel](./docs/landing.png)

---

## Capabilities

- **Multi-Provider Support**:
  - **GitHub** (users & organizations)
  - **GitLab** (`gitlab.com` + custom **self-hosted** GitLab instances)
- **Flexible Access Modes**:
  - **Public Lookup**: Zero login for public profiles and orgs.
  - **Private Token (PAT)**: Client-side read-only token for private repositories, 5,000 req/hr on GitHub, and full Git + LFS + Packages stats on GitLab.
  - **Built-in Sample Dataset**: Instant local exploration (`?demo=1` supported).
- **100% Client-Side Architecture**: No backend server, no telemetry, no analytics. Tokens stay in memory (or optional tab-scoped `sessionStorage`).
- **Precision Visualizations**:
  - **Proportional Storage Treemap** (group by repository or by language, hover telemetry readout, click-through blocks)
  - **Top 10 Heaviest Repositories** ranked proportional bar breakdown
  - **Storage by Language** interactive donut chart with live centered telemetry
  - **Storage Composition** meters (Original vs. Forks, Public vs. Private, Active vs. Archived)
  - **Automated Storage Findings** audit ledger (top-3 concentration, heavy forks >= 10 MB, archived weight, private share)
- **Filter, Sort & Export**: Real-time filtering, multi-column sorting, Paper Light & Obsidian Dark themes, and **CSV / JSON** export.

## Build for Production

```bash
npm run build
```

Deploy `dist/` to **GitHub Pages**, **Vercel**, **Netlify**, or **Cloudflare Pages** — no server required.

## Notes on Storage Sizes

- **GitHub**: Uses the GitHub REST API `size` field (in KB), representing Git repository objects (excludes Git LFS, Release assets, and Packages).
- **GitLab**: Uses `statistics.storage_size` (including repository, LFS objects, packages, and job artifacts) when authenticated with a `read_api` token.

## License

MIT — see [LICENSE](./LICENSE).

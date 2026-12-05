# Rafi Research & Career OS

A responsive, GitHub Pages-ready personal research and career tracker. It includes a scholarship/internship opportunity gallery, application pipeline, research portfolio, contacts/PI tracker, document and referee tracker, readiness checklist, tasks, milestones, skills matrix, admin dashboard, XLSX import and JSON backup.

## Run locally

Open `index.html` in a modern browser. An internet connection is required for the SheetJS CDN library (XLSX import) and Google Fonts. The app itself is static HTML/CSS/JavaScript.

## Deploy to GitHub Pages

1. Create a GitHub repository, e.g. `rafi-research-career-os`.
2. Upload `index.html`, `styles.css`, `app.js`, and this README to the repository root.
3. Open **Settings → Pages**.
4. Under Build and deployment, select **Deploy from a branch**, choose `main` and `/ (root)`, then Save.
5. Wait for GitHub Pages to publish the site. Your URL will be `https://YOUR-USERNAME.github.io/rafi-research-career-os/` (or the root URL if the repository is named `YOUR-USERNAME.github.io`).

## Import your Excel workbook

1. Open the website and go to **Admin dashboard → Import XLSX** (or Network & supervisors → Import workbook).
2. Select `Abdullah_Al_Rafi_Career_Network_Tracker.xlsx`.
3. The importer recognizes sheets including `Network Database`, `Professior Tracking`, `LOR Tracker`, `Applications Tracker`, `Universities & Programs`, `Research Portfolio`, `Documents`, `Skills`, `Timeline`, `Tasks`, and `Master Opportunity List` when present.
4. Review the imported rows. Repeated imports create duplicate records; import once or export a backup before re-importing.

## Data storage and privacy

- By default, records are stored in `localStorage` in the current browser profile. They do not automatically sync to another device or browser.
- Use **Settings & backup → Export JSON** regularly. Import the JSON backup on another device to move your workspace.
- GitHub Pages is static hosting. If the repository is public, its source files are public. This starter intentionally does not include the user's private contact spreadsheet or personal documents. Import private data after opening the site; do not commit private XLSX/JSON backups to a public repository.
- Anyone who can use the same browser profile can access local workspace data. This is not an authentication-protected private portal.

## Optional cloud sync

For authenticated cross-device sync, connect a backend such as Supabase. Create a private table keyed by authenticated user ID, enable Row Level Security, and allow only the authenticated owner to select/insert/update their own row. Use only the public anon key in browser code; never expose a service-role key. This release explains the architecture but does not connect a live Supabase project or create credentials for you.

## Opportunity data quality

Seed opportunity entries are discovery leads, not guarantees of eligibility or funding. Deadlines may be programme-, department-, nationality- or intake-specific. The `verified` field records when the seed entry was checked, not a guarantee that the call remains open. Confirm the exact deadline, funding package, international eligibility, visa route and costs on the official programme page before applying.

## Main resource links

- NextOp USA: https://nextopusa.com/
- Erasmus Mundus: https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters
- EURAXESS jobs: https://euraxess.ec.europa.eu/jobs
- DAAD scholarship database: https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/
- Study in Korea: https://www.studyinkorea.go.kr/
- MEXT: https://www.mext.go.jp/en/policy/education/highered/title02/detail02/1373817.htm
- ScholarshipPortal: https://www.scholarshipportal.com/
- FindAPhD: https://www.findaphd.com/

## 2.0 additions

New pages: Match & monitor, PI matching, Research lab, Document versions, Weekly planner, Discovery inbox, Cloud & login. Press Ctrl/Cmd+K anywhere to jump to a page or search opportunities.

### Private cloud database and login (Supabase)
Run this once in the Supabase SQL editor, create your user under Authentication, then turn off new sign-ups. Paste the project URL and anon key on the Cloud & login page.

```sql
create table workspaces (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table workspaces enable row level security;
create policy "owner only" on workspaces for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
```
The login screen protects the cloud copy. The local copy in your browser is not encrypted.

### Automated discovery
`.github/workflows/discover.yml` runs `scripts/discover.mjs` daily, reads the RSS feeds listed in `feeds.json`, and commits `feed-opportunities.json`, which the Discovery inbox displays. Edit `feeds.json` to add official feeds. The two feeds included are examples; confirm they work by running the workflow once from the Actions tab.

## V3 additions

Eligibility & funding verifier, Compare & decide (weighted offer scoring), Budget & visa center, Test academy, Evidence vault with skill-gap analyzer, Analytics, Resource hub and University directory, Interview prep and Publication match (OpenAlex). Overview now shows a stage path from discovery to offer.

Eligibility verdicts use only the requirements you record (minimum CGPA, IELTS, excluded nationalities) and your own CGPA and test log. Funding is marked Confirmed only when tuition plus another component are described and the entry was verified in the last 180 days. Always confirm on the official programme page. Resource Hub entries are curated links; nothing syncs automatically. Publication match asks OpenAlex for the best name match, so check the institution shown.

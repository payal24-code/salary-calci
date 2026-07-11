# Salary Calci — SaaS edition

This is the rebuilt version of your Salary Calci app: a proper Vite build (no CDN/Babel-in-browser),
real accounts via Supabase Auth, a shared Postgres database instead of localStorage, and real
PDF/Excel export in the Reports page.

## What changed from the original offline version

- **Build tooling**: React app now bundled with Vite instead of loading React/Babel/Tailwind from a CDN at runtime. This is what was likely causing your blank-page issue, and makes the app load much faster.
- **Auth**: Supabase email/password login. Each person who signs up gets their own private data.
- **Database**: `companies`, `employees`, `monthly_records`, `advances`, `payments` now live in Postgres (via Supabase) instead of one browser's localStorage — see `supabase/schema.sql`.
- **Reports**: "Generate Salary Slip" and "Export Excel" now produce **real downloadable files** (PDF via jsPDF, Excel via SheetJS) — the original version only showed a fake success toast.
- **Months**: no longer hardcoded to May–July 2026 — the app now always shows the last 6 months relative to today.

## One-time setup

1. **Create a free Supabase project** at https://supabase.com (takes ~2 minutes).
2. In your new project, go to **SQL Editor → New query**, paste the contents of `supabase/schema.sql`, and run it. This creates all 5 tables with the correct security rules (each user can only ever see their own data).
3. In your Supabase project, go to **Settings → API**. Copy the **Project URL** and the **anon public key**.
4. In this project folder, copy `.env.example` to a new file named `.env`, and paste in those two values:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
5. Install dependencies and run it locally:
   ```
   npm install
   npm run dev
   ```
6. Open the local URL it prints (usually http://localhost:5173), click "Sign up", create an account, and you're in. Add your first company to get started — there's no sample data pre-loaded since this is now a real multi-user app.

## Building for deployment

```
npm run build
```
This produces a `dist/` folder you can deploy to Vercel, Netlify, or any static host. Remember to set the same two `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` environment variables in your hosting provider's dashboard too — not just your local `.env`.

## What's intentionally NOT included yet

Per your request, this build does **not** include:
- Subscription/payment gating (Razorpay etc.)
- Deployment/domain setup

Both are natural next steps once you're happy with how this runs locally.

## Project structure

```
src/
  lib/            Supabase client, auth context, data-fetching hook, PDF/Excel export, utils
  components/      Shared UI: Icon, buttons, modals, forms, charts
  pages/           Login, Dashboard, Companies, Employees, EmployeeDetail, Reports
  App.jsx          App shell, navigation, routing between pages
supabase/
  schema.sql       Run this once in your Supabase SQL Editor
```
"# salary-calci" 
"# salary-calci" 
"# salary-calci" 

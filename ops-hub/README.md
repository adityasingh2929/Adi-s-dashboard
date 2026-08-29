# Ops Hub

One dashboard, five businesses. Switch workspaces from the sidebar (Video
Packaging, AI Automation Selling, Website Builder, EduShield AI, Drishti QC),
each with its own Dashboard / Clients / Leads / Projects. Data is saved in
your browser's `localStorage`, per workspace.

## Run it locally

```bash
npm install
npm run dev
```

Open the URL it prints (usually http://localhost:5173).

## Deploy to Vercel (so you have a live URL)

**Easiest path — GitHub + Vercel dashboard:**

1. Create a new empty repo on GitHub.
2. From this folder:
   ```bash
   git init
   git add .
   git commit -m "Ops Hub v1"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
3. Go to vercel.com → **Add New → Project** → import that GitHub repo.
   Vercel auto-detects Vite; leave the defaults (Build command `npm run
   build`, Output directory `dist`) and click **Deploy**.
4. You'll get a `*.vercel.app` URL. Every time you `git push`, Vercel
   redeploys automatically — that's your "live changes" workflow.

**Alternative — Vercel CLI, no GitHub needed:**

```bash
npm install -g vercel
vercel        # first deploy, follow the prompts, log into your own account
vercel --prod # subsequent production deploys
```

## The passcode

The app opens behind a simple passcode screen so a random visitor who finds
the URL can't poke around your numbers — this is a light deterrent, not real
security (it's checked in the browser, not on a server), so don't put
anything you'd consider truly sensitive in here.

Default passcode: `opshub2026`

To change it: in the Vercel project settings, add an environment variable
`VITE_ADMIN_PASSCODE` with your chosen passcode, then redeploy. Locally, put
the same variable in a `.env.local` file:

```
VITE_ADMIN_PASSCODE=your-new-passcode
```

## Making live changes

You're the only editor — open `src/App.jsx`, change what you need (seed
data, colors, fields, a new workspace, etc.), then:
- locally: `npm run dev` to preview
- to publish: commit + `git push` (auto-redeploys) or `vercel --prod`

## Important limitation: data storage

Data lives in `localStorage` in **whatever browser you're using** — it does
not sync across your phone, laptop, or a different browser, and clearing
browser data wipes it. This is fine for solo personal use on one main
device. If you later want the same data to follow you across devices, that
needs a real backend (e.g. Vercel Postgres/KV or Supabase) — ask me and I
can wire that in.

## Adding a 6th workspace

In `src/App.jsx`, add an entry to the `WORKSPACES` array near the top
(id, name, tagline, icon, accent color) and, optionally, a matching entry
in `SEEDS` with starter clients/leads/projects.

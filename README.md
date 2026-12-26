# Sannu Desk – website v1

Landing page + demo WhatsApp-style chat + pilot waitlist. No build step and no dependencies; Vercel hosts it as-is.

## Files
- `index.html`, `styles.css`, `app.js`: the website
- `api/chat.js`: AI demo receptionist (Google Gemini). Optional.
- `api/waitlist.js`: saves pilot sign-ups to Supabase. Optional.

Without the optional keys the site still works: the demo chat uses built-in scripted replies, and the waitlist shows a "try again" message.

## Deploy on Vercel
1. Create a GitHub repo named `sannudesk` and upload all these files (keep the `api` folder).
2. On vercel.com: **Add New → Project → Import** the repo → Framework Preset: **Other** → **Deploy**.
3. Every push to GitHub redeploys automatically.

## Turn on the AI demo (free)
1. Get an API key at https://aistudio.google.com/apikey
2. Vercel → Project → Settings → Environment Variables → add `GEMINI_API_KEY`.
3. Optional: `GEMINI_MODEL` (default `gemini-2.5-flash`).
4. Redeploy.

## Turn on the waitlist (free)
1. Create a project at https://supabase.com
2. SQL Editor → run:

```sql
create table waitlist (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  name text not null,
  business text not null,
  type text,
  phone text not null
);
alter table waitlist enable row level security;
```

3. Project Settings → API: copy the **Project URL** and the **service_role** key.
4. Vercel env vars: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` → Redeploy.
5. See sign-ups in Supabase → Table Editor → `waitlist`.

Keep the service_role key secret. Only put it in Vercel's environment variables, never in the website files.

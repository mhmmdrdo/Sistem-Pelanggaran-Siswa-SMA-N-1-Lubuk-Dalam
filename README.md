# SIPES

Use Node.js 22 and npm. Install with `npm ci` and start with `npm run dev`.
For an optimized build run `npm run build` followed by `npm start`.

## Data

With both Supabase variables absent the UI displays a Demo badge and uses fictional, in-memory records. Refreshing resets the records. No external database is contacted in this mode.

For the existing Supabase project, supply its original `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in .env.local or the deployment environment **before building**. Rebuild and restart after changing the environment. The configured app uses the original Supabase client, a combined read route at `/api/ringkasan` and the original mutation routes. No SQL setup, migrations or seeding are included.

Set a strong server-only `ADMIN_PASSWORD` in `.env.local` and in the Vercel environment to enable administrator login. The server checks this password, but the role still controls only the interface. API routes do not enforce that role. Only the role is persisted now. Existing copies of student data from older versions may still be present in browser storage. Review server access controls, Supabase policies and shared-device privacy before exposing student records.

## PWA

Use HTTPS or localhost with the production build. The service worker caches a connection notice for offline navigation. A connection is required for live records.

## Performance

The browser reads up to 1,000 records per table in one request. The server queries four tables in parallel and returns references instead of duplicating joined names. Additional requests only continue tables with outstanding rows. Navigation, filtering, and paging reuse data in memory until reload. The initial download still grows with the total number of records. Reload to get changes made by other users.

The student, incident, violation type and report views show 25 records per page. Filters and printing use all matching records. The selection checkbox applies to the visible page and individual selections persist across pages. Check the selected count before deleting.

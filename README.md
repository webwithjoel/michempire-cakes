# Mich Empire Cakes

A mobile-first shop preview for Mich Empire in Osogbo, built with React, Vite, Tailwind CSS v4, and pnpm.

## Development

```sh
pnpm install
pnpm dev
pnpm lint
pnpm build
pnpm check
pnpm preview
```

Product and business content is kept in `src/data/`. Supabase is not connected in this preview.

## Switching to Supabase later

1. Create a Supabase project.
2. Open the SQL editor and run `supabase/schema.sql`.
3. Run `pnpm export-seed > supabase/seed.sql`, then run `supabase/seed.sql` in the SQL editor.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`.
5. Set `VITE_DATA_SOURCE=supabase` in `.env.local`.

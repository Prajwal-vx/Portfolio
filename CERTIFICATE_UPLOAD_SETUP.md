# Set up the public certificate gallery

The portfolio is hosted on GitHub Pages, so it cannot store files by itself. The site has no certificate management or upload controls: add certificates through the repository workflow in `assets/certificates/README.md`. This optional Supabase setup displays additional public certificates stored in a Supabase bucket and table.

## 1. Create your Supabase project

Create a project at [supabase.com/dashboard](https://supabase.com/dashboard). Add your owner account in **Authentication → Users**, then disable public sign-ups in the Authentication settings. Keep only the owner account authorized to manage certificates.

## 2. Create the storage bucket

In **Storage**, create a bucket named `certificates` and make it **Public**. Set its file size limit to **10 MB** and allowed MIME types to:

- `application/pdf`
- `image/png`
- `image/jpeg`
- `image/webp`

Public access is required so visitors can view certificate files. The policies below restrict authenticated uploads to user-specific folders.

## 3. Add the database and access policies

In **Authentication → Users**, copy your owner's User UID. Replace every `REPLACE_WITH_OWNER_USER_UUID` placeholder below with that UUID, then paste the SQL in the Supabase **SQL Editor** and run it. The write policies are restricted to that one account.

```sql
create table if not exists public.certificates (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    issuer text not null,
    year text,
    file_path text not null unique,
    owner_id uuid not null default auth.uid(),
    created_at timestamptz not null default now()
);

alter table public.certificates enable row level security;

drop policy if exists "Public can read certificates" on public.certificates;
create policy "Public can read certificates"
    on public.certificates for select
    to anon, authenticated
    using (true);

drop policy if exists "Signed-in owner can add certificates" on public.certificates;
create policy "Signed-in owner can add certificates"
    on public.certificates for insert
    to authenticated
    with check (
        owner_id = (select auth.uid())
        and (select auth.uid()) = 'REPLACE_WITH_OWNER_USER_UUID'::uuid
    );

drop policy if exists "Signed-in owner can delete certificates" on public.certificates;
create policy "Signed-in owner can delete certificates"
    on public.certificates for delete
    to authenticated
    using (
        owner_id = (select auth.uid())
        and (select auth.uid()) = 'REPLACE_WITH_OWNER_USER_UUID'::uuid
    );

drop policy if exists "Public can view certificate files" on storage.objects;
create policy "Public can view certificate files"
    on storage.objects for select
    to anon, authenticated
    using (bucket_id = 'certificates');

drop policy if exists "Owners can upload certificate files" on storage.objects;
create policy "Owners can upload certificate files"
    on storage.objects for insert
    to authenticated
    with check (
        bucket_id = 'certificates'
        and (storage.foldername(name))[1] = 'REPLACE_WITH_OWNER_USER_UUID'
        and (select auth.uid()) = 'REPLACE_WITH_OWNER_USER_UUID'::uuid
    );

drop policy if exists "Owners can delete certificate files" on storage.objects;
create policy "Owners can delete certificate files"
    on storage.objects for delete
    to authenticated
    using (
        bucket_id = 'certificates'
        and (storage.foldername(name))[1] = 'REPLACE_WITH_OWNER_USER_UUID'
        and (select auth.uid()) = 'REPLACE_WITH_OWNER_USER_UUID'::uuid
    );
```

## 4. Configure the portfolio

In your Supabase project settings, copy the **Project URL** and the **publishable/anon key** into `assets/js/supabase-config.js`:

```js
window.PORTFOLIO_SUPABASE_CONFIG = {
    url: 'https://your-project.supabase.co',
    anonKey: 'your-public-anon-key'
};
```

The publishable/anon key is intended for browser use; the database and storage policies protect the data. **Never put a `service_role` or secret key in this file.**

To add a remote certificate, upload its file to the public `certificates` bucket, then add a row in `public.certificates` with its title, issuer, year, `file_path`, and your account UUID as `owner_id`. The `file_path` must match the uploaded object path. The portfolio will display that row from Supabase. Alternatively, add the file and manifest entry in the repository. Certificates are public; do not share documents with details you want to keep private.

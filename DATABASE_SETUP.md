# THE WOLF — Neon & admin setup

## Prepared in this repository
- PostgreSQL schema for administrators, one-time invitations, permissions, media, collections, products, outfit looks and audit logs.
- No plaintext passwords are stored. The first super-admin identity is reserved for `drivelinkxv76@gmail.com`, and must be bootstrapped only after a verified authentication account exists.

## Neon configuration
1. Rotate the Neon role password because the previous connection string was exposed in chat.
2. Open the Neon SQL Editor and execute `database/schema.sql`.
3. In Vercel → Project → Settings → Environment Variables, add `DATABASE_URL` for Production, Preview and Development. Paste the new connection string directly in Vercel. Do not send it in chat or commit it.
4. For local development, copy `.env.example` to `.env.local`, add the new value and keep `.env.local` out of Git.

## Media storage
The schema stores Vercel Blob URLs and media metadata. Before enabling uploads, create/configure a Blob store and add `BLOB_READ_WRITE_TOKEN` as a server-only Vercel environment variable. Never use a `NEXT_PUBLIC_` prefix for this token.

## Required security before launch
- Database access must run in server-only code.
- Enforce permissions in every server route/action; hiding buttons is not authorization.
- Hash invitation tokens before storage; expire them and accept them only once.
- Invite administrators with one-time links so each person chooses their own password.
- Protect the super-admin from deletion/demotion and record admin mutations in `admin_audit_logs`.
- Do not enable public write access to admin, media or product tables.

## Current limitation
The current `/admin` page remains a local photo/palette prototype. This schema does not yet activate authentication, invitation emails, shared media uploads or database-backed CRUD. Those application routes and integrations must be implemented and tested after the database environment variable and authentication provider are available.

## Admin authentication implementation
The feature branch now includes:
- Server-only Neon client and a database health endpoint at `/api/health/database`.
- Signed, HTTP-only, SameSite=Strict admin session cookies (8-hour lifetime).
- Password hashing with scrypt; no plaintext passwords are stored.
- One-time Super Admin bootstrap restricted to `ADMIN_EMAIL` and `ADMIN_BOOTSTRAP_TOKEN`.
- Admin invitations with hashed one-time tokens, a 72-hour expiry and invitee-chosen passwords.
- Server-side admin session and invitation permission checks, plus audit entries.

Before using the admin area, configure these server-side Vercel variables for Production and Preview:
- `AUTH_SECRET`: random secret of at least 32 characters.
- `ADMIN_BOOTSTRAP_TOKEN`: random one-time bootstrap secret of at least 32 characters. Remove it after the first Super Admin account is initialized.
- `ADMIN_EMAIL`: `drivelinkxv76@gmail.com`.
- `NEXT_PUBLIC_SITE_URL`: the canonical site URL used in invitation links.

The existing Neon schema needs the additive migration in `database/schema.sql` (`ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS password_hash text`). Run the updated SQL once in Neon SQL Editor before the first admin bootstrap.

Invitation links are currently generated in the dashboard for manual delivery; automatic email delivery requires an email provider. Shared media upload requires a configured Vercel Blob store and `BLOB_READ_WRITE_TOKEN`.

# NiXh Studio Portfolio

A responsive public portfolio and private upload dashboard for NiXh Studio.

## Stack
- Static HTML/CSS/JavaScript hosted with GitHub Pages
- Supabase Auth for admin sign-in
- Supabase Postgres with Row Level Security for project metadata
- Supabase Storage for uploaded artwork

## Setup notes
1. Configure GitHub Pages to deploy from the `main` branch root (or use the included workflow).
2. In Supabase Auth, create/invite the studio administrator account.
3. Add that account's UUID to `public.nixh_portfolio_admins` using the Supabase SQL editor.
4. Never expose Supabase service-role/secret keys in frontend code. The site uses only the publishable key and RLS.

Portfolio projects are self-initiated concepts unless explicitly identified otherwise.

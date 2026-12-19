# NiXh Agency Portfolio

Public creative-agency website, image-led project portfolio, individual case studies and private image-upload dashboard for NiXh Agency.


## Application version
- Brand: **NiXh Agency**
- App version: **1.1.1** (Semantic Versioning)
- Build date: **2026-12-19**
- Build ID: `NIXH-AGENCY-1.1.1-20261219-002`
- The same version and build identifiers are exposed in the page metadata and the live document's `data-app-version`, `data-app-build-date`, and `data-app-build-id` attributes.

## Live website
https://nixh1132-creator.github.io/nixh-agency-portfolio/

## Upload-ready setup
- Public portfolio: GitHub Pages
- Dedicated Supabase project: `https://gkjuzaxduwqcfhrstyoz.supabase.co` (Mumbai region, separate from other projects)
- Admin sign-in: Supabase Auth (email + password)
- Project details: `public.nixh_portfolio_projects`
- Uploaded images: public Supabase Storage bucket `nixh-portfolio`
- Admin access: the signed-in user must have their UUID in `public.nixh_portfolio_admins`
- The frontend uses only a Supabase publishable key. Never put a service-role or secret key in this repository.

## Image preparation guide
Use sharp, original exports—not screenshots of Canva or another editor.

| Design type | Recommended canvas |
|---|---:|
| Portfolio poster / portrait social post | 1080 × 1350 px (4:5) |
| Square post / logo showcase | 1080 × 1080 px (1:1) |
| Story / vertical promotional artwork | 1080 × 1920 px (9:16) |
| Website banner / landscape campaign | 1600 × 900 px (16:9) |

- Accepted formats: JPG, PNG, WEBP, AVIF.
- Maximum upload size: 10 MB per image.
- Keep important text and logos away from the outer edges.
- Use a consistent visual style across a set of portfolio uploads.
- Suggested file naming: `brand-project-format-v01.webp`.

## How to publish a design
1. Open the live website and select **Agency dashboard** in the footer (or open `/admin.html`).
2. Sign in using the authorised admin email and password.
3. Enter a clear design title and choose its category.
4. Add a short, honest description.
5. Choose the image and check its preview and pixel dimensions.
6. Optionally mark it as featured, then select **Publish to portfolio**.
7. Confirm the new design appears in the public Work gallery.

The private dashboard includes project counts, search, image preview, upload, edit, feature/unfeature and delete controls. The upload interface accepts images only. Video editing, reels and motion deliverables are not offered through this portfolio uploader.

## Website structure
- Primary navigation: Home, Services, Projects, About, Contact.
- Project cards open shareable case-study routes (`#project/<slug>`).
- Each seeded case study includes a main artwork, a visual identity board, application mockups, challenge, approach, scope, palette and deliverables.
- Project images can be opened in a full-screen gallery viewer with previous/next navigation.

## Portfolio categories
- Branding
- Social media
- Product & ads
- Food & café
- Business design
- Web concepts

## Concept disclosure
Built-in preview artworks are self-initiated agency concepts, not commissioned client projects. Uploaded work should be described accurately and should only be presented as commissioned client work when that is true.

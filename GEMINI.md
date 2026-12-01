# StudySphere Rules
- Stack: React, Node.js/Express, Prisma + Neon PostgreSQL, Vercel (client), Render (server).
- Containers: Public pages & scrolled navbar use `w-11/12 max-w-[1440px] mx-auto`.
- Colors: Hero Navy-to-Teal gradient (`from-[#09090B] via-[#0B1F3A] to-[#0D9488]`), `#09090B` text, `#0D9488` teal accents. Non-landing heroes have compact top spacing and bottom rounded corners (`rounded-b-3xl sm:rounded-b-[2rem]`).
- Brand: Always use `StudySphere` (never `Zero Compile`).
- Admin & CMS: `Content Manage` lists site pages first, then opens a page's editable components with visual form controls (no raw JSON textareas). Keep Super Admin + `Sign Out` visible and apply `.no-scrollbar`.
- Only touch files explicitly requested. Run `npm run typecheck` and `npm run build` only when asked or at the end of a feature batch.

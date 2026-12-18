# Project memory

## Product intent & audience

- User's café website ("The Daily Grind") is the real project. Backend is now implemented and connected: reservations and contact forms persist to Bolt Database.
- User is a beginner; keep explanations simple and explain each change and affected files.
- Content centralized in `src/data/content.ts`.

## Brand personality & voice

- Warm, cozy café aesthetic; friendly, encouraging explanations.

## Visual design & UX direction

- Vite + React + Tailwind + lucide-react; `@/` path alias.
- Design lives in `src/App.tsx` (colors, animations, responsive layout); mixed serif/sans typography, Google Fonts imported at top of file.
- Single-page layout: hero, menu, story, reviews, reservation/contact sections; real stock photos.
- Admin login link lives in the footer; admin screens reuse existing styling patterns.
- Do not redesign the frontend; new UI must match existing patterns.

## Decisions, constraints & rationale

- Bolt Database is the chosen backend (not MongoDB or external Supabase). Note: `@supabase/supabase-js` was already installed in the project.
- Backend implemented: `reservations` (name, email, phone, date/time, guests, special requests, status Pending/Confirmed/Cancelled) and `contact_messages` (name, email, message, date received), with server-side validation of all fields.
- Security posture: public access limited to validated submission functions; customers cannot read private rows. Admin read/update via email/password auth. Admin update permission restricted to reservation status only (not customer details).
- Admin dashboard shows totals, pending/confirmed counts, confirm/cancel actions, and message list.
- Success messages only after confirmed DB save; safe error messaging; no fake/simulated data.
- Files changed/added: `src/App.tsx`, new customer/admin components, database helpers, and database types; `src/data/content.ts` for minor wording.
- No extra UI/icon packages beyond the default stack, per `.bolt/prompt`.
- Admin email: hello.buildspace@gmail.com (approved/admin account). Password is created by the user via the secure "Create account" flow on the login screen; never store passwords/tokens in memory or code.

## Open questions & assumptions

- Manual click-through testing of the live preview was not possible; user should verify booking, contact, and admin flows in the browser.
- Assumption: Bolt Database covers auth, tables, security rules, and DB needs without external setup — implicitly confirmed by successful implementation, but untested with real traffic.
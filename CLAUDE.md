# CLAUDE.md

Guidance for Claude Code working in this repo.

## What this is

Marketing + event site for **Baller Girls / WeBall** — a women-led, creator-driven
sports festival series. Blush-pink festival-editorial aesthetic pulled from the
GOA Cup poster and the WeBall pitch deck.

## Commands

```bash
npm run dev      # next dev
npm run build    # next build  — primary correctness signal
npm run lint     # eslint (flat config; react-hooks/static-components is enforced)
```

No tests. After any change run `npm run build` and `npm run lint` — both must be clean.

## Stack

Next.js 16 App Router · React 19 · `three` 0.184 (`examples/jsm` loaders) ·
`lenis` 1.3 · `@supabase/supabase-js` · plain CSS in `app/globals.css`
(no Tailwind / CSS-in-JS). Path alias `@/*` → repo root.

## Architecture

- `app/layout.js` mounts `<SmoothScroll>` (Lenis), `<Navbar>`, `<Footer>` globally.
- `app/page.js` — async server component: `<HeroSection>` + marketing sections.
- Routes: `/`, `/events`, `/events/[slug]` (+ `/live` `/fixtures` `/schedule`
  `/sponsors` `/register`), `/about`, `/sponsors`, `/live` (redirects to the
  live edition), `/api/register`.
- `app/events/[slug]/layout.js` renders the event page-hero + `<EventSubnav>`
  and `notFound()`s unknown slugs. `generateStaticParams` from `eventSlugs()`.

## Data flow — Phase A vs Phase B

`app/lib/data.js` `getEvents()` tries Supabase `events`, falls back to the
seed in `app/lib/events.js`. The seed is shaped **exactly** like the DB rows,
so nothing changes when the table is populated. Result is cached with a 30s
TTL (fast builds, edits surface ~30s later); public pages use `revalidate=30`.

- **Phase A (done):** reads from the seed. Registration POSTs to
  `/api/register` → Supabase insert, returns `{ ok, persisted }`.
- **Phase B (done):** admin panel at `/admin` (login-gated). CRUD events +
  per-event sponsors, view registrations. Degrades gracefully with a setup
  notice until the DB exists.

### Going live (one-time, needs Supabase access)

1. Run `scripts/supabase-schema.sql` in the Supabase SQL editor — creates
   `events` + `registrations` with RLS (anon read events / anon insert
   registrations; writes via service-role only).
2. `node scripts/seed-events.mjs` — imports the built-in editions.
3. Public site auto-switches from seed to live DB; admin + registrations
   start persisting. No code change.

### Admin

`/admin` is gated by middleware + per-route `isAuthed()`. Login at
`/admin/login` with `ADMIN_PASSWORD`; a cookie holding `ADMIN_TOKEN` is the
session. **Change both in `.env.local` before deploying.** Server-only
mutations use `lib/supabase-admin.js` (service-role, `import 'server-only'`).
Event editor: structured fields + repeatable sponsors + JSON textareas for
`liveMatch`/`fixtures`/`schedule`.

## Secrets

`.env.local` (git-ignored). `NEXT_PUBLIC_SUPABASE_*` = public anon/publishable
(reads). `SUPABASE_SERVICE_ROLE_KEY` is server-only — never import it into a
client component or anything `NEXT_PUBLIC_`. Prisma `DATABASE_URL`/`DIRECT_URL`
are commented out pending the DB password (Phase B).

## HeroSection — read before touching

`app/components/HeroSection.js` is one Three.js scene over a `460vh` sticky
range: a football is kicked into the goal as you scroll. Technique (sticky +
IntersectionObserver-gated rAF + `getBoundingClientRect` scrollProgress)
adapted from the dl91 reference.

- **No particle systems.** Clean geometry, studio lighting (key+rim+fill,
  PCF soft shadows on a `ShadowMaterial` ground), `RoomEnvironment` PMREM,
  ACES tone-mapping. Net ripple + a brief flash are the only "effects".
- **No MTL files shipped** with the OBJs — materials are assigned procedurally
  by `usemtl` name: ball `Bianco`→white / `Nero`→black panels; goal
  `Net`→translucent, others→white metal. Keep the name checks if you swap models.
- **Tunables at the top of the file**: `GOAL_POS`, `GOAL_ROT_Y`, `BALL_START`,
  `BALL_REST_IN_NET`, `FOCUS`. The goal's facing depends on the export —
  `GOAL_ROT_Y` likely needs eyeballing in a browser (not visually verifiable
  at build time). Adjust there, not in the render loop.
- The **camera orbits** the action continuously (~1.6 turns over the scroll),
  dipping low/close through the strike and rising for the settle; look-target
  tracks the ball through flight then the goal. `FOCUS` is the orbit centre.
- Scroll phases (`p` = 0..1): `0–0.16` settle · `0.16–0.32` wind-up ·
  `0.32–0.66` strike + parabolic flight · `0.64–0.74` net ripple + flash ·
  `0.74–1.0` rest in net.
- Hero copy is a **bottom-anchored single line**: kicker / `BALLERGIRLS`
  wordmark / tagline. Fonts: **Sora** (display) + **Inter** (body); no
  cursive — `.script` is a light-italic Sora accent.

## CSS

All in `app/globals.css`. Tokens in `:root`: `--bg #F8EFEA`, `--ink #0B0B0B`,
`--pink #EF6A92`, `--pad-x`, `--ease`, font vars (`--font-display` Archivo
italic, `--font-script` Parisienne, `--font-body` Inter). Grain veil on
`body::after`. Component classes are global (no modules).

## Known follow-ups

- Registration fields are **inferred** (deck: team-based, Men's ₹3,000 /
  Women's ₹2,500) — the linked Google Form is sign-in-walled and could not be
  read. Confirm/adjust fields in `RegistrationForm.js` + `/api/register`.
- Going live needs the 3-step Supabase setup above (schema + seed) — needs
  Supabase project access; until then the site runs on the seed.
- `GOAL_ROT_Y` / hero positions are best-effort (no build-time render).

# Secaucus Playdate Coordinator — an eve agent

An agent you *talk to*. Parents message it in plain language ("we're heading to
Buchmuller for an hour"); it reasons about what they mean, calls the right tools,
and helps kids find their friends at the park. Built on Vercel **eve**, with
**Supabase** (state) and **Resend** (parent notifications) as the two sponsor
integrations.

## Why this is an agent, not a CRUD app

The tools here are tiny, dumb primitives — write a check-in, query who's around,
send an email. None of them runs "the playdate." All the judgment — understanding
messy messages, choosing which tools to call and in what order, deciding when a
notification actually helps, asking when unsure — lives in `instructions.md`.
That's the agent. To prove it on stage, throw it something you didn't pre-wire
("never mind, we're going home" / "which park is least crowded?") and let it
reason live.

## Setup (do this first)

The project is already scaffolded for eve: nested `agent/` layout, `package.json`,
`tsconfig.json`, and the built-in HTTP/web channel at `agent/channels/eve.ts`.
Dependencies are installed (`npm install` already run). To get it talking:

1. **Supabase** (required). Create a project, run `schema.sql` in the SQL editor
   (seeds 4 parks + demo families — keep these FAKE for the demo), then put the
   URL + service-role key in `.env.local`:
   ```
   SUPABASE_URL=...
   SUPABASE_SERVICE_ROLE_KEY=...
   ```
2. **Model credential** (required). Pick one in `.env.local` (or via the dev TUI):
   - `AI_GATEWAY_API_KEY=...` (Vercel AI Gateway — simplest), or
   - `npx vercel link` to use Vercel OIDC (no key to manage), or
   - run `npm run dev` and use the TUI `/model` command to paste a key.
3. **Resend** (optional — only for `ask_parents` / `notify_parents` emails). Put
   `RESEND_API_KEY` in `.env.local`. Without a verified domain, Resend test mode
   only delivers to your own account email from `onboarding@resend.dev`; set
   `RESEND_FROM` once you've verified a domain.
4. `npm run dev` — talk to the agent in the terminal REPL. Try the demo script
   below. (`npm run typecheck` and `npx eve info` both pass with zero config.)

`.env.local` is git-ignored. A documented template is already in that file.

## Deploy to Vercel

`vercel deploy` (the hosted build runs `eve build` and emits Vercel Build Output;
do **not** use `--prebuilt`). Set the same env vars in the Vercel project settings
(on Vercel the model can authenticate via project OIDC, no key needed). The
scaffolded `placeholderAuth()` blocks production browser traffic by design — for a
live demo, drive the deployed agent with `npx eve dev https://<your-app>` (it
authenticates via `vercelOidc()`), or switch `agent/channels/eve.ts` auth to
`none()` for a public browser demo. Schedules wire to Vercel Cron automatically.

## Build order (so you always have something to demo)

1. Get the agent replying in web chat with `instructions.md` + `agent.ts`. ✅ talkable
2. `list_parks` + `get_classmates` — it now knows the world.
3. `record_checkin` + `find_active_play` — "we're at Buchmuller" → "Emma's there too!"
4. `end_checkin` — handles "never mind, heading home" with no new code path.
5. `record_plan` + `find_plans` — "thinking the park tomorrow ~3" / "anyone going tomorrow?"
6. `ask_parents` (Resend) — the agent polls parents and gathers plans. The thing you
   do by hand on WhatsApp, automated.
7. `notify_parents` (Resend) — the satisfying "an email actually landed" moment.
8. **Stretch:** WhatsApp channel (`channels/whatsapp.ts`) so parents text the agent.
   Use the Twilio WhatsApp sandbox for demo day; mind the 24h messaging window.
9. **Stretch:** `schedules/morning-roundup.md` — a daily auto-poll of "park plans today?"
10. **Stretch:** a Next.js kid-facing map on Supabase Realtime, parks lighting up live.

If 1–7 work, you have a complete, memorable demo even if the stretch goals don't land.

## Demo script (~90 seconds)

1. Type: *"Lily and I are heading to Buchmuller for about an hour."*
   → agent checks her in, looks around, says who else is there.
2. Type: *"actually we're thinking tomorrow afternoon instead."*
   → agent records a PLAN for tomorrow, not a check-in. (Shows it reads time.)
3. Type: *"can you ask the others if anyone's going tomorrow?"*
   → agent calls `ask_parents` and emails the relevant families (Resend). The manual
   WhatsApp ask, done for you.
4. Type the unscripted one: *"actually never mind, we're staying home."*
   → agent ends/clears it — same agent, no special code. **This proves it reasons.**
5. (If built) show WhatsApp and/or the kid map lighting up live.

## On WhatsApp (the "if possible" answer)

Yes, supported via eve's channel — but the friction is WhatsApp's, not eve's:
a Business number (use the **Twilio WhatsApp sandbox** for the demo) and the **24h
window** rule (free replies within 24h of a parent's message; cold outbound needs an
approved template). Have web chat as a fallback so a stuck WhatsApp setup never sinks
your demo. The Twilio/Vercel people in the room can wire this fast.

## Note on the API shapes

The `defineAgent` / `defineTool` signatures here follow eve's launch docs. eve is
brand new — verify exact imports and the model slug against `eve.dev/docs`, and grab
a Vercel engineer in the room if anything drifts. They wrote it; use them.

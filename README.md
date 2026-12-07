# Citizen Watch 2027 — private sample preview

An unofficial, non-partisan prototype using fictional data. Only INEC declares results. Never use real election data, photos, names, incident details or signatures. It is **not production-ready**; see `PRD_GAP_ANALYSIS.md` and `TEST_REPORT.md`.

## Private preview

The preview fails closed with HTTP 503 when invitation codes are not configured. Generate unique high-entropy codes for invited testers, communicate them securely, and pass them only through the server environment. For example, in a private environment:

```sh
# Generate and record a random code securely; never commit it.
openssl rand -hex 32
# Set PREVIEW_INVITE_CODES in your hosting provider's secret settings to that
# code (multiple independent codes can be comma-separated), then:
npm start
```

Use HTTPS; the session cookie has the Secure, HttpOnly and SameSite=Strict flags. Search the sample unit using Lagos → Ikeja → Anifowoshe / Ikeja → Community Primary School, or `LA-IK-001-004`. The upload and incident flows do not transmit or save user data. The worked example uses fabricated model readings, not real AI.

**The invitation gate is for a single-instance sample preview only**, not production identity or role permissions: sessions and rate limits are process-local, codes are shared secrets with no individual revocation without a restart, and the network address observed behind a proxy may represent multiple users. Add managed per-user invitations, production authentication and staff MFA, durable distributed session management and rate limiting, a correctly configured trusted proxy, and independent security review before processing real information. Do not use the preview as a public or live election service. For the strongest protection use a managed access-control layer as well.

## Implementation status

The PostgreSQL migrations in `db/` are unconnected deny-all scaffolding, not a complete backend. They have not been executed here. No app role has database access; real authentication, explicit least-privilege grants and row-level policies, immutable object storage, server-side image validation and redaction, rate limiting, audit and review workflows are still needed. There is no live AI, real upload, news publishing, CSV import or admin launch switch. The sample launch button is disabled and the database gate is hard-locked.

`lib/election.js` and `lib/workflow.js` provide standalone domain logic, not an authenticated workflow. Run `npm test` for unit and HTTP-gate checks. `load-tests/` contains unrun k6 templates. `TEST_REPORT.md` records test status and launch blockers; no public launch is authorised by this prototype.

## Vercel preview

The Vercel build produces a static sample-only site and a precomputed fictional example. It does **not** use the local Node invitation gate or any backend. It must only be deployed to a project with Vercel Deployment Protection enabled on all deployment URLs; do not use an unprotected custom domain or promote to a public production deployment. Authorised testers sign in through Vercel. The static preview stores or sends no user-submitted images or reports. Production identity, role enforcement and all launch requirements remain outstanding.

# Test report — private sample prototype

This is an early, local-only demonstration, not a deployable election service. No real data, photos or incident details should be used. The preview does not provide production user identities or transmit photos; its receipt is illustrative. Restrict access to invited testers at the hosting/network layer. The sample server now has a fail-closed, code-based preview gate. It is single-instance and is not a production identity or role system. Do not deploy publicly.

## Required load tests

| Test | Status | Evidence / next step |
|---|---|---|
| 25 sheet uploads/second for 1 hour | Not tested | No upload API or test deployment exists. |
| 1 million page visits/hour | Not tested | No load test was run. |
| Unit page within 5 seconds on 3G | Not tested | No network-throttled browser measurement was run. |
| Mock AI before load tests; test AI separately | Not tested | AI integration has not been built. |

On an isolated test copy with synthetic records and mock AI, use k6 against the actual upload and read APIs when they exist. Use a constant-arrival-rate scenario with 25 iterations/second for 1 hour for uploads and a separate 278 iterations/second for page visits (at least 1,000,000/hour). Record error rate, latency percentiles, throughput, resource usage and storage integrity; confirm the system actually sustained the targets. Run a real browser under representative 3G throttling and record unit page load time. Only then test each AI model separately, with spending limits and no real personal data.

## Required security tests

| Test | Status | Evidence / next step |
|---|---|---|
| Cross-role reads and changes | Not tested | Database policies are deny-all scaffolding; auth and role-specific access do not yet exist. Test with separate real database roles and sessions. |
| Exposed API keys or secrets | Not tested | Run a secret scanner and inspect client bundles, logs and deployment configuration. |
| Harmful or oversized uploads | Not tested | No upload endpoint exists. Test server-side magic bytes, size limits, re-encoding, malware and decompression bombs. Client checks are not a security boundary. |
| Injection and XSS | Not tested | Test all inputs, database queries, rendering and security headers. |
| Login abuse, spam and rate limits | Not tested | Login and server-side rate limits are not implemented. |
| Changes to saved sheets and audit log | Not tested | SQL contains mutation-rejection triggers; no PostgreSQL execution or storage immutability test was performed. Database owners/superusers can bypass controls. |
| Instructions inside photos targeting AI | Not tested | No AI pipeline exists. Treat image text as untrusted, test prompt injection and isolate model output. |
| Backup and restore | Not tested | No database or object-storage backup has been configured or restored. |
| Independent developer sign-off | Not tested | No named independent developer has signed off. |

## Launch gate

The database migration prohibits enabling its public flag. There is no Admin switch yet. A future release must implement a server-enforced gate backed by verifiable test evidence, zero open critical/high findings and a named independent developer's sign-off; it must remain private by default. No public launch is authorised by this prototype.

## Basic development smoke checks

| Test | Status | Evidence |
|---|---|---|
| JavaScript syntax | Passed | `node --check public/app.js` and `node --check server.js` exited successfully. |
| Static server responses | Passed | Local curl returned GET `/` 200, POST `/` 405, and GET `/not-found` 404. |
| Browser interaction and accessibility | Not tested | No automated browser or assistive technology test was run. |

The added compare, news, incident and dashboard screens are sample-only. Incident submissions are not transmitted or stored. Their browser interactions and accessibility have not been tested.

## Core logic unit checks

| Test | Status | Evidence |
|---|---|---|
| Isolated arithmetic, turnout, comparison and model agreement helpers | Passed | `npm test`: 22 unit and HTTP-gate tests passed, including independent model agreement, mandatory fields, two distinct sample reviewers, arithmetic and partial-coverage turnout. These helpers are not connected to the prototype, a database, reviewers, or AI; this does not validate the full workflow. |
| Reviewer, editor and admin desk interactions | Not tested | Static sample screens only; no authentication or real actions. |

Load test templates are in `load-tests/`. They have not been run. The upload template must be adapted when a real test API exists.

The worked example exercises fabricated model output through server-side domain rules; no actual AI models or real reviewers are connected. Browser testing and end-to-end production workflows remain not tested.

| Preview invitation gate | Passed (limited scope) | `npm test` exercised missing configuration, login, cookie flags, protected routes, expiry, rate limit and logout on a local single-instance HTTP test server. It is not a penetration test or evidence of production security. |

The added database migration has not been executed or security-tested against PostgreSQL. Preview sessions and rate limits are process-local; use managed per-user identity and distributed controls for production.

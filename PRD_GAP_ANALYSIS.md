# PRD alignment and remaining blockers

The PRD's essence is evidence that can be traced and checked without declaring winners, not merely displaying numbers. This repository remains an **early sample prototype**, not a production election system.

| Area | Current state | Needed before real use |
|---|---|---|
| Find a unit / polling-unit information | One fictional unit; no voter identities | Official unit and voter-count baseline, validated CSV import, provenance and corrections. |
| Evidence | Browser-only photo preview; no upload or persistence | Phone login, secure upload API and rate limits, immutable object storage, SHA-256 and version history, public redacted copies, duplicate detection, real receipts. |
| IReV | No copies loaded | Admin manual upload only. The user's instruction overrides the PRD's proposed polling/scraping. Separate source records; never replace IReV from citizen uploads. |
| Two-model reading | Server-side worked example with fabricated model outputs, no AI calls | Secure, isolated model integrations; pinned distinct models; prompts and raw outputs retained; unreadable fields null; image text treated as untrusted data; accuracy study. |
| Checks and review | Tested domain rules for arithmetic, two model agreement, field comparisons and two distinct reviewer identifiers | Authenticated blind reviewers, persisted immutable decisions, senior adjudication, task routing and database-enforced permissions. Sample logic cannot prove reviewer identities. |
| Compare / turnout | Fictional worked comparison and tested partial-coverage formula | Real source-linked images and field readings; confirmation before Different; show time, coverage and history. |
| News and incidents | Empty sample views, no submissions | Secure intake, privacy/consent safeguards, editor approval, moderation and corrections; no campaign material. |
| Reviewer / editor / admin | Static sample desks; disabled import and launch | Real role-enforced workflows, staff MFA, audit, import validation and hard launch gate backed by evidence. |
| Security and privacy | Deny-all unconnected schema; static demo collects no data | Invited-only access, database RLS policies, secrets, malicious upload handling, immutable storage/audit, backups, restore drill and independent penetration test. A single-instance preview invitation gate now fails closed without configured codes; it is not production identity or database role enforcement. |
| Performance and accessibility | Lightweight static files and k6 templates | Actual 1-hour load runs with mock AI, separate AI tests, 3G measurements, accessibility and low-end device tests. |
| Languages | English only | Externalise every string and add human-checked Pidgin, Hausa, Yoruba and Igbo translations. |

Only INEC declares results. No winners, forecasts or candidate totals should be published. The public switch stays locked until the user's required load/security tests pass and a named independent developer signs off, alongside the PRD's legal and operational gates. See `TEST_REPORT.md` for run evidence; do not treat plans as passed tests.

# Load test plan — not yet run

These scripts are templates for an isolated, synthetic test deployment only. The current prototype has no upload API, login or persistent storage; the upload script cannot test it. Never point them at a public or production service. Obtain approval for the test environment and agree success/error thresholds before running. Install k6 from https://grafana.com/docs/k6/latest/set-up/install-k6/.

1. Provision a separate copy with synthetic polling units, disposable credentials, mock AI calls, test object storage and monitoring. Disable external integrations. Verify the URLs, payloads and auth match the finished API; these scripts intentionally require an explicit test acknowledgement.
2. `TEST_ONLY=yes BASE_URL=https://your-test-host k6 run visits.js` (278 arrivals/sec for one hour, enough for 1 million/hour). The script uses the current sample page path; replace with the real unit route and representative traffic distribution.
3. Adapt `uploads.js` to the final upload API, safe synthetic fixture, auth and CSRF scheme. Then run `TEST_ONLY=yes BASE_URL=https://your-test-host k6 run uploads.js`. It targets 25 arrivals/sec for one hour. Do not count rejected uploads as successful. Record actual iterations and latency, errors, resource use, stored hashes and data integrity.
4. Independently measure a real polling-unit page on a representative low-end device under 3G throttling; record timing and environment. Test the real AI models separately on consented test sheets, with spending limits and injection cases.

A k6 run alone does not establish that the system is ready for launch. Keep raw outputs and document failures and fixes in the test report. No target is considered passed until actually demonstrated.

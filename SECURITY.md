# Security Policy

This is a static, offline-first web app with no backend, accounts or analytics. It stores study progress only in the browser's `localStorage`.

## Reporting a vulnerability
Please use GitHub's **Security → Report a vulnerability** (private advisory) on this repository, or open an issue without exploit details and I will follow up. Do not post working exploits publicly.

## Scope
Cross-site scripting, unsafe handling of imported backup files, unintended network requests, and service-worker cache problems are in scope. Hosting-level issues (GitHub Pages headers, DNS) are out of scope.

## Supported version
Only the latest release on the default branch.

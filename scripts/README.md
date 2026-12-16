# scripts folder

This folder holds the test scripts that `npm test` runs. They do not run the website for users. They check the project.

## What `npm test` runs (in this order)

1. `check-project.js` — checks the syntax of every server and browser JavaScript file, checks that local links in HTML pages point to real files, and runs SQLite's integrity check when a local database exists.
2. `workflow-check.js` — creates a temporary database, inserts example users, asset, rule, request, approval and certificate, then checks the workflow tables and important code patterns. The temp folder is deleted at the end.
3. `security-regression-check.js` — tests the share calculator (percent to basis points) and checks that key safety lines still exist in the server code.
4. `live-smoke-local.js` — starts the real server on port 3191 with a temporary database and calls the API like a browser: register, assets, shares, rules, requests, admin approval, documents, lawyer review, audit, invitations and password change.
5. `check-localization.js` — loads the dictionaries from `public/js/ui-enhancements.js` in a sandbox and checks that visible HTML text, dynamic messages, server messages and some audit details have translations for all 8 languages.
6. `check-light-theme.js` — checks light-theme color contrast (WCAG AA, at least 4.5:1) and checks that required light-theme CSS rules still exist.

## Notes

- These tests use `node:sqlite`, so you need Node.js 22.13 or newer.
- The live smoke test uses port 3191. Keep that port free while tests run.
- Tests do not replace manual checking in a browser with separate Owner, Beneficiary, Lawyer and Admin accounts.

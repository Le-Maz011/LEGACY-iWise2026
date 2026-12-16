# public/js folder

This folder holds the browser scripts. Each HTML page loads one page script, plus shared scripts.

## Shared scripts

- `ui-enhancements.js` — loaded on every page. It holds all translation dictionaries (8 non-English languages) and adds the shared top bar, language menu, theme button, entrance motion, right-to-left layout, API message translation and audit detail translation.
- `role-navigation.js` — loaded on most workspace and admin pages. It reads the user's role and hides menu links that the role cannot use. It also shows a small role note.

## Page scripts

- `auth.js` — `login.html`: sends login and register forms to `/api/auth/...`.
- `activate.js` — `activate.html`: sends the invitation token and new password.
- `dashboard.js` — `dashboard.html`: fills the role-aware summary numbers and labels.
- `assets.js` — `assets.html`: lists assets, creates assets, assigns beneficiary shares.
- `beneficiaries.js` — `beneficiaries.html`: lists beneficiaries, creates invitations, shows activation tokens.
- `transfers.js` — `transfers.html`: loads and saves transfer rules, invites and assigns lawyers.
- `requests.js` — `requests.html`: creates requests, lists them, shows role actions (review, approve, reject, execute, verify).
- `documents.js` — `documents.html`: saves document records and uploads files.
- `certificate.js` — `certificate.html`: loads one transfer certificate and its hash.
- `audit.js` — `audit.html`: loads the user's activity history.
- `guide.js` — `guide.html`: shows only the guide section for the user's role.
- `profile.js` — `profile.html` and `admin-profile.html`: loads the profile, saves the name, changes the password, logs out.
- `admin.js` — `admin.html`: loads read-only platform numbers and tables.
- `admin-health.js` — `admin-health.html`: runs read-only database checks.
- `admin-audit.js` — `admin-audit.html`: loads the full platform audit log.

## How scripts talk to the server

They use `fetch()` with `credentials: "same-origin"`, so the session cookie is sent. Logged-in API routes answer JSON. A `401` answer means the session is missing or expired, and the script sends the browser to `login.html`.

## Notes

- Do not put real access control here. Hiding a button is only for convenience. The server must still check the user and the role.
- Every new user-facing text must be added to the dictionaries in `ui-enhancements.js`, or `scripts/check-localization.js` will fail.

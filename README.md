# LEGACY — Digital Inheritance Management

LEGACY is a local full-stack digital-inheritance platform built with CommonJS JavaScript, Express, static HTML/CSS/JavaScript, and SQLite (`node:sqlite`).

## What this is (simple map)

This is a local digital-inheritance website. An owner records assets, adds beneficiaries and sets the share each person gets. A transfer request may need approvals from other beneficiaries and a lawyer before the owner can move the shares.

### Files and folders

- `public/` — the website the browser sees: HTML pages, CSS, JavaScript and fonts.
- `public/css/` — stylesheets. Each page has its own file, plus shared files: `dashboard.css`, `sidebar.css`, `workspace.css`, `ui-enhancements.css`, `contrast-fixes.css` and `role-complete-theme.css`.
- `public/fonts/` — the Modam font files used on Persian and Arabic pages.
- `public/js/` — browser scripts. `ui-enhancements.js` holds all translations, the shared top bar and the theme switch. Each page has its own script, for example `assets.js` and `requests.js`.
- `scripts/` — test scripts. `npm test` runs six checks in order: syntax, workflow, security, live API smoke, localization and light-theme contrast.
- `docx/` is not here. The notes for the team live in `docs/` (`friend-backend-integration.md` and `friend-project-integration.md`).
- `server/` — the backend. `server/server.js` is the entry point. In `server/database/` lives the SQLite database. In `server/middleware/` are the login and role guards. In `server/routes/` are the API route files. In `server/utils/` is the share helper. In `server/private-documents/` are uploaded files, not public ones.

### Example support files

- `package.json` — lists the project name, the main file, the npm scripts and the dependencies. JSON files cannot hold comments, so this file has no comments.
- `package-lock.json` — records the exact versions of the dependencies so every computer installs the same ones.
- `.env.example` — an example settings file. Copy it to `.env` and change the values, or let the server create it on first run. It explains `PORT` and `SESSION_SECRET`.
- `.gitignore` — lists files Git must ignore, for example `node_modules/`, `.env` and database files.

### npm install

You run `npm install` (or `npm ci` from the lockfile) on your own computer, not in GitHub. It creates `node_modules/` with the dependencies. `node_modules/` is not uploaded to GitHub and is ignored by `.gitignore`. In the GitHub repository, only `package.json` and `package-lock.json` are stored. In this chat workspace there is no `node_modules/` folder yet.

- The usual steps: `npm.cmd ci`, then `npm.cmd start`, then open `http://localhost:3000`.
- The database is created automatically at `server/database/legacy.db` on first run. Back it up before you move to a new project version.

## Requirements

- Node.js 22.13 or newer (Node.js 24/26 recommended)
- npm

## Run locally

1. Open PowerShell in the folder containing `package.json`.
2. Install dependencies from the lockfile: `npm.cmd ci`
3. Start the server: `npm.cmd start`
4. Open `http://localhost:3000`

The SQLite database is created automatically at `server/database/legacy.db`. Back up this file before moving to a new project version. Do not overwrite an existing database with a fresh one.

The app generates a local `SESSION_SECRET` in `.env` on first run. `.env`, database files, backups, logs, and uploaded private documents are excluded from Git.

## Administrator account promotion

Register the account normally first. Then stop the server and run:

```powershell
npm.cmd run promote-admin -- your-existing-account@email.com
```

This script only changes the role of an existing account in the local SQLite database. It does not create an account, change a password, or expose credentials. Sign out and sign back in after promotion so the session picks up the new role.

## Challenge 7 workflow

- Owner registers assets and assigns beneficiary shares.
- Beneficiaries submit transfer requests for their remaining assigned share.
- Other beneficiaries assigned to the same asset provide independent consent; the requester cannot approve their own request.
- Owners open review, approve or reject requests, and execute eligible transfers. Each request retains a snapshot of the transfer conditions that applied when it was submitted, so later rule edits do not silently rewrite an open request.
- Assigned lawyers independently verify approved requests.
- Owners can optionally require all co-beneficiaries, identity documents, death certificates, a cooling-off period, and a separate administrator execution approval.
- Uploaded documents are stored outside the public web directory. PDF, JPEG and PNG are accepted, with a 5 MB limit. Owners can review documents when lawyer verification is not required; when the request requires independent lawyer verification, only the assigned lawyer can mark its documents reviewed. Document types are validated against the supported list.
- Execution updates ownership in a database transaction, prevents transferring the same assigned share twice, records an audit event, and issues a certificate with a SHA-256 integrity fingerprint.
- Audit events cover important account, asset, request, document, rule, share-allocation, and transfer actions. Asset-related events carry an asset ID so an owner sees activity for their own assets rather than every asset handled by a shared lawyer. Audit detail descriptions are localized with the selected interface language.
- Owners can edit beneficiary allocations while no transfer request is active; edits cannot reduce a share below the amount already transferred or cause total allocations to exceed 100%.
- Beneficiaries can view other beneficiaries who share an assigned asset. Their asset-value view uses only their allocated percentage, not the full asset value.
- Lawyer invitations return a one-time activation token in the owner workspace; the owner must securely share that token with the invited lawyer.

The transfer certificate is an application record with a tamper-evident hash. It is not a qualified electronic signature, government-issued title, or substitute for official legal registration.

## Tests

Run:

```powershell
npm.cmd test
npm.cmd run check
```

The test suite checks JavaScript syntax and route imports, local HTML references, localization coverage, light-theme contrast rules, schema migrations, integer percentage validation, workflow-related database records, ownership-transfer fields, certificate records, SQLite integrity, foreign keys, and live API regressions for the critical request, document, invitation, and session flows. These automated checks do not replace manual end-to-end testing in a browser with separate Owner, Beneficiary, Lawyer, and Administrator accounts.

## Security and deployment notes

- Passwords are hashed with bcrypt.
- Sessions use HTTP-only cookies, `SameSite=Lax`, and secure cookies in production. Changing a password increments the account session version and invalidates other sessions on their next request. The in-memory session store still resets when the server restarts.
- Basic security response headers and a lightweight in-process login throttle are enabled.
- Private uploads are not served through the static public directory.
- The default Express in-memory session store is suitable only for local/demo use. A production deployment must configure a persistent session store, HTTPS, reverse-proxy rate limiting, backups, and appropriate operational controls.
- Keep `.env`, database files, private uploaded documents, and backups out of public repositories and distributable source archives.

## Companion ZIP review

The companion ZIP was reviewed against this project's live, API-backed pages. Its dashboard, beneficiary, and transfer-rule mockups contained hard-coded example values (including sample asset counts, shares, and compliance percentages), so those static values were not copied into the live interface. The companion ZIP did not add a separate animation library or unique animation keyframes; the shared LEGACY motion system was retained and applied subtly to workspace and administrator panels. See `docs/friend-backend-integration.md` for the file-by-file review.

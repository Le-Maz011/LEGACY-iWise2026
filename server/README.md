# server folder

This folder is the backend. It runs with Node.js and Express, and stores data in a local SQLite file.

## What is in this folder

- `server.js` — the entry point (`npm start` runs `node server/server.js`). It loads `.env`, sets security headers, starts the session, serves the HTML/CSS/JS files from `public/`, and mounts every route file under `/api/...`. It also protects some pages with role guards.
- `database/` — the SQLite connection, table creation and migrations. See `database/README.md`.
- `middleware/` — the login and role guards. See `middleware/README.md`.
- `routes/` — one file per API area. See `routes/README.md`.
- `utils/` — small shared helpers. See `utils/README.md`.
- `private-documents/` — created at run time. Uploaded private files are stored here, not in `public/`. It is ignored by Git.
- `promote-admin.js` — a command line script. It changes an existing account to the `admin` role.
- `restore-admin.js` — a command line script. It restores the original admin role after a schema migration if needed.
- `cleanup-test-accounts.js` — a command line script. It removes test accounts from the local database after safety checks.

## Environment variables

- `PORT` — port for the web server (default 3000).
- `SESSION_SECRET` — secret used to sign the session cookie. In production it must be set, or the server will not start.
- `LEGACY_DB_PATH` — optional path to the database file (useful for tests).
- `LEGACY_PRIVATE_DOCUMENTS_PATH` — optional path to the private uploads folder (useful for tests).

## Security rules to keep

- Passwords are hashed with bcrypt. Never store or log the real password.
- Check the session and the user's role on the server for every action.
- Never trust a role sent by the browser.
- Keep all SQL queries parameterized with `?` placeholders.

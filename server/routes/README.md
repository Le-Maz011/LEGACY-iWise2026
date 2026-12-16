# server/routes folder

Each file in this folder is an Express router. `server/server.js` mounts each one under an `/api/...` path. Guards from `server/middleware/auth.js` run before the handlers.

## Route files

- `auth.js` — `/api/auth`: register, login, profile, change-password, me, logout.
- `dashboard.js` — `/api/dashboard`: summary numbers and recent activity for the logged-in user's role.
- `assets.js` — `/api/assets`: list, create and edit assets; assign or update beneficiary shares.
- `beneficiaries.js` — `/api/beneficiaries`: list beneficiaries, create invitations, activate accounts, resend invitations.
- `transferRules.js` — `/api/transfer-rules`: read and save conditions for one asset.
- `lawyers.js` — `/api/lawyers`: invite a lawyer, activate a lawyer account, assign or remove a lawyer for an asset.
- `requests.js` — `/api/requests`: create a request, list it, review it, co-beneficiary approval, lawyer verification, admin approval, execute transfer, certificate data.
- `documents.js` — `/api/documents`: add a document record, upload a private file, review a document, download a private file, delete.
- `audit.js` — `/api/audit`: activity history for the logged-in user, limited to records the user may see.
- `admin.js` — `/api/admin`: admin-only overview numbers, tables and health checks.

## Rules to keep when you edit a route

- Catch errors and send a clear HTTP status (400 bad input, 401 not logged in, 403 not allowed, 404 not found, 409 conflict, 500 server error). Do not leak internal details to users.
- Use `?` placeholders in SQL. Never join user text into a query.
- Write an audit log row for important actions.
- Keep server-side checks for every rule: owner checks, role checks, share limits and workflow order.

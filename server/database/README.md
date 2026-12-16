# server/database folder

This folder holds `database.js`, the only place that opens the SQLite database.

## What `database.js` does

- Opens the database file with Node's built-in `node:sqlite` module (`DatabaseSync`).
- Creates the file and all tables on first run.
- Runs small migrations when new columns or tables are added, so old databases keep working.
- Turns on foreign keys, so a row cannot point to a missing parent row.
- Exports the open database object. Route files use it with `db.prepare(...).get()` / `.run()` / `.all()`.

## Where is the database file?

- Default: `server/database/legacy.db`.
- In tests: set `LEGACY_DB_PATH` to a temporary file.
- `.db`, `.db-shm` and `.db-wal` files are ignored by Git. They hold real data and must not be uploaded.

## Tables (short list)

- `users` — accounts and roles (owner, beneficiary, lawyer, admin).
- `assets`, `asset_beneficiaries`, `asset_lawyers` — estate assets, who gets a share, assigned lawyers.
- `transfer_rules` — conditions for an asset (approvals, documents, cooling-off days).
- `requests`, `request_approvals` — transfer requests and co-beneficiary decisions.
- `documents` — document records and private file details.
- `transfer_certificates` — certificates with a SHA-256 hash.
- `audit_logs` — activity history.
- `beneficiary_invitations`, `lawyer_invitations` — one-time activation tokens with expiry.

## Note

Back up `legacy.db` before you move to a new project version. Do not replace a real database with a fresh one.

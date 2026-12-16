/* این فایل بخشی از LEGACY است. اول روند اصلی و تابع‌های مرتبط را بخوانید؛ اعتبارسنجی، بررسی نقش‌ها و کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
const { DatabaseSync } = require("node:sqlite"); // Built-in SQLite driver from Node.js. It stores the data in one file.
const path = require("path"); // Builds file paths that work on Windows, Linux and macOS.

// Open the database file. Use the path in LEGACY_DB_PATH, or legacy.db next to this file.
// When the file does not exist yet, SQLite creates it here.
const db = new DatabaseSync(
  process.env.LEGACY_DB_PATH || path.join(__dirname, "legacy.db"),
);

db.exec("PRAGMA foreign_keys = ON"); // Make SQLite enforce the FOREIGN KEY rules below.

// ========================================
// Create database tables
// ========================================

// Run one SQL script that creates every table.
// IF NOT EXISTS means: this is safe to run on every server start. Existing tables and data stay as they are.
db.exec(`
  -- users: every account. The role decides which pages and actions the user can use.
  CREATE TABLE IF NOT EXISTS users (
    -- Unique number. SQLite fills it in.
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- Name shown on the screen.
    full_name TEXT NOT NULL,
    -- Login name. No two accounts can have the same email.
    email TEXT NOT NULL UNIQUE,
    -- The hashed password. The real password is never stored.
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (
  role IN ('owner', 'beneficiary', 'lawyer', 'admin')
-- Only these four roles are allowed.
),
    -- Time when the account was made.
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  -- assets: items that an owner wants to pass on (for example a house or a car).
  CREATE TABLE IF NOT EXISTS assets (
    -- Unique number of the asset.
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- The user who owns the asset.
    owner_id INTEGER NOT NULL,
    -- Name of the asset.
    name TEXT NOT NULL,
    -- Kind of asset (for example "Property" or "Vehicle").
    asset_type TEXT NOT NULL,
    -- Free text about the asset. Can be empty.
    description TEXT,
    -- Money value, as a decimal number. Can be empty.
    estimated_value REAL,
    -- Time when the asset was added.
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    -- owner_id must be a real user.
    FOREIGN KEY (owner_id) REFERENCES users(id)
  );

  -- owner_beneficiaries: link between an owner and a beneficiary.
  CREATE TABLE IF NOT EXISTS owner_beneficiaries (
    -- Unique number of the link.
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- The owner side of the link.
    owner_id INTEGER NOT NULL,
    -- The beneficiary side of the link.
    beneficiary_id INTEGER NOT NULL,
    -- owner_id must be a real user.
    FOREIGN KEY (owner_id) REFERENCES users(id),
    -- beneficiary_id must be a real user.
    FOREIGN KEY (beneficiary_id) REFERENCES users(id),
    -- The same pair can be stored only once.
    UNIQUE (owner_id, beneficiary_id)
  );

  -- asset_beneficiaries: which beneficiary gets which share of which asset.
  CREATE TABLE IF NOT EXISTS asset_beneficiaries (
    -- Unique number of the share row.
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- The asset that is shared.
    asset_id INTEGER NOT NULL,
    -- The beneficiary who gets the share.
    beneficiary_id INTEGER NOT NULL,
    -- Size of the share as a percentage.
    share_percentage REAL NOT NULL CHECK (
      -- Must be more than 0 and at most 100.
      share_percentage > 0 AND share_percentage <= 100
    ),
    -- asset_id must be a real asset.
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    -- beneficiary_id must be a real user.
    FOREIGN KEY (beneficiary_id) REFERENCES users(id),
    -- One beneficiary has only one share per asset.
    UNIQUE (asset_id, beneficiary_id)
  );

  -- transfer_rules: the conditions for a transfer of one asset.
  CREATE TABLE IF NOT EXISTS transfer_rules (
    -- Unique number of the rule row.
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- One rule row for each asset.
    asset_id INTEGER NOT NULL UNIQUE,
    -- 1 = the beneficiaries must approve.
    beneficiary_approval_required INTEGER NOT NULL DEFAULT 1
      -- Only 0 or 1 is allowed.
      CHECK (beneficiary_approval_required IN (0, 1)),
    -- 1 = the lawyer must verify.
    lawyer_verification_required INTEGER NOT NULL DEFAULT 1
      -- Only 0 or 1 is allowed.
      CHECK (lawyer_verification_required IN (0, 1)),
    -- asset_id must be a real asset.
    FOREIGN KEY (asset_id) REFERENCES assets(id)
  );

  -- requests: a beneficiary asks to receive an asset share (a transfer request).
  CREATE TABLE IF NOT EXISTS requests (
    -- Unique number of the request.
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- The asset that the request is about.
    asset_id INTEGER NOT NULL,
    -- The beneficiary who sent the request.
    beneficiary_id INTEGER NOT NULL,
    -- Current step in the workflow.
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (
      status IN (
        -- Sent, waiting for review.
        'Pending',
        -- Someone is checking the request.
        'Under Review',
        -- Accepted, but the transfer is not done yet.
        'Approved',
        -- The transfer is done.
        'Executed',
        -- The request was refused.
        'Rejected'
      )
    ),
    -- Time when the request was sent.
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    -- asset_id must be a real asset.
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    -- beneficiary_id must be a real user.
    FOREIGN KEY (beneficiary_id) REFERENCES users(id)
  );

  -- audit_logs: one row for each important action. It is the activity history.
  CREATE TABLE IF NOT EXISTS audit_logs (
    -- Unique number of the log row.
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- Who did the action. Can be empty for system actions.
    user_id INTEGER,
    -- Short code of the action (for example BENEFICIARY_CREATED).
    action TEXT NOT NULL,
    -- More text about the action. Can be empty.
    details TEXT,
    -- Time of the action.
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    -- user_id must be a real user when it is set.
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  -- asset_lawyers: link between an asset and the lawyer who can verify its transfers.
  CREATE TABLE IF NOT EXISTS asset_lawyers (
    -- Unique number of the link.
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- The asset side of the link.
    asset_id INTEGER NOT NULL,
    -- The lawyer side of the link.
    lawyer_id INTEGER NOT NULL,
    -- asset_id must be a real asset.
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    -- lawyer_id must be a real user.
    FOREIGN KEY (lawyer_id) REFERENCES users(id),
    -- The same pair can be stored only once.
    UNIQUE (asset_id, lawyer_id)
  );

  -- beneficiary_invitations: a one-time invitation link for a new beneficiary.
  CREATE TABLE IF NOT EXISTS beneficiary_invitations (
    -- Unique number of the invitation.
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- One invitation for each beneficiary.
    beneficiary_id INTEGER NOT NULL UNIQUE,
    -- Hashed token from the link. The raw token is not stored.
    token_hash TEXT NOT NULL UNIQUE,
    -- Time after which the link stops working.
    expires_at TEXT NOT NULL,
    -- beneficiary_id must be a real user.
    FOREIGN KEY (beneficiary_id) REFERENCES users(id)
      -- Delete the invitation when its user is deleted.
      ON DELETE CASCADE
  );
    -- asset_ownership: who owns which share of each asset.
    CREATE TABLE IF NOT EXISTS asset_ownership (
    -- Unique number of the ownership row.
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- The asset that is owned.
    asset_id INTEGER NOT NULL,
    -- The user who owns the share.
    owner_id INTEGER NOT NULL,
    -- Size of the ownership share as a percentage.
    share_percentage REAL NOT NULL CHECK (
      -- Must be more than 0 and at most 100.
      share_percentage > 0 AND share_percentage <= 100
    ),
    -- Time when the share was acquired.
    acquired_at TEXT DEFAULT CURRENT_TIMESTAMP,
    -- asset_id must be a real asset.
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    -- owner_id must be a real user.
    FOREIGN KEY (owner_id) REFERENCES users(id),
    -- One owner has only one share per asset.
    UNIQUE (asset_id, owner_id)
  );

  -- asset_transfers: the record of a finished transfer. One row for each executed request.
  CREATE TABLE IF NOT EXISTS asset_transfers (
    -- Unique number of the transfer record.
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- The request that caused this transfer. Only one per request.
    request_id INTEGER NOT NULL UNIQUE,
    -- The asset that was transferred.
    asset_id INTEGER NOT NULL,
    -- The user who gave the share.
    from_owner_id INTEGER NOT NULL,
    -- The user who received the share.
    to_owner_id INTEGER NOT NULL,
    -- Size of the transferred share.
    share_percentage REAL NOT NULL CHECK (
      -- Must be more than 0 and at most 100.
      share_percentage > 0 AND share_percentage <= 100
    ),
    -- The user who executed the transfer.
    executed_by INTEGER NOT NULL,
    -- Time when the transfer was executed.
    executed_at TEXT DEFAULT CURRENT_TIMESTAMP,
    -- request_id must be a real request.
    FOREIGN KEY (request_id) REFERENCES requests(id),
    -- asset_id must be a real asset.
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    -- from_owner_id must be a real user.
    FOREIGN KEY (from_owner_id) REFERENCES users(id),
    -- to_owner_id must be a real user.
    FOREIGN KEY (to_owner_id) REFERENCES users(id),
    -- executed_by must be a real user.
    FOREIGN KEY (executed_by) REFERENCES users(id)
  );
`);

// ========================================
// Restore four-role users table support
// ========================================

// Read the old CREATE TABLE text of the users table from the database file.
const usersTable = db
  .prepare(
    `
  SELECT sql FROM sqlite_master
  WHERE type = 'table' AND name = 'users'
`,
  )
  .get();

// Older databases were made before the "admin" role existed.
// If the stored table text has no 'admin', rebuild the table with the new four-role rule.
if (usersTable && !usersTable.sql.includes("'admin'")) {
  console.log("Migrating users table to support administrators...");
  db.exec("PRAGMA foreign_keys = OFF"); // Pause foreign key checks while the table is rebuilt.
  try {
    db.exec("BEGIN IMMEDIATE"); // Start a transaction: all steps below work as one unit.
    // Make the new table, copy all rows into it, remove the old table and rename the new one.
    db.exec(`
      CREATE TABLE users_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        -- Old role values stay valid. 'admin' is now also allowed.
        role TEXT NOT NULL CHECK (
          role IN ('owner', 'beneficiary', 'lawyer', 'admin')
        ),
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      -- Copy every column.
      INSERT INTO users_new (id, full_name, email, password_hash, role, created_at)
      SELECT id, full_name, email, password_hash, role, created_at FROM users;
      -- Remove the old table.
      DROP TABLE users;
      -- Give the new table the old name.
      ALTER TABLE users_new RENAME TO users;
    `);
    db.exec("COMMIT"); // Save the whole change.
    console.log(
      "Four-role users migration completed without changing existing roles.",
    );
  } catch (error) {
    // On any error, undo the change so no half-made table stays in the file.
    try {
      db.exec("ROLLBACK");
    } catch (_) {}
    throw error; // Send the error up so the server start stops with the real problem.
  } finally {
    db.exec("PRAGMA foreign_keys = ON"); // Always turn the foreign key checks back on.
  }
}
// ========================================
// Initialize asset ownership
// ========================================

// Automatically give newly created assets 100% ownership
// under their initial owner.

// Make a trigger (a small SQL program that runs by itself).
// AFTER INSERT ON assets means: it runs each time a new asset row is added.
// It adds one asset_ownership row with 100% for the owner of the new asset (NEW.row values).
db.exec(`
  CREATE TRIGGER IF NOT EXISTS initialize_asset_ownership
  AFTER INSERT ON assets
  BEGIN
    INSERT INTO asset_ownership (
      asset_id,
      owner_id,
      share_percentage
    )
    VALUES (
      -- Id of the new asset.
      NEW.id,
      -- Owner of the new asset.
      NEW.owner_id,
      -- Full 100% share.
      100
    );
  END;
`);

// Give existing assets their initial ownership records.
// Do not overwrite assets that already have ownership records.

// For old assets that have no ownership row yet, add a 100% row for the owner.
// WHERE NOT EXISTS keeps this safe to run again on every start.
db.exec(`
  INSERT INTO asset_ownership (
    asset_id,
    owner_id,
    share_percentage
  )
  SELECT
    -- Asset id.
    a.id,
    -- Owner id from the asset row.
    a.owner_id,
    -- Full 100% share.
    100
  FROM assets a
  WHERE NOT EXISTS (
    SELECT 1
    FROM asset_ownership ao
    WHERE ao.asset_id = a.id
  );
`);

// Ownership lookup index

// Indexes make lookups by that column faster. IF NOT EXISTS keeps this safe to run again.
db.exec(`
  CREATE INDEX IF NOT EXISTS idx_asset_ownership_asset
  -- Fast "who owns this asset" lookups.
  ON asset_ownership(asset_id);

  CREATE INDEX IF NOT EXISTS idx_asset_ownership_owner
  -- Fast "what does this owner have" lookups.
  ON asset_ownership(owner_id);

  CREATE INDEX IF NOT EXISTS idx_asset_transfers_asset
  -- Fast "transfers of this asset" lookups.
  ON asset_transfers(asset_id);
`);

// ========================================
// Request table migrations
// ========================================

// Read the list of columns that the requests table has now.
const requestColumns = db.prepare("PRAGMA table_info(requests)").all();

// Keep only the column names, so we can test them with includes().
const existingRequestColumns = requestColumns.map((column) => column.name);

// Add each missing column one by one. Old databases get the same shape as new ones.
if (!existingRequestColumns.includes("message")) {
  db.exec("ALTER TABLE requests ADD COLUMN message TEXT"); // Text from the beneficiary.
}

if (!existingRequestColumns.includes("owner_note")) {
  db.exec("ALTER TABLE requests ADD COLUMN owner_note TEXT"); // Note from the owner.
}

if (!existingRequestColumns.includes("lawyer_note")) {
  db.exec("ALTER TABLE requests ADD COLUMN lawyer_note TEXT"); // Note from the lawyer.
}

if (!existingRequestColumns.includes("lawyer_verified")) {
  db.exec(`
    ALTER TABLE requests
    -- 1 = the lawyer verified the request.
    ADD COLUMN lawyer_verified INTEGER DEFAULT 0
  `);
}

if (!existingRequestColumns.includes("updated_at")) {
  db.exec(`
    ALTER TABLE requests
    -- Time of the last change to the request.
    ADD COLUMN updated_at TEXT
  `);
}

// ========================================
// Recover existing beneficiary relationships
// ========================================

// Old versions stored "created beneficiary" only in the audit log.
// Read those log rows and make the missing owner_beneficiaries links.
// The JOIN matches the log text "Created beneficiary account: <email>" to the user email.
// INSERT OR IGNORE skips pairs that already exist.
db.exec(`
  INSERT OR IGNORE INTO owner_beneficiaries (
    owner_id,
    beneficiary_id
  )
  SELECT
    -- The owner who created the beneficiary account.
    logs.user_id,
    -- The new beneficiary account.
    users.id
  FROM audit_logs logs
  JOIN users
    ON logs.details =
      -- The log text ends with the email.
      'Created beneficiary account: ' || users.email
  -- Only beneficiary creation rows.
  WHERE logs.action = 'BENEFICIARY_CREATED'
    -- Only rows with an owner.
    AND logs.user_id IS NOT NULL
    -- Only accounts with the beneficiary role.
    AND users.role = 'beneficiary';
`);

// ========================================
// Create default rules for existing assets
// ========================================

// Every asset needs one transfer_rules row. For old assets without a row,
// add the default rules: beneficiary approval = 1, lawyer verification = 1.
// INSERT OR IGNORE skips assets that already have a rule row.
db.exec(`
  INSERT OR IGNORE INTO transfer_rules (
    asset_id,
    beneficiary_approval_required,
    lawyer_verification_required
  )
  SELECT id, 1, 1
  FROM assets;
`);

// ========================================
// Database indexes
// ========================================

// More indexes for the usual lookups: by owner, beneficiary, status, lawyer and user.
db.exec(`
  CREATE INDEX IF NOT EXISTS idx_assets_owner
  -- Fast "assets of this owner" lookups.
  ON assets(owner_id);

  CREATE INDEX IF NOT EXISTS idx_asset_beneficiaries_beneficiary
  -- Fast "shares of this beneficiary" lookups.
  ON asset_beneficiaries(beneficiary_id);

  CREATE INDEX IF NOT EXISTS idx_requests_asset
  -- Fast "requests of this asset" lookups.
  ON requests(asset_id);

  CREATE INDEX IF NOT EXISTS idx_requests_beneficiary
  -- Fast "requests of this beneficiary" lookups.
  ON requests(beneficiary_id);

  CREATE INDEX IF NOT EXISTS idx_requests_status
  -- Fast "requests with this status" lookups.
  ON requests(status);

  CREATE INDEX IF NOT EXISTS idx_asset_lawyers_lawyer
  -- Fast "assets of this lawyer" lookups.
  ON asset_lawyers(lawyer_id);

  CREATE INDEX IF NOT EXISTS idx_audit_logs_user
  -- Fast "log rows of this user" lookups.
  ON audit_logs(user_id);
`);

// ========================================
// Document records
// ========================================
// Make the documents table. Each row is a private document that a user uploaded.
// ON DELETE CASCADE deletes the documents of a user when that user is deleted.
db.exec(`
  CREATE TABLE IF NOT EXISTS documents (
    -- Unique number of the document.
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- The user who uploaded the document.
    owner_id INTEGER NOT NULL,
    -- Related asset. Can be empty.
    asset_id INTEGER,
    -- Title shown on the page.
    title TEXT NOT NULL,
    -- Kind of document. Default is "Other".
    document_type TEXT NOT NULL DEFAULT 'Other',
    -- Free text about the document. Can be empty.
    description TEXT,
    -- Optional link to an outside page.
    reference_url TEXT,
    -- Time when the document was added.
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    -- Remove documents with their user.
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_documents_owner
  -- Fast "documents of this user" lookups.
  ON documents(owner_id);
`);

// Read the columns of the documents table now.
const documentColumns = db.prepare("PRAGMA table_info(documents)").all();
// If the old table has no asset_id column, add it now.
if (!documentColumns.some((column) => column.name === "asset_id")) {
  db.exec("ALTER TABLE documents ADD COLUMN asset_id INTEGER");
}

// Index for "documents of this asset" lookups.
db.exec(`
  CREATE INDEX IF NOT EXISTS idx_documents_asset
  ON documents(asset_id);
`);

// ========================================
// CHALLENGE 7 WORKFLOW + DOCUMENT MIGRATIONS
// ========================================
// این تابع بررسی می‌کند ستون موردنیاز در جدول وجود داشته باشد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// ensureColumn: add one column to one table only if the column is not there yet.
function ensureColumn(table, column, definition) {
  const columns = db
    .prepare(`PRAGMA table_info(${table})`) // Ask SQLite for the columns of the table.
    .all()
    .map((item) => item.name); // Keep only the column names.
  if (!columns.includes(column)) // Is the column missing?
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`); // Add it with the given type and default.
}

// New transfer rule options for the full workflow.
ensureColumn(
  "transfer_rules",
  "all_beneficiaries_must_approve", // Every beneficiary must approve the transfer.
  "INTEGER NOT NULL DEFAULT 1 CHECK (all_beneficiaries_must_approve IN (0,1))",
);
ensureColumn(
  "transfer_rules",
  "require_death_certificate", // The request must include a death certificate.
  "INTEGER NOT NULL DEFAULT 0 CHECK (require_death_certificate IN (0,1))",
);
ensureColumn(
  "transfer_rules",
  "require_id_document", // The request must include an ID document.
  "INTEGER NOT NULL DEFAULT 0 CHECK (require_id_document IN (0,1))",
);
ensureColumn(
  "transfer_rules",
  "cooling_off_days", // Number of days to wait before the transfer can be executed.
  "INTEGER NOT NULL DEFAULT 0 CHECK (cooling_off_days BETWEEN 0 AND 365)",
);
ensureColumn(
  "transfer_rules",
  "requires_admin_execution", // The admin must execute the transfer.
  "INTEGER NOT NULL DEFAULT 0 CHECK (requires_admin_execution IN (0,1))",
);

// New request columns for approval, execution and review times.
ensureColumn(
  "requests",
  "beneficiary_approved", // 1 = the beneficiary approved the request.
  "INTEGER NOT NULL DEFAULT 0 CHECK (beneficiary_approved IN (0,1))",
);
ensureColumn("requests", "beneficiary_approved_by", "INTEGER"); // Who gave the beneficiary approval.
ensureColumn("requests", "beneficiary_approved_at", "TEXT"); // Time of the beneficiary approval.
ensureColumn("requests", "certificate_number", "TEXT"); // Number printed on the transfer certificate.
ensureColumn("requests", "executed_by", "INTEGER"); // Who executed the transfer.
ensureColumn(
  "requests",
  "admin_approved", // 1 = the admin approved the request.
  "INTEGER NOT NULL DEFAULT 0 CHECK (admin_approved IN (0,1))",
);
ensureColumn("users", "session_version", "INTEGER NOT NULL DEFAULT 0"); // Goes up on logout to cancel old sessions.
ensureColumn("requests", "rule_snapshot", "TEXT"); // Copy of the rule that applied at request time, as JSON.
ensureColumn("requests", "reviewed_at", "TEXT"); // Time when the review started.
ensureColumn("requests", "decided_at", "TEXT"); // Time of the final decision.

// Preserve the transfer conditions that applied when older open requests were created.
// Read each open request with no saved snapshot, together with the rules of its asset.
const requestsNeedingRuleSnapshot = db
  .prepare(
    `
  SELECT r.id,
    -- Use 1 when the rule row is missing.
    COALESCE(tr.beneficiary_approval_required,1) AS beneficiary_approval_required,
    -- Use 1 when the rule row is missing.
    COALESCE(tr.lawyer_verification_required,1) AS lawyer_verification_required,
    -- Use 1 when the rule row is missing.
    COALESCE(tr.all_beneficiaries_must_approve,1) AS all_beneficiaries_must_approve,
    -- Use 0 when the rule row is missing.
    COALESCE(tr.require_death_certificate,0) AS require_death_certificate,
    -- Use 0 when the rule row is missing.
    COALESCE(tr.require_id_document,0) AS require_id_document,
    -- Use 0 when the rule row is missing.
    COALESCE(tr.cooling_off_days,0) AS cooling_off_days,
    -- Use 0 when the rule row is missing.
    COALESCE(tr.requires_admin_execution,0) AS requires_admin_execution
  FROM requests r LEFT JOIN transfer_rules tr ON tr.asset_id=r.asset_id
  -- Only open requests without a snapshot.
  WHERE r.rule_snapshot IS NULL AND r.status IN ('Pending','Under Review','Approved')
`,
  )
  .all();
// One prepared statement that only fills rows where the snapshot is still empty.
const saveRequestRuleSnapshot = db.prepare(
  "UPDATE requests SET rule_snapshot=? WHERE id=? AND rule_snapshot IS NULL",
);
for (const row of requestsNeedingRuleSnapshot) {
  const { id, ...snapshot } = row; // Take the id out. The rest is the snapshot object.
  saveRequestRuleSnapshot.run(JSON.stringify(snapshot), id); // Save the rules as JSON text.
}
ensureColumn("audit_logs", "asset_id", "INTEGER REFERENCES assets(id)"); // Log row can point to an asset.
ensureColumn("requests", "admin_approved_by", "INTEGER"); // Who gave the admin approval.
ensureColumn("requests", "admin_approved_at", "TEXT"); // Time of the admin approval.

ensureColumn(
  "asset_beneficiaries",
  "transferred_percentage", // How much of the share was already transferred.
  "REAL NOT NULL DEFAULT 0 CHECK (transferred_percentage >= 0)",
);

// New document columns for uploaded files and verification.
ensureColumn("documents", "request_id", "INTEGER"); // Request that the document belongs to.
ensureColumn("documents", "uploaded_by", "INTEGER"); // User who uploaded the file.
ensureColumn("documents", "original_filename", "TEXT"); // File name that the user saw on their computer.
ensureColumn("documents", "stored_filename", "TEXT"); // New file name on the server.
ensureColumn("documents", "mime_type", "TEXT"); // File type (for example application/pdf).
ensureColumn("documents", "file_size", "INTEGER"); // File size in bytes.
ensureColumn("documents", "verified_by", "INTEGER"); // User who verified the document.
ensureColumn("documents", "verified_at", "TEXT"); // Time of the verification.
ensureColumn("documents", "verification_note", "TEXT"); // Note from the verifier.

// Create the per-beneficiary approval table and the transfer certificate table.
db.exec(`
  -- request_approvals: one decision from one beneficiary about one request.
  CREATE TABLE IF NOT EXISTS request_approvals (
    -- Unique number of the approval row.
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- The request that needs approval.
    request_id INTEGER NOT NULL,
    -- The beneficiary who gives the decision.
    beneficiary_id INTEGER NOT NULL,
    -- Only these three values.
    decision TEXT NOT NULL DEFAULT 'Pending' CHECK (decision IN ('Pending','Approved','Rejected')),
    -- Optional text from the beneficiary.
    note TEXT,
    -- Time of the decision.
    decided_at TEXT,
    -- Remove approvals with their request.
    FOREIGN KEY (request_id) REFERENCES requests(id) ON DELETE CASCADE,
    -- beneficiary_id must be a real user.
    FOREIGN KEY (beneficiary_id) REFERENCES users(id),
    -- One beneficiary gives only one decision per request.
    UNIQUE (request_id, beneficiary_id)
  );

  -- transfer_certificates: the official record made when a transfer is executed.
  CREATE TABLE IF NOT EXISTS transfer_certificates (
    -- Unique number of the certificate.
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- One certificate for each request.
    request_id INTEGER NOT NULL UNIQUE,
    -- Number printed on the certificate. No duplicates.
    certificate_number TEXT NOT NULL UNIQUE,
    -- The asset that was transferred.
    asset_id INTEGER NOT NULL,
    -- The user who gave the share.
    from_owner_id INTEGER NOT NULL,
    -- The user who received the share.
    to_owner_id INTEGER NOT NULL,
    -- Size of the transferred share.
    share_percentage REAL NOT NULL,
    -- Time when the certificate was issued.
    issued_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    -- Hash of the certificate text, to detect later changes.
    content_hash TEXT NOT NULL,
    -- request_id must be a real request.
    FOREIGN KEY (request_id) REFERENCES requests(id),
    -- asset_id must be a real asset.
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    -- from_owner_id must be a real user.
    FOREIGN KEY (from_owner_id) REFERENCES users(id),
    -- to_owner_id must be a real user.
    FOREIGN KEY (to_owner_id) REFERENCES users(id)
  );

  -- Fast "approvals of this request" lookups.
  CREATE INDEX IF NOT EXISTS idx_request_approvals_request ON request_approvals(request_id);
  -- Fast "approvals of this beneficiary" lookups.
  CREATE INDEX IF NOT EXISTS idx_request_approvals_beneficiary ON request_approvals(beneficiary_id);
  -- Fast "documents of this request" lookups.
  CREATE INDEX IF NOT EXISTS idx_documents_request ON documents(request_id);
`);

// Backfill independent approvals for older open requests using their saved rule snapshot.
// Read all open requests.
const openRequestsForApprovalBackfill = db
  .prepare(
    `
  SELECT id, asset_id, beneficiary_id, rule_snapshot
  -- Only open requests.
  FROM requests WHERE status IN ('Pending','Under Review','Approved')
`,
  )
  .all();
// One prepared statement that adds an approval row and ignores pairs that already exist.
const addLegacyApproval = db.prepare(
  "INSERT OR IGNORE INTO request_approvals(request_id,beneficiary_id) VALUES(?,?)",
);
for (const request of openRequestsForApprovalBackfill) {
  let snapshot;
  try {
    snapshot = JSON.parse(request.rule_snapshot || "{}"); // Read the saved rules from the JSON text.
  } catch (_) {
    snapshot = {}; // Bad JSON: use an empty object so the loop can go on.
  }
  if (!snapshot.beneficiary_approval_required) continue; // No approval needed: skip this request.
  // Find the other beneficiaries of the same asset (not the one who sent the request).
  const coBeneficiaries = db
    .prepare(
      "SELECT beneficiary_id FROM asset_beneficiaries WHERE asset_id=? AND beneficiary_id<>?",
    )
    .all(request.asset_id, request.beneficiary_id);
  // Add one "Pending" approval row for each of them.
  for (const coBeneficiary of coBeneficiaries)
    addLegacyApproval.run(request.id, coBeneficiary.beneficiary_id);
}

// Count the total transferred share for each asset and receiver.
const legacyTransfers = db
  .prepare(
    `
  SELECT asset_id, to_owner_id, SUM(share_percentage) AS total
  FROM asset_transfers GROUP BY asset_id, to_owner_id
`,
  )
  .all();
for (const transfer of legacyTransfers) {
  // Copy that total into asset_beneficiaries.transferred_percentage for old transfers.
  // MIN(share_percentage, ?) stops the value from going above the share size.
  db.prepare(
    `
    UPDATE asset_beneficiaries SET transferred_percentage = MIN(share_percentage, ?)
    WHERE asset_id = ? AND beneficiary_id = ?
  `,
  ).run(Number(transfer.total), transfer.asset_id, transfer.to_owner_id);
}

console.log("LEGACY database initialized successfully!"); // Tell the console that the database is ready.

module.exports = db; // Export the database connection so other files can use it.

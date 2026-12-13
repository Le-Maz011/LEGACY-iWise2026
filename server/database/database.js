/* این فایل بخشی از LEGACY است. اول روند اصلی و تابع‌های مرتبط را بخوانید؛ اعتبارسنجی، بررسی نقش‌ها و کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
const { DatabaseSync } = require("node:sqlite");
const path = require("path");

const db = new DatabaseSync(
  process.env.LEGACY_DB_PATH || path.join(__dirname, "legacy.db"),
);

db.exec("PRAGMA foreign_keys = ON");

// ========================================
// Create database tables
// ========================================

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (
  role IN ('owner', 'beneficiary', 'lawyer', 'admin')
),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    asset_type TEXT NOT NULL,
    description TEXT,
    estimated_value REAL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS owner_beneficiaries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id INTEGER NOT NULL,
    beneficiary_id INTEGER NOT NULL,
    FOREIGN KEY (owner_id) REFERENCES users(id),
    FOREIGN KEY (beneficiary_id) REFERENCES users(id),
    UNIQUE (owner_id, beneficiary_id)
  );

  CREATE TABLE IF NOT EXISTS asset_beneficiaries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_id INTEGER NOT NULL,
    beneficiary_id INTEGER NOT NULL,
    share_percentage REAL NOT NULL CHECK (
      share_percentage > 0 AND share_percentage <= 100
    ),
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    FOREIGN KEY (beneficiary_id) REFERENCES users(id),
    UNIQUE (asset_id, beneficiary_id)
  );

  CREATE TABLE IF NOT EXISTS transfer_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_id INTEGER NOT NULL UNIQUE,
    beneficiary_approval_required INTEGER NOT NULL DEFAULT 1
      CHECK (beneficiary_approval_required IN (0, 1)),
    lawyer_verification_required INTEGER NOT NULL DEFAULT 1
      CHECK (lawyer_verification_required IN (0, 1)),
    FOREIGN KEY (asset_id) REFERENCES assets(id)
  );

  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_id INTEGER NOT NULL,
    beneficiary_id INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (
      status IN (
        'Pending',
        'Under Review',
        'Approved',
        'Executed',
        'Rejected'
      )
    ),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    FOREIGN KEY (beneficiary_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    action TEXT NOT NULL,
    details TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS asset_lawyers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_id INTEGER NOT NULL,
    lawyer_id INTEGER NOT NULL,
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    FOREIGN KEY (lawyer_id) REFERENCES users(id),
    UNIQUE (asset_id, lawyer_id)
  );

  CREATE TABLE IF NOT EXISTS beneficiary_invitations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    beneficiary_id INTEGER NOT NULL UNIQUE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    FOREIGN KEY (beneficiary_id) REFERENCES users(id)
      ON DELETE CASCADE
  );
    CREATE TABLE IF NOT EXISTS asset_ownership (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_id INTEGER NOT NULL,
    owner_id INTEGER NOT NULL,
    share_percentage REAL NOT NULL CHECK (
      share_percentage > 0 AND share_percentage <= 100
    ),
    acquired_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    FOREIGN KEY (owner_id) REFERENCES users(id),
    UNIQUE (asset_id, owner_id)
  );

  CREATE TABLE IF NOT EXISTS asset_transfers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_id INTEGER NOT NULL UNIQUE,
    asset_id INTEGER NOT NULL,
    from_owner_id INTEGER NOT NULL,
    to_owner_id INTEGER NOT NULL,
    share_percentage REAL NOT NULL CHECK (
      share_percentage > 0 AND share_percentage <= 100
    ),
    executed_by INTEGER NOT NULL,
    executed_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (request_id) REFERENCES requests(id),
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    FOREIGN KEY (from_owner_id) REFERENCES users(id),
    FOREIGN KEY (to_owner_id) REFERENCES users(id),
    FOREIGN KEY (executed_by) REFERENCES users(id)
  );
`);

// ========================================
// Restore four-role users table support
// ========================================

const usersTable = db
  .prepare(
    `
  SELECT sql FROM sqlite_master
  WHERE type = 'table' AND name = 'users'
`,
  )
  .get();

if (usersTable && !usersTable.sql.includes("'admin'")) {
  console.log("Migrating users table to support administrators...");
  db.exec("PRAGMA foreign_keys = OFF");
  try {
    db.exec("BEGIN IMMEDIATE");
    db.exec(`
      CREATE TABLE users_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (
          role IN ('owner', 'beneficiary', 'lawyer', 'admin')
        ),
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      INSERT INTO users_new (id, full_name, email, password_hash, role, created_at)
      SELECT id, full_name, email, password_hash, role, created_at FROM users;
      DROP TABLE users;
      ALTER TABLE users_new RENAME TO users;
    `);
    db.exec("COMMIT");
    console.log(
      "Four-role users migration completed without changing existing roles.",
    );
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch (_) {}
    throw error;
  } finally {
    db.exec("PRAGMA foreign_keys = ON");
  }
}
// ========================================
// Initialize asset ownership
// ========================================

// Automatically give newly created assets 100% ownership
// under their initial owner.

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
      NEW.id,
      NEW.owner_id,
      100
    );
  END;
`);

// Give existing assets their initial ownership records.
// Do not overwrite assets that already have ownership records.

db.exec(`
  INSERT INTO asset_ownership (
    asset_id,
    owner_id,
    share_percentage
  )
  SELECT
    a.id,
    a.owner_id,
    100
  FROM assets a
  WHERE NOT EXISTS (
    SELECT 1
    FROM asset_ownership ao
    WHERE ao.asset_id = a.id
  );
`);

// Ownership lookup index

db.exec(`
  CREATE INDEX IF NOT EXISTS idx_asset_ownership_asset
  ON asset_ownership(asset_id);

  CREATE INDEX IF NOT EXISTS idx_asset_ownership_owner
  ON asset_ownership(owner_id);

  CREATE INDEX IF NOT EXISTS idx_asset_transfers_asset
  ON asset_transfers(asset_id);
`);

// ========================================
// Request table migrations
// ========================================

const requestColumns = db.prepare("PRAGMA table_info(requests)").all();

const existingRequestColumns = requestColumns.map((column) => column.name);

if (!existingRequestColumns.includes("message")) {
  db.exec("ALTER TABLE requests ADD COLUMN message TEXT");
}

if (!existingRequestColumns.includes("owner_note")) {
  db.exec("ALTER TABLE requests ADD COLUMN owner_note TEXT");
}

if (!existingRequestColumns.includes("lawyer_note")) {
  db.exec("ALTER TABLE requests ADD COLUMN lawyer_note TEXT");
}

if (!existingRequestColumns.includes("lawyer_verified")) {
  db.exec(`
    ALTER TABLE requests
    ADD COLUMN lawyer_verified INTEGER DEFAULT 0
  `);
}

if (!existingRequestColumns.includes("updated_at")) {
  db.exec(`
    ALTER TABLE requests
    ADD COLUMN updated_at TEXT
  `);
}

// ========================================
// Recover existing beneficiary relationships
// ========================================

db.exec(`
  INSERT OR IGNORE INTO owner_beneficiaries (
    owner_id,
    beneficiary_id
  )
  SELECT
    logs.user_id,
    users.id
  FROM audit_logs logs
  JOIN users
    ON logs.details =
      'Created beneficiary account: ' || users.email
  WHERE logs.action = 'BENEFICIARY_CREATED'
    AND logs.user_id IS NOT NULL
    AND users.role = 'beneficiary';
`);

// ========================================
// Create default rules for existing assets
// ========================================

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

db.exec(`
  CREATE INDEX IF NOT EXISTS idx_assets_owner
  ON assets(owner_id);

  CREATE INDEX IF NOT EXISTS idx_asset_beneficiaries_beneficiary
  ON asset_beneficiaries(beneficiary_id);

  CREATE INDEX IF NOT EXISTS idx_requests_asset
  ON requests(asset_id);

  CREATE INDEX IF NOT EXISTS idx_requests_beneficiary
  ON requests(beneficiary_id);

  CREATE INDEX IF NOT EXISTS idx_requests_status
  ON requests(status);

  CREATE INDEX IF NOT EXISTS idx_asset_lawyers_lawyer
  ON asset_lawyers(lawyer_id);

  CREATE INDEX IF NOT EXISTS idx_audit_logs_user
  ON audit_logs(user_id);
`);

// ========================================
// Document records
// ========================================
db.exec(`
  CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id INTEGER NOT NULL,
    asset_id INTEGER,
    title TEXT NOT NULL,
    document_type TEXT NOT NULL DEFAULT 'Other',
    description TEXT,
    reference_url TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_documents_owner
  ON documents(owner_id);
`);

const documentColumns = db.prepare("PRAGMA table_info(documents)").all();
if (!documentColumns.some((column) => column.name === "asset_id")) {
  db.exec("ALTER TABLE documents ADD COLUMN asset_id INTEGER");
}

db.exec(`
  CREATE INDEX IF NOT EXISTS idx_documents_asset
  ON documents(asset_id);
`);

// ========================================
// CHALLENGE 7 WORKFLOW + DOCUMENT MIGRATIONS
// ========================================
// این تابع بررسی می‌کند ستون موردنیاز در جدول وجود داشته باشد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
function ensureColumn(table, column, definition) {
  const columns = db
    .prepare(`PRAGMA table_info(${table})`)
    .all()
    .map((item) => item.name);
  if (!columns.includes(column))
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
}

ensureColumn(
  "transfer_rules",
  "all_beneficiaries_must_approve",
  "INTEGER NOT NULL DEFAULT 1 CHECK (all_beneficiaries_must_approve IN (0,1))",
);
ensureColumn(
  "transfer_rules",
  "require_death_certificate",
  "INTEGER NOT NULL DEFAULT 0 CHECK (require_death_certificate IN (0,1))",
);
ensureColumn(
  "transfer_rules",
  "require_id_document",
  "INTEGER NOT NULL DEFAULT 0 CHECK (require_id_document IN (0,1))",
);
ensureColumn(
  "transfer_rules",
  "cooling_off_days",
  "INTEGER NOT NULL DEFAULT 0 CHECK (cooling_off_days BETWEEN 0 AND 365)",
);
ensureColumn(
  "transfer_rules",
  "requires_admin_execution",
  "INTEGER NOT NULL DEFAULT 0 CHECK (requires_admin_execution IN (0,1))",
);

ensureColumn(
  "requests",
  "beneficiary_approved",
  "INTEGER NOT NULL DEFAULT 0 CHECK (beneficiary_approved IN (0,1))",
);
ensureColumn("requests", "beneficiary_approved_by", "INTEGER");
ensureColumn("requests", "beneficiary_approved_at", "TEXT");
ensureColumn("requests", "certificate_number", "TEXT");
ensureColumn("requests", "executed_by", "INTEGER");
ensureColumn(
  "requests",
  "admin_approved",
  "INTEGER NOT NULL DEFAULT 0 CHECK (admin_approved IN (0,1))",
);
ensureColumn("users", "session_version", "INTEGER NOT NULL DEFAULT 0");
ensureColumn("requests", "rule_snapshot", "TEXT");
ensureColumn("requests", "reviewed_at", "TEXT");
ensureColumn("requests", "decided_at", "TEXT");

// Preserve the transfer conditions that applied when older open requests were created.
const requestsNeedingRuleSnapshot = db
  .prepare(
    `
  SELECT r.id,
    COALESCE(tr.beneficiary_approval_required,1) AS beneficiary_approval_required,
    COALESCE(tr.lawyer_verification_required,1) AS lawyer_verification_required,
    COALESCE(tr.all_beneficiaries_must_approve,1) AS all_beneficiaries_must_approve,
    COALESCE(tr.require_death_certificate,0) AS require_death_certificate,
    COALESCE(tr.require_id_document,0) AS require_id_document,
    COALESCE(tr.cooling_off_days,0) AS cooling_off_days,
    COALESCE(tr.requires_admin_execution,0) AS requires_admin_execution
  FROM requests r LEFT JOIN transfer_rules tr ON tr.asset_id=r.asset_id
  WHERE r.rule_snapshot IS NULL AND r.status IN ('Pending','Under Review','Approved')
`,
  )
  .all();
const saveRequestRuleSnapshot = db.prepare(
  "UPDATE requests SET rule_snapshot=? WHERE id=? AND rule_snapshot IS NULL",
);
for (const row of requestsNeedingRuleSnapshot) {
  const { id, ...snapshot } = row;
  saveRequestRuleSnapshot.run(JSON.stringify(snapshot), id);
}
ensureColumn("audit_logs", "asset_id", "INTEGER REFERENCES assets(id)");
ensureColumn("requests", "admin_approved_by", "INTEGER");
ensureColumn("requests", "admin_approved_at", "TEXT");

ensureColumn(
  "asset_beneficiaries",
  "transferred_percentage",
  "REAL NOT NULL DEFAULT 0 CHECK (transferred_percentage >= 0)",
);

ensureColumn("documents", "request_id", "INTEGER");
ensureColumn("documents", "uploaded_by", "INTEGER");
ensureColumn("documents", "original_filename", "TEXT");
ensureColumn("documents", "stored_filename", "TEXT");
ensureColumn("documents", "mime_type", "TEXT");
ensureColumn("documents", "file_size", "INTEGER");
ensureColumn("documents", "verified_by", "INTEGER");
ensureColumn("documents", "verified_at", "TEXT");
ensureColumn("documents", "verification_note", "TEXT");

db.exec(`
  CREATE TABLE IF NOT EXISTS request_approvals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_id INTEGER NOT NULL,
    beneficiary_id INTEGER NOT NULL,
    decision TEXT NOT NULL DEFAULT 'Pending' CHECK (decision IN ('Pending','Approved','Rejected')),
    note TEXT,
    decided_at TEXT,
    FOREIGN KEY (request_id) REFERENCES requests(id) ON DELETE CASCADE,
    FOREIGN KEY (beneficiary_id) REFERENCES users(id),
    UNIQUE (request_id, beneficiary_id)
  );

  CREATE TABLE IF NOT EXISTS transfer_certificates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_id INTEGER NOT NULL UNIQUE,
    certificate_number TEXT NOT NULL UNIQUE,
    asset_id INTEGER NOT NULL,
    from_owner_id INTEGER NOT NULL,
    to_owner_id INTEGER NOT NULL,
    share_percentage REAL NOT NULL,
    issued_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    content_hash TEXT NOT NULL,
    FOREIGN KEY (request_id) REFERENCES requests(id),
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    FOREIGN KEY (from_owner_id) REFERENCES users(id),
    FOREIGN KEY (to_owner_id) REFERENCES users(id)
  );

  CREATE INDEX IF NOT EXISTS idx_request_approvals_request ON request_approvals(request_id);
  CREATE INDEX IF NOT EXISTS idx_request_approvals_beneficiary ON request_approvals(beneficiary_id);
  CREATE INDEX IF NOT EXISTS idx_documents_request ON documents(request_id);
`);

// Backfill independent approvals for older open requests using their saved rule snapshot.
const openRequestsForApprovalBackfill = db
  .prepare(
    `
  SELECT id, asset_id, beneficiary_id, rule_snapshot
  FROM requests WHERE status IN ('Pending','Under Review','Approved')
`,
  )
  .all();
const addLegacyApproval = db.prepare(
  "INSERT OR IGNORE INTO request_approvals(request_id,beneficiary_id) VALUES(?,?)",
);
for (const request of openRequestsForApprovalBackfill) {
  let snapshot;
  try {
    snapshot = JSON.parse(request.rule_snapshot || "{}");
  } catch (_) {
    snapshot = {};
  }
  if (!snapshot.beneficiary_approval_required) continue;
  const coBeneficiaries = db
    .prepare(
      "SELECT beneficiary_id FROM asset_beneficiaries WHERE asset_id=? AND beneficiary_id<>?",
    )
    .all(request.asset_id, request.beneficiary_id);
  for (const coBeneficiary of coBeneficiaries)
    addLegacyApproval.run(request.id, coBeneficiary.beneficiary_id);
}

const legacyTransfers = db
  .prepare(
    `
  SELECT asset_id, to_owner_id, SUM(share_percentage) AS total
  FROM asset_transfers GROUP BY asset_id, to_owner_id
`,
  )
  .all();
for (const transfer of legacyTransfers) {
  db.prepare(
    `
    UPDATE asset_beneficiaries SET transferred_percentage = MIN(share_percentage, ?)
    WHERE asset_id = ? AND beneficiary_id = ?
  `,
  ).run(Number(transfer.total), transfer.asset_id, transfer.to_owner_id);
}

console.log("LEGACY database initialized successfully!");

module.exports = db;

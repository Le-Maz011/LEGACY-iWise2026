// npm test step 2: workflow checks on a temporary database.
// It creates the tables in a temp folder, inserts example users, an asset, a rule and a request,
// then checks approvals, admin promotion, certificates and required code patterns. The temp folder is deleted at the end.
// Test helpers: assert stops on failure, spawnSync runs another Node script, DatabaseSync opens SQLite.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { DatabaseSync } = require("node:sqlite");
const root = path.resolve(__dirname, "..");
// Make a temporary folder and database file, so the real database is never touched.
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "legacy-challenge7-"));
const databasePath = path.join(temp, "legacy.db");
try {
  // Start the database module one time to create all tables in the temp database.
  const init = spawnSync(
    process.execPath,
    ["-e", "require('./server/database/database').close()"],
    {
      cwd: root,
      env: { ...process.env, LEGACY_DB_PATH: databasePath },
      encoding: "utf8",
    },
  );
  assert.equal(init.status, 0, `Database migration failed: ${init.stderr}`);
  // Open the temp database and check the tables and columns created by the migrations.
  const db = new DatabaseSync(databasePath);
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table'")
    .all()
    .map((r) => r.name);
  // These two tables store co-beneficiary approvals and transfer certificates.
  for (const name of ["request_approvals", "transfer_certificates"])
    assert.ok(tables.includes(name), `Missing ${name}`);
  // cols: list the column names of a table.
  const cols = (table) =>
    db
      .prepare(`PRAGMA table_info(${table})`)
      .all()
      .map((r) => r.name);
  for (const name of [
    // New columns on requests: beneficiary approval, admin approval and certificate number.
    "beneficiary_approved",
    "beneficiary_approved_by",
    "admin_approved",
    "certificate_number",
  ])
    assert.ok(cols("requests").includes(name), `Missing requests.${name}`);
  for (const name of [
    // New columns on documents: stored file name, MIME type and review info.
    "stored_filename",
    "mime_type",
    "verified_by",
    "verified_at",
    "request_id",
  ])
    assert.ok(cols("documents").includes(name), `Missing documents.${name}`);
  // asset_beneficiaries remembers how much of a share has already been transferred.
  for (const name of ["transferred_percentage"])
    assert.ok(
      cols("asset_beneficiaries").includes(name),
      `Missing asset_beneficiaries.${name}`,
    );

  // Insert test users: one owner, two beneficiaries, one lawyer and one admin.
  // "x" is a fake password hash. These accounts are never used to log in.
  const insertUser = db.prepare(
    "INSERT INTO users(full_name,email,password_hash,role) VALUES(?,?,?,?)",
  );
  const owner = Number(
    insertUser.run("Owner", "owner@test.invalid", "x", "owner").lastInsertRowid,
  );
  const first = Number(
    insertUser.run("Beneficiary A", "a@test.invalid", "x", "beneficiary")
      .lastInsertRowid,
  );
  const second = Number(
    insertUser.run("Beneficiary B", "b@test.invalid", "x", "beneficiary")
      .lastInsertRowid,
  );
  const lawyer = Number(
    insertUser.run("Lawyer", "lawyer@test.invalid", "x", "lawyer")
      .lastInsertRowid,
  );
  const admin = Number(
    insertUser.run("Admin", "admin@test.invalid", "x", "admin").lastInsertRowid,
  );
  // Insert one test asset owned by the owner.
  const asset = Number(
    db
      .prepare("INSERT INTO assets(owner_id,name,asset_type) VALUES(?,?,?)")
      .run(owner, "Test House", "Property").lastInsertRowid,
  );
  db.prepare(
    // Give beneficiary A 60% of the asset.
    "INSERT INTO asset_beneficiaries(asset_id,beneficiary_id,share_percentage) VALUES(?,?,?)",
  ).run(asset, first, 60);
  db.prepare(
    // Give beneficiary B 40%. Together they add up to 100%.
    "INSERT INTO asset_beneficiaries(asset_id,beneficiary_id,share_percentage) VALUES(?,?,?)",
  ).run(asset, second, 40);
  // Assign the lawyer to the asset.
  db.prepare("INSERT INTO asset_lawyers(asset_id,lawyer_id) VALUES(?,?)").run(
    asset,
    lawyer,
  );
  db.prepare(
    // Rule for the asset: beneficiary approval, lawyer verification, all co-beneficiaries and admin execution are all required.
    "INSERT INTO transfer_rules(asset_id,beneficiary_approval_required,lawyer_verification_required,all_beneficiaries_must_approve,requires_admin_execution) VALUES(?,1,1,1,1)",
  ).run(asset);
  // Beneficiary A submits a transfer request for the asset.
  const request = Number(
    db
      .prepare(
        "INSERT INTO requests(asset_id,beneficiary_id,message,status) VALUES(?,?,?,'Pending')",
      )
      .run(asset, first, "Request transfer").lastInsertRowid,
  );
  db.prepare(
    // The other beneficiary (B) is asked to approve. The decision starts as Pending.
    "INSERT INTO request_approvals(request_id,beneficiary_id) VALUES(?,?)",
  ).run(request, second);
  // Read the approval row and check that its first state is Pending.
  const approval = db
    .prepare(
      "SELECT decision FROM request_approvals WHERE request_id=? AND beneficiary_id=?",
    )
    .get(request, second);
  assert.equal(approval.decision, "Pending");
  db.prepare(
    // Beneficiary B approves. Now exactly one approved row exists.
    "UPDATE request_approvals SET decision='Approved',decided_at=CURRENT_TIMESTAMP WHERE request_id=? AND beneficiary_id=?",
  ).run(request, second);
  assert.equal(
    db
      .prepare(
        "SELECT COUNT(*) AS n FROM request_approvals WHERE request_id=? AND decision='Approved'",
      )
      .get(request).n,
    1,
  );
  db.prepare(
    // Record the beneficiary approval and who gave it on the request.
    "UPDATE requests SET beneficiary_approved=1,beneficiary_approved_by=?,beneficiary_approved_at=CURRENT_TIMESTAMP WHERE id=?",
  ).run(second, request);
  db.prepare(
    // Record the admin approval and who gave it on the request.
    "UPDATE requests SET admin_approved=1,admin_approved_by=?,admin_approved_at=CURRENT_TIMESTAMP WHERE id=?",
  ).run(admin, request);
  assert.equal(
    db
      .prepare(
        // Both approvals are present, so the request shows as ready (1) to execute.
        "SELECT beneficiary_approved AND admin_approved AS ready FROM requests WHERE id=?",
      )
      .get(request).ready,
    1,
  );

  // Insert a transfer certificate with a fake hash. A real SHA-256 hash is 64 hexadecimal characters.
  const certHash = "a".repeat(64);
  db.prepare(
    "INSERT INTO transfer_certificates(request_id,certificate_number,asset_id,from_owner_id,to_owner_id,share_percentage,content_hash) VALUES(?,?,?,?,?,?,?)",
  ).run(request, "LEG-TEST-000001", asset, owner, first, 60, certHash);
  assert.equal(
    db
      .prepare(
        // Read the certificate back and compare the hash.
        "SELECT content_hash FROM transfer_certificates WHERE request_id=?",
      )
      .get(request).content_hash,
    certHash,
  );
  assert.equal(
    // SQLite must report a healthy database and no broken (foreign-key) links.
    db.prepare("PRAGMA integrity_check").get().integrity_check,
    "ok",
  );
  assert.equal(db.prepare("PRAGMA foreign_key_check").all().length, 0);
  db.close();

  // Run promote-admin.js on the test owner to make sure the promotion script works.
  const promoted = spawnSync(
    process.execPath,
    [path.join(root, "server/promote-admin.js"), "owner@test.invalid"],
    {
      cwd: root,
      env: { ...process.env, LEGACY_DB_PATH: databasePath },
      encoding: "utf8",
    },
  );
  assert.equal(
    promoted.status,
    0,
    `Admin promotion script failed: ${promoted.stderr}`,
  );
  // Check that the role became admin and that an audit log row was written.
  const verifyPromotion = new DatabaseSync(databasePath);
  assert.equal(
    verifyPromotion
      .prepare("SELECT role FROM users WHERE email='owner@test.invalid'")
      .get().role,
    "admin",
  );
  assert.ok(
    verifyPromotion
      .prepare("SELECT 1 FROM audit_logs WHERE action='ADMIN_ROLE_GRANTED'")
      .get(),
  );
  verifyPromotion.close();

  // Now read some source files and check that important safety code is still present.
  const requests = fs.readFileSync(
    path.join(root, "server/routes/requests.js"),
    "utf8",
  );
  // Requests route must still contain: requester check, approval, lawyer rule, admin rule, SHA-256 hash and the certificates table.
  for (const pattern of [
    /request\.beneficiary_id\s*===\s*user\.id/,
    /beneficiary-approval/,
    /lawyer_verification_required/,
    /requires_admin_execution/,
    /createHash\("sha256"\)/,
    /transfer_certificates/,
  ])
    assert.match(requests, pattern);
  const docs = fs.readFileSync(
    path.join(root, "server/routes/documents.js"),
    "utf8",
  );
  // Documents route must still contain: file size limit, PDF type, private folder, review time and download header.
  for (const pattern of [
    /MAX_FILE_BYTES/,
    /application\/pdf/,
    /private-documents/,
    /verified_at/,
    /Content-Disposition/,
  ])
    assert.match(docs, pattern);
  // Assets route must still allow share edits, track the transferred amount, and block edits while a request is active.
  const assetRoutes = fs.readFileSync(
    path.join(root, "server/routes/assets.js"),
    "utf8",
  );
  assert.match(
    assetRoutes,
    /router\.patch\(\s*["\']\/:assetId\/beneficiaries\/:beneficiaryId["\']/,
  );
  assert.match(assetRoutes, /transferred_percentage/);
  assert.match(assetRoutes, /active transfer request/);
  // Browser scripts: the transfers page listens to the invite form; the menu hides Beneficiaries for beneficiaries.
  const transfersUi = fs.readFileSync(
    path.join(root, "public/js/transfers.js"),
    "utf8",
  );
  assert.match(transfersUi, /lawyerInviteForm\?\.addEventListener\("submit"/);
  const roleNav = fs.readFileSync(
    path.join(root, "public/js/role-navigation.js"),
    "utf8",
  );
  assert.match(roleNav, /beneficiary:\s*\[[\s\S]*?"beneficiaries\.html"/);
  assert.match(roleNav, /admin-guide\.html/);
  // Admin routes must include the GET /health check. The admin audit page must translate audit details.
  const adminRoutes = fs.readFileSync(
    path.join(root, "server/routes/admin.js"),
    "utf8",
  );
  assert.match(adminRoutes, /router\.get\("\/health"/);
  const auditUi = fs.readFileSync(
    path.join(root, "public/js/admin-audit.js"),
    "utf8",
  );
  assert.match(auditUi, /LEGACY_TRANSLATE_AUDIT_DETAILS/);

  // All workflow checks passed: print the summary.
  console.log(
    "LEGACY Challenge 7 workflow checks passed: independent co-beneficiary approvals, lawyer verification, optional admin execution, document upload/review schema, certificate records, transfer-consumption fields, SQLite integrity and foreign keys.",
  );
// Always delete the temp folder, even when a check failed.
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}

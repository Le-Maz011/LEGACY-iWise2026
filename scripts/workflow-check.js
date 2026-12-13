const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { DatabaseSync } = require("node:sqlite");
const root = path.resolve(__dirname, "..");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "legacy-challenge7-"));
const databasePath = path.join(temp, "legacy.db");
try {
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
  const db = new DatabaseSync(databasePath);
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table'")
    .all()
    .map((r) => r.name);
  for (const name of ["request_approvals", "transfer_certificates"])
    assert.ok(tables.includes(name), `Missing ${name}`);
  const cols = (table) =>
    db
      .prepare(`PRAGMA table_info(${table})`)
      .all()
      .map((r) => r.name);
  for (const name of [
    "beneficiary_approved",
    "beneficiary_approved_by",
    "admin_approved",
    "certificate_number",
  ])
    assert.ok(cols("requests").includes(name), `Missing requests.${name}`);
  for (const name of [
    "stored_filename",
    "mime_type",
    "verified_by",
    "verified_at",
    "request_id",
  ])
    assert.ok(cols("documents").includes(name), `Missing documents.${name}`);
  for (const name of ["transferred_percentage"])
    assert.ok(
      cols("asset_beneficiaries").includes(name),
      `Missing asset_beneficiaries.${name}`,
    );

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
  const asset = Number(
    db
      .prepare("INSERT INTO assets(owner_id,name,asset_type) VALUES(?,?,?)")
      .run(owner, "Test House", "Property").lastInsertRowid,
  );
  db.prepare(
    "INSERT INTO asset_beneficiaries(asset_id,beneficiary_id,share_percentage) VALUES(?,?,?)",
  ).run(asset, first, 60);
  db.prepare(
    "INSERT INTO asset_beneficiaries(asset_id,beneficiary_id,share_percentage) VALUES(?,?,?)",
  ).run(asset, second, 40);
  db.prepare("INSERT INTO asset_lawyers(asset_id,lawyer_id) VALUES(?,?)").run(
    asset,
    lawyer,
  );
  db.prepare(
    "INSERT INTO transfer_rules(asset_id,beneficiary_approval_required,lawyer_verification_required,all_beneficiaries_must_approve,requires_admin_execution) VALUES(?,1,1,1,1)",
  ).run(asset);
  const request = Number(
    db
      .prepare(
        "INSERT INTO requests(asset_id,beneficiary_id,message,status) VALUES(?,?,?,'Pending')",
      )
      .run(asset, first, "Request transfer").lastInsertRowid,
  );
  db.prepare(
    "INSERT INTO request_approvals(request_id,beneficiary_id) VALUES(?,?)",
  ).run(request, second);
  const approval = db
    .prepare(
      "SELECT decision FROM request_approvals WHERE request_id=? AND beneficiary_id=?",
    )
    .get(request, second);
  assert.equal(approval.decision, "Pending");
  db.prepare(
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
    "UPDATE requests SET beneficiary_approved=1,beneficiary_approved_by=?,beneficiary_approved_at=CURRENT_TIMESTAMP WHERE id=?",
  ).run(second, request);
  db.prepare(
    "UPDATE requests SET admin_approved=1,admin_approved_by=?,admin_approved_at=CURRENT_TIMESTAMP WHERE id=?",
  ).run(admin, request);
  assert.equal(
    db
      .prepare(
        "SELECT beneficiary_approved AND admin_approved AS ready FROM requests WHERE id=?",
      )
      .get(request).ready,
    1,
  );

  const certHash = "a".repeat(64);
  db.prepare(
    "INSERT INTO transfer_certificates(request_id,certificate_number,asset_id,from_owner_id,to_owner_id,share_percentage,content_hash) VALUES(?,?,?,?,?,?,?)",
  ).run(request, "LEG-TEST-000001", asset, owner, first, 60, certHash);
  assert.equal(
    db
      .prepare(
        "SELECT content_hash FROM transfer_certificates WHERE request_id=?",
      )
      .get(request).content_hash,
    certHash,
  );
  assert.equal(
    db.prepare("PRAGMA integrity_check").get().integrity_check,
    "ok",
  );
  assert.equal(db.prepare("PRAGMA foreign_key_check").all().length, 0);
  db.close();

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

  const requests = fs.readFileSync(
    path.join(root, "server/routes/requests.js"),
    "utf8",
  );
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
  for (const pattern of [
    /MAX_FILE_BYTES/,
    /application\/pdf/,
    /private-documents/,
    /verified_at/,
    /Content-Disposition/,
  ])
    assert.match(docs, pattern);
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

  console.log(
    "LEGACY Challenge 7 workflow checks passed: independent co-beneficiary approvals, lawyer verification, optional admin execution, document upload/review schema, certificate records, transfer-consumption fields, SQLite integrity and foreign keys.",
  );
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}

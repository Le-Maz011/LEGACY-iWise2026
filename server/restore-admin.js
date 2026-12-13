require("dotenv").config();
const db = require("./database/database");
const adminId = Number(process.env.LEGACY_ADMIN_ID || 4);
const expectedEmail = String(process.env.LEGACY_ADMIN_EMAIL || "")
  .trim()
  .toLowerCase();
try {
  if (!expectedEmail)
    throw new Error(
      "Set LEGACY_ADMIN_EMAIL in your local .env before running this script.",
    );
  const user = db
    .prepare("SELECT id,email,role FROM users WHERE id=?")
    .get(adminId);
  if (
    !user ||
    user.email.toLowerCase() !== expectedEmail ||
    user.role !== "owner"
  ) {
    throw new Error("Safety check failed. No account was changed.");
  }
  db.exec("BEGIN IMMEDIATE");
  db.prepare(
    "UPDATE users SET role='admin', session_version=session_version+1 WHERE id=?",
  ).run(adminId);
  db.prepare(
    "INSERT INTO audit_logs (user_id,action,details) VALUES (?,?,?)",
  ).run(
    adminId,
    "ADMIN_ROLE_RESTORED",
    "Original administrator role restored after schema migration.",
  );
  db.exec("COMMIT");
  console.log("Original administrator account restored successfully.");
} catch (error) {
  try {
    db.exec("ROLLBACK");
  } catch (_) {}
  console.error(error.message);
  process.exitCode = 1;
} finally {
  db.close();
}

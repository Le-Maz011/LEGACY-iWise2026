// One-time recovery script: give the admin role back to the original administrator account.
// It reads LEGACY_ADMIN_ID and LEGACY_ADMIN_EMAIL from the local .env file.
require("dotenv").config(); // Load the variables from the .env file into process.env.
const db = require("./database/database"); // The shared SQLite database connection.
const adminId = Number(process.env.LEGACY_ADMIN_ID || 4); // Account id to restore. Default is 4.
const expectedEmail = String(process.env.LEGACY_ADMIN_EMAIL || "") // Email from .env. Use "" when missing.
  .trim() // Remove spaces at the start and end.
  .toLowerCase(); // Compare emails in lowercase.
try {
  if (!expectedEmail)
    // Stop early: without the expected email, the safety check cannot run.
    throw new Error(
      "Set LEGACY_ADMIN_EMAIL in your local .env before running this script.",
    );
  // Read the account that has this id.
  const user = db
    .prepare("SELECT id,email,role FROM users WHERE id=?")
    .get(adminId);
  // Safety check: the account must exist, have the expected email and still be an owner.
  // This stops the script from changing the wrong account.
  if (
    !user ||
    user.email.toLowerCase() !== expectedEmail ||
    user.role !== "owner"
  ) {
    throw new Error("Safety check failed. No account was changed.");
  }
  db.exec("BEGIN IMMEDIATE"); // Start one transaction: all changes succeed or none do.
  // Set the admin role and bump session_version to cancel old sessions.
  db.prepare(
    "UPDATE users SET role='admin', session_version=session_version+1 WHERE id=?",
  ).run(adminId);
  // Write the action to the audit log.
  db.prepare(
    "INSERT INTO audit_logs (user_id,action,details) VALUES (?,?,?)",
  ).run(
    adminId,
    "ADMIN_ROLE_RESTORED",
    "Original administrator role restored after schema migration.",
  );
  db.exec("COMMIT"); // Save both changes.
  console.log("Original administrator account restored successfully.");
} catch (error) {
  // On any error, undo the change and show the error message only.
  try {
    db.exec("ROLLBACK");
  } catch (_) {}
  console.error(error.message);
  process.exitCode = 1; // Exit code 1 means the script did not succeed.
} finally {
  db.close(); // Always close the database file before the script ends.
}

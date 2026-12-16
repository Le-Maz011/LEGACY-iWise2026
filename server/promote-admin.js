// Command-line script: make an existing account an administrator.
// Usage: node server/promote-admin.js <existing-account-email>
// It runs directly in the terminal. The server does not need to be started.
const db = require("./database/database"); // The shared SQLite database connection.
const email = String(process.argv[2] || "") // Read the email argument. Use "" when it is missing.
  .trim() // Remove spaces at the start and end.
  .toLowerCase(); // Emails are compared in lowercase.
// The email must have a simple valid shape.
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Usage: node server/promote-admin.js <existing-account-email>");
  process.exitCode = 2; // Exit code 2 means: wrong or missing argument.
} else {
  // Find the existing account by email, without regard to upper/lower case.
  const user = db
    .prepare("SELECT id,full_name,email,role FROM users WHERE lower(email)=?")
    .get(email);
  if (!user) {
    // This script never creates an account. It only changes an existing one.
    console.error(
      `No existing account was found for ${email}. Register that account first, then run this command again.`,
    );
    process.exitCode = 1; // Exit code 1 means: account not found.
  } else if (user.role === "admin") {
    // Nothing to do.
    console.log(`${user.email} is already an administrator.`);
  } else {
    // All changes happen in one transaction: all succeed or none do.
    db.exec("BEGIN IMMEDIATE");
    try {
      // Set the admin role and bump session_version to cancel old sessions.
      db.prepare(
        "UPDATE users SET role='admin', session_version=session_version+1 WHERE id=?",
      ).run(user.id);
      // Write the action to the audit log.
      db.prepare(
        "INSERT INTO audit_logs(user_id,action,details) VALUES(?,?,?)",
      ).run(
        user.id,
        "ADMIN_ROLE_GRANTED",
        `Administrator role granted to ${user.email} using the local promotion script.`,
      );
      db.exec("COMMIT"); // Save both changes.
      console.log(
        `Administrator role granted to ${user.email} (${user.full_name}). Log out and back in to refresh the session.`,
      );
    } catch (error) {
      // On any error, undo the change so the role and the log stay in step.
      try {
        db.exec("ROLLBACK");
      } catch (_) {}
      throw error; // Show the real error and stop the script.
    }
  }
}
db.close(); // Close the database file before the script ends.

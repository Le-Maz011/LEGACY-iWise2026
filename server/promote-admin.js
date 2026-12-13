const db = require("./database/database");
const email = String(process.argv[2] || "")
  .trim()
  .toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Usage: node server/promote-admin.js <existing-account-email>");
  process.exitCode = 2;
} else {
  const user = db
    .prepare("SELECT id,full_name,email,role FROM users WHERE lower(email)=?")
    .get(email);
  if (!user) {
    console.error(
      `No existing account was found for ${email}. Register that account first, then run this command again.`,
    );
    process.exitCode = 1;
  } else if (user.role === "admin") {
    console.log(`${user.email} is already an administrator.`);
  } else {
    db.exec("BEGIN IMMEDIATE");
    try {
      db.prepare(
        "UPDATE users SET role='admin', session_version=session_version+1 WHERE id=?",
      ).run(user.id);
      db.prepare(
        "INSERT INTO audit_logs(user_id,action,details) VALUES(?,?,?)",
      ).run(
        user.id,
        "ADMIN_ROLE_GRANTED",
        `Administrator role granted to ${user.email} using the local promotion script.`,
      );
      db.exec("COMMIT");
      console.log(
        `Administrator role granted to ${user.email} (${user.full_name}). Log out and back in to refresh the session.`,
      );
    } catch (error) {
      try {
        db.exec("ROLLBACK");
      } catch (_) {}
      throw error;
    }
  }
}
db.close();

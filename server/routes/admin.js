const express = require("express"); // Web server framework. It gives us the Router class.
const db = require("../database/database"); // The shared SQLite database connection.
const { requireRole } = require("../middleware/auth"); // Helper that allows only one role.
const router = express.Router(); // Make a small router for the /api/admin URLs.

// GET /api/admin/overview -> numbers and recent rows for the admin page.
// requireRole("admin") blocks every user who is not an administrator.
router.get("/overview", requireRole("admin"), (req, res) => {
  try {
    // Build one object with the summary numbers for the admin page.
    const stats = {
      users: db.prepare("SELECT COUNT(*) AS n FROM users").get().n, // All users.
      owners: db
        .prepare("SELECT COUNT(*) AS n FROM users WHERE role='owner'")
        .get().n, // Only owners.
      beneficiaries: db
        .prepare("SELECT COUNT(*) AS n FROM users WHERE role='beneficiary'")
        .get().n, // Only beneficiaries.
      lawyers: db
        .prepare("SELECT COUNT(*) AS n FROM users WHERE role='lawyer'")
        .get().n, // Only lawyers.
      assets: db.prepare("SELECT COUNT(*) AS n FROM assets").get().n, // All assets.
      requests: db.prepare("SELECT COUNT(*) AS n FROM requests").get().n, // All requests.
      pending: db
        .prepare(
          "SELECT COUNT(*) AS n FROM requests WHERE status IN ('Pending','Under Review')", // Open requests.
        )
        .get().n,
      executed: db
        .prepare("SELECT COUNT(*) AS n FROM requests WHERE status='Executed'") // Finished transfers.
        .get().n,
      totalValue: db
        .prepare("SELECT COALESCE(SUM(estimated_value),0) AS n FROM assets") // Value of all assets, 0 when empty.
        .get().n,
    };
    // Last 100 users, newest first. Only safe columns: never select password_hash.
    const users = db
      .prepare(
        "SELECT id, full_name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 100",
      )
      .all();
    // Last 100 assets with the full name of the owner. JOIN adds the owner row.
    const assets = db
      .prepare(
        `SELECT a.id, a.name, a.asset_type, a.estimated_value, a.created_at, u.full_name AS owner_name
      FROM assets a JOIN users u ON u.id=a.owner_id ORDER BY a.created_at DESC LIMIT 100`,
      )
      .all();
    // Last 100 requests with the asset name and the beneficiary name.
    const requests = db
      .prepare(
        `SELECT r.id, r.status, r.created_at, r.lawyer_verified,
      a.name AS asset_name, u.full_name AS beneficiary_name
      FROM requests r JOIN assets a ON a.id=r.asset_id JOIN users u ON u.id=r.beneficiary_id
      ORDER BY r.created_at DESC LIMIT 100`,
      )
      .all();
    // Last 30 audit log rows with the user name. LEFT JOIN keeps rows with no user.
    const audit = db
      .prepare(
        `SELECT l.id,l.action,l.details,l.created_at,u.full_name AS user_name
      FROM audit_logs l LEFT JOIN users u ON u.id=l.user_id
      ORDER BY l.created_at DESC,l.id DESC LIMIT 30`,
      )
      .all();
    // Send everything to the page as one JSON object.
    res.json({ stats, users, assets, requests, audit });
  } catch (error) {
    // Any database problem is written to the server log and sent as a 500 error.
    console.error("Administrator overview error:", error);
    res.status(500).json({ message: "Could not load administrator overview." });
  }
});

// GET /api/admin/health -> a quick database health report for the admin page.
router.get("/health", requireRole("admin"), (req, res) => {
  try {
    // PRAGMA integrity_check returns "ok" when the database file is not damaged.
    const integrity =
      db.prepare("PRAGMA integrity_check").get()?.integrity_check || "unknown"; // ?. avoids a crash when the row is empty.
    // PRAGMA foreign_key_check lists rows that point to a missing parent row.
    const foreignKeyViolations = db
      .prepare("PRAGMA foreign_key_check")
      .all().length; // Count how many broken links exist.
    // The newest audit log row, or null when the log is empty.
    const lastActivity =
      db
        .prepare(
          "SELECT action, details, created_at FROM audit_logs ORDER BY created_at DESC, id DESC LIMIT 1",
        )
        .get() || null;
    // Find out which invitation tables exist in this database file.
    const invitationTables = db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name IN ('beneficiary_invitations','lawyer_invitations')",
      )
      .all()
      .map((row) => row.name); // Keep only the table names as text.
    // "healthy" only when the file is fine and no foreign key is broken.
    const status =
      integrity === "ok" && foreignKeyViolations === 0
        ? "healthy"
        : "attention";
    // Send the report to the page.
    res.json({
      status,
      databaseIntegrity: integrity,
      foreignKeyViolations,
      invitationTables,
      lastActivity,
      checkedAt: new Date().toISOString(), // Time of this check in ISO format.
    });
  } catch (error) {
    // Any database problem is written to the server log and sent as a 500 error.
    console.error("Administrator health check error:", error);
    res
      .status(500)
      .json({ message: "Could not complete the system health check." });
  }
});

module.exports = router; // Export the router so server.js can mount it.

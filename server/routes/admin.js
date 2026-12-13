const express = require("express");
const db = require("../database/database");
const { requireRole } = require("../middleware/auth");
const router = express.Router();

router.get("/overview", requireRole("admin"), (req, res) => {
  try {
    const stats = {
      users: db.prepare("SELECT COUNT(*) AS n FROM users").get().n,
      owners: db
        .prepare("SELECT COUNT(*) AS n FROM users WHERE role='owner'")
        .get().n,
      beneficiaries: db
        .prepare("SELECT COUNT(*) AS n FROM users WHERE role='beneficiary'")
        .get().n,
      lawyers: db
        .prepare("SELECT COUNT(*) AS n FROM users WHERE role='lawyer'")
        .get().n,
      assets: db.prepare("SELECT COUNT(*) AS n FROM assets").get().n,
      requests: db.prepare("SELECT COUNT(*) AS n FROM requests").get().n,
      pending: db
        .prepare(
          "SELECT COUNT(*) AS n FROM requests WHERE status IN ('Pending','Under Review')",
        )
        .get().n,
      executed: db
        .prepare("SELECT COUNT(*) AS n FROM requests WHERE status='Executed'")
        .get().n,
      totalValue: db
        .prepare("SELECT COALESCE(SUM(estimated_value),0) AS n FROM assets")
        .get().n,
    };
    const users = db
      .prepare(
        "SELECT id, full_name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 100",
      )
      .all();
    const assets = db
      .prepare(
        `SELECT a.id, a.name, a.asset_type, a.estimated_value, a.created_at, u.full_name AS owner_name
      FROM assets a JOIN users u ON u.id=a.owner_id ORDER BY a.created_at DESC LIMIT 100`,
      )
      .all();
    const requests = db
      .prepare(
        `SELECT r.id, r.status, r.created_at, r.lawyer_verified,
      a.name AS asset_name, u.full_name AS beneficiary_name
      FROM requests r JOIN assets a ON a.id=r.asset_id JOIN users u ON u.id=r.beneficiary_id
      ORDER BY r.created_at DESC LIMIT 100`,
      )
      .all();
    const audit = db
      .prepare(
        `SELECT l.id,l.action,l.details,l.created_at,u.full_name AS user_name
      FROM audit_logs l LEFT JOIN users u ON u.id=l.user_id
      ORDER BY l.created_at DESC,l.id DESC LIMIT 30`,
      )
      .all();
    res.json({ stats, users, assets, requests, audit });
  } catch (error) {
    console.error("Administrator overview error:", error);
    res.status(500).json({ message: "Could not load administrator overview." });
  }
});

router.get("/health", requireRole("admin"), (req, res) => {
  try {
    const integrity =
      db.prepare("PRAGMA integrity_check").get()?.integrity_check || "unknown";
    const foreignKeyViolations = db
      .prepare("PRAGMA foreign_key_check")
      .all().length;
    const lastActivity =
      db
        .prepare(
          "SELECT action, details, created_at FROM audit_logs ORDER BY created_at DESC, id DESC LIMIT 1",
        )
        .get() || null;
    const invitationTables = db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name IN ('beneficiary_invitations','lawyer_invitations')",
      )
      .all()
      .map((row) => row.name);
    const status =
      integrity === "ok" && foreignKeyViolations === 0
        ? "healthy"
        : "attention";
    res.json({
      status,
      databaseIntegrity: integrity,
      foreignKeyViolations,
      invitationTables,
      lastActivity,
      checkedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Administrator health check error:", error);
    res
      .status(500)
      .json({ message: "Could not complete the system health check." });
  }
});

module.exports = router;

const express = require("express");
const db = require("../database/database");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, (req, res) => {
  try {
    const userId = req.session.user.id;
    const role = req.session.user.role;

    let logs;
    if (role === "admin") {
      logs = db
        .prepare(
          `
        SELECT al.id, al.action, al.details, al.created_at,
               u.full_name AS user_name, u.email AS user_email
        FROM audit_logs al
        LEFT JOIN users u ON u.id = al.user_id
        ORDER BY al.created_at DESC, al.id DESC
        LIMIT 500
      `,
        )
        .all();
    } else if (role === "owner") {
      logs = db
        .prepare(
          `
        SELECT al.id, al.action, al.details, al.created_at,
               u.full_name AS user_name, u.email AS user_email
        FROM audit_logs al
        LEFT JOIN users u ON u.id = al.user_id
        WHERE al.user_id = ?
           OR al.asset_id IN (SELECT id FROM assets WHERE owner_id = ?)
        ORDER BY al.created_at DESC, al.id DESC
        LIMIT 250
      `,
        )
        .all(userId, userId);
    } else {
      logs = db
        .prepare(
          `
        SELECT al.id, al.action, al.details, al.created_at,
               u.full_name AS user_name, u.email AS user_email
        FROM audit_logs al
        LEFT JOIN users u ON u.id = al.user_id
        WHERE al.user_id = ?
        ORDER BY al.created_at DESC, al.id DESC
        LIMIT 250
      `,
        )
        .all(userId);
    }

    res.json({ success: true, logs });
  } catch (error) {
    console.error("Audit log error:", error);
    res
      .status(500)
      .json({ success: false, message: "Could not load the audit log." });
  }
});

module.exports = router;

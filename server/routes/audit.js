const express = require("express"); // Web server framework. It gives us the Router class.
const db = require("../database/database"); // The shared SQLite database connection.
const { requireAuth } = require("../middleware/auth"); // Helper that requires a logged-in user.

const router = express.Router(); // Make a small router for the /api/audit URLs.

// GET /api/audit/ -> the activity history that this user is allowed to see.
// requireAuth runs first: the user must be logged in.
router.get("/", requireAuth, (req, res) => {
  try {
    const userId = req.session.user.id; // Id of the logged-in user.
    const role = req.session.user.role; // Role of the logged-in user.

    let logs; // This will hold the list of log rows.
    if (role === "admin") {
      // Admin sees the newest 500 rows from all users.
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
      // Owner sees rows made by this owner, and rows about this owner's assets.
      // The Subquery (SELECT id FROM assets WHERE owner_id = ?) lists the owner's assets.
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
        .all(userId, userId); // First ? is the user id, second ? is the owner id.
    } else {
      // Beneficiary, lawyer and other roles see only rows made by themselves.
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

    // Send the list to the page.
    res.json({ success: true, logs });
  } catch (error) {
    // Any database problem is written to the server log and sent as a 500 error.
    console.error("Audit log error:", error);
    res
      .status(500)
      .json({ success: false, message: "Could not load the audit log." });
  }
});

module.exports = router; // Export the router so server.js can mount it.

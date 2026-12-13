const express = require("express");
const db = require("../database/database");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { requireRole } = require("../middleware/auth");

const router = express.Router();

// Create lawyer invitations table
db.exec(`
  CREATE TABLE IF NOT EXISTS lawyer_invitations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    token_hash TEXT NOT NULL UNIQUE,
    created_by INTEGER NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Owner creates a lawyer invitation

router.post("/", requireRole("owner"), (req, res) => {
  const fullName = req.body.fullName?.trim();
  const email = req.body.email?.trim().toLowerCase();

  if (typeof fullName !== "string" || !fullName || fullName.length > 100) {
    return res.status(400).json({
      message: "Please provide a valid full name.",
    });
  }

  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      message: "Please provide a valid email address.",
    });
  }

  try {
    const existingUser = db
      .prepare(
        `
      SELECT id FROM users WHERE email = ?
    `,
      )
      .get(email);

    if (existingUser) {
      return res.status(409).json({
        message: "An account already exists with this email.",
      });
    }

    const token = crypto.randomBytes(32).toString("hex");

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    db.prepare(
      `
      INSERT INTO lawyer_invitations (
        full_name,
        email,
        token_hash,
        created_by,
        expires_at
      )
      VALUES (?, ?, ?, ?, datetime('now', '+24 hours'))
      ON CONFLICT(email) DO UPDATE SET
        full_name = excluded.full_name,
        token_hash = excluded.token_hash,
        created_by = excluded.created_by,
        expires_at = excluded.expires_at
    `,
    ).run(fullName, email, tokenHash, req.session.user.id);

    db.prepare(
      `
      INSERT INTO audit_logs (user_id, action, details)
      VALUES (?, ?, ?)
    `,
    ).run(
      req.session.user.id,
      "LAWYER_INVITED",
      `Created lawyer invitation for ${email}`,
    );

    res.status(201).json({
      message: "Lawyer invitation created successfully.",
      activationToken: token,
      expiresIn: "24 hours",
    });
  } catch (error) {
    console.error("Lawyer invitation error:", error);

    res.status(500).json({
      message: "Could not create lawyer invitation.",
    });
  }
});

// Lawyer activates account
router.post("/activate", async (req, res) => {
  const { token, password } = req.body;

  if (
    typeof token !== "string" ||
    token.length !== 64 ||
    typeof password !== "string" ||
    password.length < 12
  ) {
    return res.status(400).json({
      message:
        "A valid invitation token and password of at least 12 characters are required.",
    });
  }

  try {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const invitation = db
      .prepare(
        `
      SELECT *
      FROM lawyer_invitations
      WHERE token_hash = ?
      AND expires_at > CURRENT_TIMESTAMP
    `,
      )
      .get(tokenHash);

    if (!invitation) {
      return res.status(400).json({
        message: "Invitation is invalid or has expired.",
      });
    }

    const existingUser = db
      .prepare(
        `
      SELECT id FROM users WHERE email = ?
    `,
      )
      .get(invitation.email);

    if (existingUser) {
      return res.status(409).json({
        message: "An account already exists with this email.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    db.exec("BEGIN IMMEDIATE");

    const result = db
      .prepare(
        `
      INSERT INTO users (
        full_name,
        email,
        password_hash,
        role
      )
      VALUES (?, ?, ?, 'lawyer')
    `,
      )
      .run(invitation.full_name, invitation.email, passwordHash);

    db.prepare(
      `
      DELETE FROM lawyer_invitations
      WHERE id = ?
    `,
    ).run(invitation.id);

    db.prepare(
      `
      INSERT INTO audit_logs (user_id, action, details)
      VALUES (?, ?, ?)
    `,
    ).run(
      Number(result.lastInsertRowid),
      "LAWYER_ACCOUNT_ACTIVATED",
      "Lawyer activated their account.",
    );

    db.exec("COMMIT");

    res.status(201).json({
      message: "Lawyer account activated successfully.",
    });
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch (_) {}

    console.error("Lawyer activation error:", error);

    res.status(500).json({
      message: "Could not activate lawyer account.",
    });
  }
});

// Get available lawyers
router.get("/", requireRole("owner"), (req, res) => {
  try {
    const lawyers = db
      .prepare(
        `
      SELECT id, full_name, email
      FROM users
      WHERE role = 'lawyer'
      ORDER BY full_name
    `,
      )
      .all();

    res.json({ lawyers });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Could not load lawyers.",
    });
  }
});

// Get lawyers assigned to an asset
router.get("/:assetId", requireRole("owner"), (req, res) => {
  const assetId = Number(req.params.assetId);

  if (!Number.isSafeInteger(assetId) || assetId <= 0) {
    return res.status(400).json({
      message: "Invalid asset ID.",
    });
  }

  try {
    const asset = db
      .prepare(
        `
      SELECT id FROM assets
      WHERE id = ? AND owner_id = ?
    `,
      )
      .get(assetId, req.session.user.id);

    if (!asset) {
      return res.status(404).json({
        message: "Asset not found.",
      });
    }

    const lawyers = db
      .prepare(
        `
      SELECT u.id, u.full_name, u.email
      FROM asset_lawyers al
      JOIN users u ON u.id = al.lawyer_id
      WHERE al.asset_id = ?
    `,
      )
      .all(assetId);

    res.json({ lawyers });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Could not load assigned lawyers.",
    });
  }
});

// Assign lawyer to an asset
router.post("/:assetId", requireRole("owner"), (req, res) => {
  const assetId = Number(req.params.assetId);
  const lawyerId = Number(req.body.lawyerId);

  if (
    !Number.isSafeInteger(assetId) ||
    assetId <= 0 ||
    !Number.isSafeInteger(lawyerId) ||
    lawyerId <= 0
  ) {
    return res.status(400).json({
      message: "Invalid asset or lawyer ID.",
    });
  }

  try {
    const asset = db
      .prepare(
        `
      SELECT id FROM assets
      WHERE id = ? AND owner_id = ?
    `,
      )
      .get(assetId, req.session.user.id);

    if (!asset) {
      return res.status(404).json({
        message: "Asset not found.",
      });
    }

    const lawyer = db
      .prepare(
        `
      SELECT id FROM users
      WHERE id = ? AND role = 'lawyer'
    `,
      )
      .get(lawyerId);

    if (!lawyer) {
      return res.status(404).json({
        message: "Lawyer account not found.",
      });
    }

    db.prepare(
      `
      INSERT INTO asset_lawyers (asset_id, lawyer_id)
      VALUES (?, ?)
    `,
    ).run(assetId, lawyerId);

    db.prepare(
      `
      INSERT INTO audit_logs (user_id, action, details, asset_id)
      VALUES (?, ?, ?, ?)
    `,
    ).run(
      req.session.user.id,
      "LAWYER_ASSIGNED",
      `Assigned lawyer ${lawyerId} to asset ${assetId}`,
      assetId,
    );

    res.status(201).json({
      message: "Lawyer assigned successfully.",
    });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "This lawyer is already assigned to the asset.",
      });
    }

    console.error(error);

    res.status(500).json({
      message: "Could not assign lawyer.",
    });
  }
});

// Remove lawyer from an asset
router.delete("/:assetId/:lawyerId", requireRole("owner"), (req, res) => {
  const assetId = Number(req.params.assetId);
  const lawyerId = Number(req.params.lawyerId);

  if (
    !Number.isSafeInteger(assetId) ||
    assetId <= 0 ||
    !Number.isSafeInteger(lawyerId) ||
    lawyerId <= 0
  ) {
    return res.status(400).json({
      message: "Invalid IDs.",
    });
  }

  try {
    const asset = db
      .prepare(
        `
      SELECT id FROM assets
      WHERE id = ? AND owner_id = ?
    `,
      )
      .get(assetId, req.session.user.id);

    if (!asset) {
      return res.status(404).json({
        message: "Asset not found.",
      });
    }

    const result = db
      .prepare(
        `
      DELETE FROM asset_lawyers
      WHERE asset_id = ? AND lawyer_id = ?
    `,
      )
      .run(assetId, lawyerId);

    if (result.changes === 0) {
      return res.status(404).json({
        message: "Lawyer assignment not found.",
      });
    }

    db.prepare(
      `
      INSERT INTO audit_logs (user_id, action, details, asset_id)
      VALUES (?, ?, ?, ?)
    `,
    ).run(
      req.session.user.id,
      "LAWYER_REMOVED",
      `Removed lawyer ${lawyerId} from asset ${assetId}`,
      assetId,
    );

    res.json({
      message: "Lawyer removed successfully.",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Could not remove lawyer.",
    });
  }
});

module.exports = router;

const express = require("express");
const db = require("../database/database");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

// Create invitation table
db.exec(`
  CREATE TABLE IF NOT EXISTS beneficiary_invitations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    beneficiary_id INTEGER NOT NULL UNIQUE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    FOREIGN KEY (beneficiary_id) REFERENCES users(id)
      ON DELETE CASCADE
  )
`);

// Get beneficiaries relevant to the current role
router.get("/", requireAuth, (req, res) => {
  try {
    const user = req.session.user;
    let beneficiaries;

    if (user.role === "owner") {
      beneficiaries = db
        .prepare(
          `
        SELECT u.id, u.full_name, u.email, u.created_at,
               bi.expires_at AS invitation_expires_at,
               COUNT(DISTINCT a.id) AS assigned_assets
        FROM owner_beneficiaries ob
        JOIN users u ON u.id = ob.beneficiary_id
        LEFT JOIN asset_beneficiaries ab ON ab.beneficiary_id = u.id
        LEFT JOIN assets a ON a.id = ab.asset_id AND a.owner_id = ?
        LEFT JOIN beneficiary_invitations bi ON bi.beneficiary_id = u.id
        WHERE ob.owner_id = ? AND u.role = 'beneficiary' 
        GROUP BY u.id ORDER BY u.created_at DESC
      `,
        )
        .all(user.id, user.id);
    } else if (user.role === "beneficiary") {
      beneficiaries = db
        .prepare(
          `
        SELECT DISTINCT u.id, u.full_name, u.email,
               COUNT(DISTINCT ab.asset_id) AS assigned_assets
        FROM asset_beneficiaries mine
        JOIN asset_beneficiaries ab ON ab.asset_id = mine.asset_id
        JOIN users u ON u.id = ab.beneficiary_id
        WHERE mine.beneficiary_id = ? AND u.id <> ? AND u.role = 'beneficiary'
        GROUP BY u.id ORDER BY u.full_name
      `,
        )
        .all(user.id, user.id);
    } else if (user.role === "lawyer") {
      beneficiaries = db
        .prepare(
          `
        SELECT DISTINCT u.id, u.full_name, u.email,
               COUNT(DISTINCT ab.asset_id) AS assigned_assets
        FROM asset_lawyers al
        JOIN asset_beneficiaries ab ON ab.asset_id = al.asset_id
        JOIN users u ON u.id = ab.beneficiary_id
        WHERE al.lawyer_id = ? AND u.role = 'beneficiary'
        GROUP BY u.id ORDER BY u.full_name
      `,
        )
        .all(user.id);
    } else {
      return res.status(403).json({ message: "Unsupported account role." });
    }
    res.json({ beneficiaries });
  } catch (error) {
    console.error("Beneficiary loading error:", error);
    res.status(500).json({ message: "Could not load beneficiaries." });
  }
});

// Create beneficiary and activation invitation
router.post("/", requireRole("owner"), async (req, res) => {
  const { fullName, email } = req.body;

  if (
    typeof fullName !== "string" ||
    typeof email !== "string" ||
    !fullName.trim() ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return res.status(400).json({
      message: "Please enter a valid name and email.",
    });
  }

  const cleanName = fullName.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (cleanName.length > 100 || cleanEmail.length > 254) {
    return res.status(400).json({
      message: "Name or email is too long.",
    });
  }

  try {
    const existingUser = db
      .prepare(
        `
      SELECT id FROM users WHERE email = ?
    `,
      )
      .get(cleanEmail);

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    const randomPassword = crypto.randomBytes(32).toString("hex");
    const temporaryHash = await bcrypt.hash(randomPassword, 12);

    const activationToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto
      .createHash("sha256")
      .update(activationToken)
      .digest("hex");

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
      VALUES (?, ?, ?, 'beneficiary')
    `,
      )
      .run(cleanName, cleanEmail, temporaryHash);

    const beneficiaryId = Number(result.lastInsertRowid);

    db.prepare(
      `
      INSERT INTO owner_beneficiaries (owner_id, beneficiary_id)
      VALUES (?, ?)
    `,
    ).run(req.session.user.id, beneficiaryId);

    db.prepare(
      `
      INSERT INTO beneficiary_invitations (
        beneficiary_id,
        token_hash,
        expires_at
      )
      VALUES (?, ?, datetime('now', '+24 hours'))
    `,
    ).run(beneficiaryId, tokenHash);

    db.prepare(
      `
      INSERT INTO audit_logs (user_id, action, details)
      VALUES (?, ?, ?)
    `,
    ).run(
      req.session.user.id,
      "BENEFICIARY_CREATED",
      `Created beneficiary account: ${cleanEmail}`,
    );

    db.exec("COMMIT");

    res.status(201).json({
      message: "Beneficiary created. Share the activation token with them.",
      beneficiaryId,
      activationToken,
      expiresIn: "24 hours",
    });
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch (_) {}

    console.error("Beneficiary creation error:", error);

    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    res.status(500).json({
      message: "Could not create beneficiary account.",
    });
  }
});

// Reissue an activation token for a beneficiary whose invitation was lost or expired.
router.post(
  "/:beneficiaryId/resend-invitation",
  requireRole("owner"),
  (req, res) => {
    const beneficiaryId = Number(req.params.beneficiaryId);
    if (!Number.isSafeInteger(beneficiaryId) || beneficiaryId <= 0)
      return res.status(400).json({ message: "Invalid beneficiary ID." });
    const linked = db
      .prepare(
        `
    SELECT u.id FROM users u
    JOIN owner_beneficiaries ob ON ob.beneficiary_id=u.id
    JOIN beneficiary_invitations bi ON bi.beneficiary_id=u.id
    WHERE u.id=? AND ob.owner_id=? AND u.role='beneficiary'
  `,
      )
      .get(beneficiaryId, req.session.user.id);
    if (!linked)
      return res
        .status(404)
        .json({ message: "Pending beneficiary invitation not found." });
    const activationToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto
      .createHash("sha256")
      .update(activationToken)
      .digest("hex");
    db.prepare(
      "UPDATE beneficiary_invitations SET token_hash=?, expires_at=datetime('now','+24 hours') WHERE beneficiary_id=?",
    ).run(tokenHash, beneficiaryId);
    db.prepare(
      "INSERT INTO audit_logs(user_id,action,details) VALUES(?,?,?)",
    ).run(
      req.session.user.id,
      "BENEFICIARY_INVITATION_REISSUED",
      `Reissued activation invitation for beneficiary ${beneficiaryId}`,
    );
    res.json({
      message:
        "A new activation token has been created. Share it securely with the beneficiary.",
      beneficiaryId,
      activationToken,
      expiresIn: "24 hours",
    });
  },
);

// Beneficiary activates account
router.post("/activate", async (req, res) => {
  const { token, password } = req.body;

  if (
    typeof token !== "string" ||
    !/^[a-f0-9]{64}$/i.test(token) ||
    typeof password !== "string" ||
    password.length < 10 ||
    password.length > 128
  ) {
    return res.status(400).json({
      message:
        "Provide a valid activation token and a password of 10–128 characters.",
    });
  }

  try {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const invitation = db
      .prepare(
        `
      SELECT beneficiary_id
      FROM beneficiary_invitations
      WHERE token_hash = ?
      AND expires_at > datetime('now')
    `,
      )
      .get(tokenHash);

    if (!invitation) {
      return res.status(400).json({
        message: "Invalid or expired activation token.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    db.exec("BEGIN IMMEDIATE");

    const currentInvitation = db
      .prepare(
        `
      SELECT beneficiary_id
      FROM beneficiary_invitations
      WHERE token_hash = ?
      AND expires_at > datetime('now')
    `,
      )
      .get(tokenHash);

    if (!currentInvitation) {
      db.exec("ROLLBACK");
      return res.status(400).json({
        message: "This activation token is no longer valid.",
      });
    }

    db.prepare(
      `
      UPDATE users
      SET password_hash = ?
      WHERE id = ? AND role = 'beneficiary'
    `,
    ).run(passwordHash, currentInvitation.beneficiary_id);

    db.prepare(
      `
      DELETE FROM beneficiary_invitations
      WHERE beneficiary_id = ?
    `,
    ).run(currentInvitation.beneficiary_id);

    db.prepare(
      `
      INSERT INTO audit_logs (user_id, action, details)
      VALUES (?, ?, ?)
    `,
    ).run(
      currentInvitation.beneficiary_id,
      "ACCOUNT_ACTIVATED",
      "Beneficiary activated their account.",
    );

    db.exec("COMMIT");

    res.json({
      message: "Your account has been activated. You can now log in.",
    });
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch (_) {}

    console.error("Account activation error:", error);
    res.status(500).json({
      message: "Could not activate account.",
    });
  }
});

module.exports = router;

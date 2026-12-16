// This router handles beneficiaries: list them, create accounts with an invitation, resend invitations and activate accounts.
const express = require("express"); // Web server framework. It gives us Router().
const db = require("../database/database"); // The shared SQLite database connection.
const bcrypt = require("bcryptjs"); // Hashes passwords so the real password is never stored.
const crypto = require("crypto"); // Creates random tokens and SHA-256 hashes.
const { requireAuth, requireRole } = require("../middleware/auth"); // Guards: require a login or a role.

const router = express.Router(); // A small Express app that holds only the /api/beneficiaries routes.

// Create invitation table
// IF NOT EXISTS makes this safe on every server start. Each row is a one-time invitation for one beneficiary.
db.exec(`
  CREATE TABLE IF NOT EXISTS beneficiary_invitations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    -- One invitation row for each beneficiary.
    beneficiary_id INTEGER NOT NULL UNIQUE,
    -- Only the hashed token is stored, never the raw token.
    token_hash TEXT NOT NULL UNIQUE,
    -- After this time the invitation stops working.
    expires_at TEXT NOT NULL,
    FOREIGN KEY (beneficiary_id) REFERENCES users(id)
      -- Delete the invitation when the beneficiary account is deleted.
      ON DELETE CASCADE
  )
`);

// Get beneficiaries relevant to the current role
// Every logged-in user reaches this handler. The role decides which query runs.
router.get("/", requireAuth, (req, res) => {
  try {
    const user = req.session.user; // The logged-in user from the session.
    let beneficiaries;

    if (user.role === "owner") {
      // Owner sees the beneficiaries linked to this owner, with how many of the owner's assets they share.
      beneficiaries = db
        .prepare(
          `
        SELECT u.id, u.full_name, u.email, u.created_at,
               -- When the pending invitation expires.
               bi.expires_at AS invitation_expires_at,
               -- Only assets of this owner are counted.
               COUNT(DISTINCT a.id) AS assigned_assets
        FROM owner_beneficiaries ob
        JOIN users u ON u.id = ob.beneficiary_id
        LEFT JOIN asset_beneficiaries ab ON ab.beneficiary_id = u.id
        -- The first ? is the owner id.
        LEFT JOIN assets a ON a.id = ab.asset_id AND a.owner_id = ?
        LEFT JOIN beneficiary_invitations bi ON bi.beneficiary_id = u.id
        -- The second ? is the owner id.
        WHERE ob.owner_id = ? AND u.role = 'beneficiary'
        -- Newest beneficiaries first.
        GROUP BY u.id ORDER BY u.created_at DESC
      `,
        )
        .all(user.id, user.id); // Fill both ? placeholders with the owner id.
    } else if (user.role === "beneficiary") {
      // Beneficiary sees the other beneficiaries who share at least one asset with them.
      beneficiaries = db
        .prepare(
          `
        SELECT DISTINCT u.id, u.full_name, u.email,
               -- Number of shared assets.
               COUNT(DISTINCT ab.asset_id) AS assigned_assets
        -- "mine" is the row of the logged-in beneficiary.
        FROM asset_beneficiaries mine
        -- Other rows for the same asset.
        JOIN asset_beneficiaries ab ON ab.asset_id = mine.asset_id
        JOIN users u ON u.id = ab.beneficiary_id
        -- Not the user himself.
        WHERE mine.beneficiary_id = ? AND u.id <> ? AND u.role = 'beneficiary'
        GROUP BY u.id ORDER BY u.full_name
      `,
        )
        .all(user.id, user.id); // Both ? placeholders get the logged-in beneficiary id.
    } else if (user.role === "lawyer") {
      // Lawyer sees the beneficiaries of the assets assigned to this lawyer.
      beneficiaries = db
        .prepare(
          `
        SELECT DISTINCT u.id, u.full_name, u.email,
               -- Number of assets of this lawyer.
               COUNT(DISTINCT ab.asset_id) AS assigned_assets
        FROM asset_lawyers al
        JOIN asset_beneficiaries ab ON ab.asset_id = al.asset_id
        JOIN users u ON u.id = ab.beneficiary_id
        WHERE al.lawyer_id = ? AND u.role = 'beneficiary'
        GROUP BY u.id ORDER BY u.full_name
      `,
        )
        .all(user.id); // Fill the ? with the logged-in lawyer id.
    } else {
      // Admin and unknown roles cannot use this list.
      return res.status(403).json({ message: "Unsupported account role." });
    }
    res.json({ beneficiaries }); // Send the list to the page.
  } catch (error) {
    // Any database error is written to the server log and sent as HTTP 500.
    console.error("Beneficiary loading error:", error);
    res.status(500).json({ message: "Could not load beneficiaries." });
  }
});

// Create beneficiary and activation invitation
// Only an owner can create a beneficiary account. The new user gets a random password and an invitation token.
router.post("/", requireRole("owner"), async (req, res) => {
  const { fullName, email } = req.body; // Read the two fields from the JSON body.

  // Both values must be text. The name must not be empty and the email must have a simple valid shape.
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

  const cleanName = fullName.trim(); // Remove spaces at the start and end.
  const cleanEmail = email.trim().toLowerCase(); // Email is stored in lowercase.

  // Reject values that are longer than the limits.
  if (cleanName.length > 100 || cleanEmail.length > 254) {
    return res.status(400).json({
      message: "Name or email is too long.",
    });
  }

  try {
    // An email can belong to only one account.
    const existingUser = db
      .prepare(
        `
      SELECT id FROM users WHERE email = ?
    `,
      )
      .get(cleanEmail); // ? = cleanEmail.

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    // The account has no usable password yet. A long random value is hashed and stored.
    const randomPassword = crypto.randomBytes(32).toString("hex"); // 64 random hex characters.
    const temporaryHash = await bcrypt.hash(randomPassword, 12); // Cost factor 12.

    // Make a one-time activation token. Only its SHA-256 hash is saved in the database.
    const activationToken = crypto.randomBytes(32).toString("hex"); // Token the owner shares with the user.
    const tokenHash = crypto
      .createHash("sha256")
      .update(activationToken)
      .digest("hex"); // Hash stored in the database.

    db.exec("BEGIN IMMEDIATE"); // Start one transaction: all inserts succeed or none do.

    // Add the new beneficiary user.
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
      .run(cleanName, cleanEmail, temporaryHash); // Fill the three ? placeholders.

    const beneficiaryId = Number(result.lastInsertRowid); // Id that SQLite gave to the new user.

    // Link the new beneficiary to the owner who created it.
    db.prepare(
      `
      INSERT INTO owner_beneficiaries (owner_id, beneficiary_id)
      VALUES (?, ?)
    `,
    ).run(req.session.user.id, beneficiaryId);

    // Save the invitation. It expires after 24 hours.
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

    // Write the action to the audit log.
    db.prepare(
      `
      INSERT INTO audit_logs (user_id, action, details)
      VALUES (?, ?, ?)
    `,
    ).run(
      req.session.user.id,
      "BENEFICIARY_CREATED",
      `Created beneficiary account: ${cleanEmail}`, // SQLite migration code also reads this text.
    );

    db.exec("COMMIT"); // Save all changes together.

    // Send the new id and the raw token. The token is shown only once, here.
    res.status(201).json({
      message: "Beneficiary created. Share the activation token with them.",
      beneficiaryId,
      activationToken,
      expiresIn: "24 hours",
    });
  } catch (error) {
    // Undo the transaction on any error so no half-made account stays in the file.
    try {
      db.exec("ROLLBACK");
    } catch (_) {}

    console.error("Beneficiary creation error:", error);

    // A unique constraint error means two requests tried to use the same email.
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
// Only the owner linked to that beneficiary can do this.
router.post(
  "/:beneficiaryId/resend-invitation",
  requireRole("owner"),
  (req, res) => {
    const beneficiaryId = Number(req.params.beneficiaryId); // Read the id from the URL.
    if (!Number.isSafeInteger(beneficiaryId) || beneficiaryId <= 0)
      // Bad id: answer HTTP 400.
      return res.status(400).json({ message: "Invalid beneficiary ID." });
    // Check that this beneficiary is linked to the owner and still has a pending invitation.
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
      // Not found, or not owned by this owner.
      return res
        .status(404)
        .json({ message: "Pending beneficiary invitation not found." });
    // Make a new token and store only its hash. The old token stops working.
    const activationToken = crypto.randomBytes(32).toString("hex"); // Raw token for the owner.
    const tokenHash = crypto
      .createHash("sha256")
      .update(activationToken)
      .digest("hex"); // Hash for the database.
    // Replace the old hash and give the invitation a new 24-hour life.
    db.prepare(
      "UPDATE beneficiary_invitations SET token_hash=?, expires_at=datetime('now','+24 hours') WHERE beneficiary_id=?",
    ).run(tokenHash, beneficiaryId);
    // Write the action to the audit log.
    db.prepare(
      "INSERT INTO audit_logs(user_id,action,details) VALUES(?,?,?)",
    ).run(
      req.session.user.id,
      "BENEFICIARY_INVITATION_REISSUED",
      `Reissued activation invitation for beneficiary ${beneficiaryId}`,
    );
    // Send the new raw token. It is shown only once, here.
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
// This route is public: the user has no session yet. The token and the new password are in the body.
router.post("/activate", async (req, res) => {
  const { token, password } = req.body;

  // The token must be 64 hex characters and the password must have 10 to 128 characters.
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
    // Hash the token in the same way as when it was saved.
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    // Look for a matching invitation that is not expired yet.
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
      // Unknown token, used token or expired token.
      return res.status(400).json({
        message: "Invalid or expired activation token.",
      });
    }

    // Hash the chosen password before the transaction.
    const passwordHash = await bcrypt.hash(password, 12);

    db.exec("BEGIN IMMEDIATE"); // Start the transaction.

    // Check the invitation again inside the transaction, so two requests cannot use it twice.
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
      db.exec("ROLLBACK"); // Undo the transaction and stop.
      return res.status(400).json({
        message: "This activation token is no longer valid.",
      });
    }

    // Set the real password hash on the beneficiary account.
    db.prepare(
      `
      UPDATE users
      SET password_hash = ?
      WHERE id = ? AND role = 'beneficiary'
    `,
    ).run(passwordHash, currentInvitation.beneficiary_id);

    // The invitation is one-time: delete it after use.
    db.prepare(
      `
      DELETE FROM beneficiary_invitations
      WHERE beneficiary_id = ?
    `,
    ).run(currentInvitation.beneficiary_id);

    // Write the activation to the audit log.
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

    db.exec("COMMIT"); // Save all changes.

    res.json({
      message: "Your account has been activated. You can now log in.",
    });
  } catch (error) {
    // Undo the transaction on any error.
    try {
      db.exec("ROLLBACK");
    } catch (_) {}

    console.error("Account activation error:", error);
    res.status(500).json({
      message: "Could not activate account.",
    });
  }
});

module.exports = router; // Export the router so server.js can mount it.

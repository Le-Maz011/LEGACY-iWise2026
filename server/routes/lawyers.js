// This router handles lawyers: invite a lawyer, activate the invited account, list lawyers and assign them to assets.
const express = require("express"); // Web server framework. It gives us Router().
const db = require("../database/database"); // The shared SQLite database connection.
const bcrypt = require("bcryptjs"); // Hashes passwords so the real password is never stored.
const crypto = require("crypto"); // Creates random tokens and SHA-256 hashes.
const { requireRole } = require("../middleware/auth"); // Guard that allows only one role.

const router = express.Router(); // A small Express app that holds only the /api/lawyers routes.

// Create lawyer invitations table
// A row is a one-time invitation. Only the hash of the token is stored.
db.exec(`
  CREATE TABLE IF NOT EXISTS lawyer_invitations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    -- One invitation for each email. A new invite updates the old row.
    email TEXT NOT NULL UNIQUE,
    -- Only the hashed token is stored, never the raw token.
    token_hash TEXT NOT NULL UNIQUE,
    -- The owner who created the invitation.
    created_by INTEGER NOT NULL,
    -- After this time the invitation stops working.
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Owner creates a lawyer invitation

// Only an owner can invite a lawyer. The new invitation returns a one-time activation token.
router.post("/", requireRole("owner"), (req, res) => {
  const fullName = req.body.fullName?.trim(); // ?. gives undefined when the field is missing.
  const email = req.body.email?.trim().toLowerCase(); // Email is stored in lowercase.

  // The name must be text, not empty and not longer than 100 characters.
  if (typeof fullName !== "string" || !fullName || fullName.length > 100) {
    return res.status(400).json({
      message: "Please provide a valid full name.",
    });
  }

  // The email must be text and have a simple valid shape.
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      message: "Please provide a valid email address.",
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
      .get(email);

    if (existingUser) {
      return res.status(409).json({
        message: "An account already exists with this email.",
      });
    }

    // Make a one-time token. The owner gets the raw token; the database gets its SHA-256 hash.
    const token = crypto.randomBytes(32).toString("hex"); // 64 random hex characters.

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex"); // Hash for the database.

    // Save the invitation. ON CONFLICT replaces an old invitation for the same email.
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
        -- Use the new name.
        full_name = excluded.full_name,
        -- Use the new token hash.
        token_hash = excluded.token_hash,
        -- Use the new owner.
        created_by = excluded.created_by,
        -- Restart the 24-hour limit.
        expires_at = excluded.expires_at
    `,
    ).run(fullName, email, tokenHash, req.session.user.id);

    // Write the action to the audit log.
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

    // Send the raw token to the owner. It is shown only once, here.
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
// This route is public: the invited lawyer has no session yet. The token and the password are in the body.
router.post("/activate", async (req, res) => {
  const { token, password } = req.body;

  // The token must be 64 characters and the password at least 12 characters.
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
    // Hash the token in the same way as when it was saved.
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    // Look for a matching invitation that is not expired yet.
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

    // An email can belong to only one account.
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

    // Hash the chosen password before the transaction.
    const passwordHash = await bcrypt.hash(password, 12);

    db.exec("BEGIN IMMEDIATE"); // Start one transaction: all steps succeed or none do.

    // Create the new user with the lawyer role.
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

    // The invitation is one-time: delete it after use.
    db.prepare(
      `
      DELETE FROM lawyer_invitations
      WHERE id = ?
    `,
    ).run(invitation.id);

    // Write the activation to the audit log.
    db.prepare(
      `
      INSERT INTO audit_logs (user_id, action, details)
      VALUES (?, ?, ?)
    `,
    ).run(
      Number(result.lastInsertRowid), // The id of the new lawyer account.
      "LAWYER_ACCOUNT_ACTIVATED",
      "Lawyer activated their account.",
    );

    db.exec("COMMIT"); // Save all changes together.

    res.status(201).json({
      message: "Lawyer account activated successfully.",
    });
  } catch (error) {
    // Undo the transaction on any error.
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
// Only an owner uses this list. It returns every account with the lawyer role.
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

    res.json({ lawyers }); // Send the list to the page.
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Could not load lawyers.",
    });
  }
});

// Get lawyers assigned to an asset
// The owner of the asset gets the lawyers linked to it.
router.get("/:assetId", requireRole("owner"), (req, res) => {
  const assetId = Number(req.params.assetId); // Read the asset id from the URL.

  // The id must be a positive safe integer.
  if (!Number.isSafeInteger(assetId) || assetId <= 0) {
    return res.status(400).json({
      message: "Invalid asset ID.",
    });
  }

  try {
    // Check that the asset exists and belongs to the logged-in owner.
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

    // JOIN adds the lawyer user rows to the asset_lawyers links.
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
// Only the owner of the asset can assign a lawyer to it.
router.post("/:assetId", requireRole("owner"), (req, res) => {
  const assetId = Number(req.params.assetId); // Asset id from the URL.
  const lawyerId = Number(req.body.lawyerId); // Lawyer id from the JSON body.

  // Both ids must be positive safe integers.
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
    // Check that the asset exists and belongs to the logged-in owner.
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

    // Check that the given user exists and really has the lawyer role.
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

    // Add the link. UNIQUE(asset_id, lawyer_id) stops duplicates (see catch below).
    db.prepare(
      `
      INSERT INTO asset_lawyers (asset_id, lawyer_id)
      VALUES (?, ?)
    `,
    ).run(assetId, lawyerId);

    // Write the action to the audit log. asset_id lets the owner see this event.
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
    // A unique constraint error means this lawyer is already assigned to this asset.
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
// Only the owner of the asset can remove a lawyer from it.
router.delete("/:assetId/:lawyerId", requireRole("owner"), (req, res) => {
  const assetId = Number(req.params.assetId); // Asset id from the URL.
  const lawyerId = Number(req.params.lawyerId); // Lawyer id from the URL.

  // Both ids must be positive safe integers.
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
    // Check that the asset exists and belongs to the logged-in owner.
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

    // Delete only the link between this asset and this lawyer.
    const result = db
      .prepare(
        `
      DELETE FROM asset_lawyers
      WHERE asset_id = ? AND lawyer_id = ?
    `,
      )
      .run(assetId, lawyerId);

    // No row removed: the link did not exist.
    if (result.changes === 0) {
      return res.status(404).json({
        message: "Lawyer assignment not found.",
      });
    }

    // Write the action to the audit log. asset_id lets the owner see this event.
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

module.exports = router; // Export the router so server.js can mount it.

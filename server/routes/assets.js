// This router handles assets and their beneficiary shares: list, create, view allocations and edit shares.
const express = require("express"); // Web server framework. It gives us Router().
const db = require("../database/database"); // The shared SQLite database connection.
const { requireAuth, requireRole } = require("../middleware/auth"); // Guards for login and role checks.
const { parseShareBasisPoints } = require("../utils/share"); // Turns "12.5" into 1250 basis points safely.

const router = express.Router(); // A small Express app that holds only the /api/assets routes.

// Get assets
// The answer depends on the role of the logged-in user.
router.get("/", requireAuth, (req, res) => {
  try {
    const user = req.session.user; // The logged-in user from the session.
    let assets;

    if (user.role === "owner") {
      // Owner sees only assets where owner_id is this user.
      assets = db
        .prepare(
          `
        SELECT *
        FROM assets
        WHERE owner_id = ?
        ORDER BY created_at DESC
      `,
        )
        .all(user.id);
    } else if (user.role === "beneficiary") {
      // Beneficiary sees assets that give him a share, plus his share percentage.
      assets = db
        .prepare(
          `
        SELECT
          a.*,
          ab.share_percentage
        FROM assets a
        JOIN asset_beneficiaries ab ON ab.asset_id = a.id
        WHERE ab.beneficiary_id = ?
        ORDER BY a.created_at DESC
      `,
        )
        .all(user.id);
    } else if (user.role === "lawyer") {
      // Lawyer sees assets assigned to him, with a fixed status text.
      assets = db
        .prepare(
          `
        SELECT a.*, 'Assigned to you' AS assignment_status
        FROM assets a
        JOIN asset_lawyers al ON al.asset_id = a.id
        WHERE al.lawyer_id = ?
        ORDER BY a.created_at DESC
      `,
        )
        .all(user.id);
    } else {
      // Admin and unknown roles cannot use this list.
      return res.status(403).json({
        message: "You do not have permission to view assets.",
      });
    }

    res.json({ assets }); // Send the list to the page.
  } catch (error) {
    // Any database error is written to the server log and sent as HTTP 500.
    console.error("Assets loading error:", error);

    res.status(500).json({
      message: "Could not load assets.",
    });
  }
});

// Create asset
// Only an owner can create an asset. The asset starts with default transfer rules.
router.post("/", requireRole("owner"), (req, res) => {
  const { name, assetType, description, estimatedValue } = req.body; // Read the fields from the JSON body.

  // The name must be text, not empty and at most 100 characters.
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
    return res.status(400).json({
      message: "Asset name is required and must be under 100 characters.",
    });
  }

  // The type must be text, not empty and at most 50 characters.
  if (
    typeof assetType !== "string" ||
    !assetType.trim() ||
    assetType.trim().length > 50
  ) {
    return res.status(400).json({
      message: "A valid asset type is required.",
    });
  }

  // Description is optional. When given, it must be text and at most 500 characters.
  if (
    description !== undefined &&
    (typeof description !== "string" || description.length > 500)
  ) {
    return res.status(400).json({
      message: "Description must be under 500 characters.",
    });
  }

  // Missing value means 0. Turn the input into a number.
  const value = estimatedValue === undefined ? 0 : Number(estimatedValue);

  // The value must be a real number and not negative.
  if (!Number.isFinite(value) || value < 0) {
    return res.status(400).json({
      message: "Estimated value must be a valid non-negative number.",
    });
  }

  try {
    db.exec("BEGIN IMMEDIATE"); // Start one transaction: all steps succeed or none do.

    // Insert the asset. The trigger in database.js also adds a 100% ownership row for the owner.
    const result = db
      .prepare(
        `
      INSERT INTO assets (
        owner_id,
        name,
        asset_type,
        description,
        estimated_value
      )
      VALUES (?, ?, ?, ?, ?)
    `,
      )
      .run(
        req.session.user.id,
        name.trim(),
        assetType.trim(),
        description ? description.trim() : "", // Empty text when description is missing.
        value,
      );

    const assetId = Number(result.lastInsertRowid); // Id that SQLite gave to the new asset.

    // Create default transfer rules
    // Both main requirements are on by default: beneficiary approval and lawyer verification.
    db.prepare(
      `
      INSERT INTO transfer_rules (
        asset_id,
        beneficiary_approval_required,
        lawyer_verification_required
      )
      VALUES (?, 1, 1)
    `,
    ).run(assetId);

    // Record the action
    // asset_id lets the owner see this event in his audit log.
    db.prepare(
      `
      INSERT INTO audit_logs (user_id, action, details, asset_id)
      VALUES (?, ?, ?, ?)
    `,
    ).run(
      req.session.user.id,
      "ASSET_CREATED",
      `Created asset: ${name.trim()} (ID: ${assetId})`,
      assetId,
    );

    db.exec("COMMIT"); // Save all changes together.

    res.status(201).json({
      message: "Asset created successfully.",
      assetId,
    });
  } catch (error) {
    // On any error, undo the transaction so no half-made asset stays in the file.
    try {
      db.exec("ROLLBACK");
    } catch (rollbackError) {
      console.error("Transaction rollback error:", rollbackError);
    }

    console.error("Asset creation error:", error);

    res.status(500).json({
      message: "Could not create asset.",
    });
  }
});

// Get beneficiaries assigned to an asset
// Owners and assigned lawyers can see the shares of the asset.
router.get("/:assetId/beneficiaries", requireAuth, (req, res) => {
  const assetId = Number(req.params.assetId); // Asset id from the URL.
  const user = req.session.user; // The logged-in user from the session.

  // The id must be a positive whole number.
  if (!Number.isInteger(assetId) || assetId <= 0) {
    return res.status(400).json({ message: "Invalid asset ID." });
  }

  // Only owners and lawyers can use this route.
  if (!user || !["owner", "lawyer"].includes(user.role)) {
    return res
      .status(403)
      .json({ message: "You do not have permission to view this allocation." });
  }

  try {
    // Owners can inspect their own assets; lawyers can inspect only assets explicitly assigned to them.
    const asset =
      user.role === "owner"
        ? db
            .prepare(
              "SELECT id, estimated_value FROM assets WHERE id = ? AND owner_id = ?",
            )
            .get(assetId, user.id)
        : db
            .prepare(
              `
          SELECT a.id, a.estimated_value
          FROM assets a
          JOIN asset_lawyers al ON al.asset_id = a.id
          WHERE a.id = ? AND al.lawyer_id = ?
        `,
            )
            .get(assetId, user.id);

    if (!asset) {
      return res
        .status(404)
        .json({ message: "Asset not found or not assigned to your account." });
    }

    // Read each beneficiary share with the names and the money value of the share.
    // transferred_percentage is 0 when the column is empty (COALESCE).
    const beneficiaries = db
      .prepare(
        `
      SELECT
        u.id,
        u.full_name,
        ab.share_percentage,
        COALESCE(ab.transferred_percentage, 0) AS transferred_percentage,
        ROUND(COALESCE(a.estimated_value, 0) * ab.share_percentage / 100.0, 2) AS estimated_share_value,
        ROUND(COALESCE(a.estimated_value, 0) * COALESCE(ab.transferred_percentage, 0) / 100.0, 2) AS transferred_value
      FROM asset_beneficiaries ab
      JOIN users u ON u.id = ab.beneficiary_id
      JOIN assets a ON a.id = ab.asset_id
      WHERE ab.asset_id = ?
      ORDER BY u.full_name
    `,
      )
      .all(assetId);

    // Add up all share percentages to know the free part of the asset.
    const allocated = beneficiaries.reduce(
      (total, beneficiary) => total + Number(beneficiary.share_percentage || 0),
      0,
    );
    res.json({
      asset: {
        id: asset.id,
        estimated_value: Number(asset.estimated_value || 0),
      },
      beneficiaries,
      allocated, // Total percentage that is already assigned.
      remaining: Math.max(0, 100 - allocated), // Free percentage, never below 0.
    });
  } catch (error) {
    console.error("Beneficiary loading error:", error);
    res.status(500).json({ message: "Could not load asset beneficiaries." });
  }
});

// Assign a beneficiary to an asset
// Only an owner can assign a beneficiary to his own asset.
router.post("/:assetId/beneficiaries", requireRole("owner"), (req, res) => {
  const assetId = Number(req.params.assetId); // Asset id from the URL.
  const beneficiaryId = Number(req.body.beneficiaryId); // Beneficiary id from the JSON body.
  // Read the share as integer basis points, then turn it into a percentage. Bad text gives null.
  const shareBasisPoints = parseShareBasisPoints(req.body.sharePercentage);
  const sharePercentage =
    shareBasisPoints === null ? NaN : shareBasisPoints / 100;

  // Both ids must be positive whole numbers.
  if (
    !Number.isInteger(assetId) ||
    assetId <= 0 ||
    !Number.isInteger(beneficiaryId) ||
    beneficiaryId <= 0
  ) {
    return res.status(400).json({
      message: "Invalid asset or beneficiary ID.",
    });
  }

  // Bad share value.
  if (shareBasisPoints === null) {
    return res.status(400).json({
      message:
        "Share must be between 0 and 100, with at most two decimal places.",
    });
  }

  try {
    db.exec("BEGIN IMMEDIATE"); // Start one transaction: all checks and the insert work as one unit.

    // Check asset ownership
    // Only the owner of the asset can change its shares.
    const asset = db
      .prepare(
        `
      SELECT id
      FROM assets
      WHERE id = ? AND owner_id = ?
    `,
      )
      .get(assetId, req.session.user.id);

    if (!asset) {
      db.exec("ROLLBACK"); // Undo and stop.

      return res.status(404).json({
        message: "Asset not found.",
      });
    }

    // Check beneficiary directory
    // The beneficiary must be in the owner's own beneficiary list and have the beneficiary role.
    const beneficiary = db
      .prepare(
        `
      SELECT u.id
      FROM users u
      JOIN owner_beneficiaries ob
        ON ob.beneficiary_id = u.id
      WHERE u.id = ?
        AND ob.owner_id = ?
        AND u.role = 'beneficiary'
    `,
      )
      .get(beneficiaryId, req.session.user.id);

    if (!beneficiary) {
      db.exec("ROLLBACK");

      return res.status(404).json({
        message: "Beneficiary not found in your beneficiary list.",
      });
    }

    // Check for existing assignment
    // One beneficiary has only one share row for each asset.
    const existing = db
      .prepare(
        `
      SELECT id
      FROM asset_beneficiaries
      WHERE asset_id = ? AND beneficiary_id = ?
    `,
      )
      .get(assetId, beneficiaryId);

    if (existing) {
      db.exec("ROLLBACK");

      return res.status(409).json({
        message: "This beneficiary is already assigned to the asset.",
      });
    }

    // Check total allocated shares
    // Add the shares as integer basis points to avoid floating point drift.
    const allocation = db
      .prepare(
        `
      SELECT COALESCE(SUM(CAST(ROUND(share_percentage * 100) AS INTEGER)), 0) AS total_basis_points
      FROM asset_beneficiaries
      WHERE asset_id = ?
    `,
      )
      .get(assetId);

    // 10000 basis points is 100%. The new total cannot be more than that.
    if (Number(allocation.total_basis_points) + shareBasisPoints > 10000) {
      db.exec("ROLLBACK");

      return res.status(400).json({
        message: "Total beneficiary shares cannot exceed 100%.",
      });
    }

    // Save assignment
    db.prepare(
      `
      INSERT INTO asset_beneficiaries (
        asset_id,
        beneficiary_id,
        share_percentage
      )
      VALUES (?, ?, ?)
    `,
    ).run(assetId, beneficiaryId, sharePercentage);

    // Record the action
    db.prepare(
      `
      INSERT INTO audit_logs (user_id, action, details, asset_id)
      VALUES (?, ?, ?, ?)
    `,
    ).run(
      req.session.user.id,
      "BENEFICIARY_ASSIGNED",
      `Assigned beneficiary ${beneficiaryId} to asset ${assetId} with ${sharePercentage}% share.`,
      assetId,
    );

    db.exec("COMMIT"); // Save all changes together.

    res.status(201).json({
      message: "Beneficiary assigned successfully.",
    });
  } catch (error) {
    // On any error, undo the transaction.
    try {
      db.exec("ROLLBACK");
    } catch (rollbackError) {
      console.error("Transaction rollback error:", rollbackError);
    }

    console.error("Beneficiary assignment error:", error);

    res.status(500).json({
      message: "Could not assign beneficiary.",
    });
  }
});

// Update an existing beneficiary allocation
// Only an owner can edit a share. The share cannot drop below the part already transferred,
// and it cannot change while the beneficiary has an open transfer request.
router.patch(
  "/:assetId/beneficiaries/:beneficiaryId",
  requireRole("owner"),
  (req, res) => {
    const assetId = Number(req.params.assetId); // Asset id from the URL.
    const beneficiaryId = Number(req.params.beneficiaryId); // Beneficiary id from the URL.
    // Read the share as integer basis points, then turn it into a percentage. Bad text gives null.
    const shareBasisPoints = parseShareBasisPoints(req.body.sharePercentage);
    const sharePercentage =
      shareBasisPoints === null ? NaN : shareBasisPoints / 100;

    // Both ids must be positive safe integers.
    if (
      !Number.isSafeInteger(assetId) ||
      assetId <= 0 ||
      !Number.isSafeInteger(beneficiaryId) ||
      beneficiaryId <= 0
    ) {
      return res
        .status(400)
        .json({ message: "Invalid asset or beneficiary ID." });
    }
    // Bad share value.
    if (shareBasisPoints === null) {
      return res.status(400).json({
        message:
          "Share must be between 0 and 100, with at most two decimal places.",
      });
    }

    try {
      db.exec("BEGIN IMMEDIATE"); // Start one transaction: all checks and the update work as one unit.
      // Check asset ownership.
      const asset = db
        .prepare("SELECT id FROM assets WHERE id=? AND owner_id=?")
        .get(assetId, req.session.user.id);
      if (!asset) {
        db.exec("ROLLBACK"); // Undo and stop.
        return res.status(404).json({ message: "Asset not found." });
      }
      // Read the current share and the part that was already transferred.
      const current = db
        .prepare(
          `SELECT share_percentage, COALESCE(transferred_percentage,0) AS transferred_percentage FROM asset_beneficiaries WHERE asset_id=? AND beneficiary_id=?`,
        )
        .get(assetId, beneficiaryId);
      if (!current) {
        db.exec("ROLLBACK");
        return res
          .status(404)
          .json({ message: "Beneficiary assignment not found." });
      }
      // Convert the transferred part into basis points so the compare is exact.
      const transferredBasisPoints = Math.round(
        Number(current.transferred_percentage || 0) * 100,
      );
      // The new share cannot be smaller than the part that already moved.
      if (shareBasisPoints < transferredBasisPoints) {
        db.exec("ROLLBACK");
        return res.status(400).json({
          message:
            "The allocation cannot be reduced below the share already transferred.",
        });
      }
      // Block the edit while an open request exists for this asset and beneficiary.
      const activeRequest = db
        .prepare(
          "SELECT id FROM requests WHERE asset_id=? AND beneficiary_id=? AND status IN ('Pending','Under Review','Approved') LIMIT 1",
        )
        .get(assetId, beneficiaryId);
      if (activeRequest) {
        db.exec("ROLLBACK");
        return res.status(409).json({
          message:
            "This share cannot be changed while the beneficiary has an active transfer request.",
        });
      }
      // Sum the shares of the other beneficiaries in basis points.
      const others = db
        .prepare(
          "SELECT COALESCE(SUM(CAST(ROUND(share_percentage * 100) AS INTEGER)),0) AS total_basis_points FROM asset_beneficiaries WHERE asset_id=? AND beneficiary_id<>?",
        )
        .get(assetId, beneficiaryId).total_basis_points;
      // The others plus the new share cannot be more than 100%.
      if (Number(others) + shareBasisPoints > 10000) {
        db.exec("ROLLBACK");
        return res
          .status(400)
          .json({ message: "Total beneficiary shares cannot exceed 100%." });
      }
      // Save the new share value.
      db.prepare(
        "UPDATE asset_beneficiaries SET share_percentage=? WHERE asset_id=? AND beneficiary_id=?",
      ).run(sharePercentage, assetId, beneficiaryId);
      // Write the action to the audit log.
      db.prepare(
        "INSERT INTO audit_logs (user_id, action, details, asset_id) VALUES (?, ?, ?, ?)",
      ).run(
        req.session.user.id,
        "BENEFICIARY_SHARE_UPDATED",
        `Updated beneficiary ${beneficiaryId} allocation on asset ${assetId} to ${sharePercentage}%.`,
        assetId,
      );
      db.exec("COMMIT"); // Save all changes together.
      res.json({ message: "Beneficiary share updated successfully." });
    } catch (error) {
      // On any error, undo the transaction.
      try {
        db.exec("ROLLBACK");
      } catch (_) {}
      console.error("Beneficiary share update error:", error);
      res.status(500).json({ message: "Could not update beneficiary share." });
    }
  },
);

module.exports = router; // Export the router so server.js can mount it.

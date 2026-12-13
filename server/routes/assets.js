const express = require("express");
const db = require("../database/database");
const { requireAuth, requireRole } = require("../middleware/auth");
const { parseShareBasisPoints } = require("../utils/share");

const router = express.Router();

// Get assets
router.get("/", requireAuth, (req, res) => {
  try {
    const user = req.session.user;
    let assets;

    if (user.role === "owner") {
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
      return res.status(403).json({
        message: "You do not have permission to view assets.",
      });
    }

    res.json({ assets });
  } catch (error) {
    console.error("Assets loading error:", error);

    res.status(500).json({
      message: "Could not load assets.",
    });
  }
});

// Create asset
router.post("/", requireRole("owner"), (req, res) => {
  const { name, assetType, description, estimatedValue } = req.body;

  if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
    return res.status(400).json({
      message: "Asset name is required and must be under 100 characters.",
    });
  }

  if (
    typeof assetType !== "string" ||
    !assetType.trim() ||
    assetType.trim().length > 50
  ) {
    return res.status(400).json({
      message: "A valid asset type is required.",
    });
  }

  if (
    description !== undefined &&
    (typeof description !== "string" || description.length > 500)
  ) {
    return res.status(400).json({
      message: "Description must be under 500 characters.",
    });
  }

  const value = estimatedValue === undefined ? 0 : Number(estimatedValue);

  if (!Number.isFinite(value) || value < 0) {
    return res.status(400).json({
      message: "Estimated value must be a valid non-negative number.",
    });
  }

  try {
    db.exec("BEGIN IMMEDIATE");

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
        description ? description.trim() : "",
        value,
      );

    const assetId = Number(result.lastInsertRowid);

    // Create default transfer rules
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

    db.exec("COMMIT");

    res.status(201).json({
      message: "Asset created successfully.",
      assetId,
    });
  } catch (error) {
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
router.get("/:assetId/beneficiaries", requireAuth, (req, res) => {
  const assetId = Number(req.params.assetId);
  const user = req.session.user;

  if (!Number.isInteger(assetId) || assetId <= 0) {
    return res.status(400).json({ message: "Invalid asset ID." });
  }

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
      allocated,
      remaining: Math.max(0, 100 - allocated),
    });
  } catch (error) {
    console.error("Beneficiary loading error:", error);
    res.status(500).json({ message: "Could not load asset beneficiaries." });
  }
});

// Assign a beneficiary to an asset
router.post("/:assetId/beneficiaries", requireRole("owner"), (req, res) => {
  const assetId = Number(req.params.assetId);
  const beneficiaryId = Number(req.body.beneficiaryId);
  const shareBasisPoints = parseShareBasisPoints(req.body.sharePercentage);
  const sharePercentage =
    shareBasisPoints === null ? NaN : shareBasisPoints / 100;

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

  if (shareBasisPoints === null) {
    return res.status(400).json({
      message:
        "Share must be between 0 and 100, with at most two decimal places.",
    });
  }

  try {
    db.exec("BEGIN IMMEDIATE");

    // Check asset ownership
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
      db.exec("ROLLBACK");

      return res.status(404).json({
        message: "Asset not found.",
      });
    }

    // Check beneficiary directory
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
    const allocation = db
      .prepare(
        `
      SELECT COALESCE(SUM(CAST(ROUND(share_percentage * 100) AS INTEGER)), 0) AS total_basis_points
      FROM asset_beneficiaries
      WHERE asset_id = ?
    `,
      )
      .get(assetId);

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

    db.exec("COMMIT");

    res.status(201).json({
      message: "Beneficiary assigned successfully.",
    });
  } catch (error) {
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
router.patch(
  "/:assetId/beneficiaries/:beneficiaryId",
  requireRole("owner"),
  (req, res) => {
    const assetId = Number(req.params.assetId);
    const beneficiaryId = Number(req.params.beneficiaryId);
    const shareBasisPoints = parseShareBasisPoints(req.body.sharePercentage);
    const sharePercentage =
      shareBasisPoints === null ? NaN : shareBasisPoints / 100;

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
    if (shareBasisPoints === null) {
      return res.status(400).json({
        message:
          "Share must be between 0 and 100, with at most two decimal places.",
      });
    }

    try {
      db.exec("BEGIN IMMEDIATE");
      const asset = db
        .prepare("SELECT id FROM assets WHERE id=? AND owner_id=?")
        .get(assetId, req.session.user.id);
      if (!asset) {
        db.exec("ROLLBACK");
        return res.status(404).json({ message: "Asset not found." });
      }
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
      const transferredBasisPoints = Math.round(
        Number(current.transferred_percentage || 0) * 100,
      );
      if (shareBasisPoints < transferredBasisPoints) {
        db.exec("ROLLBACK");
        return res.status(400).json({
          message:
            "The allocation cannot be reduced below the share already transferred.",
        });
      }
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
      const others = db
        .prepare(
          "SELECT COALESCE(SUM(CAST(ROUND(share_percentage * 100) AS INTEGER)),0) AS total_basis_points FROM asset_beneficiaries WHERE asset_id=? AND beneficiary_id<>?",
        )
        .get(assetId, beneficiaryId).total_basis_points;
      if (Number(others) + shareBasisPoints > 10000) {
        db.exec("ROLLBACK");
        return res
          .status(400)
          .json({ message: "Total beneficiary shares cannot exceed 100%." });
      }
      db.prepare(
        "UPDATE asset_beneficiaries SET share_percentage=? WHERE asset_id=? AND beneficiary_id=?",
      ).run(sharePercentage, assetId, beneficiaryId);
      db.prepare(
        "INSERT INTO audit_logs (user_id, action, details, asset_id) VALUES (?, ?, ?, ?)",
      ).run(
        req.session.user.id,
        "BENEFICIARY_SHARE_UPDATED",
        `Updated beneficiary ${beneficiaryId} allocation on asset ${assetId} to ${sharePercentage}%.`,
        assetId,
      );
      db.exec("COMMIT");
      res.json({ message: "Beneficiary share updated successfully." });
    } catch (error) {
      try {
        db.exec("ROLLBACK");
      } catch (_) {}
      console.error("Beneficiary share update error:", error);
      res.status(500).json({ message: "Could not update beneficiary share." });
    }
  },
);

module.exports = router;

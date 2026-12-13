const express = require("express");
const db = require("../database/database");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, (req, res) => {
  const user = req.session.user;

  const stats = {
    assets: 0,
    beneficiaries: 0,
    requests: 0,
    totalValue: 0,
  };

  if (user.role === "owner") {
    stats.assets = db
      .prepare(
        `
      SELECT COUNT(*) AS total
      FROM assets
      WHERE owner_id = ?
    `,
      )
      .get(user.id).total;

    stats.beneficiaries = db
      .prepare(
        `
      SELECT COUNT(DISTINCT ab.beneficiary_id) AS total
      FROM asset_beneficiaries ab
      JOIN assets a ON a.id = ab.asset_id
      WHERE a.owner_id = ?
    `,
      )
      .get(user.id).total;

    stats.requests = db
      .prepare(
        `
      SELECT COUNT(*) AS total
      FROM requests r
      JOIN assets a ON a.id = r.asset_id
      WHERE a.owner_id = ?
    `,
      )
      .get(user.id).total;

    stats.totalValue = db
      .prepare(
        `
      SELECT COALESCE(SUM(estimated_value), 0) AS total
      FROM assets
      WHERE owner_id = ?
    `,
      )
      .get(user.id).total;
  } else if (user.role === "beneficiary") {
    stats.assets = db
      .prepare(
        `
      SELECT COUNT(DISTINCT asset_id) AS total
      FROM asset_beneficiaries
      WHERE beneficiary_id = ?
    `,
      )
      .get(user.id).total;

    stats.requests = db
      .prepare(
        `
      SELECT COUNT(*) AS total
      FROM requests
      WHERE beneficiary_id = ?
    `,
      )
      .get(user.id).total;

    stats.totalValue = db
      .prepare(
        `
      SELECT COALESCE(
        SUM(a.estimated_value * ab.share_percentage / 100), 0
      ) AS total
      FROM asset_beneficiaries ab
      JOIN assets a ON a.id = ab.asset_id
      WHERE ab.beneficiary_id = ?
    `,
      )
      .get(user.id).total;
  } else if (user.role === "lawyer") {
    stats.assets = db
      .prepare(
        `
      SELECT COUNT(DISTINCT asset_id) AS total
      FROM asset_lawyers
      WHERE lawyer_id = ?
    `,
      )
      .get(user.id).total;

    stats.requests = db
      .prepare(
        `
      SELECT COUNT(DISTINCT r.id) AS total
      FROM requests r
      JOIN asset_lawyers al ON al.asset_id = r.asset_id
      WHERE al.lawyer_id = ?
    `,
      )
      .get(user.id).total;
  } else {
    return res.status(403).json({
      message: "Your account role is not supported.",
    });
  }

  res.json({
    user: {
      fullName: user.fullName,
      role: user.role,
    },
    stats,
  });
});

module.exports = router;

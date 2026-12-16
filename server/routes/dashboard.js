const express = require("express"); // Web server framework. It gives us the Router class.
const db = require("../database/database"); // The shared SQLite database connection.
const { requireAuth, requireRole } = require("../middleware/auth"); // Helpers that check login and role.

const router = express.Router(); // Make a small router for the /api/dashboard URLs.

// GET /api/dashboard/ -> summary numbers for the page of the logged-in user.
// requireAuth runs first: the user must be logged in.
router.get("/", requireAuth, (req, res) => {
  const user = req.session.user; // The logged-in user from the session cookie.

  // Start with zeros. Each role fills only the numbers it needs below.
  const stats = {
    assets: 0, // How many assets the user can see.
    beneficiaries: 0, // How many beneficiaries are linked (owners only).
    requests: 0, // How many transfer requests the user can see.
    totalValue: 0, // Sum of asset values (or the user's share of them).
  };

  if (user.role === "owner") {
    // Owner: count only assets where owner_id is this user.
    stats.assets = db
      .prepare(
        `
      SELECT COUNT(*) AS total
      FROM assets
      WHERE owner_id = ?
    `,
      )
      .get(user.id).total; // Put the user id into the ? placeholder and read "total".

    // Owner: count the different beneficiaries that have a share in this owner's assets.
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

    // Owner: count all transfer requests for this owner's assets.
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

    // Owner: add up the estimated value of this owner's assets.
    // COALESCE(..., 0) gives 0 when the user has no assets yet.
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
    // Beneficiary: count the different assets that give this user a share.
    stats.assets = db
      .prepare(
        `
      SELECT COUNT(DISTINCT asset_id) AS total
      FROM asset_beneficiaries
      WHERE beneficiary_id = ?
    `,
      )
      .get(user.id).total;

    // Beneficiary: count the transfer requests this user sent.
    stats.requests = db
      .prepare(
        `
      SELECT COUNT(*) AS total
      FROM requests
      WHERE beneficiary_id = ?
    `,
      )
      .get(user.id).total;

    // Beneficiary: add up only this user's part of each asset value.
    // value * share_percentage / 100 gives the money value of the share.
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
    // Lawyer: count the different assets linked to this lawyer.
    stats.assets = db
      .prepare(
        `
      SELECT COUNT(DISTINCT asset_id) AS total
      FROM asset_lawyers
      WHERE lawyer_id = ?
    `,
      )
      .get(user.id).total;

    // Lawyer: count the different requests on the assets linked to this lawyer.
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
    // Any other role (for example a broken session value) is not supported.
    return res.status(403).json({
      message: "Your account role is not supported.",
    });
  }

  // Send the user name, role and the numbers as JSON.
  res.json({
    user: {
      fullName: user.fullName,
      role: user.role,
    },
    stats,
  });
});

module.exports = router; // Export the router so server.js can mount it.

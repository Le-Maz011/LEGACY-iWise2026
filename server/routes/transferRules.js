// This router handles transfer rules: the conditions that must be met before an asset share can be transferred.
const express = require("express"); // Web server framework. It gives us Router().
const db = require("../database/database"); // The shared SQLite database connection.
const { requireAuth, requireRole } = require("../middleware/auth"); // Guards for login and role checks.
const router = express.Router(); // A small Express app that holds only the /api/transfer-rules routes.

// Column list shared by the SELECT statements below. It keeps the answer shape the same everywhere.
const RULE_FIELDS = `tr.asset_id,a.name AS asset_name,tr.beneficiary_approval_required,tr.lawyer_verification_required,
  tr.all_beneficiaries_must_approve,tr.require_death_certificate,tr.require_id_document,tr.cooling_off_days,tr.requires_admin_execution`;

// GET /api/transfer-rules -> rules of the assets that this user is allowed to see.
router.get("/", requireAuth, (req, res) => {
  const user = req.session.user; // The logged-in user from the session.
  try {
    let rows;
    if (user.role === "owner")
      // Owner: rules of assets where owner_id is this user.
      rows = db
        .prepare(
          `SELECT ${RULE_FIELDS} FROM transfer_rules tr JOIN assets a ON a.id=tr.asset_id WHERE a.owner_id=? ORDER BY a.name`,
        )
        .all(user.id);
    else if (user.role === "beneficiary")
      // Beneficiary: rules of assets that give this user a share.
      rows = db
        .prepare(
          `SELECT ${RULE_FIELDS} FROM transfer_rules tr JOIN assets a ON a.id=tr.asset_id JOIN asset_beneficiaries ab ON ab.asset_id=a.id WHERE ab.beneficiary_id=? ORDER BY a.name`,
        )
        .all(user.id);
    else if (user.role === "lawyer")
      // Lawyer: rules of assets assigned to this lawyer.
      rows = db
        .prepare(
          `SELECT ${RULE_FIELDS} FROM transfer_rules tr JOIN assets a ON a.id=tr.asset_id JOIN asset_lawyers al ON al.asset_id=a.id WHERE al.lawyer_id=? ORDER BY a.name`,
        )
        .all(user.id);
    else return res.status(403).json({ message: "Unsupported account role." }); // Admin cannot use this list.
    res.json({ rules: rows }); // Send the rules to the page.
  } catch (error) {
    // Any database error is written to the server log and sent as HTTP 500.
    console.error(error);
    res.status(500).json({ message: "Could not load transfer rules." });
  }
});

// GET /api/transfer-rules/:assetId -> rules of one asset, only when the user can access that asset.
router.get("/:assetId", requireAuth, (req, res) => {
  const assetId = Number(req.params.assetId), // Read the asset id from the URL.
    user = req.session.user; // The logged-in user from the session.
  if (!Number.isSafeInteger(assetId) || assetId <= 0)
    // Bad id: answer HTTP 400.
    return res.status(400).json({ message: "Invalid asset ID." });
  try {
    let access;
    if (user.role === "owner")
      // Owner can access only his own assets.
      access = db
        .prepare("SELECT id FROM assets WHERE id=? AND owner_id=?")
        .get(assetId, user.id);
    else if (user.role === "beneficiary")
      // Beneficiary can access only assets that give him a share.
      access = db
        .prepare(
          "SELECT a.id FROM assets a JOIN asset_beneficiaries ab ON ab.asset_id=a.id WHERE a.id=? AND ab.beneficiary_id=?",
        )
        .get(assetId, user.id);
    else if (user.role === "lawyer")
      // Lawyer can access only assets assigned to him.
      access = db
        .prepare(
          "SELECT a.id FROM assets a JOIN asset_lawyers al ON al.asset_id=a.id WHERE a.id=? AND al.lawyer_id=?",
        )
        .get(assetId, user.id);
    if (!access)
      // No access: answer HTTP 404 so the page does not reveal other assets.
      return res.status(404).json({
        message:
          "Transfer rules not found for an asset assigned to your account.",
      });
    // Read the rule row of the asset.
    const rules = db
      .prepare(
        `SELECT ${RULE_FIELDS} FROM transfer_rules tr JOIN assets a ON a.id=tr.asset_id WHERE tr.asset_id=?`,
      )
      .get(assetId);
    if (!rules)
      // The asset exists but has no rule row.
      return res.status(404).json({ message: "Transfer rules not found." });
    res.json({ rules }); // Send the rule row to the page.
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load transfer rules." });
  }
});

// PUT /api/transfer-rules/:assetId -> save the rules of one asset. Only the owner can do this.
router.put("/:assetId", requireRole("owner"), (req, res) => {
  const assetId = Number(req.params.assetId), // Asset id from the URL.
    b = req.body || {}; // Body as an object. Use {} when the body is missing.
  if (!Number.isSafeInteger(assetId) || assetId <= 0)
    // Bad id: answer HTTP 400.
    return res.status(400).json({ message: "Invalid asset ID." });
  // Default value for each true/false rule. A missing field uses its default.
  const defaults = {
    beneficiaryApprovalRequired: true,
    lawyerVerificationRequired: true,
    allBeneficiariesMustApprove: true,
    requireDeathCertificate: false,
    requireIdDocument: false,
    requiresAdminExecution: false,
  };
  // Every true/false field must be a real boolean (true or false).
  for (const key of Object.keys(defaults))
    if (typeof (b[key] === undefined ? defaults[key] : b[key]) !== "boolean")
      return res.status(400).json({ message: `${key} must be true or false.` });
  // Cooling-off days: a whole number from 0 to 365. Missing value means 0.
  const cooling = Number(b.coolingOffDays ?? 0);
  if (!Number.isInteger(cooling) || cooling < 0 || cooling > 365)
    return res
      .status(400)
      .json({ message: "Cooling-off days must be an integer from 0 to 365." });
  try {
    // Check that the asset exists and belongs to the logged-in owner.
    const asset = db
      .prepare("SELECT id FROM assets WHERE id=? AND owner_id=?")
      .get(assetId, req.session.user.id);
    if (!asset) return res.status(404).json({ message: "Asset not found." });
    // Apply the defaults to the missing fields, so every rule has a value.
    const values = Object.fromEntries(
      Object.entries(defaults).map(([k, v]) => [
        k,
        b[k] === undefined ? v : b[k],
      ]),
    );
    // Insert a new rule row, or update the existing row of this asset.
    // excluded.* is the new value that the INSERT wanted to store.
    db.prepare(
      `INSERT INTO transfer_rules(asset_id,beneficiary_approval_required,lawyer_verification_required,all_beneficiaries_must_approve,require_death_certificate,require_id_document,cooling_off_days,requires_admin_execution)
      VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(asset_id) DO UPDATE SET
      beneficiary_approval_required=excluded.beneficiary_approval_required,
      lawyer_verification_required=excluded.lawyer_verification_required,
      all_beneficiaries_must_approve=excluded.all_beneficiaries_must_approve,
      require_death_certificate=excluded.require_death_certificate,
      require_id_document=excluded.require_id_document,
      cooling_off_days=excluded.cooling_off_days,
      requires_admin_execution=excluded.requires_admin_execution`,
    ).run(
      assetId,
      Number(values.beneficiaryApprovalRequired), // true becomes 1, false becomes 0.
      Number(values.lawyerVerificationRequired),
      Number(values.allBeneficiariesMustApprove),
      Number(values.requireDeathCertificate),
      Number(values.requireIdDocument),
      cooling, // Already a number.
      Number(values.requiresAdminExecution),
    );
    // Write the action to the audit log. asset_id lets the owner see this event.
    db.prepare(
      "INSERT INTO audit_logs(user_id,action,details,asset_id) VALUES(?,?,?,?)",
    ).run(
      req.session.user.id,
      "TRANSFER_RULES_UPDATED",
      `Updated transfer rules for asset ${assetId}`,
      assetId,
    );
    res.json({ message: "Transfer rules saved successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not save transfer rules." });
  }
});
module.exports = router; // Export the router so server.js can mount it.
